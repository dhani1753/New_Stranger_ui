import { Listbox } from "@headlessui/react";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Drawer = ({ isOpen, onClose, centreId, fetchCentres }) => {
    const [searchBranch, setSearchBranch] = useState("");
    const [searchRegion, setSearchRegion] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        shortCode: "",
        centreId: "",
        branchName: "",
        branchId: "",
        regionId: "",
        payCriteria: "",
        status: "",
    });
    const [branches, setBranches] = useState([]);
    const [regions, setRegions] = useState([]);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem("token");
            if (!token) {
                toast.error("Unauthorized. Please log in.");
                return;
            }

            try {
                const [branchesResponse, regionsResponse] = await Promise.all([
                    axios.get(`${BASE_URL}/api/branches/`, {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                    axios.get(`${BASE_URL}/api/regions/`, {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                ]);
                setBranches(branchesResponse.data);
                setRegions(regionsResponse.data);
            } catch (error) {
                toast.error("Error fetching branches or regions");
            }
        };

        fetchData();

        if (centreId) {
            setIsEditing(true);
            const fetchCentreDetails = async () => {
                const token = localStorage.getItem("token");
                if (!token) {
                    toast.error("Unauthorized. Please log in.");
                    return;
                }

                try {
                    const response = await axios.get(`${BASE_URL}/api/centres/${centreId}`, {
                        headers: { Authorization: `Bearer ${token}` },
                    });

                    // Ensure the response contains valid data
                    if (response && response.data) {
                        const centreData = response.data;
                        setFormData({
                            ...centreData,
                            branchId: centreData.branchId._id, // Ensure we set the _id for branch
                            regionId: centreData.regionId._id, // Ensure we set the _id for region
                        });
                    } else {
                        toast.error("No data received for the centre.");
                    }
                } catch (error) {
                    toast.error("Error fetching centre details: " + (error.response ? error.response.data.message : error.message));
                }
            };

            fetchCentreDetails();
        } else {
            setIsEditing(false);
            setFormData({
                name: "",
                shortCode: "",
                centreId: "",
                branchId: "",
                branchName: "",
                regionId: "",
                payCriteria: "",
                status: "", // Reset the status
            });
        }
    }, [centreId]);

    const handleBranchChange = (value) => {
        const selectedBranch = branches.find((branch) => branch._id === value);
        setFormData({ ...formData, branchId: value, branchName: selectedBranch ? selectedBranch.name : "" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Unauthorized. Please log in.");
            return;
        }

        try {
            if (isEditing) {
                const response = await axios.put(
                    `${BASE_URL}/api/centres/${centreId}`,
                    formData,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                toast.success("Centre updated successfully");
            } else {
                const response = await axios.post(
                    `${BASE_URL}/api/centres/`,
                    formData,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                toast.success("Centre added successfully");
            }

            fetchCentres();
            onClose();
        } catch (error) {
            toast.error("Error saving centre");
        }
    };

    return (
        <div className={`fixed top-0 right-0 min-h-screen overflow-y-auto h-full px-5 w-1/4 bg-[#1F1F24] shadow-lg ${isOpen ? "translate-x-0" : "translate-x-full"} transition-transform duration-300 ease-in-out`}>
            <div className="p-6 text-white">
                <button onClick={onClose} className="text-white cursor-pointer text-xl absolute top-4 right-4">✖</button>
                <h2 className="text-xl font-semibold mb-4">{isEditing ? "Edit Centre" : "Add Centre"}</h2>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Centre Name"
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

                    {/* Pay Criteria Listbox */}
                    <Listbox value={formData.payCriteria} onChange={(value) => setFormData({ ...formData, payCriteria: value })}>
                        <div className="relative">
                            <Listbox.Button className="p-4 rounded-2xl border w-full text-white">
                                {formData.payCriteria ? formData.payCriteria.charAt(0).toUpperCase() + formData.payCriteria.slice(1) : "Select Pay Criteria"}
                            </Listbox.Button>
                            <Listbox.Options className="absolute z-99 bg-[#121218] mt-1 w-full rounded-2xl shadow-lg max-h-60 overflow-auto">
                                <Listbox.Option
                                    value="plus"
                                    className={({ active }) =>
                                        `cursor-pointer border-b select-none relative p-4 ${active ? "bg-blue-500 text-white" : "text-white"}`
                                    }
                                >
                                    Plus
                                </Listbox.Option>
                                <Listbox.Option
                                    value="minus"
                                    className={({ active }) =>
                                        `cursor-pointer border-b select-none relative p-4 ${active ? "bg-blue-500 text-white" : "text-white"}`
                                    }
                                >
                                    Minus
                                </Listbox.Option>
                            </Listbox.Options>
                        </div>
                    </Listbox>

                    <Listbox value={formData.regionId} onChange={(value) => setFormData({ ...formData, regionId: value })}>
                <div className="relative">
                    <Listbox.Button className="p-4 rounded-2xl border w-full text-white">
                        {formData.regionId
                            ? regions.find((region) => region._id === formData.regionId)?.name
                            : "Select Region"}
                    </Listbox.Button>
                    <Listbox.Options className="absolute z-99 bg-[#121218] mt-1 w-full rounded-2xl shadow-lg max-h-60 overflow-auto">
                        {/* Search Box Fixed at the Top */}
                        <input
                            type="text"
                            value={searchRegion}
                            onChange={(e) => setSearchRegion(e.target.value)}
                            placeholder="Search Region"
                            className="p-4 w-full bg-[#121218] text-white border-b"
                        />
                        {regions
                            .filter((region) =>
                                region.name.toLowerCase().includes(searchRegion.toLowerCase())
                            ) // Filter regions based on search
                            .map((region) => (
                                <Listbox.Option
                                    key={region._id}
                                    value={region._id}
                                    className={({ active }) =>
                                        `cursor-pointer border-b select-none relative p-4 ${
                                            active ? "bg-blue-500 text-white" : "text-white"
                                        }`
                                    }
                                >
                                    {region.name}
                                </Listbox.Option>
                            ))}
                    </Listbox.Options>
                </div>
            </Listbox>

            {/* Branch Listbox */}
            <Listbox value={formData.branchId} onChange={(value) => setFormData({ ...formData, branchId: value })}>
                <div className="relative">
                    <Listbox.Button className="p-4 rounded-2xl border w-full text-white">
                        {formData.branchId
                            ? branches.find((branch) => branch._id === formData.branchId)?.name
                            : "Select Branch"}
                    </Listbox.Button>
                    <Listbox.Options className="absolute z-999 bg-[#121218] mt-1 w-full rounded-2xl shadow-lg max-h-60 overflow-auto">
                        {/* Search Box Fixed at the Top */}
                        <input
                            type="text"
                            value={searchBranch}
                            onChange={(e) => setSearchBranch(e.target.value)}
                            placeholder="Search Branch"
                            className="p-4 w-full bg-[#121218] text-white border-b"
                        />
                        {branches
                            .filter((branch) =>
                                branch.name.toLowerCase().includes(searchBranch.toLowerCase())
                            ) // Filter branches based on search
                            .map((branch) => (
                                <Listbox.Option
                                    key={branch._id}
                                    value={branch._id}
                                    className={({ active }) =>
                                        `cursor-pointer border-b select-none relative p-4 ${
                                            active ? "bg-blue-500 text-white" : "text-white"
                                        }`
                                    }
                                >
                                    {branch.name}
                                </Listbox.Option>
                            ))}
                    </Listbox.Options>
                </div>
            </Listbox>

                    {/* Status Listbox */}
                    <Listbox value={formData.status} onChange={(value) => setFormData({ ...formData, status: value })}>
                        <div className="relative">
                            <Listbox.Button className="p-4 rounded-2xl border w-full text-white">
                                {formData.status ? formData.status.charAt(0).toUpperCase() + formData.status.slice(1) : "Select Status"}
                            </Listbox.Button>
                            <Listbox.Options className="absolute z-99 bg-[#121218] mt-1 w-full rounded-2xl shadow-lg max-h-60 overflow-auto">
                                <Listbox.Option
                                    value="active"
                                    className={({ active }) =>
                                        `cursor-pointer border-b select-none relative p-4 ${active ? "bg-blue-500 text-white" : "text-white"}`
                                    }
                                >
                                    Active
                                </Listbox.Option>
                                <Listbox.Option
                                    value="inactive"
                                    className={({ active }) =>
                                        `cursor-pointer border-b select-none relative p-4 ${active ? "bg-blue-500 text-white" : "text-white"}`
                                    }
                                >
                                    Inactive
                                </Listbox.Option>
                            </Listbox.Options>
                        </div>
                    </Listbox>

                    {/* CentreID Input */}
                    <h3 className="text-sm">000_RE_BR_CE (Code Format)</h3>
                    <input
                        type="text"
                        name="CentreID"
                        value={formData.centreId}
                        onChange={(e) => setFormData({ ...formData, centreId: e.target.value })}
                        placeholder="000_RE_BR_CE"
                        className="p-4 rounded-2xl border"
                        required
                    />

                    <button type="submit" className="bg-[#6F5FE7] text-white py-2 rounded-lg mt-4">
                        {isEditing ? "Update Centre" : "Add Centre"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Drawer;
