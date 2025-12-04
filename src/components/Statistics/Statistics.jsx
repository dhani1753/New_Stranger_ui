import React from 'react';
import { Toaster } from "react-hot-toast";
import { useLocation } from 'react-router-dom';
import NavbarRouting from '../dashboard/NavbarRouting';
import NavbarMain from '../NavbarMain';
import BranchData from './BranchData';
import CenterData from './CenterData';
import RegionData from './RegionData';

const Statistics = () => {
    const location = useLocation();

    const renderContent = () => {
        switch (location.pathname) {
            case "/statistics/region-data":
                return <RegionData />;
            case "/statistics/branch-data":
                return <BranchData />;
            case "/statistics/center-data":
                return <CenterData />;
            default:
                return <p className="text-white">Select a section from the dropdown</p>;
        }
    };

    return (
        <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-13">
            <Toaster position="top-center" reverseOrder={false} />
            <NavbarMain />
            <NavbarRouting />
            {renderContent()}
        </div>
    );
};

export default Statistics;
