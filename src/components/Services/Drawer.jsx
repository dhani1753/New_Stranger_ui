import React, { useState, useEffect } from "react";
import axios from "axios";
import { Toaster, toast } from "react-hot-toast";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Drawer = ({ isOpen, onClose, serviceId, fetchServices }) => {
    const [formData, setFormData] = useState({
        name: "",
    });
    const [isEditing, setIsEditing] = useState(false);

    // Fetch the service details if editing
    useEffect(() => {
        if (serviceId) {
            setIsEditing(true);
            const fetchServiceDetails = async () => {
                try {
                    const response = await axios.get(`${BASE_URL}/api/service/${serviceId}`);
                    setFormData({ name: response.data.name });
                } catch (error) {
                    console.error("Error fetching service details:", error);
                    toast.error("Error fetching service details");
                }
            };
            fetchServiceDetails();
        } else {
            setIsEditing(false);
            setFormData({ name: "" }); // Reset form for new service
        }
    }, [serviceId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Unauthorized. Please log in.");
            return;
        }

        try {
            if (isEditing) {
                // Editing existing service
                const response = await axios.put(
                    `${BASE_URL}/api/service/edit/${serviceId}`,
                    { name: formData.name },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                    }
                );
                toast.success(response.data.message || "Service updated successfully");
            } else {
                // Adding new service
                const response = await axios.post(
                    `${BASE_URL}/api/service/add`,
                    { name: formData.name },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                    }
                );
                toast.success(response.data.message || "Service added successfully");
            }

            // Fetch updated services after add/edit
            fetchServices();
            setFormData({ name: "" }); // Reset the form data
            onClose(); // Close drawer after submission
        } catch (error) {
            console.error("Service Save Error:", error);
            toast.error(error.response?.data?.message || "Error saving service");
        }
    };

    return (
        <div
            className={`fixed top-0 right-0 min-h-screen overflow-y-auto h-full px-5 w-1/4 rounded-l-4xl bg-[#1F1F24] shadow-lg transform ${
                isOpen ? "translate-x-0" : "translate-x-full"
            } transition-transform duration-300 ease-in-out`}
        >
            <div className="p-6 text-white">
                <button onClick={onClose} className="text-white cursor-pointer text-xl absolute top-4 right-4">
                    ✖
                </button>
                <h2 className="text-xl font-semibold mb-4">{isEditing ? "Edit Service" : "Create Service"}</h2>
                <form className="flex mt-[3vw] flex-col gap-4" onSubmit={handleSubmit}>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Service Name"
                        className="p-4 rounded-2xl border"
                        required
                    />
                    <button
                        type="submit"
                        className="bg-[#6F5FE7] p-2 py-4 rounded-2xl text-white font-semibold"
                    >
                        {isEditing ? "Save Changes" : "Add Service"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Drawer;
