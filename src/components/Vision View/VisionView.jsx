import React, { useState } from 'react';
import { Toaster } from "react-hot-toast";
import NavbarRouting from '../dashboard/NavbarRouting';
import NavbarMain from '../NavbarMain';
import VisionHome from './VisionHome';

const VisionView = () => {
    const [selectedSection, setSelectedSection] = useState("dashboard");

    return (
        <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-13">
            <Toaster position="top-center" reverseOrder={false} />
            <NavbarMain />
            <NavbarRouting setSelectedSection={setSelectedSection} />
            
        </div>
    )
}

export default VisionView