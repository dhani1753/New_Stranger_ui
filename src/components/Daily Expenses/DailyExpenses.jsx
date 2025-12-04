import axios from "axios";
import React, { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import righttick from "../../assets/Images/tick.png";
import wrong_tick from "../../assets/Images/wrong_tick.png";
import NavbarRouting from "../dashboard/NavbarRouting";
import DataTable from "../DataTable";
import Loader from "../Loader";
import NavbarMain from "../NavbarMain";

// Helper function to get yesterday's date in YYYY-MM-DD format
const getYesterdayDate = () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return yesterday.toISOString().split("T")[0];
};

const DailyExpenses = () => {
  const [selectedSection, setSelectedSection] = useState("dashboard");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCenter, setSelectedCenter] = useState("All");
  const [selectedDate, setSelectedDate] = useState(getYesterdayDate()); // Set default to yesterday's date
  const [centerOptions, setCenterOptions] = useState(["All"]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const filteredCenterOptions = centerOptions.filter((center) =>
    center.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  // Main useEffect for data fetching
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Authentication token is missing.");
      setLoading(false);
      return;
    }

    const fetchExpenses = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${BASE_URL}/api/expense/by-date`, {
          headers: { Authorization: `Bearer ${token}` },
          params: { date: selectedDate },
        });

        const expenses = response.data;
        setData(expenses);

        const centers = [
          "All",
          ...new Set(
            expenses
              .flatMap((item) => item.centreIds?.map((c) => c.centreId) || [])
              .filter(Boolean)
          ),
        ];

        setCenterOptions(centers);
      } catch (error) {
        console.error("Error fetching expenses:", error);
        setError("Failed to fetch expenses.");
      } finally {
        setLoading(false);
      }
    };

    if (selectedDate) {
      fetchExpenses();
    }
  }, [selectedDate]); // This useEffect now depends only on selectedDate

  // Filter expenses based on selected center and search query
  const filteredExpenses = data.filter((exp) => {
    const isCenterMatch =
      selectedCenter === "All" ||
      exp.centreIds?.some((c) => c.centreId === selectedCenter);
    return isCenterMatch;
  });

  const handleCenterChange = (center) => {
    setSelectedCenter(center);
    setIsDropdownOpen(false);
    setSearchQuery("");
  };

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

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

  const handleVerifyClick = async (expenseId, currentStatus) => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Authentication token is missing.");
      return;
    }

    try {
      await axios.put(
        `${BASE_URL}/api/expense/${expenseId}`,
        { verified: !currentStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setData((prevData) =>
        prevData.map((expense) =>
          expense._id === expenseId
            ? { ...expense, verified: !currentStatus }
            : expense
        )
      );
    } catch (error) {
      console.error("Error updating expense status:", error);
      setError("Failed to update expense status.");
    }
  };

  const columns = [
    { label: "Sr no.", key: "srNo" },
    { label: "Center Id.", key: "centerid" },
    { label: "Expense Date", key: "expenseDate" },
    { label: "Amount", key: "amount" },
    { label: "Paid to Whom", key: "paidToWhom" },
    { label: "Expense Reason", key: "expenseReason" },
    { label: "Verified", key: "verified" },
  ];

  const paginatedData = filteredExpenses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (loading) return <Loader />;
  if (error) return <p className="text-red-500">{error}</p>;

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
                        <span className="flex-grow text-gray-300">
                          {center}
                        </span>
                        {selectedCenter === center && (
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
                    <div className="px-4 py-2 text-gray-400">
                      No centers found
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5"></div>

      <div className="overflow-x-auto text-white">
        <DataTable
          columns={columns}
          data={paginatedData.map((item, index) => ({
            srNo: (currentPage - 1) * itemsPerPage + index + 1,
            centerid: item.centreIds?.[0]?.centreId || "N/A",
            expenseDate: new Date(item.expenseDate).toLocaleString("en-IN", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              hour12: true,
            }),
            amount: item.amount,
            paidToWhom: item.paidTo,
            expenseReason: item.reason,
            verified: (
              <img
                src={item.verified ? righttick : wrong_tick}
                alt="Verified Status"
                className="w-6 h-6 mx-auto cursor-pointer"
                onClick={() => handleVerifyClick(item._id, item.verified)}
              />
            ),
          }))}
        />

        <div className="flex justify-between items-center mt-4 text-white">
          <div className="flex items-center space-x-2">
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-[#1A1A1F] border border-gray-600 rounded-lg px-2 py-1"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>items per page</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded-lg ${
                currentPage === 1
                  ? "bg-gray-700 cursor-not-allowed"
                  : "bg-[#1A1A1F] hover:bg-gray-700"
              }`}
            >
              Previous
            </button>

            <span>
              Page {currentPage} of{" "}
              {Math.ceil(filteredExpenses.length / itemsPerPage)}
            </span>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={
                currentPage === Math.ceil(filteredExpenses.length / itemsPerPage)
              }
              className={`px-3 py-1 rounded-lg ${
                currentPage === Math.ceil(filteredExpenses.length / itemsPerPage)
                  ? "bg-gray-700 cursor-not-allowed"
                  : "bg-[#1A1A1F] hover:bg-gray-700"
              }`}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyExpenses;