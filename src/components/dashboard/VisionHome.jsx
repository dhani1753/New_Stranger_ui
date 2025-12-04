import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import { CiCalendar } from "react-icons/ci";
import { FaCaretDown } from "react-icons/fa";
import righttick from "../../assets/Images/tick.png";
import wrong_tick from "../../assets/Images/wrong_tick.png";
import NavbarMain from "../NavbarMain";
import Loader from "../Loader";
import NavbarRouting from "./NavbarRouting";
import Blocks from "./Blocks";
import Customers from "./Customers";
import StaffAttendance from "./StaffAttendance";
import OnlineCollection from "./OnlineCollection";
import CashCollection from "./CashCollection";
import TotalCollection from "./TotalCollection";
import ActiveMembers from "./ActiveMembers";
import Commision from "./Commision";
import CenterActive from "./CenterActive";
import CenterInactive from "./CenterInactive";
import CenterOtpLogin from "./CenterOtpLogin";

const VisionHome = () => {
    const [selectedSection, setSelectedSection] = useState("dashboard");

    const renderContent = () => {
        switch (selectedSection) {
            case "customers":
                return <Customers />;
            case "staff-attendance":
                return <StaffAttendance />;
            case "online-collection":
                return <OnlineCollection />;
            case "cash-collection":
                return <CashCollection />;
            case "total-collection":
                return <TotalCollection />;
            case "active-members":
                return <ActiveMembers />;
            case "commission":
                return <Commision />;
            case "center-active":
                return <CenterActive />;
            case "center-inactive":
                return <CenterInactive />;
            case "center-otp-login":
                return <CenterOtpLogin />;
            default:
                return <Blocks setSelectedSection={setSelectedSection} />;
        }
    };

    return (
        <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-13">
            <Toaster position="top-center" reverseOrder={false} />
            <NavbarMain />
            <NavbarRouting setSelectedSection={setSelectedSection} />
            {renderContent()}
        </div>
    );
};

export default VisionHome;
