import { Listbox } from "@headlessui/react";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import { GoGraph } from "react-icons/go";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import DataTable from "../DataTable";
import Loader from "../Loader";
import NavbarMain from "../NavbarMain";
import NavbarRouting from "../dashboard/NavbarRouting";

const RegionData = () => {
    const navigate = useNavigate(); // Define navigate function

    const BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const [regionData, setRegionData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState("All");
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]); // Default to today's date

    useEffect(() => {
        const fetchRegionData = async () => {
            const token = localStorage.getItem("token");
            if (!token) {
                setError("Authentication token is missing.");
                setLoading(false);
                return;
            }
            try {
                setLoading(true);
                const response = await axios.get(`${BASE_URL}/api/regions/statistics/data?date=${date}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                setRegionData(response.data);
                setFilteredData(response.data);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching region data:", error);
                setError("Failed to load data.");
                setLoading(false);
            } finally {
                setLoading(false); // Set loading to false after fetching (success or error)
            }
        };
        fetchRegionData();
    }, [date]); // Refetch data when the date changes

    const regionOptions = regionData.length > 0
        ? ["All", ...new Set(regionData.map((item) => item.regionName || item.name))]
        : ["All"];

    const handleRegionChange = (selected) => {
        setSelectedRegion(selected);
        if (selected === "All") {
            setFilteredData(regionData);
        } else {
            setFilteredData(regionData.filter((item) => item.regionName === selected || item.name === selected));
        }
    };


    const handleDateChange = (e) => {
        setDate(e.target.value);
    };

    const handleGraphView = () => {
        navigate("/statistics/graph-view", { state: { data: filteredData } });
    };
    
    const columns = [
        { label: "Region ID", key: "regionId" },
        { label: "Region Name", key: "name" },
        { label: "Short Code", key: "shortCode" },
        { label: "Total Clients", key: "totalClients" },
        { label: "TotalSales", key: "totalSales" },
    ];

    if (loading) return <Loader />;
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-13 text-white">
            <Toaster position="top-center" reverseOrder={false} />
            <NavbarMain />
            <NavbarRouting />
            <p className="text-2xl mt-6 font-bold mb-5">Region Data</p>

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
                        <h3 className="mb-2">Region Filter</h3>
                        <Listbox value={selectedRegion} onChange={handleRegionChange}>
                            <Listbox.Button className="py-2 px-4 min-w-52 bg-[#1A1A1F] text-left text-white border border-gray-600 rounded-lg">
                                {selectedRegion}
                            </Listbox.Button>
                            <Listbox.Options className="absolute min-w-52 bg-[#1A1A1F] mt-1 border border-gray-700 rounded-lg shadow-lg">
                                {regionOptions.map((region, index) => (
                                    <Listbox.Option
                                        key={`${region}-${index}`} // Ensure uniqueness
                                        value={region}
                                        className={({ active }) =>
                                            `cursor-pointer px-4 py-2 ${active ? "bg-gray-700 text-white" : "text-gray-300"}`
                                        }
                                    >
                                        {region}
                                    </Listbox.Option>
                                ))}
                            </Listbox.Options>

                        </Listbox>
                    </div>
                </div>
                <div className="w-auto">
                <div 
                    className="p-3 px-5 flex justify-between items-center w-42 rounded-lg bg-[#6F5FE7] cursor-pointer"
                    onClick={handleGraphView} // Add click event
                >
                    <h3>Graph View</h3>
                    <GoGraph size={20}/>
                </div>
            </div>
            </div>

            <DataTable columns={columns} data={filteredData} />
        </div>
    );
};

export default RegionData;
