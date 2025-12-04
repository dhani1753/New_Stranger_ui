import React, { useState, useEffect } from "react";
import axios from "axios";
import { Toaster, toast } from "react-hot-toast";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Drawer = ({ isOpen, onClose, regionId, fetchRegions }) => {
    const [formData, setFormData] = useState({ name: "", shortCode: "" });
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Unauthorized. Please log in.");
            return;
        }
        if (regionId) {
            setIsEditing(true);
            const fetchRegionDetails = async () => {
                try {
                    const response = await axios.get(`${BASE_URL}/api/regions/${regionId}`, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                    });
                    setFormData({ name: response.data.name, shortCode: response.data.shortCode });
                } catch (error) {
                    toast.error("Error fetching region details");
                }
            };
            fetchRegionDetails();
        } else {
            setIsEditing(false);
            setFormData({ name: "", shortCode: "" });
        }
    }, [regionId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Unauthorized. Please log in.");
            return;
        }

        try {
            if (isEditing) {
                // Editing existing region
                const response = await axios.put(
                    `${BASE_URL}/api/regions/edit/${regionId}`,
                    { name: formData.name, shortCode: formData.shortCode },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                toast.success("Region updated successfully");
            } else {
                // Adding new region
                const response = await axios.post(
                    `${BASE_URL}/api/regions/add`,
                    { name: formData.name, shortCode: formData.shortCode },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                toast.success("Region added successfully");
            }

            fetchRegions(); // Update the region list
            onClose(); // Close the drawer
        } catch (error) {
            toast.error("Error saving region");
        }
    };

    return (
        <div className={`fixed top-0 right-0 min-h-screen overflow-y-auto h-full px-5 w-1/4 bg-[#1F1F24] shadow-lg ${isOpen ? "translate-x-0" : "translate-x-full"} transition-transform duration-300 ease-in-out`}>
            <div className="p-6 text-white">
                <button onClick={onClose} className="text-white cursor-pointer text-xl absolute top-4 right-4">✖</button>
                <h2 className="text-xl font-semibold mb-4">{isEditing ? "Edit Region" : "Create Region"}</h2>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Region Name"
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
                    <button type="submit" className="bg-[#6F5FE7] p-2 py-4 rounded-2xl text-white font-semibold">
                        {isEditing ? "Save Changes" : "Add Region"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Drawer;
