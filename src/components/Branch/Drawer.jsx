import { Listbox } from "@headlessui/react";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Toaster, toast } from "react-hot-toast";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Drawer = ({ isOpen, onClose, branchId, fetchBranches }) => {
    const [formData, setFormData] = useState({ name: "", shortCode: "", regionId: "" });
    const [regions, setRegions] = useState([]); // Store the regions to populate the select dropdown
    const [isEditing, setIsEditing] = useState(false);

    // Fetch regions to show in the select dropdown (if not already fetched in parent component)
    useEffect(() => {
        const fetchRegions = async () => {
            const token = localStorage.getItem("token"); // Get the token outside the form submission
            if (!token) {
                toast.error("Unauthorized. Please log in.");
                return;
            }
            try {
                const response = await axios.get(`${BASE_URL}/api/regions/`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setRegions(response.data);
            } catch (error) {
                toast.error("Error fetching regions");
            }
        };

        fetchRegions();

        if (branchId) {
            setIsEditing(true);
            const fetchBranchDetails = async () => {
                const token = localStorage.getItem("token");
                if (!token) {
                    toast.error("Unauthorized. Please log in.");
                    return;
                }

                try {
                    const response = await axios.get(`${BASE_URL}/api/branches/${branchId}`, {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    setFormData({ name: response.data.name, shortCode: response.data.shortCode, regionId: response.data.regionId });
                } catch (error) {
                    toast.error("Error fetching branch details");
                }
            };
            fetchBranchDetails();
        } else {
            setIsEditing(false);
            setFormData({ name: "", shortCode: "", regionId: "" });
        }
    }, [branchId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Unauthorized. Please log in.");
            return;
        }

        try {
            if (isEditing) {
                // Editing existing branch
                const response = await axios.put(
                    `${BASE_URL}/api/branches/${branchId}`,
                    formData,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                toast.success("Branch updated successfully");
            } else {
                // Adding new branch
                const response = await axios.post(
                    `${BASE_URL}/api/branches/`,
                    formData,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                toast.success("Branch added successfully");
            }

            fetchBranches(); // Update the branch list
            onClose(); // Close the drawer
        } catch (error) {
            toast.error("Error saving branch");
        }
    };

    return (
        <div className={`fixed top-0 right-0 min-h-screen overflow-y-auto h-full px-5 w-1/4 bg-[#1F1F24] shadow-lg ${isOpen ? "translate-x-0" : "translate-x-full"} transition-transform duration-300 ease-in-out`}>
            <div className="p-6 text-white">
                <button onClick={onClose} className="text-white cursor-pointer text-xl absolute top-4 right-4">✖</button>
                <h2 className="text-xl font-semibold mb-4">{isEditing ? "Edit Branch" : "Add Branch"}</h2>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Branch Name"
                        className="p-4 rounded-2xl border"
                        required
                    />
                    <input
                        type="text"
                        name="shortCode"
                        value={formData.shortCode}
                        onChange={(e) => setFormData({ ...formData, shortCode: e.target.value })}
                        placeholder="Short Code"
                        className="p-4 rounded-2xl border"
                        required
                    />
                    <Listbox
                        value={formData.regionId}
                        onChange={(value) => setFormData({ ...formData, regionId: value })}
                    >
                        <div className="relative">
                            <Listbox.Button className="p-4 rounded-2xl border w-full text-white">
                                {formData.regionId ? regions.find(region => region._id === formData.regionId)?.name : "Select Region"}
                            </Listbox.Button>
                            <Listbox.Options className="absolute bg-[#121218] mt-1 w-full rounded-2xl shadow-lg max-h-60 overflow-auto">
                                {regions.map((region) => (
                                    <Listbox.Option
                                        key={region._id}
                                        value={region._id}
                                        className={({ active }) =>
                                            `cursor-pointer border-b select-none relative p-4 ${active ? "bg-blue-500 text-white" : "text-white"}`
                                        }
                                    >
                                        {region.name}
                                    </Listbox.Option>
                                ))}
                            </Listbox.Options>
                        </div>
                    </Listbox>
                    <button
                        type="submit"
                        className="bg-[#6F5FE7] text-white py-2 rounded-lg mt-4"
                    >
                        {isEditing ? "Update Branch" : "Add Branch"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Drawer;
