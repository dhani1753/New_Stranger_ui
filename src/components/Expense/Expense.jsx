import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import toast, { Toaster } from "react-hot-toast";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";

const ExpensePage = () => {
  const navigate = useNavigate();
  const BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(false);
  const [regions, setRegions] = useState([]);
  const [branches, setBranches] = useState([]);
  const [centres, setCentres] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [userCashInHand, setUserCashInHand] = useState(0);

  const [formData, setFormData] = useState({
    paidTo: '',
    reason: '',
    amount: '',
    remarks: '',
    centreIds: ''
  });

  // New: date filter state
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const fetchUserById = async (token) => {
    setLoading(true);
    try {
      const decoded = jwtDecode(token);
      const userId = decoded._id;

      const response = await axios.get(`${BASE_URL}/api/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });

      const userData = response.data;

      setRegions(userData.regionIds?.[0]?._id || "");
      setBranches(userData.branchIds?.[0]?._id || "");
      setUserCashInHand(userData.cashInHand || 0);

      if (userData.centreIds?.length > 0) {
        setCentres(userData.centreIds[0]._id);
      } else {
        setCentres("");
      }
    } catch (error) {
      console.error("Error fetching user data:", error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

 const fetchAllExpenses = async () => {
  try {
    const decoded = jwtDecode(token);
    const areaManagerId = decoded._id;

    const response = await axios.get(
      `${BASE_URL}/api/areaExpense/${areaManagerId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!Array.isArray(response.data)) {
      console.error("Invalid expenses format:", response.data);
      return;
    }

    setExpenses(response.data);
  } catch (error) {
    console.error(
      "Error fetching expenses:",
      error.response?.data || error.message
    );
  }
};

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (amount > userCashInHand) {
      toast.error("Insufficient cash in hand");
      return;
    }

    try {
      const currentDate = new Date();
      const newExpense = {
        expenseDate: currentDate,
        paidTo: formData.paidTo,
        reason: formData.reason,
        amount: amount,
        remarks: formData.remarks,
        regionIds: regions ? [regions] : [],
        centreIds: centres ? [centres] : [],
        branchIds: branches ? [branches] : [],
      };

      const response = await axios.post(`${BASE_URL}/api/areaExpense`, newExpense, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });

      if (response.data) {
        if (response.data.updatedCashInHand !== undefined) {
          setUserCashInHand(response.data.updatedCashInHand);
        }
        setExpenses((prevExpenses) => [...prevExpenses, response.data.expense]);
        toast.success("Expense added successfully!");
        setFormData({
          paidTo: '',
          reason: '',
          amount: '',
          remarks: '',
        });
      }
      fetchAllExpenses();
    } catch (error) {
      console.error("Error adding expense:", error.response?.data || error.message);
      const errorMessage = error.response?.data?.message || "Failed to add expense.";
      toast.error(errorMessage);
    }
  };

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setToken(storedToken);
      fetchUserById(storedToken);
    }
  }, []);

 useEffect(() => {
  if (token) {
    fetchAllExpenses();
  }
}, [token]);

  // Filter expenses by date range
  const getFilteredExpenses = () => {
    return expenses.filter((expense) => {
      const expDate = new Date(expense.expenseDate);
      let valid = true;

      if (startDate) {
        // only date, not time, for inclusive filter
        valid = valid && expDate >= new Date(startDate.setHours(0, 0, 0, 0));
      }
      if (endDate) {
        // only date, not time, for inclusive filter
        valid =
          valid &&
          expDate <= new Date(endDate.setHours(23, 59, 59, 999));
      }
      return valid;
    });
  };

  const filteredExpenses = getFilteredExpenses();

  return (
    <div className="flex px-2 flex-col w-full min-h-screen bg-black text-white">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="flex items-center justify-between px-4 py-4 border-b border-gray-800">
        <div className="flex items-center">
          <button onClick={() => navigate(-1)} className="mr-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
          </button>
          <h1 className="text-lg font-medium">Daily Expenses</h1>
        </div>
        <div className="text-sm">
          <span className="text-gray-400">Cash in Hand: </span>
          <span className="text-green-400">₹{userCashInHand}</span>
        </div>
      </div>

      {/* Expense Form */}
      <div className="p-4 w-full space-y-4">
        <input
          type="text"
          name="paidTo"
          placeholder="Paid to Whom"
          value={formData.paidTo}
          onChange={handleChange}
          className="w-full border border-white rounded-lg p-4 text-white bg-black"
          required
        />

        <input
          type="text"
          name="reason"
          placeholder="Reason for Expense"
          value={formData.reason}
          onChange={handleChange}
          className="w-full border border-white rounded-lg p-4 text-white bg-black"
          required
        />

        <input
          type="number"
          name="amount"
          placeholder="Amount"
          value={formData.amount}
          onChange={handleChange}
          className="w-full border border-white rounded-lg p-4 text-white bg-black"
          min="0"
          step="0.01"
          required
        />

        <input
          type="text"
          name="remarks"
          placeholder="Remarks (Optional)"
          value={formData.remarks}
          onChange={handleChange}
          className="w-full border border-white rounded-lg p-4 text-white bg-black"
        />

        <button
          onClick={handleSubmit}
          disabled={!formData.paidTo || !formData.reason || !formData.amount}
          className="w-full py-3 rounded-lg font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ backgroundColor: "#6F5FE7" }}
        >
          Confirm Expense
        </button>
      </div>

      {/* Date Filters */}
      <div className="flex flex-wrap items-center gap-4 px-4 mb-4">
        <div>
          <span className="mr-2 text-white">From:</span>
          <DatePicker
            selected={startDate}
            onChange={date => setStartDate(date)}
            dateFormat="yyyy-MM-dd"
            maxDate={endDate || undefined}
            isClearable
            placeholderText="Start date"
            className="text-white p-2 rounded border border-white bg-black"
          />
        </div>
        <div>
          <span className="mr-2 text-white">To:</span>
          <DatePicker
            selected={endDate}
            onChange={date => setEndDate(date)}
            dateFormat="yyyy-MM-dd"
            minDate={startDate || undefined}
            isClearable
            placeholderText="End date"
            className="text-white p-2 rounded border border-white bg-black"
          />
        </div>
      </div>


      {/* Expenses Table */}
      <div className="py-4 mb-4 px-4 w-full">
        <div className="w-full overflow-x-auto">
          <div className="w-full">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="py-4 px-2 border text-white font-medium text-center" style={{ background: "#6F5FE7", minWidth: "80px" }}>Amount</th>
                  <th className="py-4 px-2 border text-white font-medium text-center" style={{ background: "#6F5FE7", minWidth: "80px" }}>Paid To</th>
                  <th className="py-4 px-2 border text-white font-medium text-center" style={{ background: "#6F5FE7", minWidth: "100px" }}>Date</th>
                  <th className="py-4 px-2 border text-white font-medium text-center" style={{ background: "#6F5FE7", minWidth: "100px" }}>Reason</th>
                  <th className="py-4 px-2 border text-white font-medium text-center" style={{ background: "#6F5FE7", minWidth: "80px" }}>Remarks</th>
                  <th className="py-4 px-2 border text-white font-medium text-center" style={{ background: "#6F5FE7", minWidth: "80px" }}>Verified</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.length > 0 ? (
                  filteredExpenses.map((expense) => (
                    <tr key={expense._id || expense.id} className="bg-black border">
                      <td className="py-4 px-2 h-auto text-sm border text-center">₹{expense.amount}</td>
                      <td className="py-4 px-2 h-auto text-sm border text-center">{expense.paidTo}</td>
                      <td className="py-4 px-2 h-auto text-sm border text-center">{new Date(expense.expenseDate).toLocaleDateString()}</td>
                      <td className="py-4 px-2 h-auto text-sm border text-center">{expense.reason}</td>
                      <td className="py-4 px-2 h-auto text-sm border text-center">{expense.remarks || '-'}</td>
                      <td className="py-4 px-2 text-sm h-full flex-col w-full flex justify-center items-center text-center">
                        {expense.verified ? (
                          <FaCheckCircle className="text-green-500 text-lg" />
                        ) : (
                          <FaTimesCircle className="text-red-500 text-lg" />
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center text-gray-400 py-4">No expenses found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpensePage;
