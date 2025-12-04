import { Listbox } from '@headlessui/react';
import axios from "axios";
import React, { useEffect, useRef, useState, useMemo } from "react";
import { Toaster, toast } from "react-hot-toast";
import { CiCalendar } from "react-icons/ci";
import { FaCaretDown } from "react-icons/fa";
import righttick from "../../assets/Images/tick.png";
import wrong_tick from "../../assets/Images/wrong_tick.png";
import Loader from ".././Loader";
import NavbarRouting from "../dashboard/NavbarRouting";
import NavbarMain from "../NavbarMain";
const VisionHome = () => {
    const [selectedSection, setSelectedSection] = useState("dashboard");
    const statusOptions = ["Pending", "All ok", "No camera", "Offline", "Other Issue"];
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const API_URL = import.meta.env.VITE_API_BASE_URL;
    const [selectedBranchCode, setSelectedBranchCode] = useState("");
    const dateInputRef = useRef(null);
    const [dropdowns, setDropdowns] = useState({});
    const [tableData, setTableData] = useState([]);
    const [processedData, setProcessedData] = useState([]);
    const [processedTableData, setProcessedTableData] = useState([]);
    // const [selectedDate, setSelectedDate] = useState(null);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(20);
    const [totalPages, setTotalPages] = useState(1);
    const [totalEntries, setTotalEntries] = useState(0);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState("combined"); // "combined", "customer", or "vision"
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);
    const [searchQuery, setSearchQuery] = useState("");

    // Update the fetchData function in useEffect
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    toast.error("Authentication token not found");
                    setLoading(false);
                    return;
                }

                // Always use a date - either selected or current
                const dateToUse = selectedDate || currentDate;

                // Fetch customer data
                const customerResponse = await axios.get(`${API_URL}/api/customer/fast-list`, {
                    params: {
                        date: dateToUse
                    },
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (customerResponse.data?.customers) {
                    setTableData(customerResponse.data.customers);
                    setTotalEntries(customerResponse.data.count || 0);
                    setTotalPages(Math.ceil(customerResponse.data.count / limit));
                }

                // Fetch vision data
                const visionResponse = await axios.get(`${API_URL}/api/vision/fast-list`, {
                    params: {
                        date: dateToUse
                    },
                    headers: { Authorization: `Bearer ${token}` },
                });


                if (visionResponse.data?.entries) {
                    setData(visionResponse.data.entries);
                }

            } catch (error) {
                console.error("Error fetching data:", error);
                const errorMessage = error.response?.data?.message || "Failed to load data";
                setError(errorMessage);
                toast.error(errorMessage);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [API_URL, selectedDate, currentDate]); // Remove page and limit since backend doesn't support pagination

    const filteredCenters = useMemo(() => {
        const centers = [...new Set(processedTableData
            .filter(item => item?.centreId?.centreId)
            .map(item => item.centreId.centreId))]
            .filter(Boolean);

        if (!searchQuery) return centers;

        return centers.filter(center =>
            center.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [processedTableData, searchQuery]);
    // Process the data to find matches
    useEffect(() => {
        if (!data || !data.length || !tableData || !tableData.length) {
            return;
        }

        try {
            // Process vision data
            const updatedVisionData = data.map((vision) => {
                if (!vision) return null;
                let isMatching = false;
                let matchedTime = null;
                let matchingCustomerId = null;
                // Try to find matching customer
                for (const customer of tableData) {
                    if (!customer || !customer.centreId || !customer.centreId.centreId) continue;
                    // Extract center ID from customer data
                    const customerCenterId = customer.centreId.centreId.split('_')[0]?.trim();
                    const visionNameCode = vision.nameOrCode?.trim();
                    if (!customerCenterId || !visionNameCode) continue;
                    // Compare dates
                    try {
                        const customerDate = new Date(customer.inTime);
                        customerDate.setHours(0, 0, 0, 0);
                        const visionDate = new Date(vision.createdAt);
                        const visionTimeDate = new Date(vision.time);
                        // Set vision date to include time from time field
                        visionDate.setHours(
                            visionTimeDate.getHours(),
                            visionTimeDate.getMinutes(),
                            visionTimeDate.getSeconds(),
                            0
                        );

                        const visionDateOnly = new Date(visionDate);
                        visionDateOnly.setHours(0, 0, 0, 0);
                        // Compare IDs and dates
                        if (customerCenterId === visionNameCode &&
                            customerDate.getTime() === visionDateOnly.getTime()) {
                            // Check time difference (within 15 minutes)
                            const customerTime = new Date(customer.inTime);
                            const timeDifference = Math.abs(customerTime - visionDate) / (1000 * 60);

                            if (timeDifference <= 15) {
                                isMatching = true;
                                matchedTime = visionDate.toLocaleTimeString("en-US", {
                                    hour: "numeric",
                                    minute: "numeric",
                                    second: "numeric",
                                    hour12: true,
                                });
                                matchingCustomerId = customer._id;
                                break; // Stop after finding a match
                            }
                        }
                    } catch (err) {
                        console.error("Date processing error:", err);
                        continue;
                    }
                }

                return { ...vision, isMatching, matchedTime, matchingCustomerId };
            }).filter(Boolean);
            // Process customer data
            const updatedCustomerData = tableData.map((customer) => {
                if (!customer) return null;

                const isMatching = updatedVisionData.some(
                    (vision) => vision?.matchingCustomerId === customer._id
                );

                return {
                    ...customer,
                    isMatching,
                    verified: customer.verified || false,
                    selectedStatus: customer.status || statusOptions[0]
                };
            }).filter(Boolean);

            setProcessedData(updatedVisionData);
            setProcessedTableData(updatedCustomerData);
        } catch (error) {
            console.error("Error processing data:", error);
            toast.error("Error processing data");
        }
    }, [data, tableData]);

    const updateCustomerStatus = async (customerId, updatedData) => {
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                toast.error("Authentication token not found");
                return null;
            }

            const response = await axios.put(
                `${API_URL}/api/visionid/update-status/${customerId}`,
                updatedData,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            toast.success("Status updated successfully");
            return response.data;
        } catch (error) {
            console.error("Error updating customer:", error.response?.data || error);
            toast.error(error.response?.data?.message || "Failed to update status");
            return null;
        }
    };

    const toggleDropdown = (id) => {
        setDropdowns((prev) => ({
            ...prev,
            [id]: { ...prev[id], isOpen: !prev[id]?.isOpen },
        }));
    };

    const selectStatus = async (id, status) => {
        try {
            setProcessedTableData((prevData) =>
                prevData.map((item) =>
                    item._id === id ? { ...item, selectedStatus: status } : item
                )
            );

            await updateCustomerStatus(id, { status });
        } catch (error) {
            console.error("Error selecting status:", error);
            toast.error("Failed to update status");
        }
    };

    const handleRemarkChange = async (id, newRemark) => {
        try {
            setProcessedTableData((prevData) =>
                prevData.map((item) =>
                    item._id === id ? { ...item, remark: newRemark } : item
                )
            );

            await updateCustomerStatus(id, { remark: newRemark });
        } catch (error) {
            console.error("Error updating remark:", error);
            toast.error("Failed to update remark");
        }
    };

    const toggleVerified = async (id) => {
        try {
            setProcessedTableData((prevData) => {
                const updatedData = prevData.map((item) =>
                    item._id === id ? { ...item, verified: !item.verified } : item
                );

                const updatedItem = updatedData.find((item) => item._id === id);
                if (updatedItem) {
                    updateCustomerStatus(id, { verified: updatedItem.verified });
                }

                return updatedData;
            });
        } catch (error) {
            console.error("Error toggling verification:", error);
            toast.error("Failed to update verification status");
        }
    };

    const handlePageChange = (newPage) => {
        if (newPage < 1 || newPage > totalPages) return;
        setPage(newPage);
    };

    const filteredData = processedTableData.filter((item) => {
        if (!item) return false;

        try {
            // Only filter by center
            const itemCentreId = item.centreId?.centreId?.trim().toLowerCase();
            return !selectedBranchCode ? true :
                (itemCentreId === selectedBranchCode.trim().toLowerCase());
        } catch (error) {
            console.error("Error filtering data:", error, item);
            return false;
        }
    }).sort((a, b) => {
        try {
            return new Date(b.inTime) - new Date(a.inTime);
        } catch (error) {
            return 0;
        }
    });

    useEffect(() => {
        console.log("Filter applied:", {
            selectedDate,
            selectedBranchCode,
            totalData: processedTableData.length,
            filteredCount: filteredData.length
        });
    }, [selectedDate, selectedBranchCode, processedTableData, filteredData]);

    if (loading) return <Loader />;

    return (
        <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-4 sm:px-6 lg:px-10">
            <Toaster position="top-center" reverseOrder={false} />
            <NavbarMain />
            <NavbarRouting setSelectedSection={setSelectedSection} />

            {error && (
                <div className="bg-red-800/50 text-white p-3 mb-5 rounded">
                    Error: {error}
                </div>
            )}

            <div className="w-full mt-8 h-auto flex flex-col sm:flex-row justify-start items-start sm:items-center gap-2 flex-wrap">
                <div className="w-full sm:w-auto px-0 sm:px-4 h-auto mb-2">
                    <div
                        onClick={() => dateInputRef.current?.showPicker()}
                        className="px-4 text-white flex justify-between items-center w-full sm:w-auto gap-4 h-12 border border-zinc-400 rounded-lg relative"
                    >
                        <h3>{selectedDate ? new Date(selectedDate).toLocaleDateString() : "Select Date"}</h3>
                        <input
                            type="date"
                            ref={dateInputRef}
                            value={selectedDate}
                            onChange={(e) => {
                                const newDate = e.target.value;
                                setSelectedDate(newDate);
                            }}
                            required
                            className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <CiCalendar size={24} className="cursor-pointer" />
                    </div>
                </div>
                <div className="w-full sm:w-auto h-auto relative mb-2">
                    <Listbox value={selectedBranchCode} onChange={setSelectedBranchCode}>
                        <div className="relative">
                            <Listbox.Button className="h-12 px-4 w-full sm:min-w-52 bg-[#0D0D11] text-left text-white border border-gray-600 rounded-lg flex justify-between items-center">
                                <span>{selectedBranchCode || "Select Center"}</span>
                                <FaCaretDown size={12} />
                            </Listbox.Button>
                            <Listbox.Options className="absolute w-full sm:min-w-52 max-h-60 overflow-auto z-20 bg-[#0D0D11] mt-1 border border-gray-700 rounded-lg shadow-lg">

                                <div className="sticky top-0 bg-[#0D0D11] p-2 border-b border-gray-700">
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search centers..."
                                        className="w-full px-3 py-2 bg-gray-800 text-white border border-gray-600 rounded-md focus:outline-none focus:border-[#6F5FE7]"
                                    />
                                </div>

                                <Listbox.Option
                                    value=""
                                    className={({ active }) => `
                        cursor-pointer px-4 py-2 text-gray-300
                        ${active ? 'bg-gray-700' : ''}
                    `}
                                >
                                    All Centers
                                </Listbox.Option>

                                {filteredCenters.map((center) => (
                                    <Listbox.Option
                                        key={center}
                                        value={center}
                                        className={({ active, selected }) => `
                            cursor-pointer px-4 py-2
                            ${active ? 'bg-gray-700' : ''}
                            ${selected ? 'text-[#6F5FE7]' : 'text-gray-300'}
                        `}
                                    >
                                        {center}
                                    </Listbox.Option>
                                ))}

                                {filteredCenters.length === 0 && searchQuery && (
                                    <div className="px-4 py-2 text-gray-500 text-center">
                                        No centers found
                                    </div>
                                )}
                            </Listbox.Options>
                        </div>
                    </Listbox>
                </div>
                {/* Reset Filters Button
                <button
                    onClick={() => {
                        setSelectedDate(currentDate);
                        setSelectedBranchCode("");
                    }}
                    className="h-12 px-4 bg-gray-700 text-white rounded-lg mb-2 w-full sm:w-auto"
                >
                    Reset Filters
                </button> */}
                <div className="w-full md:hidden mb-4 flex justify-center">
                    <div className="bg-gray-800 rounded-lg p-1 flex">
                        <button
                            onClick={() => setViewMode("combined")}
                            className={`px-3 py-1.5 rounded ${viewMode === "combined" ? "bg-[#6F5FE7] text-white" : "text-gray-300"}`}
                        >
                            Combined
                        </button>
                        <button
                            onClick={() => setViewMode("customer")}
                            className={`px-3 py-1.5 rounded ${viewMode === "customer" ? "bg-[#6F5FE7] text-white" : "text-gray-300"}`}
                        >
                            Customer
                        </button>
                        <button
                            onClick={() => setViewMode("vision")}
                            className={`px-3 py-1.5 rounded ${viewMode === "vision" ? "bg-[#6F5FE7] text-white" : "text-gray-300"}`}
                        >
                            Vision
                        </button>
                    </div>
                </div>
            </div>

            {/* <div className="mt-2 mb-2 flex flex-wrap gap-4 text-gray-400 text-sm">
                <span>Total Rows: {processedTableData.length}</span>
                <span>Filtered Rows: {filteredData.length}</span>
                <span>Vision Data: {processedData.length}</span>
            </div> */}

            <div className="w-full flex flex-col md:flex-row gap-4 md:gap-8 mt-4 h-[60vh]">
                {(viewMode === "combined" || viewMode === "customer" || window.innerWidth >= 768) && (
                    <div className={`w-full ${viewMode === "combined" ? "md:w-3/5" : "md:w-full"} h-full`}>
                        <div className="h-full overflow-auto">
                            <table className="w-full text-white border-collapse min-w-[600px]">
                                <thead className="bg-[#6F5FE7] sticky top-0 z-10">
                                    <tr className="text-left">
                                        <th className="p-2 sm:p-3 text-center border">Sr no.</th>
                                        <th className="p-2 sm:p-3 text-center border">Customer Id</th>
                                        <th className="p-2 sm:p-3 text-center border">Center Id</th>
                                        <th className="p-2 sm:p-3 text-center border">Session Time</th>
                                        <th className="p-2 sm:p-3 text-center border">Payment Details</th>
                                        <th className="p-2 sm:p-3 text-center border">Status</th>
                                        <th className="p-2 sm:p-3 text-center border">Remark</th>
                                        <th className="p-2 sm:p-3 text-center border">Verified</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredData.length > 0 ? (
                                        filteredData.map((item, index) => (
                                            <tr key={item._id} className="border-b text-sm border-gray-700">
                                                <td className="p-2 text-center border">{(page - 1) * limit + index + 1}</td>
                                                <td className="p-2 text-center w-6 border overflow-hidden break-words">{item.name}</td>
                                                <td className="p-2 text-center border">{item.centreId?.centreId}</td>
                                                <td
                                                    className={`p-2 text-center w-34 border border-zinc-200 ${item.isMatching ? "text-green-500 font-bold" : "text-white"}`}
                                                >
                                                    {item.inTime ? new Date(item.inTime).toLocaleString() : "N/A"}
                                                    <br />
                                                    {item.outTime ? new Date(item.outTime).toLocaleString() : "N/A"}
                                                </td>
                                                <td className="p-2 text-center text-sm border">
                                                    <div>1st Cash: <span className="font-medium">{item.paymentCash1 || 0}</span></div>
                                                    <div>1st Online: <span className="font-medium">{item.paymentOnline1 || 0}</span></div>
                                                    <div>2nd Cash: <span className="font-medium">{item.paymentCash2 || 0}</span></div>
                                                    <div>2nd Online: <span className="font-medium">{item.paymentOnline2 || 0}</span></div>
                                                    <hr className="my-1 border-gray-300" />
                                                    <div><strong>Total:</strong> {(item.paymentCash1 || 0) + (item.paymentOnline1 || 0) + (item.paymentCash2 || 0) + (item.paymentOnline2 || 0)}</div>
                                                    <div><strong>Comm:</strong> {(item.cashCommission || 0) + (item.onlineCommission || 0)}</div>
                                                </td>
                                                <td className="p-2 border relative">
                                                    <div className="w-full h-full flex justify-center items-center relative">
                                                        <button
                                                            onClick={() => toggleDropdown(item._id)}
                                                            className="flex items-center gap-2 border px-2 sm:px-4 py-1 sm:py-2 rounded-xl text-white cursor-pointer text-sm"
                                                        >
                                                            {item.selectedStatus || item.status || "Select Status"} <FaCaretDown size={14} />
                                                        </button>
                                                        {dropdowns[item._id]?.isOpen && (
                                                            <ul className="absolute top-full right-0 w-40 bg-[#38383A] text-white rounded-lg shadow-lg z-50">
                                                                {statusOptions.map((status, i) => (
                                                                    <li
                                                                        key={i}
                                                                        className="p-2 hover:bg-gray-600 flex justify-center items-center cursor-pointer border-b last:border-none"
                                                                        onClick={() => {
                                                                            selectStatus(item._id, status);
                                                                            toggleDropdown(item._id); // Close dropdown after selection
                                                                        }}
                                                                    >
                                                                        {status}
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="p-2 text-center border">
                                                    <input
                                                        type="text"
                                                        value={item.remark || ""}
                                                        onChange={(e) => handleRemarkChange(item._id, e.target.value)}
                                                        className="bg-transparent w-full sm:w-32 rounded-md px-2 py-1 border border-gray-600 text-sm"
                                                        placeholder="Add Remark"
                                                    />
                                                </td>
                                                <td className="p-2 text-center border">
                                                    <div
                                                        className="w-full h-full flex justify-center items-center cursor-pointer"
                                                        onClick={() => toggleVerified(item._id)}
                                                    >
                                                        <img src={item.verified ? righttick : wrong_tick} alt="tick" className="w-5 h-5" />
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="8" className="p-4 text-center text-gray-400">
                                                No data available with current filters
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
                {(viewMode === "combined" || viewMode === "vision" || window.innerWidth >= 768) && (
                    <div className={`w-full ${viewMode === "combined" ? "md:w-2/5" : "md:w-full"} h-full`}>
                        <div className="h-full overflow-y-auto">
                            <table className="w-full text-white border-collapse">
                                <thead className="bg-[#6F5FE7] sticky top-0 z-10">
                                    <tr>
                                        <th className="p-2 text-center border whitespace-nowrap">Sr no.</th>
                                        <th className="p-2 text-center border whitespace-nowrap">Branch</th>
                                        <th className="p-2 text-center border whitespace-nowrap">Time</th>
                                        <th className="p-2 text-center border whitespace-nowrap">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {processedData.length > 0 ? (
                                        processedData.map((item, index) => {
                                            if (!item || !item.createdAt || !item.time) return null;

                                            try {
                                                const createdDate = new Date(item.createdAt);
                                                const timeDate = new Date(item.time);
                                                const dateTime = `${timeDate.toLocaleTimeString("en-US", {
                                                    hour: "numeric",
                                                    minute: "numeric",
                                                    hour12: true
                                                })}`;

                                                return (
                                                    <tr
                                                        key={item._id || index}
                                                        className={`border-b border-gray-700 ${item.isMatching ? "bg-green-900/20" : ""}`}
                                                    >
                                                        <td className="p-2 text-center border">{index + 1}</td>
                                                        <td className="p-2 text-center border text-sm">
                                                            {item.nameOrCode}
                                                        </td>
                                                        <td className={`p-2 text-center border ${item.isMatching ? "text-green-400 font-bold" : "text-white"}`}>
                                                            {dateTime}
                                                        </td>
                                                        <td className="p-2 text-center border text-sm">
                                                            {item.remark || '-'}
                                                        </td>
                                                    </tr>
                                                );
                                            } catch (error) {
                                                console.error("Error rendering row:", error);
                                                return null;
                                            }
                                        }).filter(Boolean)
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="p-4 text-center text-gray-400">
                                                No vision data available
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
            {/* <div className="w-full flex flex-wrap justify-center items-center mt-6 gap-2">
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => handlePageChange(1)}
                        disabled={page === 1}
                        className="px-3 py-1.5 bg-[#6F5FE7] text-white rounded-lg disabled:opacity-50"
                    >
                        First
                    </button>
                    <button
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page === 1}
                        className="px-3 py-1.5 bg-[#6F5FE7] text-white rounded-lg disabled:opacity-50"
                    >
                        Prev
                    </button>
                </div>
                <div className="flex items-center">
                    <span className="text-white text-sm sm:text-base px-2">
                        Page {page} of {totalPages} ({totalEntries} entries)
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page === totalPages}
                        className="px-3 py-1.5 bg-[#6F5FE7] text-white rounded-lg disabled:opacity-50"
                    >
                        Next
                    </button>
                    <button
                        onClick={() => handlePageChange(totalPages)}
                        disabled={page === totalPages}
                        className="px-3 py-1.5 bg-[#6F5FE7] text-white rounded-lg disabled:opacity-50"
                    >
                        Last
                    </button>
                </div>
            </div> */}
        </div>
    );
};

export default VisionHome;