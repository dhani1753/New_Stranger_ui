import React, { useState, useEffect } from "react";
import { FaArrowRightLong } from "react-icons/fa6";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Blocks = ({ setSelectedSection, selectedTab }) => {
    const [blocksData, setBlocksData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedDate, setSelectedDate] = useState(() => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    });
    const BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);

                const token = localStorage.getItem("token");
                if (!token) {
                    setError("Authentication token is missing.");
                    setLoading(false);
                    return;
                }

                const dashboardResponse = await axios.get(`${BASE_URL}/api/customer/dashboard-blocks?date=${selectedDate}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    }
                });

                const centerStatusResponse = await axios.get(`${BASE_URL}/api/centres/zero-entry-centres?date=${selectedDate}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    }
                });

                const dashboardData = dashboardResponse.data;
                const { activeCentreCount = 0, inactiveCentreCount = 0 } = centerStatusResponse.data;

                if (dashboardData && Array.isArray(dashboardData)) {
                    let updatedData = [...dashboardData];

                    updatedData = updatedData.map((item) => {
                        if (item.title.toLowerCase().includes("inactive")) {
                            return {
                                ...item,
                                title: "Center Status",
                                value: `Active: ${activeCentreCount} | Inactive: ${inactiveCentreCount}`
                            };
                        }
                        return item;
                    });

                    // ✅ Add Advertisement block
                    updatedData.push({
                        id: "advertisement-block",
                        title: "Advertisement",
                        value: "Promotions",
                        section: "advertisement"
                    });

                    setBlocksData(updatedData);
                } else {
                    setError("Invalid API response format");
                }
            } catch (err) {
                console.error("Error fetching dashboard data:", err);
                setError(err.response?.data?.message || err.message || "Failed to fetch dashboard data");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [selectedTab, selectedDate]);

    const handleDateChange = (e) => {
        setSelectedDate(e.target.value);
    };

    return (
        <div className="w-full mt-10 pr-15 font-[Plus] h-auto">
            <div className="flex items-center justify-end mb-6">
                <div className="flex items-center gap-2">
                    <label htmlFor="datePicker" className="text-white text-sm">
                        Select Date:
                    </label>
                    <input
                        id="datePicker"
                        type="date"
                        value={selectedDate}
                        onChange={handleDateChange}
                        className="px-4 py-2 rounded-lg bg-[#1F1F24] text-white border border-[#FFFFFF] focus:outline-none focus:border-blue-500"
                    />
                </div>
            </div>

            <div className="grid grid-cols-4 justify-start items-center gap-6">
                {error && (
                    <div className="col-span-4 p-4 bg-red-500 bg-opacity-20 border border-red-500 rounded-lg text-white mb-4">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="col-span-4 text-center text-white">
                        <div className="animate-pulse">Loading dashboard data...</div>
                    </div>
                ) : (
                    blocksData
                        .filter((block) => {
                            return !(selectedTab === "inactive" && block.title === "Center Status");
                        })
                        .map((block) => {
                            let targetSection = block.section;

                            switch (block.title) {
                                case "Today's Customers":
                                    targetSection = "customers";
                                    break;
                                case "Today's Online Payments":
                                    targetSection = "online-collection";
                                    break;
                                case "Today's Cash Payments":
                                    targetSection = "/";
                                    break;
                                case "Today's Total Payments":
                                    targetSection = "total-collection";
                                    break;
                                case "Today's Commission":
                                    targetSection = "commission";
                                    break;
                                case "All Centers":
                                    targetSection = "center-active";
                                    break;
                                case "Center Status":
                                    targetSection = "center-inactive";
                                    break;
                                case "Area Manager Collection":
                                    targetSection = "cash-collection";
                                    break;
                                case "Advertisement":
                                    targetSection = "advertisement";
                                    break;
                                default:
                                    targetSection = block.section;
                            }

                            return (
                                <div
                                    key={block.id}
                                    onClick={() => {
                                        if (block.title === "Advertisement") {
                                            navigate("/dashboard/advertisement");
                                        } else {
                                            setSelectedSection(targetSection);
                                        }
                                    }}
                                    className="cursor-pointer w-full rounded-4xl border border-[#FFFFFF] h-38 flex items-start p-6 text-white flex-col justify-center bg-[#1F1F24] hover:bg-[#2A2A30] transition-all"
                                >
                                    <div className="w-full justify-between items-center flex">
                                        <h3 className="text-xl font-medium">
                                            {block.title.replace("Today's", selectedDate === new Date().toISOString().split('T')[0] ? "Today's" : "Selected Date's")}
                                        </h3>
                                        <FaArrowRightLong size={24} />
                                    </div>
                                </div>
                            );
                        })
                )}
            </div>
        </div>
    );
};

export default Blocks;