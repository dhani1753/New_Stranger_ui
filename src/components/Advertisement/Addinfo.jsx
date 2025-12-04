import React, { useEffect, useState } from "react";
import axios from "axios";
import { Toaster } from "react-hot-toast";
import { FiChevronLeft, FiChevronRight, FiDownload } from "react-icons/fi";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import NavbarMain from "../NavbarMain";
import NavbarRouting from "../dashboard/NavbarRouting";
import Loader from "../Loader";
import DataTable from "../DataTable";

const Advertisement = () => {
    const today = new Date().toISOString().split('T')[0];
    const BASE_URL = import.meta.env.VITE_API_BASE_URL;

    const [selectedSection, setSelectedSection] = useState("dashboard");
    const [selectedDate, setSelectedDate] = useState(today);
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [windowWidth, setWindowWidth] = useState(window.innerWidth);
    const [comesFromFilter, setComesFromFilter] = useState("All");

    const minDate = "2025-05-14";

    useEffect(() => {
        const handleResize = () => {
            setWindowWidth(window.innerWidth);
            setItemsPerPage(window.innerWidth < 640 ? 5 : 10);
        };
        window.addEventListener("resize", handleResize);
        handleResize();
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const token = localStorage.getItem("token");
            if (!token) {
                setError("Authentication token is missing.");
                setLoading(false);
                return;
            }

            try {
                const res = await axios.get(`${BASE_URL}/api/customer/by-date?date=${selectedDate}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setData(res.data.customers || []);
                // console.log("Fetched data:", res.data.customers);
                setCurrentPage(1);
                setError(null);
            } catch (err) {
                console.error(err);
                setError(err.response?.data?.message || "Failed to load data.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [selectedDate]);

    const handleDateChange = (e) => setSelectedDate(e.target.value);

    const uniqueComesFromOptions = ["All", ...Array.from(new Set(data.map(item => item.customerComeFrom).filter(Boolean)))];

    const filteredData = data.filter((item) => {
        const search = searchQuery.toLowerCase();
        const matchesSearch =
            item.name?.toLowerCase().includes(search) ||
            item.customerComeFrom?.toLowerCase().includes(search) ||
            (typeof item.centreId === "string" ? item.centreId.toLowerCase().includes(search) : false);

        const matchesComesFrom =
            comesFromFilter === "All" || item.customerComeFrom === comesFromFilter;

        return matchesSearch && matchesComesFrom;
    });

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);

    const handlePageChange = (page) => setCurrentPage(page);

    const columns = [
        { label: "Sr no.", key: "srNo" },
        { label: "Customer Name", key: "customerName" },
        { label: "Phone Number", key: "phoneNumber" },
        { label: "Centre ID", key: "centreId" },
        { label: "Centre Name", key: "centreName" },
        { label: "Comes From", key: "comesFrom" },
    ];

    const visibleData = currentItems.map((item, idx) => {
        const centreId = typeof item.centreId === "object" && item.centreId !== null
            ? item.centreId.centreId || item.centreId._id || "N/A"
            : item.centreId || "N/A";

        const centreName = typeof item.centreId === "object" && item.centreId !== null
            ? item.centreId.name || "N/A"
            : item.name || "N/A";

        return {
            srNo: indexOfFirstItem + idx + 1,
            customerName: item.name || "N/A",
            phoneNumber: item.number || "N/A",
            centreId,
            centreName,
            comesFrom: item.customerComeFrom || "N/A",
        };
    });

    // PDF Download Function
    const handleDownloadPDF = () => {
        const doc = new jsPDF();
        
        // Add title
        doc.setFontSize(18);
        doc.text("Customer Advertisement Report", 14, 22);
        
        // Add filters info
        doc.setFontSize(12);
        doc.text(`Date: ${selectedDate}`, 14, 35);
        doc.text(`Filter: ${comesFromFilter}`, 14, 45);
        doc.text(`Total Records: ${filteredData.length}`, 14, 55);
        
        // Prepare data for PDF table - using ALL filtered data, not just current page
        const pdfData = filteredData.map((item, idx) => {
            const centreId = typeof item.centreId === "object" && item.centreId !== null
                ? item.centreId.centreId || item.centreId._id || "N/A"
                : item.centreId || "N/A";

            const centreName = typeof item.centreId === "object" && item.centreId !== null
                ? item.centreId.name || "N/A"
                : item.name || "N/A";

            return [
                idx + 1, // Sr no.
                item.name || "N/A", // Customer Name
                item.number || "N/A", // Phone Number
                centreId, // Centre ID
                centreName, // Centre Name
                item.customerComeFrom || "N/A", // Comes From
            ];
        });

        // Add table
        autoTable(doc, {
            head: [["Sr No.", "Customer Name", "Phone Number", "Centre ID", "Centre Name", "Comes From"]],
            body: pdfData,
            startY: 65,
            styles: {
                fontSize: 8,
                cellPadding: 3,
            },
            headStyles: {
                fillColor: [111, 95, 231], // Purple color matching your UI
                textColor: [255, 255, 255],
                fontStyle: 'bold',
            },
            alternateRowStyles: {
                fillColor: [245, 245, 245],
            },
            margin: { top: 65 },
        });

        // Generate filename
        const filterText = comesFromFilter === "All" ? "All" : comesFromFilter;
        const filename = `customer-report-${selectedDate}-${filterText}.pdf`;
        
        // Save the PDF
        doc.save(filename);
    };

    if (loading) return <Loader />;
    if (error) return <p className="text-red-500 text-center mt-4">{error}</p>;

    return (
        <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-4 md:px-8 lg:px-13">
            <Toaster position="top-center" reverseOrder={false} />
            <NavbarMain />
            <NavbarRouting setSelectedSection={setSelectedSection} />

            <div className="flex flex-wrap gap-4 mt-5 mb-5">
                <input
                    type="date"
                    value={selectedDate}
                    onChange={handleDateChange}
                    min={minDate}
                    onKeyDown={(e) => e.preventDefault()}
                    className="border bg-zinc-800 border-gray-500 p-2 text-white rounded-lg"
                />

                <select
                    value={comesFromFilter}
                    onChange={(e) => setComesFromFilter(e.target.value)}
                    className="border bg-zinc-800 border-gray-500 p-2 text-white rounded-lg"
                >
                    {uniqueComesFromOptions.map((option, index) => (
                        <option key={index} value={option}>
                            {option}
                        </option>
                    ))}
                </select>

                {/* PDF Download Button */}
                <button
                    onClick={handleDownloadPDF}
                    disabled={filteredData.length === 0}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                        filteredData.length === 0 
                            ? 'bg-gray-600 cursor-not-allowed text-gray-400' 
                            : 'border bg-zinc-800 border-gray-500 p-2 text-white rounded-lg'
                    }`}
                >
                    <FiDownload className="w-4 h-4" />
                    Download PDF
                </button>
            </div>

            <div className="overflow-x-auto text-white">
                <DataTable columns={columns} data={visibleData} />
            </div>

            {filteredData.length > 0 && (
                <div className="flex flex-wrap items-center justify-between mt-6 mb-4 text-white">
                    <p className="mb-2 sm:mb-0">
                        Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredData.length)} of {filteredData.length} entries
                    </p>

                    <div className="flex items-center space-x-2">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={`flex items-center p-2 rounded-md ${currentPage === 1 ? 'bg-gray-700 cursor-not-allowed' : 'bg-[#6F5FE7] hover:bg-[#5A4DD3]'}`}
                        >
                            <FiChevronLeft />
                        </button>

                        <div className="hidden sm:flex space-x-1">
                            {Array.from({ length: totalPages }, (_, i) => i + 1)
                                .filter(page => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1)
                                .map((page, index, arr) => {
                                    if (index > 0 && arr[index - 1] !== page - 1) {
                                        return (
                                            <React.Fragment key={`ellipsis-${page}`}>
                                                <span className="px-2">...</span>
                                                <button
                                                    onClick={() => handlePageChange(page)}
                                                    className={`w-8 h-8 flex items-center justify-center rounded-md ${currentPage === page ? 'bg-[#6F5FE7]' : 'bg-gray-700 hover:bg-gray-600'}`}
                                                >
                                                    {page}
                                                </button>
                                            </React.Fragment>
                                        );
                                    }
                                    return (
                                        <button
                                            key={page}
                                            onClick={() => handlePageChange(page)}
                                            className={`w-8 h-8 flex items-center justify-center rounded-md ${currentPage === page ? 'bg-[#6F5FE7]' : 'bg-gray-700 hover:bg-gray-600'}`}
                                        >
                                            {page}
                                        </button>
                                    );
                                })}
                        </div>

                        <span className="sm:hidden">{currentPage} / {totalPages}</span>

                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className={`flex items-center p-2 rounded-md ${currentPage === totalPages ? 'bg-gray-700 cursor-not-allowed' : 'bg-[#6F5FE7] hover:bg-[#5A4DD3]'}`}
                        >
                            <FiChevronRight />
                        </button>
                    </div>

                    <div className="mt-2 sm:mt-0">
                        <select
                            value={itemsPerPage}
                            onChange={(e) => {
                                setItemsPerPage(Number(e.target.value));
                                setCurrentPage(1);
                            }}
                            className="bg-zinc-800 border border-gray-500 text-white p-2 rounded-lg"
                        >
                            <option value={5}>5 per page</option>
                            <option value={10}>10 per page</option>
                            <option value={25}>25 per page</option>
                            <option value={50}>50 per page</option>
                        </select>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Advertisement;