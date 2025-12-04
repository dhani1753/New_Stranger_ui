import axios from "axios";
import React, { useEffect, useState } from "react";
import { confirmAlert } from "react-confirm-alert"; // Importing react-confirm-alert
import "react-confirm-alert/src/react-confirm-alert.css"; // Import CSS for the confirmation alert
import { Toaster, toast } from "react-hot-toast";
import { FaPen, FaTimes } from "react-icons/fa";
import { GoPlus } from "react-icons/go";
import Loader from "../Loader";
import NavbarMain from "../NavbarMain";
import NavbarRouting from "../dashboard/NavbarRouting";
import Drawer from "./Drawer";

const Services = () => {
    const [services, setServices] = useState([]);
    const BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [editingServiceId, setEditingServiceId] = useState(null);
    const [loading, setLoading] = useState(true); // Initialize loading state

    const fetchServices = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;
        setLoading(true); // Start loading before fetching data

        try {
            const response = await axios.get(`${BASE_URL}/api/service/list`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            setServices(response.data);
        } catch (error) {
            console.error("Error fetching services:", error);
        } finally {
            setLoading(false); // Stop loading after fetching data
          }
    };

    useEffect(() => {
        fetchServices();
    }, []);

    const handleDelete = (serviceId) => {
        confirmAlert({
            title: "Confirm Deletion",
            message: "Are you sure you want to delete this service?",
            buttons: [
                {
                    label: "Yes",
                    onClick: async () => {
                        const token = localStorage.getItem("token");
                        try {
                            await axios.delete(`${BASE_URL}/api/service/delete/${serviceId}`, {
                                headers: {
                                    Authorization: `Bearer ${token}`,
                                },
                            });

                            // Remove service from the list without re-fetching
                            setServices(services.filter(service => service._id !== serviceId));

                            toast.success("Service deleted successfully");
                        } catch (error) {
                            toast.error("Error deleting service");
                        }
                    },
                },
                {
                    label: "No",
                    onClick: () => { },
                },
            ],
        });
    };
    const handleAddService = () => {
        setEditingServiceId(null); // Ensure no serviceId is set for adding a new service
        setIsDrawerOpen(true); // Open the drawer for adding new service
    };
    const handleEdit = (serviceId) => {
        setEditingServiceId(serviceId);
        setIsDrawerOpen(true);
    };

    if (loading) return <p className="text-white"><Loader/></p>;


    return (
        <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-13 text-white">
            <Toaster position="top-center" reverseOrder={false} />
            <NavbarMain />
            <NavbarRouting />

            <div className="w-full mt-6 h-auto flex justify-between items-center">
                <h1 className="text-2xl font-bold">Services</h1>
                <div onClick={handleAddService} className="w-auto cursor-pointer px-4 h-auto">
                    <div className="w-auto cursor-pointer gap-1 px-6 flex justify-center items-center h-12 bg-[#6F5FE7] rounded-2xl">
                        <button className="text-sm cursor-pointer font-semibold">Add Services</button>
                        <GoPlus size={24} />
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto mt-6">
                <table className="w-full text-left border border-gray-600">
                    <thead>
                        <tr className="bg-[#6F5FE7] text-center text-white">
                            <th className="py-3 px-4 border">Sr no.</th>
                            <th className="py-3 px-4 border">Service ID</th>
                            <th className="py-3 px-4 border">Service Name</th>
                            <th className="py-3 px-4 border">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {services.map((service, index) => (
                            <tr key={service._id} className="border text-center border-gray-600">
                                <td className="py-3 px-4 border">{index + 1}</td>
                                <td className="py-3 px-4 border">{service._id}</td>
                                <td className="py-3 px-4 border text-center">
                                    <span className="w-full flex justify-center items-center gap-2">
                                        {service.name}
                                        <span>
                                            <FaPen
                                                className="cursor-pointer text-[#6F5FE7]"
                                                onClick={() => handleEdit(service._id)}
                                            />
                                        </span>
                                    </span>
                                </td>
                                <td className="py-3 px-4 border flex justify-center items-center gap-2">
                                    <span
                                        className="cursor-pointer flex items-center gap-1"
                                        onClick={() => handleDelete(service._id)}
                                    >
                                        Delete <span className="text-red-500"><FaTimes /></span>
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Drawer
                isOpen={isDrawerOpen}
                onClose={() => setIsDrawerOpen(false)}
                serviceId={editingServiceId}
                fetchServices={fetchServices} // Pass fetchServices to the drawer component
            />
        </div>
    );
};

export default Services;
