import { Listbox } from "@headlessui/react";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import { GoGraph } from "react-icons/go";
import { useNavigate } from "react-router-dom";
import DataTable from "../DataTable";
import Loader from "../Loader";
import NavbarMain from "../NavbarMain";
import NavbarRouting from "../dashboard/NavbarRouting";

const CenterData = () => {
    const navigate = useNavigate();
    const BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const [centerData, setCenterData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCenter, setSelectedCenter] = useState("All");
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

    useEffect(() => {
        const fetchCenterData = async () => {
            const token = localStorage.getItem("token");
            if (!token) {
                setError("Authentication token is missing.");
                setLoading(false);
                return;
            }
            try {
                setLoading(true);
                const response = await axios.get(`${BASE_URL}/api/centres/centre-stats?date=${date}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                
                setCenterData(response.data);
                setFilteredData(response.data);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching center data:", error);
                setError("Failed to load data.");
                setLoading(false);
            } finally {
                setLoading(false); // Set loading to false after fetching (success or error)
            }
        };
        fetchCenterData();
    }, [date]);

    const centerOptions = centerData.length > 0
        ? ["All", ...new Set(centerData.map((item) => item.centerName || item.name))]
        : ["All"];

    const handleCenterChange = (selected) => {
        setSelectedCenter(selected);
        if (selected === "All") {
            setFilteredData(centerData);
        } else {
            setFilteredData(centerData.filter((item) => item.centerName === selected || item.name === selected));
        }
    };

    const handleDateChange = (e) => {
        setDate(e.target.value);
    };

    const handleGraphView = () => {
        navigate("/statistics/graph-view/center", { state: { data: filteredData } });
    };

    const columns = [
        { label: "Center ID", key: "centreId" },
        { label: "Center Name", key: "name" },
        { label: "Short Code", key: "shortCode" },
        { label: "Total Clients", key: "totalClients" },
        { label: "Total Revenue", key: "totalSales" },
    ];

    if (loading) return <Loader />;
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-13 text-white">
            <Toaster position="top-center" reverseOrder={false} />
            <NavbarMain />
            <NavbarRouting />
            <p className="text-2xl mt-6 font-bold mb-5">Center Data</p>

            <div className="flex w-full justify-between items-center">
                <div className="w-full flex gap-4">
                    <div className="mb-4">
                        <h3 className="mb-2">Select Date</h3>
                        <input
                            type="date"
                            value={date}
                            onChange={handleDateChange}
                            className="py-2 px-4 bg-[#1A1A1F] border border-gray-600 rounded-lg text-white"
                        />
                    </div>
                    <div className="relative mb-4">
                        <h3 className="mb-2">Center Filter</h3>
                        <Listbox value={selectedCenter} onChange={handleCenterChange}>
                            <Listbox.Button className="py-2 px-4 min-w-52 bg-[#1A1A1F] text-left text-white border border-gray-600 rounded-lg">
                                {selectedCenter}
                            </Listbox.Button>
                            <Listbox.Options className="absolute min-w-52 bg-[#1A1A1F] mt-1 border border-gray-700 rounded-lg shadow-lg">
                                {centerOptions.map((center, index) => (
                                    <Listbox.Option
                                        key={`${center}-${index}`}
                                        value={center}
                                        className={({ active }) =>
                                            `cursor-pointer px-4 py-2 ${active ? "bg-gray-700 text-white" : "text-gray-300"}`
                                        }
                                    >
                                        {center}
                                    </Listbox.Option>
                                ))}
                            </Listbox.Options>
                        </Listbox>
                    </div>
                </div>
                <div className="w-auto">
                    <div
                        className="p-3 px-5 flex justify-between items-center w-42 rounded-lg bg-[#6F5FE7] cursor-pointer"
                        onClick={handleGraphView}
                    >
                        <h3>Graph View</h3>
                        <GoGraph size={20} />
                    </div>
                </div>
            </div>

            <DataTable columns={columns} data={filteredData} />
        </div>
    );
};

export default CenterData;
