import axios from "axios";
import React, { useEffect, useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import NavbarRouting from "../dashboard/NavbarRouting";
import Loader from "../Loader";
import NavbarMain from "../NavbarMain";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { ArrowDownToLine } from "lucide-react";

// Define the custom sorting order for regions
const regionSortOrder = [
  "Navi Mumbai",
  "Mumbai",
  "Thane",
  "Kalyan Dombivali",
  "Vasai Virar",
  "Pune",
  "Pimpri Chinchwad",
  "Rest of Maharashtra",
  "Goa",
  "Bengaluru",
  "Karnataka",
  "Delhi",
  "Gujarat",
  "Rajasthan",
  "Uttarpradesh",
  "Uttrakhand",
  "Kerela",
  "Hydrabad",
];

const DailySummary = () => {
  const [summaries, setSummaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState(getYesterdayDate());
  const [monthFilter, setMonthFilter] = useState("");
  const [fromDate, setFromDate] = useState(getYesterdayDate());
  const [toDate, setToDate] = useState(getYesterdayDate());
  const [filterType, setFilterType] = useState("date"); // "date", "month", or "range"
  const BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [searchTerm, setSearchTerm] = useState("");

  // Format date as YYYY-MM-DD
  function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  // Format month as YYYY-MM
  function formatMonth(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
  }

  // Get yesterday's date as default
  function getYesterdayDate() {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return formatDate(yesterday);
  }

  // Get current month as default
  function getCurrentMonth() {
    return formatMonth(new Date());
  }

  const filteredSummaries = summaries.filter((summary) => {
    const search = searchTerm.toLowerCase();
    return (
      summary.centreId.centreId?.toString().toLowerCase().includes(search) ||
      summary.centreId.name?.toLowerCase().includes(search) ||
      summary.centreId.branchName?.toLowerCase().includes(search)
    );
  });

  const fetchDailySummaries = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setLoading(true);

    try {
      let url = `${BASE_URL}/api/daily-summary`;
      const params = new URLSearchParams();

      if (filterType === "date" && dateFilter) {
        params.append("date", dateFilter);
      } else if (filterType === "month" && monthFilter) {
        params.append("month", monthFilter);
      } else if (filterType === "range") {
        if (fromDate) {
          params.append("from", fromDate);
        }
        if (toDate) {
          params.append("to", toDate);
        }
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const apiData = response.data || [];

      // Create a Map for quick lookup of region sort order
      const regionOrderMap = new Map(
        regionSortOrder.map((region, index) => [region, index])
      );

      // Sort the data first by custom region order, then by centreId
      const sortedData = [...apiData].sort((a, b) => {
        const regionA = a.centreId?.regionName || "N/A";
        const regionB = b.centreId?.regionName || "N/A";

        const indexA = regionOrderMap.has(regionA)
          ? regionOrderMap.get(regionA)
          : Infinity;
        const indexB = regionOrderMap.has(regionB)
          ? regionOrderMap.get(regionB)
          : Infinity;

        if (indexA !== indexB) {
          return indexA - indexB;
        }
        
        // Secondary sort by centreId
        const idA = String(a.centreId.centreId);
        const idB = String(b.centreId.centreId);
        return idA.localeCompare(idB, undefined, {
          numeric: true,
          sensitivity: "base",
        });
      });

      setSummaries(sortedData);
    } catch (error) {
      if (error.response?.status === 404) {
        setSummaries([]);
      } else {
        toast.error("Error fetching daily summaries");
        console.error("Fetch Error:", error.response?.data || error);
      }
    } finally {
      setLoading(false);
    }
  };

  const downloadCentreReport = async (centreId) => {
    const token = localStorage.getItem("token");
    if (!token) return toast.error("Not authorized");

    try {
      let url = `${BASE_URL}/api/download-report?centreId=${centreId}`;
      if (filterType === "date" && dateFilter) {
        url += `&date=${dateFilter}`;
      } else if (filterType === "month" && monthFilter) {
        url += `&month=${monthFilter}`;
      } else if (filterType === "range") {
        if (fromDate) {
          url += `&from=${fromDate}`;
        }
        if (toDate) {
          url += `&to=${toDate}`;
        }
      }

      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "json",
      });

      const dataArr = response.data;
      if (!Array.isArray(dataArr) || dataArr.length === 0) {
        toast.error("No data found for this centre.");
        return;
      }

      const doc = new jsPDF("landscape");
      doc.setFontSize(18);
      doc.text("Daily Summary Report", 14, 22);

      const filterText = filterType === "date" 
        ? `Date: ${dateFilter}` 
        : filterType === "month" 
        ? `Month: ${monthFilter}` 
        : `Date Range: ${fromDate} to ${toDate}`;
      doc.setFontSize(12);
      doc.text(filterText, 14, 30);

      const tableColumn = [
        "Sr No.",
        "Date",
        "Centre ID",
        "Centre Name",
        "Area",
        "region",
        "Pay Criteria",
        "Net Revenue(Business)",
        "Customer Count",
        "Cash Bus.",
        "Online (Bus.)",
        "Online Com.",
        "Total Online",
        "Cash Com.",
        "Total PayCom",
        "Expenses",
      ];

      const formatCurrencyForPDF = (amount) => {
        return new Intl.NumberFormat("en-IN", {
          maximumFractionDigits: 0,
        }).format(amount);
      };

      const tableRows = dataArr.map((item, index) => {
        const netRevenue = (item.totalCash || 0) + (item.totalOnline || 0);
        return [
          index + 1,
          item.istDateString
            ? new Date(item.istDateString).toLocaleDateString("en-IN")
            : "N/A",
          item.centreId.centreId,
          item.centreId.name,
          item.centreId.branchName,
          item.centreId.regionName || "N/A",
          item.centreId.payCriteria,
          "Rs. " + formatCurrencyForPDF(netRevenue),
          item.customerCount || 0,
          "Rs. " + formatCurrencyForPDF(item.totalCash),
          "Rs. " + formatCurrencyForPDF(item.totalOnline),
          "Rs. " + formatCurrencyForPDF(item.totalOnlineCommission),
          "Rs. " + formatCurrencyForPDF(item.grandtotalonline),
          "Rs. " + formatCurrencyForPDF(item.totalCashCommission),
          "Rs. " + formatCurrencyForPDF(item.totalPayCom),
          "Rs. " + formatCurrencyForPDF(item.totalExpense),
        ];
      });

      const totals = dataArr.reduce(
        (acc, item) => {
          acc.totalCash += item.totalCash || 0;
          acc.totalOnline += item.totalOnline || 0;
          acc.totalCashCommission += item.totalCashCommission || 0;
          acc.totalOnlineCommission += item.totalOnlineCommission || 0;
          acc.grandtotalonline += item.grandtotalonline || 0;
          acc.totalPayCom += item.totalPayCom || 0;
          acc.totalExpense += item.totalExpense || 0;
          acc.totalCustomerCount += item.customerCount || 0;
          acc.totalRevenue += (item.totalCash || 0) + (item.totalOnline || 0);
          return acc;
        },
        {
          totalCash: 0,
          totalOnline: 0,
          totalCashCommission: 0,
          totalOnlineCommission: 0,
          grandtotalonline: 0,
          totalPayCom: 0,
          totalExpense: 0,
          totalCustomerCount: 0,
          totalRevenue: 0,
        }
      );

      tableRows.push([
        "",
        "",
        "",
        "",
        "",
        "", // Empty cell for Pay Criteria column
        "Total",
        "Rs. " + formatCurrencyForPDF(totals.totalRevenue),
        totals.totalCustomerCount,
        "Rs. " + formatCurrencyForPDF(totals.totalCash),
        "Rs. " + formatCurrencyForPDF(totals.totalOnline),
        "Rs. " + formatCurrencyForPDF(totals.totalOnlineCommission),
        "Rs. " + formatCurrencyForPDF(totals.grandtotalonline),
        "Rs. " + formatCurrencyForPDF(totals.totalCashCommission),
        "Rs. " + formatCurrencyForPDF(totals.totalPayCom),
        "Rs. " + formatCurrencyForPDF(totals.totalExpense),
      ]);

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 40,
        theme: "grid",
        styles: {
          fontSize: 8,
          cellPadding: 2,
          overflow: "linebreak",
        },
        headStyles: {
          fillColor: [111, 95, 231],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        footStyles: {
          fillColor: [50, 50, 50],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        didDrawCell: (data) => {
          if (data.section === "body" && data.column.index === 5) {
            const cellText = data.cell.text && data.cell.text[0];
            if (typeof cellText === "string") {
              const value = parseFloat(cellText.replace(/Rs\.|,/g, "").trim());
              if (!isNaN(value)) {
                if (value >= 0) {
                  data.doc.setTextColor(0, 180, 0);
                } else {
                  data.doc.setTextColor(255, 0, 0);
                }
              }
            }
          }
        },
      });

      const fileName = `Centre-Report-${
        dataArr[0].centreId.centreId
      }-${filterType === "date" ? dateFilter : filterType === "month" ? monthFilter : `${fromDate}-to-${toDate}`}.pdf`;
      doc.save(fileName);

      toast.success("Centre PDF report downloaded!");
    } catch (error) {
      toast.error("Error downloading centre report");
      console.error(error);
    }
  };

  useEffect(() => {
    if (filterType === "month" && !monthFilter) {
      setMonthFilter(getCurrentMonth());
    }
  }, [filterType]);

  useEffect(() => {
    if (
      (filterType === "date" && dateFilter) ||
      (filterType === "month" && monthFilter) ||
      (filterType === "range" && fromDate && toDate)
    ) {
      fetchDailySummaries();
    }
  }, [filterType, dateFilter, monthFilter, fromDate, toDate]);

  // Calculate totals for summary row
  const calculateTotals = () => {
    return summaries.reduce(
      (acc, summary) => {
        acc.totalCash += summary.totalCash || 0;
        acc.totalOnline += summary.totalOnline || 0;
        acc.totalCashCommission += summary.totalCashCommission || 0;
        acc.totalOnlineCommission += summary.totalOnlineCommission || 0;
        acc.grandtotalonline +=
          (summary.totalOnline || 0) + (summary.totalOnlineCommission || 0);
        acc.totalPayCom +=
          (summary.totalOnlineCommission || 0) +
          (summary.totalCashCommission || 0);
        acc.totalExpense += summary.totalExpense || 0;
        acc.totalCustomerCount += summary.customerCount || 0;
        acc.totalRevenue += (summary.totalCash || 0) + (summary.totalOnline || 0);
        return acc;
      },
      {
        totalCash: 0,
        totalOnline: 0,
        totalCashCommission: 0,
        totalOnlineCommission: 0,
        grandtotalonline: 0,
        totalPayCom: 0,
        totalExpense: 0,
        totalCustomerCount: 0,
        totalRevenue: 0,
      }
    );
  };

  // Format currency values
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Format currency for PDF (without rupee symbol to avoid encoding issues)
  const formatCurrencyForPDF = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Function to generate and download PDF
  const downloadPDF = () => {
    if (filteredSummaries.length === 0) {
      toast.error("No data to download");
      return;
    }

    try {
      const totals = calculateTotals();
      const doc = new jsPDF("landscape");

      // Add title and filter info
      doc.setFontSize(18);
      doc.text("Daily Summary Report", 14, 22);
      doc.setFontSize(12);
      const filterText = filterType === "date" 
        ? `Date: ${dateFilter}` 
        : filterType === "month" 
        ? `Month: ${monthFilter}` 
        : `Date Range: ${fromDate} to ${toDate}`;
      doc.text(filterText, 14, 30);

      // Prepare table data - Fixed column order to match display table
      const tableColumn = [
        "Sr No.",
        "Centre ID",
        "Centre Name",
        "Area",
        "region",
        "Pay Criteria",
        "Net Revenue(Business)",
        "Customer Count",
        "Cash Bus.",
        "Online (Bus.)",
        "Online Com.",
        "Total Online",
        "Cash Com.",
        "Total PayCom",
        "Expenses",
      ];

      const tableRows = filteredSummaries.map((summary, index) => {
        const netRevenue = (summary.totalCash || 0) + (summary.totalOnline || 0);

        return [
          index + 1,
          summary.centreId.centreId,
          summary.centreId.name,
          summary.centreId.branchName,
          summary.centreId.regionName || "N/A",
          summary.centreId.payCriteria,
          "Rs. " + formatCurrencyForPDF(netRevenue),
          summary.customerCount || 0,
          "Rs. " + formatCurrencyForPDF(summary.totalCash),
          "Rs. " + formatCurrencyForPDF(summary.totalOnline),
          "Rs. " + formatCurrencyForPDF(summary.totalOnlineCommission),
          "Rs. " + formatCurrencyForPDF(
            (summary.totalOnline || 0) + (summary.totalOnlineCommission || 0)
          ),
          "Rs. " + formatCurrencyForPDF(summary.totalCashCommission),
          "Rs. " + formatCurrencyForPDF(
            (summary.totalOnlineCommission || 0) +
              (summary.totalCashCommission || 0)
          ),
          "Rs. " + formatCurrencyForPDF(summary.totalExpense),
        ];
      });

      // Add total row
      tableRows.push([
        "",
        "",
        "",
        "",
        "",
        "Total",
        "Rs. " + formatCurrencyForPDF(totals.totalRevenue),
        totals.totalCustomerCount,
        "Rs. " + formatCurrencyForPDF(totals.totalCash),
        "Rs. " + formatCurrencyForPDF(totals.totalOnline),
        "Rs. " + formatCurrencyForPDF(totals.totalOnlineCommission),
        "Rs. " + formatCurrencyForPDF(totals.grandtotalonline),
        "Rs. " + formatCurrencyForPDF(totals.totalCashCommission),
        "Rs. " + formatCurrencyForPDF(totals.totalPayCom),
        "Rs. " + formatCurrencyForPDF(totals.totalExpense),
      ]);

      // Generate the table using autoTable
      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 40,
        theme: "grid",
        styles: {
          fontSize: 8,
          cellPadding: 2,
          overflow: "linebreak",
        },
        headStyles: {
          fillColor: [111, 95, 231], // #6F5FE7
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        footStyles: {
          fillColor: [50, 50, 50],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        didDrawCell: (data) => {
          if (data.section === "body" && data.column.index === 5) {
            const cellText = data.cell.text && data.cell.text[0];
            if (typeof cellText === "string") {
              const value = parseFloat(cellText.replace(/Rs\.|,/g, "").trim());
              if (!isNaN(value)) {
                if (value >= 0) {
                  data.doc.setTextColor(0, 180, 0);
                } else {
                  data.doc.setTextColor(255, 0, 0);
                }
              }
            }
          }
        },
      });

      // Save the PDF
      const fileName = filterType === "date"
        ? `Daily-Summary-${dateFilter}.pdf`
        : filterType === "month"
        ? `Monthly-Summary-${monthFilter}.pdf`
        : `Daily-Summary-${fromDate}-to-${toDate}.pdf`;
      doc.save(fileName);
      toast.success("PDF downloaded successfully");
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Error generating PDF");
    }
  };

  if (loading) return <Loader />;

  const totals = calculateTotals();

  return (
    <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-13 text-white">
      <Toaster position="top-center" reverseOrder={false} />
      <NavbarMain />
      <NavbarRouting />
      <div className="w-full mt-6 h-auto flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h1 className="text-2xl font-bold">Daily Summary</h1>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          {/* Search Bar */}
          <input
            type="text"
            placeholder="Search by Centre ID, Name, Branch"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="py-2 px-3 bg-[#1E1E24] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6F5FE7] w-full md:w-64"
          />

          {/* Filter Type Selection */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-semibold">Filter by:</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="py-2 px-3 bg-[#1E1E24] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6F5FE7]"
            >
              <option value="date">Date</option>
              <option value="month">Month</option>
              <option value="range">Date Range</option>
            </select>
          </div>

          {/* Date Filter */}
          {filterType === "date" && (
            <>
              <label htmlFor="dateFilter" className="text-sm font-semibold">
                Select Date:
              </label>
              <input
                type="date"
                id="dateFilter"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="py-2 px-3 bg-[#1E1E24] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6F5FE7]"
              />
            </>
          )}

          {/* Month Filter */}
          {filterType === "month" && (
            <>
              <label htmlFor="monthFilter" className="text-sm font-semibold">
                Select Month:
              </label>
              <input
                type="month"
                id="monthFilter"
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                className="py-2 px-3 bg-[#1E1E24] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6F5FE7]"
              />
            </>
          )}

          {/* Date Range Filter */}
          {filterType === "range" && (
            <>
              <div className="flex items-center gap-2">
                <label htmlFor="fromDate" className="text-sm font-semibold">
                  From:
                </label>
                <input
                  type="date"
                  id="fromDate"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="py-2 px-3 bg-[#1E1E24] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6F5FE7]"
                />
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="toDate" className="text-sm font-semibold">
                  To:
                </label>
                <input
                  type="date"
                  id="toDate"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="py-2 px-3 bg-[#1E1E24] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6F5FE7]"
                />
              </div>
            </>
          )}

          {/* Download PDF Button */}
          {filteredSummaries.length > 0 && (
            <button
              onClick={downloadPDF}
              className="flex items-center gap-2 py-2 px-4 bg-[#6F5FE7] text-white rounded-lg hover:bg-[#5A4DD0] transition duration-300"
            >
              <ArrowDownToLine size={16} />
              Download PDF
            </button>
          )}
        </div>
      </div>

      {filteredSummaries.length === 0 ? (
        <div className="mt-10 p-6 text-center bg-[#1E1E24] rounded-lg shadow-md text-gray-400">
          <p className="text-xl mb-2">
            No summary data available for{" "}
            {filterType === "date" ? dateFilter : filterType === "month" ? monthFilter : "the selected date range"}
          </p>
          <p>
            Try selecting a different {filterType === "range" ? "date range" : filterType} or check if data has been submitted
            for this {filterType === "range" ? "period" : filterType}.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto mt-6">
          <div style={{ maxHeight: "800px", overflowY: "auto" }}>
            <table className="w-full text-left border border-gray-600">
              <thead className="sticky top-0 z-10 bg-[#6F5FE7]">
                <tr className="text-center text-white">
                  <th className="py-3 px-4 border">Sr No.</th>
                  <th className="py-3 px-4 border">Centre ID</th>
                  <th className="py-3 px-4 border">Centre Name</th>
                  <th className="py-3 px-4 border">Area</th>
                  <th className="py-3 px-4 border">region</th>
                  <th className="py-3 px-4 border">Pay Criteria</th>
                  <th className="py-3 px-4 border">Net Revenue</th>
                  <th className="py-3 px-4 border">Cash Bus.</th>
                  <th className="py-3 px-4 border">Online (Bus.)</th>
                  <th className="py-3 px-4 border">Online Com.</th>
                  <th className="py-3 px-4 border">Total Online</th>
                  <th className="py-3 px-4 border">Cash Com.</th>
                  <th className="py-3 px-4 border">Total PayCom</th>
                  <th className="py-3 px-4 border">Expenses</th>
                  <th className="py-3 px-4 border">Customer Count</th>
                  <th className="py-3 px-4 border">Download Report</th>
                </tr>
              </thead>
              <tbody>
                {filteredSummaries.map((summary, index) => {
                  const netRevenue =
                    (summary.totalCash || 0) + (summary.totalOnline || 0);

                  return (
                    <tr
                      key={summary._id || summary.id}
                      className="border text-center border-gray-600"
                    >
                      <td className="py-3 px-4 border">{index + 1}</td>
                      <td className="py-3 px-4 border">
                        {summary.centreId.centreId?.toString().slice(0, 3)}
                      </td>
                      <td className="py-3 px-4 border">
                        {summary.centreId.name}
                      </td>
                      <td className="py-3 px-4 border">
                        {summary.centreId.branchName}
                      </td>
                      <td className="py-3 px-4 border">
                        {summary.centreId.regionName || "N/A"}
                      </td>
                      <td className="py-3 px-4 border">
                        <div
                          className={`py-1 px-2 rounded-xl ${
                            summary.centreId.payCriteria === "plus"
                              ? "bg-blue-500"
                              : "bg-emerald-400"
                          } text-white`}
                        >
                          {summary.centreId.payCriteria}
                        </div>
                      </td>
                      <td
                        className={`py-3 px-4 border ${
                          netRevenue >= 0 ? "text-green-400" : "text-red-400"
                        }`}
                      >
                        {formatCurrency(netRevenue)}
                      </td>
                      <td className="py-3 px-4 border">
                        {formatCurrency(summary.totalCash)}
                      </td>
                      <td className="py-3 px-4 border">
                        {formatCurrency(summary.totalOnline)}
                      </td>
                      <td className="py-2 px-3 border">
                        {formatCurrency(summary.totalOnlineCommission)}
                      </td>
                      <td className="py-2 px-3 border">
                        {formatCurrency(
                          (summary.totalOnline || 0) + (summary.totalOnlineCommission || 0)
                        )}
                      </td>
                      <td className="py-3 px-4 border">
                        {formatCurrency(summary.totalCashCommission)}
                      </td>
                      <td className="py-2 px-3 border">
                        {formatCurrency(
                          (summary.totalOnlineCommission || 0) +
                            (summary.totalCashCommission || 0)
                        )}
                      </td>
                      <td className="py-3 px-4 border">
                        {formatCurrency(summary.totalExpense)}
                      </td>
                      <td className="py-3 px-4 border">
                        {summary.customerCount || 0}
                      </td>
                      <td className="py-3 px-4 border">
                        <button
                          onClick={() => downloadCentreReport(summary.centreId._id)}
                          className="bg-[#6F5FE7] hover:bg-[#5A4DD0] text-white px-3 py-1 rounded transition"
                          title="Download Centre Report"
                        >
                          <ArrowDownToLine size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {/* Summary row with totals */}
                <tr className="border text-center border-gray-600 bg-gray-800 font-bold">
                  <td className="py-3 px-4 border" colSpan="6">
                    Total
                  </td>
                  <td
                    className={`py-3 px-4 border ${
                      totals.totalRevenue >= 0 ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {formatCurrency(totals.totalRevenue)}
                  </td>
                  <td className="py-3 px-4 border">
                    {formatCurrency(totals.totalCash)}
                  </td>
                  <td className="py-3 px-4 border">
                    {formatCurrency(totals.totalOnline)}
                  </td>
                  <td className="py-3 px-4 border">
                    {formatCurrency(totals.totalOnlineCommission)}
                  </td>
                  <td className="py-3 px-4 border">
                    {formatCurrency(totals.grandtotalonline)}
                  </td>
                  <td className="py-3 px-4 border">
                    {formatCurrency(totals.totalCashCommission)}
                  </td>
                  <td className="py-3 px-4 border">
                    {formatCurrency(totals.totalPayCom)}
                  </td>
                  <td className="py-3 px-4 border">
                    {formatCurrency(totals.totalExpense)}
                  </td>
                  <td className="py-3 px-4 border">
                    {totals.totalCustomerCount}
                  </td>
                  <td className="py-3 px-4 border"></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DailySummary;
