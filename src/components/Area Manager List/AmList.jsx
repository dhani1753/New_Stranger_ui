import { useEffect, useState } from "react";
import axios from "axios";
import DataTable from "../DataTable";
import { Toaster, toast } from "react-hot-toast";
import NavbarMain from "../NavbarMain";
import NavbarRouting from "../dashboard/NavbarRouting";

const ArmUserTable = () => {
  const [userData, setUserData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [cashData, setCashData] = useState(null);
  const [expenseData, setExpenseData] = useState(null);
  const [showPanel, setShowPanel] = useState(false);
  const [showExpensePanel, setShowExpensePanel] = useState(false);
  const [selectedUserName, setSelectedUserName] = useState("");
  const [centreIdFilter, setCentreIdFilter] = useState("");
  const [expenseRegionFilter, setExpenseRegionFilter] = useState("");
  const [nameFilter, setNameFilter] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const [actionLoading, setActionLoading] = useState({});
  // NEW: Date range states for cash modal
  const [cashStartDate, setCashStartDate] = useState("");
  const [cashEndDate, setCashEndDate] = useState("");
  // NEW: Date range states for expense modal
  const [expenseStartDate, setExpenseStartDate] = useState("");
  const [expenseEndDate, setExpenseEndDate] = useState("");

  const BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const fetchUsers = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Authentication token is missing.");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(`${BASE_URL}/api/users/arm`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const formattedData = response.data.map((user) => ({
          ...user,
          regions: user.regionIds?.map((r) => r.name).join(", ") || "N/A",
        }));

        setUserData(formattedData);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch user data.");
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleViewClick = async (userId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${BASE_URL}/api/cash-collection/user/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const user = userData.find((u) => u._id === userId);
      setSelectedUserName(user?.name || "");
      setCashData(response.data);
      setSelectedUser(userId);
      setShowPanel(true);
      setShowExpensePanel(false);
      // Reset filters when open
      setCentreIdFilter("");
      setCashStartDate("");
      setCashEndDate("");
    } catch (err) {
      console.error("Failed to fetch user cash data", err);
    }
  };

  const handleViewExpenseClick = async (userId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${BASE_URL}/api/areaExpense/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const user = userData.find((u) => u._id === userId);
      setSelectedUserName(user?.name || "");
      setExpenseData(response.data);
      setSelectedUser(userId);
      setShowExpensePanel(true);
      setShowPanel(false);
      // Reset filters when open
      setExpenseRegionFilter("");
      setExpenseStartDate("");
      setExpenseEndDate("");
    } catch (err) {
      console.error("Failed to fetch user expense data", err);
    }
  };

  const handleVerifyExpense = async (expenseId) => {
    setActionLoading(prev => ({ ...prev, [expenseId]: true }));

    try {
      const token = localStorage.getItem("token");

      await axios.patch(`${BASE_URL}/api/areaExpense/${expenseId}/approve`,
        { verified: true },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Refresh expense data
      if (selectedUser) {
        const response = await axios.get(`${BASE_URL}/api/areaExpense/${selectedUser}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setExpenseData(response.data);
      }

      // Refresh user data to update cash in hand
      const userResponse = await axios.get(`${BASE_URL}/api/users/arm`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const formattedData = userResponse.data.map((user) => ({
        ...user,
        regions: user.regionIds?.map((r) => r.name).join(", ") || "N/A",
      }));

      setUserData(formattedData);

      toast.success("Expense verified successfully!");
    } catch (err) {
      console.error("Failed to verify expense", err);
      toast.error("Failed to verify expense");
    } finally {
      setActionLoading(prev => ({ ...prev, [expenseId]: false }));
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = String(date.getFullYear()).slice(-2);
    return `${day}/${month}/${year}`;
  };

  const columns = [
    { label: "Name", key: "name" },
    { label: "Regions", key: "regions" },
    { label: "Role", key: "role" },
    { label: "Cash In Hand ( ₹ )", key: "cashInHand" },
    {
      label: "View Collection",
      key: "action",
      render: (user) => (
        <button
          onClick={() => handleViewClick(user._id)}
          className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          View
        </button>
      ),
    },
    {
      label: "View Expenses",
      key: "action",
      render: (user) => (
        <button
          onClick={() => handleViewExpenseClick(user._id)}
          className="px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700"
        >
          View Expenses
        </button>
      ),
    },
  ];

  const getUniqueCentreIds = () => {
    if (!cashData?.cashCollectionHistory) return [];
    const centreIds = cashData.cashCollectionHistory
      .map((entry) => entry.centreId?.centreId)
      .filter(Boolean);
    return [...new Set(centreIds)];
  };

  const getUniqueRegionNames = () => {
    if (!expenseData) return [];
    const regionNames = expenseData
      .map((expense) => expense.regionIds?.map(r => r.name))
      .flat()
      .filter(Boolean);
    return [...new Set(regionNames)];
  };

  const getStatusBadge = (expense) => {
    if (expense.verified) {
      return <span className="px-2 py-1 bg-green-600 text-white text-xs rounded">Verified</span>;
    }
    if (expense.approvedByHeadOffice) {
      return <span className="px-2 py-1 bg-blue-600 text-white text-xs rounded">HO Approved</span>;
    }
    if (expense.approvedByRegionalManager) {
      return <span className="px-2 py-1 bg-yellow-600 text-white text-xs rounded">RM Approved</span>;
    }
    return <span className="px-2 py-1 bg-red-600 text-white text-xs rounded">Pending</span>;
  };

  const getVerifyButton = (expense) => {
    const isLoading = actionLoading[expense._id];

    if (expense.verified) {
      return <span className="text-green-500">✓ Verified</span>;
    }

    return (
      <button
        onClick={() => handleVerifyExpense(expense._id)}
        disabled={isLoading}
        className="p-1 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
        title="Verify"
      >
        {isLoading ? (
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        ) : (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
          </svg>
        )}
      </button>
    );
  };

  const filteredData = [...userData]
    .filter((user) =>
      user.name.toLowerCase().includes(nameFilter.toLowerCase())
    )
    .sort((a, b) => {
      if (sortOrder === "asc") return a.cashInHand - b.cashInHand;
      if (sortOrder === "desc") return b.cashInHand - a.cashInHand;
      return 0;
    });

  // --- Cash panel: Filter by centre and date
  // --- Cash panel: Filter by centre and date with full Date comparison
  const filteredCashHistory = cashData?.cashCollectionHistory
    ? cashData.cashCollectionHistory
      .reverse()
      .filter(entry => {
        const matchesCentre = centreIdFilter
          ? entry.centreId?.centreId === centreIdFilter
          : true;

        if (!entry.amountReceivingDate) return matchesCentre;

        const entryDate = new Date(entry.amountReceivingDate);
        // Set time to start of the day for entryDate for fair comparison
        entryDate.setHours(0, 0, 0, 0);

        const startDateObj = cashStartDate ? new Date(cashStartDate) : null;
        if (startDateObj) startDateObj.setHours(0, 0, 0, 0);

        const endDateObj = cashEndDate ? new Date(cashEndDate) : null;
        if (endDateObj) endDateObj.setHours(23, 59, 59, 999);

        const afterStart = startDateObj ? entryDate >= startDateObj : true;
        const beforeEnd = endDateObj ? entryDate <= endDateObj : true;

        return matchesCentre && afterStart && beforeEnd;
      })
    : [];

  // --- Expense panel: Filter by region and date with full Date comparison
  const filteredExpenseData = expenseData
    ? expenseData
      .filter(expense => {
        const matchesRegion = expenseRegionFilter
          ? expense.regionIds?.some(r => r.name === expenseRegionFilter)
          : true;

        if (!expense.expenseDate) return matchesRegion;

        const expenseDate = new Date(expense.expenseDate);
        expenseDate.setHours(0, 0, 0, 0);

        const startDateObj = expenseStartDate ? new Date(expenseStartDate) : null;
        if (startDateObj) startDateObj.setHours(0, 0, 0, 0);

        const endDateObj = expenseEndDate ? new Date(expenseEndDate) : null;
        if (endDateObj) endDateObj.setHours(23, 59, 59, 999);

        const afterStart = startDateObj ? expenseDate >= startDateObj : true;
        const beforeEnd = endDateObj ? expenseDate <= endDateObj : true;

        return matchesRegion && afterStart && beforeEnd;
      })
      .reverse()
    : [];
  const filteredTotalCollectedAmount = filteredCashHistory.reduce(
    (sum, entry) => sum + (entry.amountReceived || 0),
    0
  );


  const totalExpenseAmount = filteredExpenseData.reduce((sum, expense) => sum + (expense.amount || 0), 0);

  if (loading) return <p className="text-white p-4">Loading...</p>;
  if (error) return <p className="text-red-500 p-4">{error}</p>;

  return (
    <div className="w-full min-h-screen bg-[#0D0D11] text-white">
      <NavbarMain />
      <NavbarRouting />
      <Toaster position="top-center" reverseOrder={false} />

      <div className="p-6">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-4">
          <select
            value={nameFilter}
            onChange={(e) => setNameFilter(e.target.value)}
            className="px-4 py-2 rounded-md bg-[#1A1A1F] border border-gray-600 text-white w-64"
          >
            <option value="">All Names</option>
            {[...new Set(userData.map((user) => user.name))].map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="px-4 py-2 rounded-md bg-[#1A1A1F] border border-gray-600 text-white"
          >
            <option value="">Sort by Amount</option>
            <option value="asc">Lowest Amount</option>
            <option value="desc">Highest Amount</option>
          </select>
        </div>

        {/* Table */}
        <div className="h-[650px] overflow-y-auto">
          <DataTable columns={columns} data={filteredData} />
        </div>
      </div>

      {/* Cash Collection Modal */}
      {showPanel && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex justify-center items-center z-50">
          <div className="bg-[#1A1A1F] p-6 rounded-xl max-w-6xl w-full h-[80vh] relative flex flex-col">
            <button
              onClick={() => setShowPanel(false)}
              className="absolute top-4 right-4 text-white text-2xl hover:text-red-400"
            >
              ✕
            </button>

            <div className="flex flex-wrap items-center justify-between gap-4 border border-[#2E2E3A] p-4 rounded-4xl mb-4">
              {selectedUserName && (
                <h3 className="text-white font-bold text-lg">
                  Area Manager - {selectedUserName} - Cash Collections
                </h3>
              )}

              <p className="text-white font-medium">
                Total Collected Amount: ₹{" "}
                <span className="text-green-400">
                  {filteredTotalCollectedAmount?.toLocaleString() || "0"}
                </span>
              </p>

              {/* --- Date and centre filters --- */}
              <div className="flex items-center gap-2 flex-wrap">
                <label className="text-white">From:</label>
                <input
                  type="date"
                  value={cashStartDate}
                  onChange={e => setCashStartDate(e.target.value)}
                  className="px-2 py-1 rounded border border-gray-600 bg-[#1A1A1F] text-white"
                  max={cashEndDate || undefined}
                />
                <label className="text-white">To:</label>
                <input
                  type="date"
                  value={cashEndDate}
                  onChange={e => setCashEndDate(e.target.value)}
                  className="px-2 py-1 rounded border border-gray-600 bg-[#1A1A1F] text-white"
                  min={cashStartDate || undefined}
                />
                <select
                  id="centreFilter"
                  value={centreIdFilter}
                  onChange={(e) => setCentreIdFilter(e.target.value)}
                  className="px-3 py-1 rounded border border-gray-600 bg-[#1A1A1F] text-white w-52"
                >
                  <option value="">All Centres</option>
                  {getUniqueCentreIds().map((id) => (
                    <option key={id} value={id}>
                      {id}
                    </option>
                  ))}
                </select>
                <button
                  className="ml-4 px-3 py-1 bg-red-600 rounded hover:bg-red-700 text-white"
                  onClick={() => {
                    setCentreIdFilter("");
                    setCashStartDate("");
                    setCashEndDate("");
                  }}
                >
                  Clear Filters
                </button>
              </div>
            </div>

            {filteredCashHistory.length > 0 ? (
              <div className="flex-1 overflow-auto rounded-md border border-[#2E2E3A]">
                <table className="min-w-full table-auto text-sm">
                  <thead className="bg-[#6F5FE7] sticky top-0 z-10 text-white">
                    <tr>
                      <th className="px-4 py-2 border border-[#2E2E3A] text-left">Centre ID</th>
                      <th className="px-4 py-2 border border-[#2E2E3A] text-left">Centre Name</th>
                      <th className="px-4 py-2 border border-[#2E2E3A] text-left">Branch Name</th>
                      <th className="px-4 py-2 border border-[#2E2E3A] text-left">Amount (In Rupees)</th>
                      <th className="px-4 py-2 border border-[#2E2E3A] text-left">Collection Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCashHistory.map((entry) => (
                      <tr key={entry._id} className="hover:bg-[#2E2E3A]">
                        <td className="px-4 py-2 border border-[#2E2E3A]">
                          {entry.centreId?.centreId || "N/A"}
                        </td>
                        <td className="px-4 py-2 border border-[#2E2E3A]">
                          {entry.centreId?.name || "N/A"}
                        </td>
                        <td className="px-4 py-2 border border-[#2E2E3A]">
                          {entry.centreId?.branchName || "N/A"}
                        </td>
                        <td className="px-4 py-2 border border-[#2E2E3A]">
                          {entry.amountReceived?.toLocaleString() || 0}
                        </td>
                        <td className="px-4 py-2 border border-[#2E2E3A]">
                          {formatDate(entry.amountReceivingDate) || "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-white">No cash collection data available.</p>
            )}
          </div>
        </div>
      )}

      {/* Expense Modal */}
      {showExpensePanel && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex justify-center items-center z-50">
          <div className="bg-[#1A1A1F] p-6 rounded-xl max-w-6xl w-full h-[80vh] relative flex flex-col">
            <button
              onClick={() => setShowExpensePanel(false)}
              className="absolute top-4 right-4 text-white text-2xl hover:text-red-400"
            >
              ✕
            </button>

            <div className="flex flex-wrap items-center justify-between gap-4 border border-[#2E2E3A] p-4 rounded-4xl mb-4">
              {selectedUserName && (
                <h3 className="text-white font-bold text-lg">
                  Area Manager - {selectedUserName} - Expenses
                </h3>
              )}

              <p className="text-white font-medium">
                Total Expense Amount: ₹{" "}
                <span className="text-red-400">
                  {totalExpenseAmount?.toLocaleString() || "0"}
                </span>
              </p>

              <div className="flex items-center gap-2 flex-wrap">
                <label className="text-white">From:</label>
                <input
                  type="date"
                  value={expenseStartDate}
                  onChange={e => setExpenseStartDate(e.target.value)}
                  className="px-2 py-1 rounded border border-gray-600 bg-[#1A1A1F] text-white"
                  max={expenseEndDate || undefined}
                />
                <label className="text-white">To:</label>
                <input
                  type="date"
                  value={expenseEndDate}
                  onChange={e => setExpenseEndDate(e.target.value)}
                  className="px-2 py-1 rounded border border-gray-600 bg-[#1A1A1F] text-white"
                  min={expenseStartDate || undefined}
                />
                <select
                  id="regionFilter"
                  value={expenseRegionFilter}
                  onChange={(e) => setExpenseRegionFilter(e.target.value)}
                  className="px-3 py-1 rounded border border-gray-600 bg-[#1A1A1F] text-white w-52"
                >
                  <option value="">All Regions</option>
                  {getUniqueRegionNames().map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
                <button
                  className="ml-4 px-3 py-1 bg-red-600 rounded hover:bg-red-700 text-white"
                  onClick={() => {
                    setCentreIdFilter("");
                    setCashStartDate("");
                    setCashEndDate("");
                  }}
                >
                  Clear Filters
                </button>
              </div>
            </div>

            {filteredExpenseData.length > 0 ? (
              <div className="flex-1 overflow-auto rounded-md border border-[#2E2E3A]">
                <table className="min-w-full table-auto text-sm">
                  <thead className="bg-[#6F5FE7] sticky top-0 z-10 text-white">
                    <tr>
                      <th className="px-4 py-2 border border-[#2E2E3A] text-center">paid To</th>
                      <th className="px-4 py-2 border border-[#2E2E3A] text-center">Reason</th>
                      <th className="px-4 py-2 border border-[#2E2E3A] text-center">Amount (₹)</th>
                      <th className="px-4 py-2 border border-[#2E2E3A] text-center">Regions</th>
                      <th className="px-4 py-2 border border-[#2E2E3A] text-center">Branches</th>
                      <th className="px-4 py-2 border border-[#2E2E3A] text-center">Centres</th>
                      <th className="px-4 py-2 border border-[#2E2E3A] text-center">Expense Date</th>
                      <th className="px-4 py-2 border border-[#2E2E3A] text-center">Verify</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExpenseData.map((expense) => (
                      <tr key={expense._id} className="hover:bg-[#2E2E3A]">
                        <td className="px-4 py-2 border text-center border-[#2E2E3A]">
                          {expense.paidTo || "N/A"}
                        </td>
                        <td className="px-4 py-2 border text-center border-[#2E2E3A] max-w-xs">
                          <div className="truncate" title={expense.description}>
                            {expense.reason || "N/A"}
                          </div>
                        </td>
                        <td className="px-4 py-2 border text-center border-[#2E2E3A]">
                          {expense.amount?.toLocaleString() || 0}
                        </td>
                        <td className="px-4 py-2 border text-center border-[#2E2E3A]">
                          {expense.regionIds?.map(r => r.name).join(", ") || "N/A"}
                        </td>
                        <td className="px-4 py-2 border text-center border-[#2E2E3A]">
                          {expense.branchIds?.map(b => b.name).join(", ") || "N/A"}
                        </td>
                        <td className="px-4 py-2 border text-center border-[#2E2E3A]">
                          {expense.centreIds?.map(c => c.name).join(", ") || "N/A"}
                        </td>
                        <td className="px-4 py-2 border text-center  border-[#2E2E3A]">
                          {formatDate(expense.expenseDate) || "N/A"}
                        </td>
                        <td className="px-4 py-2 border text-center border-[#2E2E3A]">
                          {getVerifyButton(expense)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-white">No expense data available.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ArmUserTable;
