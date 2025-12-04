import axios from "axios";
import {
    CategoryScale,
    Chart as ChartJS,
    Legend,
    LinearScale,
    LineElement,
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

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const BranchGraph = () => {
    const navigate = useNavigate();
    const [salesData, setSalesData] = useState([]);
    const [clientsData, setClientsData] = useState([]);
    const [branchId, setBranchId] = useState("");
    const [branches, setBranches] = useState([]);
    const BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const [loading, setLoading] = useState(true); // Initialize loading state

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) return;

        axios.get(`${BASE_URL}/api/branches/`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(response => {
                setBranches(Array.isArray(response.data) ? response.data : []);
                setLoading(false);
            })
            .catch(error => {
                console.error("Error fetching branches:", error);
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        if (!branchId.trim()) return;
        const token = localStorage.getItem("token");
        if (!token) return;
        
        setLoading(true);

        const fetchData = async () => {
            try {
                const [salesRes, clientsRes] = await Promise.all([
                    axios.get(`${BASE_URL}/api/branches/combined-sales`, {
                        params: { branchId, year: new Date().getFullYear() },
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                    axios.get(`${BASE_URL}/api/branches/combined-clients`, {
                        params: { branchId, year: new Date().getFullYear() },
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                ]);
                setSalesData(salesRes.data || []);
                setClientsData(clientsRes.data || []);
            } catch (error) {
                console.error("Error fetching branch data:", error.response?.data || error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [branchId]);
    
    const getQuarterlyData = (data) => {
        const quarters = {
            Q1: ["January", "February", "March"],
            Q2: ["April", "May", "June"],
            Q3: ["July", "August", "September"],
            Q4: ["October", "November", "December"],
        };
    
        const quarterlySums = { Q1: 0, Q2: 0, Q3: 0, Q4: 0 };
    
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
            <h2 className="text-2xl font-bold mt-6 mb-5">Branch Graph View</h2>

            <div className="flex gap-4 mb-5 justify-between items-center">
                <select
                    className="bg-[#1A1A1F] p-3 rounded-lg text-white"
                    value={branchId}
                    onChange={e => setBranchId(e.target.value)}
                >
                    <option value="">Select Branch</option>
                    {branches.map(branch => (
                        <option key={branch._id} value={branch._id}>{branch.name}</option>
                    ))}
                </select>

                <button
                    className="p-3 gap-2 px-5 w-auto flex justify-between items-center rounded-lg bg-[#6F5FE7] cursor-pointer"
                    onClick={() => navigate("/statistics/branch-data", { state: { salesData, clientsData } })}
                >
                    Go to Tabular View
                    <CiViewTable size={20}/>
                </button>
            </div>
            <div className="w-full flex gap-6">
                <div className="bg-[#1A1A1F] p-6 rounded-lg shadow-lg w-1/2">
                    <h3 className="text-lg font-semibold mb-3">Sales Quarterly Graph</h3>
                    <Line data={getQuarterlyData(salesData)} options={options} />
                </div>
                <div className="bg-[#1A1A1F] p-6 rounded-lg shadow-lg w-1/2">
                    <h3 className="text-lg font-semibold mb-3">Clients Quarterly Graph</h3>
                    <Line data={getQuarterlyData(clientsData)} options={options} />
                </div>
            </div>
        </div>
    );
};

export default BranchGraph;