import axios from "axios";
import React, { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import Loader from "../Loader";
import DataTable from "../DataTable";
import NavbarMain from "../NavbarMain";
import NavbarRouting from "../dashboard/NavbarRouting";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const LatestCashCollectionList = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [windowWidth, setWindowWidth] = useState(window.innerWidth);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [centerFilter, setCenterFilter] = useState("");

    const BASE_URL = import.meta.env.VITE_API_BASE_URL;

    // Download XLS adjusted for cash collection data
    const handleDownloadXLS = () => {
        const uniqueRegions = Array.from(
            new Set(data.map(item => item.regionId?.name || ""))
        ).sort();

        let serial = 1;
        const groupedRows = [];

        uniqueRegions.forEach(region => {
            const regionData = data.filter(item => (item.regionId?.name || "") === region);

            regionData.forEach(item => {
                groupedRows.push({
                    "Sr No.": serial++,
                    "Region": region,
                    "Branch": item.branchId?.name || "",
                    "Centre Name": item.centreId?.name || "",
                    "Center ID": item.centreId?.centreId || "",
                    "Amount": item.amountReceived || "",
                    "Amount Receiving Date": item.amountReceivingDate ? new Date(item.amountReceivingDate).toLocaleDateString() : "",
                    "Collected By": item.userId?.name || "",
                    //   "Collected By Email": item.userId?.email || ""
                });
            });

            groupedRows.push({});
        });

        const worksheet = XLSX.utils.json_to_sheet(groupedRows);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Latest Cash Collection");

        const xlsBuffer = XLSX.write(workbook, { bookType: "xls", type: "array" });
        saveAs(
            new Blob([xlsBuffer], { type: "application/octet-stream" }),
            "LatestCashCollection_Grouped.xls"
        );
    };

    useEffect(() => {
        const handleResize = () => {
            setWindowWidth(window.innerWidth);
            if (window.innerWidth < 640) setItemsPerPage(5);
            else setItemsPerPage(10);
        };
        window.addEventListener("resize", handleResize);
        handleResize();
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // Fetch latest cash collection data from new API
    useEffect(() => {
        const fetchCashCollection = async () => {
            setLoading(true);
            try {
                const token = localStorage.getItem("token");
                const response = await axios.get(
                    `${BASE_URL}/api/cash-collection/cash-collection/latest/all`,
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );
                if (response.status === 200 && response.data?.data) {
                    setData(response.data.data);
                } else {
                    setError("Unexpected API response format.");
                }
                // console.log("Fetched Cash Collection Data:", response.data);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to fetch cash collection data.");
            } finally {
                setLoading(false);
            }
        };
        fetchCashCollection();
    }, []);

    // Columns to display for latest cash collection
    const columns = [
        { label: "Sr No.", key: "srNo" },
        { label: "Region", key: "region" },
        { label: "Branch", key: "branch" },
        { label: "Centre Name", key: "centreName" },
        { label: "Centre ID", key: "centreId" },
        { label: "Amount", key: "amount" },
        { label: "Amount Receiving Date", key: "amountReceivingDate" },
        { label: "Collected By", key: "collectedBy" }
    ];

    // Filter based on search query
    const filteredData = data.filter(item => {
        const searchValue = searchQuery.toLowerCase();
        const centerName = item.centreId?.name?.toLowerCase() || "";
        const centreId = item.centreId?.centreId?.toLowerCase() || "";
        const itemDate = item.amountReceivingDate ? new Date(item.amountReceivingDate) : null;
        const start = startDate ? new Date(startDate) : null;
        const end = endDate ? new Date(endDate) : null;

        // Checked search query matching for region, branch, or center name/id
        const matchesSearch =
            item.regionId?.name?.toLowerCase().includes(searchValue) ||
            item.branchId?.name?.toLowerCase().includes(searchValue) ||
            centerName.includes(searchValue) ||
            centreId.includes(searchValue);

        // Center-wise filter applied if set
        const matchesCenterFilter =
            centerFilter === "" || centerName.includes(centerFilter.toLowerCase());

        // Date range filter applied if both dates provided
        const matchesDateRange =
            (!start || (itemDate && itemDate >= start)) &&
            (!end || (itemDate && itemDate <= end));

        return matchesSearch && matchesCenterFilter && matchesDateRange;
    });


    // Pagination calculations
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);

    const handlePageChange = (page) => setCurrentPage(page);

    if (loading) return <Loader />;
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-4 md:px-8 lg:px-14">
            <Toaster position="top-center" reverseOrder={false} />
            <NavbarMain />
            <NavbarRouting />

            <div className="flex flex-wrap gap-4 mt-5 mb-5">
                <input
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="border bg-zinc-800 border-gray-500 p-2 text-white rounded-lg"
                    placeholder="Start Date"
                />
                <input
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="border bg-zinc-800 border-gray-500 p-2 text-white rounded-lg"
                    placeholder="End Date"
                />
                {/* <input
    type="text"
    value={centerFilter}
    onChange={e => setCenterFilter(e.target.value)}
    className="border bg-zinc-800 border-gray-500 p-2 text-white rounded-lg"
    placeholder="Filter by center..."
  /> */}
                <input
                    type="text"
                    placeholder="Search centre..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="border bg-zinc-800 border-gray-500 p-2 text-white rounded-lg w-full sm:w-1/2 md:w-1/3"
                />
            </div>


            <button
                onClick={handleDownloadXLS}
                className="bg-[#6F5FE7] hover:bg-[#5A4DD3] text-white px-4 py-2 rounded-md mb-4"
            >
                Download XLS
            </button>

            <div className="overflow-x-auto text-white">
                <DataTable
                    columns={columns}
                    data={currentItems.map((item, index) => ({
                        srNo: indexOfFirstItem + index + 1,
                        region: item.regionId?.name || "N/A",
                        branch: item.branchId?.name || "N/A",
                        centreName: item.centreId?.name || "N/A",
                        centreId: item.centreId?.centreId || "N/A",
                        amount: item.amountReceived ?? 0,
                        amountReceivingDate: item.amountReceivingDate
                            ? new Date(item.amountReceivingDate).toLocaleDateString()
                            : "N/A",
                        collectedBy: item.userId?.name || "N/A"
                    }))}
                />
            </div>

            {filteredData.length > 0 && (
                <div className="flex flex-wrap items-center justify-between mt-6 mb-4 text-white">
                    <p>
                        Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredData.length)} of{" "}
                        {filteredData.length} entries
                    </p>

                    <div className="flex items-center space-x-2">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={`p-2 rounded-md ${currentPage === 1 ? "bg-gray-700 cursor-not-allowed" : "bg-[#6F5FE7] hover:bg-[#5A4DD3]"
                                }`}
                        >
                            <FiChevronLeft />
                        </button>

                        <span>
                            {currentPage} / {totalPages}
                        </span>

                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className={`p-2 rounded-md ${currentPage === totalPages ? "bg-gray-700 cursor-not-allowed" : "bg-[#6F5FE7] hover:bg-[#5A4DD3]"
                                }`}
                        >
                            <FiChevronRight />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LatestCashCollectionList;
