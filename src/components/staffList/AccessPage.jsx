import { Combobox } from "@headlessui/react";
import axios from "axios";
import { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import NavbarMain from "../NavbarMain";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const AccessPage = () => {
    const [queryRegion, setQueryRegion] = useState("");
    const [queryBranch, setQueryBranch] = useState("");
    const token = localStorage.getItem("token");

    const [selectedRegion, setSelectedRegion] = useState(null);
    const [selectedBranches, setSelectedBranches] = useState([]);

    const [regions, setRegions] = useState([]);
    const [branches, setBranches] = useState([]);

    // Fetch regions from API
    useEffect(() => {
        if (!token) return;
        axios
            .get(`${BASE_URL}/api/regions/`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            .then((res) => setRegions(res.data.map((item) => item.name)))
            .catch((err) => console.error("Error fetching regions:", err));
    }, [token]);

    // Fetch branches from API
    useEffect(() => {
        if (!token) return;
        axios
            .get(`${BASE_URL}/api/branches/`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            .then((res) => setBranches(res.data)) // Store full branch data
            .catch((err) => console.error("Error fetching branches:", err));
    }, [token]);

    // Filtered branches based on selected region
    const filteredBranches = selectedRegion
        ? branches.filter(branch => branch.region_name === selectedRegion)
        : [];

    const addRegion = (region) => {
        setSelectedRegion(region);
        setSelectedBranches([]); // Reset branches when region changes
    };

    const addBranch = (branch) => {
        if (!selectedBranches.includes(branch)) {
            setSelectedBranches([...selectedBranches, branch]);
        }
    };

    const removeBranch = (branch) => {
        setSelectedBranches(selectedBranches.filter((b) => b !== branch));
    };

    return (
        <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-13 text-white">
            <Toaster position="top-center" reverseOrder={false} />
            <NavbarMain />
            <div className="px-4 flex w-auto flex-col gap-4 h-auto relative text-white">
                <h3>Select Region</h3>
                {/* Region Dropdown */}
                <Combobox value={selectedRegion} onChange={addRegion}>
                    <div className="relative">
                        <Combobox.Input
                            className="w-52 px-4 text-white bg-[#1F1F24] border border-zinc-200 rounded-xl h-12 focus:outline-none"
                            placeholder="Select Region"
                            onChange={(event) => setQueryRegion(event.target.value)}
                        />
                        <Combobox.Options className="absolute z-10 mt-1 w-full bg-[#1F1F24] border border-zinc-200 rounded-xl shadow-lg max-h-60 overflow-auto">
                            {regions
                                .filter(region => region.toLowerCase().includes(queryRegion.toLowerCase()))
                                .map((region, index) => (
                                    <Combobox.Option key={index} className="px-4 py-2 cursor-pointer hover:bg-zinc-700" value={region}>
                                        {region}
                                    </Combobox.Option>
                                ))}
                        </Combobox.Options>
                    </div>
                </Combobox>

                {/* Selected Region */}
                {selectedRegion && (
                    <div className="bg-gray-700 w-42 px-3 py-1 rounded flex items-center">
                        {selectedRegion}
                    </div>
                )}

                {/* Branch Dropdown (Filtered by Selected Region) */}
                <Combobox value={queryBranch} onChange={addBranch}>
                    <div className="relative">
                        <Combobox.Input
                            className="w-52 px-4 text-white bg-[#1F1F24] border border-zinc-200 rounded-xl h-12 focus:outline-none"
                            placeholder="Select Branch"
                            onChange={(event) => setQueryBranch(event.target.value)}
                        />
                        <Combobox.Options className="absolute z-10 mt-1 w-full bg-[#1F1F24] border border-zinc-200 rounded-xl shadow-lg max-h-60 overflow-auto">
                            {filteredBranches
                                .filter(branch => branch.name.toLowerCase().includes(queryBranch.toLowerCase()))
                                .map((branch, index) => (
                                    <Combobox.Option key={index} className="px-4 py-2 cursor-pointer hover:bg-zinc-700" value={branch.name}>
                                        {branch.name}
                                    </Combobox.Option>
                                ))}
                        </Combobox.Options>
                    </div>
                </Combobox>

                {/* Selected Branches */}
                <div className="flex flex-wrap gap-2">
                    {selectedBranches.map((branch, index) => (
                        <div key={index} className="bg-gray-700 cursor-pointer px-3 py-1 rounded flex items-center">
                            {branch}
                            <button className="ml-2 text-red-500" onClick={() => removeBranch(branch)}>✕</button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AccessPage;
