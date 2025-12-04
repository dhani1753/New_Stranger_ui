// components/Card.jsx
import React from "react";
import { FaArrowRightLong } from "react-icons/fa6";

const Card = ({ title, value, onClick }) => {
    return (
        <div
            onClick={onClick}
            className="cursor-pointer w-full rounded-4xl border border-[#FFFFFF] h-38 flex items-start p-6 text-white flex-col justify-center bg-[#1F1F24] hover:bg-[#2A2A30] transition-all"
        >
            <h3 className="text-2xl mb-6 text-[#91929E]">{value}</h3>
            <div className="w-full justify-between items-center flex">
                <h3 className="text-xl font-medium">{title}</h3>
                <FaArrowRightLong size={24} />
            </div>
        </div>
    );
};

export default Card;
