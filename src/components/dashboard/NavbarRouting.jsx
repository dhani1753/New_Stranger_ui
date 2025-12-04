import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from "react-router-dom";

const NavbarRouting = ({ setSelectedSection }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".dropdown-container")) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <div className='w-full py-6 px-34 flex justify-between items-center rounded-4xl bg-[#1F1F24] p-4'>
      <NavLink
        to="/dashboard"
        onClick={() => setSelectedSection("dashboard")}
        className={({ isActive }) => isActive ? "text-white font-semibold underline" : "text-[#9F9F9F]"}
      >
        Dashboard
      </NavLink>
      <NavLink to="/center-report" onClick={() => setSelectedSection("center-report")} className={({ isActive }) => isActive ? "text-white font-semibold underline" : "text-[#9F9F9F]"}>
        Center Daily Report
      </NavLink>

      <NavLink
        to="/arm-user-list"
        onClick={() => setSelectedSection("arm-user-list")}
        className={({ isActive }) =>
          isActive
            ? "text-white font-semibold underline"
            : "text-[#9F9F9F] hover:text-white transition-colors"
        }>
        Area Manager Cash 
      </NavLink>
      
      <NavLink to="/daily-expense" onClick={() => setSelectedSection("daily-expense")} className={({ isActive }) => isActive ? "text-white font-semibold underline" : "text-[#9F9F9F]"}>
        Daily Expense
      </NavLink>
      <NavLink to="/vision-issue-master" onClick={() => setSelectedSection("vision-issue-master")} className={({ isActive }) => isActive ? "text-white font-semibold underline" : "text-[#9F9F9F]"}>
        Vision Issue Master
      </NavLink>
      <NavLink to="/vision-view" onClick={() => setSelectedSection("vision-view")} className={({ isActive }) => isActive ? "text-white font-semibold underline" : "text-[#9F9F9F]"}>
        Vision View
      </NavLink>
      <NavLink to="/summary" onClick={() => setSelectedSection("summary")} className={({ isActive }) => isActive ? "text-white font-semibold underline" : "text-[#9F9F9F]"}>
        Daily Center Summary
      </NavLink>
      <NavLink to="/all-handover-history" onClick={() => setSelectedSection("all-handover-history")} className={({ isActive }) => isActive ? "text-white font-semibold underline" : "text-[#9F9F9F]"}>
        Cash Handover History
      </NavLink>
        <NavLink to="/center-details-list" onClick={() => setSelectedSection("center-details-list")} className={({ isActive }) => isActive ? "text-white font-semibold underline" : "text-[#9F9F9F]"}>
        Center Details
      </NavLink>
      <div className="relative dropdown-container">
        <button onClick={() => setShowDropdown((prev) => !prev)} className="text-[#9F9F9F] font-semibold px-4 py-2 hover:text-white">
          Statistics
        </button>

        {showDropdown && (
          <div className="absolute top-full mt-1 right-0 w-52 bg-[#38383A] text-white rounded-2xl shadow-lg z-50">
            <ul className="flex flex-col">
              <li className="w-full">
                <button onClick={() => navigate("/statistics/region-data")} className="block p-2 text-center hover:bg-gray-600 border-b rounded-t-2xl cursor-pointer w-full">
                  Region
                </button>
              </li>
              <li className="w-full">
                <button onClick={() => navigate("/statistics/branch-data")} className="block p-2 text-center hover:bg-gray-600 border-b cursor-pointer w-full">
                  Branch
                </button>
              </li>
              <li className="w-full">
                <button onClick={() => navigate("/statistics/center-data")} className="block p-2 text-center hover:bg-gray-600 rounded-b-2xl cursor-pointer w-full">
                  Center
                </button>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default NavbarRouting;
