import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import Login from "./components/dashboard/Login";
import Desktop from "./components/Desktop";
import VisionHome from "./components/dashboard/VisionHome";
import Staff from "./components/staffList/Staff";
import AccessPage from "./components/staffList/AccessPage";
import CenterReport from "./components/Center Report/CenterReport";
import DailyExpenses from "./components/Daily Expenses/DailyExpenses";
import VissionIssueMaster from "./components/Vission Issues/VissionIssueMaster";
import VisionHomeView from "./components/Vision View/VisionHome";
import Statistics from "./components/Statistics/Statistics";
import Region from "./components/Region/Region";
import Services from "./components/Services/Services";
import Branch from "./components/Branch/Branch";
import Centre from "./components/Centre/Centre";
import RegionData from "./components/Statistics/RegionData";
import BranchData from "./components/Statistics/BranchData";
import CenterData from "./components/Statistics/CenterData";
import RegionGraph from "./components/Statistics/RegionGraph";
import BranchGraph from "./components/Statistics/BranchGraph";
import CenterGraph from "./components/Statistics/CenterGraph";
import LoaderWrapper from "./components/LoaderWrapper";
import TicTacToe from "./components/games/TicTac";
import DailySummary from "./components/Summary Data/Summary";
import CashInhand from "./components/Cash Handover/CashInhand";
import CashCollectionHistory from "./components/Cash Handover/CashHandoverHistory";
import CashSubmissions from "./components/Cash History/AllCashHistory";
import Advertisement from "./components/Advertisement/Addinfo";
import SigninOtp from "./components/dashboard/Signinotp";
import ArmUserTable from "./components/Area Manager List/AmList";
import ArmUserDetail from "./components/Area Manager List/ArmUserDetail";
import LatestCashCollectionList from "./components/CenterDetailsList/CenterDetailsList"
import ExpensePage from "./components/Expense/Expense"
const ProtectedRoute = ({ element }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    toast.error("Please log in first!");
    return <Navigate to="/login" replace />; // ✅ go to login
  }

  return <LoaderWrapper>{element}</LoaderWrapper>;
};


const App = () => {
  return (
    <Router>
      <Toaster position="top-center" reverseOrder={false} />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/signin" element={<SigninOtp />} />
        <Route path="/login" element={<Login />} />
        {/* Protected Routes */}
        <Route path="/dashboard" element={<ProtectedRoute element={<VisionHome />} />} />
        <Route path="/arm-user-list" element={<ProtectedRoute element={<ArmUserTable />} />} />
        <Route path="/arm-users/:id" element={<ProtectedRoute element={<ArmUserDetail />} />} />
        <Route path="/dashboard/advertisement" element={<ProtectedRoute element={<Advertisement />} />} />
        <Route path="/dashboard/staff-list" element={<ProtectedRoute element={<Staff />} />} />
        <Route path="/staff/access/:id" element={<ProtectedRoute element={<AccessPage />} />} />
        <Route path="/center-report" element={<ProtectedRoute element={<CenterReport />} />} />
        <Route path="/daily-expense" element={<ProtectedRoute element={<DailyExpenses />} />} />
        <Route path="/vision-issue-master" element={<ProtectedRoute element={<VissionIssueMaster />} />} />
        <Route path="/vision-view" element={<ProtectedRoute element={<VisionHomeView />} />} />
        <Route path="/summary" element={<ProtectedRoute element={<DailySummary />} />} />
        <Route path="/statistics" element={<ProtectedRoute element={<Statistics />} />} />
        <Route path="/rervices" element={<ProtectedRoute element={<Services />} />} />
        <Route path="/branch" element={<ProtectedRoute element={<Branch />} />} />
        <Route path="/region" element={<ProtectedRoute element={<Region />} />} />
        <Route path="/sentistics/graph-view" element={<ProtectedRoute element={<RegionGraph />} />} />
        <Route path="/statistics/region-data" element={<ProtectedRoute element={<RegionData />} />} />
        <Route path="/stater" element={<ProtectedRoute element={<Centre />} />} />
        <Route path="/statistics/branch-data" element={<ProtectedRoute element={<BranchData />} />} />
        <Route path="/statistics/center-data" element={<ProtectedRoute element={<CenterData />} />} />
        <Route path="/statistics/graph-view/branch" element={<ProtectedRoute element={<BranchGraph />} />} />
        <Route path="/statistics/graph-view/center" element={<ProtectedRoute element={<CenterGraph />} />} />
        <Route path="/tictactoe" element={<TicTacToe />} />
        <Route path="/cash-in-hand" element={<CashInhand />} />
        <Route path="/cash-handover-history" element={<CashCollectionHistory />} />
        <Route path="/all-handover-history" element={<CashSubmissions />} />
        <Route path="/center-details-list" element={<LatestCashCollectionList />} />
        <Route path="/add-expense" element={<ExpensePage/>}/>
      </Routes>
    </Router>
  );
};

export default App;
