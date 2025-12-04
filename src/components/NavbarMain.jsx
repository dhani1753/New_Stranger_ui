import React, { useState, useEffect } from 'react';
import icon from "../assets/Images/stranger.png";
import { Link, useNavigate } from "react-router-dom";
import { IoMdLogOut } from "react-icons/io";
import { PiGameControllerThin } from "react-icons/pi";
import { MdOutlineAddCircle } from "react-icons/md";
// import { LuBellDot } from "react-icons/lu";
import { IoSettingsOutline } from "react-icons/io5";
import { FaCaretDown } from "react-icons/fa";
import v1 from "../assets/Images/v1.png";
import { jwtDecode } from "jwt-decode";
import { useLocation } from "react-router-dom";
import { Wallet } from 'lucide-react';

const NavbarMain = () => {
    const location = useLocation();

    const [employeeName, setEmployeeName] = useState("XXXXXXXXXXX");
    const [showDropdown, setShowDropdown] = useState(false); // State for dropdown visibility
    const navigate = useNavigate();
    const getPageTitle = () => {
        if (location.pathname === "/dashboard/staff-list") {
            return "Staff List";
        }
        if (location.pathname === "/center-report") {
            return "Center Report";
        }

        if (location.pathname === "/daily-expense") {
            return "Daily Expense";
        }
        if (location.pathname === "/vision-issue-master") {
            return "Vision Issue Master";
        }
        if (location.pathname === "/vision-view") {
            return "Vision View";
        }
        if (location.pathname === "/summary") {
            return "Summary";
        }
        if (location.pathname === "/statistics") {
            return "Statistics";
        }
        if (location.pathname === "/region") {
            return "Region";
        }
        if (location.pathname === "/branch") {
            return "Branch";
        }
        if (location.pathname === "/center") {
            return "Center";
        }
        if (location.pathname === "/services") {
            return "Services";
        }
        if (location.pathname === "/all-handover-history") {
            return "Cash Handover History";
        }

        return "Admin Onboarding"; // Default title
    };
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            console.warn("No token found in localStorage");
            return;
        }

        try {
            const decodedToken = jwtDecode(token);
            if (decodedToken.exp * 1000 < Date.now()) {
                console.warn("Token is expired");
                handleLogout();
                return;
            }
            setEmployeeName(decodedToken.name || "Not Found");
        } catch (error) {
            console.error("Invalid token", error);
            handleLogout();
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/signin");
    };

    return (
        <div className='w-full h-[14vh] text-white flex justify-center items-center bg-[#0D0D11] relative'>
            <div className="w-full h-full flex justify-between items-center">
                <div className="h-full justify-center items-start w-auto flex flex-col p-3">
                    <img className='h-[5vh] w-full object-cover' src={icon} alt="" />
                    <h3 className='text-xl'>{getPageTitle()}</h3>
                </div>
                <div className="w-auto h-full flex gap-4 p-3 items-start">
                   <div
  onClick={() => navigate('/add-expense')}
  className="w-12 cursor-pointer flex justify-center items-center h-12 rounded-2xl bg-[#6F5FE7]"
  title="Add Expense"
>
  <MdOutlineAddCircle size={24} />
</div>
                     <div onClick={() => navigate('/tictactoe')} className="w-12 cursor-pointer flex justify-center items-center h-12 rounded-2xl bg-[#6F5FE7]">
                        <PiGameControllerThin size={24} />
                    </div>
                    <div onClick={() => navigate('/cash-in-hand')} className="w-12 cursor-pointer flex justify-center items-center h-12 rounded-2xl bg-[#6F5FE7]">

                        <Wallet size={24} />
                    </div>

                    <div
                        className="relative w-12 cursor-pointer flex justify-center items-center h-12 rounded-2xl bg-[#6F5FE7]"
                        onClick={() => setShowDropdown((prev) => !prev)}>
                        <IoSettingsOutline size={24} />

                        {/* Dropdown Menu */}
                        {showDropdown && (
                            <div
                                className="absolute top-full mt-1 right-0 w-52 bg-[#38383A] text-white rounded-2xl shadow-lg z-50"
                                onMouseDown={(e) => e.stopPropagation()} // Prevents dropdown from closing on clicking inside
                            >
                                <ul className="flex flex-col">
                                    <li className="w-full">
                                        <Link to="/region" className="block p-2 text-center hover:bg-gray-600 border-b rounded-t-2xl cursor-pointer w-full">
                                            Region
                                        </Link>
                                    </li>
                                    <li className="w-full">
                                        <Link to="/branch" className="block p-2 text-center hover:bg-gray-600 border-b cursor-pointer w-full">
                                            Branch
                                        </Link>
                                    </li>
                                    <li className="w-full">
                                        <Link to="/center" className="block p-2 text-center hover:bg-gray-600 border-b cursor-pointer w-full">
                                            Center
                                        </Link>
                                    </li>
                                    <li className="w-full">
                                        <Link to="/services" className="block p-2 text-center hover:bg-gray-600 border-b cursor-pointer w-full">
                                            Services
                                        </Link>
                                    </li>
                                    <li className="w-full">
                                        <Link to="/dashboard/staff-list" className="block p-2 text-center hover:bg-gray-600 rounded-b-2xl cursor-pointer w-full">
                                            Staffs
                                        </Link>
                                    </li>
                                </ul>
                            </div>
                        )}

                    </div>



                    <div className="w-auto flex gap-2 justify-around items-center px-3 h-12 rounded-2xl bg-[#6F5FE7]">
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-white">
                            <img className='w-full h-full object-cover' src={v1} alt="" />
                        </div>
                        <div>
                            <h3>{employeeName}</h3>
                        </div>
                        <div>
                            <FaCaretDown size={24} />
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-12 flex justify-center items-center h-12 rounded-2xl bg-[#6F5FE7] cursor-pointer">
                        <IoMdLogOut size={24} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NavbarMain;
