import axios from "axios";
import React, { useEffect, useState } from "react";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import { Toaster, toast } from "react-hot-toast";
import { FaPen, FaTimes } from "react-icons/fa";
import { GoPlus } from "react-icons/go";
import NavbarRouting from "../dashboard/NavbarRouting";
import Loader from "../Loader";
import NavbarMain from "../NavbarMain";
import Drawer from "./Drawer";

const regionSortOrder = [
    "Navi Mumbai",
    "Mumbai",
    "Thane",
    "Kalyan Dombivali",
    "Vasai Virar",
    "Pune",
    "Pimpri Chinchwad",
    "Rest of Maharashtra",
    "Goa",
    "Bengaluru",
    "Karnataka",
    "Delhi",
    "Gujarat",
    "Rajasthan",
    "Uttarpradesh",
    "Uttrakhand",
    "Kerela",
    "Hydrabad",
];

const Branch = () => {
    const [branches, setBranches] = useState([]);
    const BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [editingBranchId, setEditingBranchId] = useState(null);
    const [loading, setLoading] = useState(true); // Initialize loading state

    const fetchBranches = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;
        setLoading(true); // Start loading before fetching data

        try {
            const response = await axios.get(`${BASE_URL}/api/branches/`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            // Get the data from the API response
            const apiData = response.data || [];

            // Create a Map for quick lookup of region sort order
            const regionOrderMap = new Map(
                regionSortOrder.map((region, index) => [region, index])
            );

            // Sort the data based on the custom region order
            const sortedData = [...apiData].sort((a, b) => {
                const regionA = a.regionName || "";
                const regionB = b.regionName || "";

                const indexA = regionOrderMap.has(regionA)
                    ? regionOrderMap.get(regionA)
                    : Infinity;
                const indexB = regionOrderMap.has(regionB)
                    ? regionOrderMap.get(regionB)
                    : Infinity;

                // If regions are the same, sort by branch name alphabetically
                if (indexA === indexB) {
                    return a.name.localeCompare(b.name);
                }

                return indexA - indexB;
            });
            setBranches(sortedData);
        } catch (error) {
            toast.error("Error fetching branches");
        } finally {
            setLoading(false); // Stop loading after fetching data
        }
    };

    useEffect(() => {
        fetchBranches();
    }, []);

    const handleDelete = (branchId) => {
        confirmAlert({
            title: "Confirm Deletion",
            message: "Are you sure you want to delete this branch?",
            buttons: [
                {
                    label: "Yes",
                    onClick: async () => {
                        const token = localStorage.getItem("token");
                        try {
                            await axios.delete(`${BASE_URL}/api/branches/${branchId}`, {
                                headers: { Authorization: `Bearer ${token}` },
                            });
                            setBranches(branches.filter((branch) => branch._id !== branchId));
                            toast.success("Branch deleted successfully");
                        } catch (error) {
                            toast.error("Error deleting branch");
                        }
                    },
                },
                { label: "No" },
            ],
        });
    };

    const handleAddBranch = () => {
        setEditingBranchId(null);
        setIsDrawerOpen(true);
    };

    const handleEdit = (branchId) => {
        setEditingBranchId(branchId);
        setIsDrawerOpen(true);
    };
    if (loading)
        return (
            <p className="text-white">
                <Loader />
            </p>
        );

    return (
        <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-13 text-white">
            <Toaster position="top-center" reverseOrder={false} />
            <NavbarMain />
            <NavbarRouting />
            <div className="w-full mt-6 h-auto flex justify-between items-center">
                <h1 className="text-2xl font-bold">Branches</h1>
                <div
                    onClick={handleAddBranch}
                    className="cursor-pointer flex py-3 px-4 h-auto bg-[#6F5FE7] rounded-2xl"
                >
                    <button className="text-sm font-semibold">Add Branch</button>
                    <GoPlus size={24} />
                </div>
            </div>

            <div className="overflow-x-auto mt-6">
                <table className="w-full text-left border border-gray-600">
                    <thead>
                        <tr className="bg-[#6F5FE7] text-center text-white">
                            <th className="py-3 px-4 border">Sr no.</th>
                            <th className="py-3 px-4 border">Area Code</th>
                            <th className="py-3 px-4 border">Area Name</th>
                            <th className="py-3 px-4 border">Region Name</th>
                            <th className="py-3 px-4 border">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {branches.map((branch, index) => (
                            <tr key={branch._id} className="border text-center border-gray-600">
                                <td className="py-3 px-4 border">{index + 1}</td>
                                <td className="py-3 px-4 border">{branch.shortCode}</td>
                                <td className="py-3 px-4 border">
                                    <span className="w-full flex justify-center items-center gap-2">
                                        {branch.name}
                                        <FaPen
                                            className="cursor-pointer text-[#6F5FE7] mr-4"
                                            onClick={() => handleEdit(branch._id)}
                                        />
                                    </span>
                                </td>
                                <td className="py-3 px-4 border">{branch.regionName}</td>
                            
                                <td className="py-3 px-4 border">
                                    <span className="w-full flex justify-center items-center gap-2">
                                        Delete
                                        <FaTimes
                                            className="cursor-pointer text-[#F44336]"
                                            onClick={() => handleDelete(branch._id)}
                                        />
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Drawer Component */}
            <Drawer
                isOpen={isDrawerOpen}
                onClose={() => setIsDrawerOpen(false)}
                branchId={editingBranchId}
                fetchBranches={fetchBranches}
            />
        </div>
    );
};

export default Branch;