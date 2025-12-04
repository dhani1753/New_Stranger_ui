import { Listbox } from "@headlessui/react";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import toast, { Toaster } from "react-hot-toast";
import NavbarRouting from "../dashboard/NavbarRouting";
import DataTable from "../DataTable";
import Loader from "../Loader";
import NavbarMain from "../NavbarMain";

const VissionIssueMaster = () => {
    const BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const [customers, setCustomers] = useState([]);
    const [filteredCustomers, setFilteredCustomers] = useState([]);

    const [selectedSection, setSelectedSection] = useState("dashboard");
    const [selectedCenter, setSelectedCenter] = useState("All");
    // Set current date as default
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [centerOptions, setCenterOptions] = useState(["All"]);
    const [loading, setLoading] = useState(true);
    
    // For the searchable dropdown
    const [searchQuery, setSearchQuery] = useState("");
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    
    // Filter centers based on search query
    const filteredCenterOptions = centerOptions.filter(center => 
        center.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const columns = [
        { label: "Sr no.", key: "srNo" },
        { label: "Customer Name", key: "issueId" },
        { label: "Issue Date", key: "issueDate" },
        { label: "Center ID", key: "centerId" },
        { label: "Issue Detail", key: "issueDetail" },
        { label: "In Time", key: "inTime" },
        { label: "Out Time", key: "outTime" },
        { label: "Duration (mins)", key: "duration" },
        { label: "Status", key: "status" },
        { label: "Action", key: "action" },
    ];

    const handleCloseIssue = async (id) => {
        confirmAlert({
            title: "Confirm Close",
            message: "Are you sure you want to close this issue?",
            buttons: [
                {
                    label: "Yes",
                    onClick: async () => {
                        try {
                            const token = localStorage.getItem("token");
                            await axios.put(
                                `${BASE_URL}/api/customer/${id}`,
                                { status: "All ok" },
                                {
                                    headers: { Authorization: `Bearer ${token}` },
                                }
                            );

                            // Remove the issue from the table
                            setFilteredCustomers((prev) =>
                                prev.filter((item) => item._id !== id)
                            );

                            toast.success("Issue closed successfully!");
                        } catch (error) {
                            console.error("Error updating issue status:", error);
                            toast.error("Failed to close the issue.");
                        } finally {
                            setLoading(false);
                        }
                    },
                },
                {
                    label: "No",
                    onClick: () => console.log("Cancelled"),
                },
            ],
        });
    };

    // Filter function to apply date and center filters
    const filterData = (center, date, data = customers) => {
        let filtered = data.filter((item) => item.status !== "null" && item.status !== "All ok");

        if (center !== "All") {
            filtered = filtered.filter((item) => item.centreId?.centreId === center);
        }

        if (date) {
            filtered = filtered.filter((item) => {
                if (!item.createdAt) return false;
                return new Date(item.createdAt).toISOString().split('T')[0] === date;
            });
        }

        setFilteredCustomers(filtered);
    };

    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await axios.get(`${BASE_URL}/api/customer/filtered-customers`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
    
                const customerData = response.data;
                const centers = ["All", ...new Set(customerData.map((item) => item.centreId?.centreId).filter(Boolean))];
    
                setCustomers(customerData);
                setCenterOptions(centers);
                // Apply initial filtering with current date
                filterData("All", selectedDate, customerData);
                // SSE Connection
                const customerEventSource = new EventSource(`${BASE_URL}/api/customer/sse`);
                
                customerEventSource.onmessage = (event) => {
                    try {
                        const newCustomer = JSON.parse(event.data).customer;
                        
                        if (newCustomer?.centreId && userCentreIds?.includes(newCustomer.centreId._id.toString())) {
                            setCustomers(prevCustomers => {
                                const updatedCustomers = [...prevCustomers];
                                if (!updatedCustomers.some(c => c._id === newCustomer._id)) {
                                    updatedCustomers.push(newCustomer);
                                }
                                filterData(selectedCenter, selectedDate, updatedCustomers);
                                return updatedCustomers;
                            });
                        }
                    } catch (error) {
                        console.error("Error parsing customer SSE data:", error);
                    }
                };
                customerEventSource.onerror = (error) => {
                    console.error("Customer SSE Error:", error);
                    customerEventSource.close();
                };
                // Cleanup EventSource on Unmount
                return () => {
                    customerEventSource.close();
                };
    
            } catch (error) {
                console.error("Error fetching customers:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCustomers();
    }, []);
    // Update when center changes
    const handleCenterChange = (center) => {
        setSelectedCenter(center);
        filterData(center, selectedDate);
        setIsDropdownOpen(false);
        setSearchQuery("");
    };
    // Update when date changes
    const handleDateChange = (e) => {
        const date = e.target.value;
        setSelectedDate(date);
        filterData(selectedCenter, date);
    };
    // Handle search input change
    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
    };
    // Toggle dropdown
    const toggleDropdown = () => {
        setIsDropdownOpen(!isDropdownOpen);
        if (!isDropdownOpen) {
            setSearchQuery("");
        }
    };
    // Click outside to close dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            const dropdown = document.getElementById("center-dropdown");
            if (dropdown && !dropdown.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    if (loading) return <Loader />;

    return (
        <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-13">
            <Toaster position="top-center" reverseOrder={false} />
            <NavbarMain />
            <NavbarRouting setSelectedSection={setSelectedSection} />

            <div className="flex flex-col md:flex-row justify-between mt-8 items-start md:items-center mb-5 gap-4">
                <div className="w-full md:w-auto">
                    <h3 className="mb-2 text-white">Select Date</h3>
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={handleDateChange}
                        className="w-full md:w-auto py-2 px-4 bg-[#1A1A1F] border border-gray-600 rounded-lg text-white"
                    />
                </div>

                <div className="w-full md:w-auto relative">
                    <h3 className="mb-2 text-white">Select Center</h3>
                    <div id="center-dropdown" className="relative">
                        <div 
                            className="flex items-center justify-between w-full md:w-52 py-2 px-4 bg-[#1A1A1F] text-white border border-gray-600 rounded-lg cursor-pointer"
                            onClick={toggleDropdown}
                        >
                            <span>{selectedCenter}</span>
                            <svg 
                                xmlns="http://www.w3.org/2000/svg" 
                                className="h-5 w-5 text-gray-400" 
                                viewBox="0 0 20 20" 
                                fill="currentColor"
                            >
                                <path 
                                    fillRule="evenodd" 
                                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" 
                                    clipRule="evenodd" 
                                />
                            </svg>
                        </div>
                        {isDropdownOpen && (
                            <div className="absolute z-50 mt-1 w-full md:w-52 max-h-60 overflow-auto bg-[#1A1A1F] border border-gray-700 rounded-lg shadow-lg">
                            
                                <div className="sticky top-0 bg-[#1A1A1F] p-2 border-b border-gray-700">
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Search centers..."
                                            value={searchQuery}
                                            onChange={handleSearchChange}
                                            className="w-full p-2 bg-[#262630] border border-gray-600 rounded text-white text-sm"
                                            autoFocus
                                        />
                                        <svg 
                                            xmlns="http://www.w3.org/2000/svg" 
                                            className="absolute right-2 top-2.5 h-4 w-4 text-gray-400" 
                                            fill="none" 
                                            viewBox="0 0 24 24" 
                                            stroke="currentColor"
                                        >
                                            <path 
                                                strokeLinecap="round" 
                                                strokeLinejoin="round" 
                                                strokeWidth={2} 
                                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
                                            />
                                        </svg>
                                    </div>
                                </div>
                                <div className="max-h-48 overflow-y-auto">
                                    {filteredCenterOptions.length > 0 ? (
                                        filteredCenterOptions.map((center, index) => (
                                            <div
                                                key={`${center}-${index}`}
                                                className="flex items-center px-4 py-2 cursor-pointer hover:bg-gray-700"
                                                onClick={() => handleCenterChange(center)}
                                            >
                                                <span className="flex-grow text-gray-300">{center}</span>
                                                {selectedCenter === center && (
                                                    /* Check Icon SVG */
                                                    <svg 
                                                        xmlns="http://www.w3.org/2000/svg" 
                                                        className="h-5 w-5 text-green-500" 
                                                        viewBox="0 0 20 20" 
                                                        fill="currentColor"
                                                    >
                                                        <path 
                                                            fillRule="evenodd" 
                                                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                                                            clipRule="evenodd" 
                                                        />
                                                    </svg>
                                                )}
                                            </div>
                                        ))
                                    ) : (
                                        <div className="px-4 py-2 text-gray-400">No centers found</div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            
            {/* Add a margin between filters and table */}
            <div className="mt-5"></div>
            
            <div className="overflow-x-auto text-white">
            <DataTable
                columns={columns}
                data={filteredCustomers?.map((item, index) => ({
                    srNo: index + 1,
                    issueId: item.name || "N/A",
                    issueDate: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A",
                    centerId: item.centreId?.centreId || "N/A",
                    issueDetail: item.remark || "N/A",
                    inTime: item.inTime ? new Date(item.inTime).toLocaleTimeString() : "N/A",
                    outTime: item.outTime ? new Date(item.outTime).toLocaleTimeString() : "N/A",
                    duration: item.duration || "N/A",
                    status: (
                        <h3 className="cursor-pointer w-full text-[#6F5FE7] flex justify-center items-center">
                            {item.status || "Pending"}
                        </h3>
                    ),
                    action: (
                        <button
                            className="bg-red-500 text-white px-4 py-1 rounded-md hover:bg-red-700"
                            onClick={() => handleCloseIssue(item._id)}
                            disabled={item.status === "All ok"}
                        >
                            Close
                        </button>
                    ),
                }))}
            />
            </div>
        </div>
    );
};
export default VissionIssueMaster;