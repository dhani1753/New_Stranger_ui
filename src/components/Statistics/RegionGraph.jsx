import axios from "axios";
import {
    CategoryScale,
    Chart as ChartJS,
    Legend,
    LineElement,
    LinearScale,
    PointElement,
    Title,
    Tooltip
} from "chart.js";
import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import { Toaster } from "react-hot-toast";
import { CiViewTable } from "react-icons/ci";
import { useNavigate } from "react-router-dom";
import NavbarRouting from "../dashboard/NavbarRouting";
import Loader from "../Loader";
import NavbarMain from "../NavbarMain";

// Register required Chart.js components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const RegionGraph = () => {
    const navigate = useNavigate();
    const [salesData, setSalesData] = useState([]);
    const [clientsData, setClientsData] = useState([]);
    const [regionId, setRegionId] = useState("");
    const [regions, setRegions] = useState([]);
    const BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const [loading, setLoading] = useState(true); // Initialize loading state

    // Fetch available regions
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) return;
        setLoading(true); // Start loading
    
        axios.get(`${BASE_URL}/api/regions/`, {
            headers: { Authorization: `Bearer ${token}` },
        })
        .then(response => {
            setRegions(Array.isArray(response.data) ? response.data : []);
            setLoading(false); // Stop loading
        })
        .catch(error => {
            console.error("Error fetching regions:", error);
            setLoading(false); // Stop loading on error
        });
    }, []);
    

    useEffect(() => {
        if (!regionId) return;
        const token = localStorage.getItem("token");
        if (!token) return;
    
        setLoading(true); // Start loading before fetching data
    
        const fetchData = async () => {
            try {
                const [salesRes, clientsRes] = await Promise.all([
                    axios.get(`${BASE_URL}/api/regions/monthly-sales`, {
                        params: { regionId, year: new Date().getFullYear() },
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                    axios.get(`${BASE_URL}/api/regions/monthly-clients`, {
                        params: { regionId, year: new Date().getFullYear() },
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                ]);
    
                setSalesData(salesRes.data || []);
                setClientsData(clientsRes.data || []);
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setLoading(false); // Stop loading after fetching data
            }
        };
    
        fetchData();
    }, [regionId]);
    

    const monthlyData = [
        { "month": "January", "value": 0 },
        { "month": "February", "value": 0 },
        { "month": "March", "value": 0 },
        { "month": "April", "value": 0 },
        { "month": "May", "value": 0 },
        { "month": "June", "value": 0 },
        { "month": "July", "value": 0 },
        { "month": "August", "value": 0 },
        { "month": "September", "value": 0 },
        { "month": "October", "value": 0 },
        { "month": "November", "value": 0 },
        { "month": "December", "value": 0 }
    ];

    const getQuarterlyData = (data) => {
        const quarters = {
            Q1: ["January", "February", "March"],
            Q2: ["April", "May", "June"],
            Q3: ["July", "August", "September"],
            Q4: ["October", "November", "December"],
        };

        // Initialize quarterly sums
        const quarterlySums = { Q1: 0, Q2: 0, Q3: 0, Q4: 0 };

        // Aggregate data into quarters
        data.forEach(({ month, value }) => {
            for (const [quarter, months] of Object.entries(quarters)) {
                if (months.includes(month)) {
                    quarterlySums[quarter] += value;
                }
            }
        });

        return {
            labels: Object.keys(quarterlySums),
            datasets: [
                {
                    label: "Quarterly Data",
                    data: Object.values(quarterlySums),
                    borderColor: "#6F5FE7",
                    backgroundColor: "rgba(111, 95, 231, 0.2)",
                    borderWidth: 2,
                    tension: 0.4,
                },
            ],
        };
    };

    const getSalesChartData = () => getQuarterlyData(salesData)
    const getClientsChartData = () => getQuarterlyData(clientsData);


    // Chart options
    const options = {
        responsive: true,
        plugins: {
            legend: { position: "top" },
            tooltip: { enabled: true },
        },
        scales: {
            x: { grid: { color: "#444" }, ticks: { color: "#ccc" } },
            y: { grid: { color: "#444" }, ticks: { color: "#ccc" } },
        },
    };

  if (loading) return <p className="text-white"><Loader /></p>;


    return (
        <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-13 text-white">
            <Toaster position="top-center" reverseOrder={false} />
            <NavbarMain />
            <NavbarRouting />
            <h2 className="text-2xl font-bold mt-6 mb-5">Region Graph View</h2>

            {/* Region Selector */}
            <div className="flex gap-4 mb-5 justify-between items-center">
                <select
                    className="bg-[#1A1A1F] p-3 rounded-lg text-white"
                    value={regionId}
                    onChange={e => setRegionId(e.target.value)}
                >
                    <option value="">Select Region</option>
                    {regions.map(region => (
                        <option key={region._id} value={region._id}>{region.name}</option>
                    ))}
                </select>

                <button
                    className="p-3 gap-2 px-5 w-auto flex justify-between items-center rounded-lg bg-[#6F5FE7] cursor-pointer"
                    onClick={() => navigate("/statistics/region-data", { state: { salesData, clientsData } })}
                >
                    Go to Tabular View
                    <CiViewTable size={20} />
                </button>
            </div>
            <div className="w-full flex gap-6">
                <div className="bg-[#1A1A1F] p-6 rounded-lg shadow-lg w-1/2">
                    <h3 className="text-lg font-semibold mb-3">Sales Quarterly Graph</h3>
                    <Line data={getSalesChartData()} options={options} />
                </div>
                <div className="bg-[#1A1A1F] p-6 rounded-lg shadow-lg w-1/2">
                    <h3 className="text-lg font-semibold mb-3">Clients Quarterly Graph</h3>
                    <Line data={getClientsChartData()} options={options} />
                </div>
            </div>

        </div>
    );
};

export default RegionGraph;
