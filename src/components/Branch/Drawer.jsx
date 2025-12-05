import { Listbox } from "@headlessui/react";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Toaster, toast } from "react-hot-toast";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Drawer = ({ isOpen, onClose, branchId, fetchBranches }) => {
  const [formData, setFormData] = useState({
    name: "",
    shortCode: "",
    regionId: "",
  });
  const [regions, setRegions] = useState([]);
  const [isEditing, setIsEditing] = useState(false);

  // Fetch regions + branch details
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Unauthorized. Please log in.");
      return;
    }

    const fetchRegions = async () => {
      try {
        const response = await axios.get(`${BASE_URL}/api/regions/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setRegions(response.data);
      } catch (error) {
        console.error("Error fetching regions:", error.response?.data || error);
        toast.error("Error fetching regions");
      }
    };

    const fetchBranchDetails = async () => {
      if (!branchId) {
        setIsEditing(false);
        setFormData({ name: "", shortCode: "", regionId: "" });
        return;
      }

      setIsEditing(true);

      try {
        const response = await axios.get(
          `${BASE_URL}/api/branches/${branchId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setFormData({
          name: response.data.name || "",
          shortCode: response.data.shortCode || "",
          regionId: response.data.regionId || "",
        });
      } catch (error) {
        console.error(
          "Error fetching branch details:",
          error.response?.data || error
        );
        toast.error("Error fetching branch details");
      }
    };

    fetchRegions();
    fetchBranchDetails();
  }, [branchId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Unauthorized. Please log in.");
      return;
    }

    // Optional: basic validation to ensure regionId is selected
    if (!formData.regionId) {
      toast.error("Please select a region");
      return;
    }

    try {
      if (isEditing) {
        await axios.put(
          `${BASE_URL}/api/branches/${branchId}`,
          formData,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        toast.success("Branch updated successfully");
      } else {
        await axios.post(
          `${BASE_URL}/api/branches/`,
          formData,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        toast.success("Branch added successfully");
      }

      fetchBranches();
      onClose();
    } catch (error) {
      console.error("Error saving branch:", error.response?.data || error);
      toast.error(error.response?.data?.message || "Error saving branch");
    }
  };

  return (
    <div
      className={`fixed top-0 right-0 min-h-screen overflow-y-auto h-full px-5 w-1/4 bg-[#1F1F24] shadow-lg ${
        isOpen ? "translate-x-0" : "translate-x-full"
      } transition-transform duration-300 ease-in-out`}
    >
      <Toaster />
      <div className="p-6 text-white relative">
        <button
          onClick={onClose}
          className="text-white cursor-pointer text-xl absolute top-4 right-4"
          type="button"
        >
          ✖
        </button>
        <h2 className="text-xl font-semibold mb-4">
          {isEditing ? "Edit Branch" : "Add Branch"}
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, name: e.target.value }))
            }
            placeholder="Branch Name"
            className="p-4 rounded-2xl border bg-transparent text-white"
            required
          />

          <input
            type="text"
            name="shortCode"
            value={formData.shortCode}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, shortCode: e.target.value }))
            }
            placeholder="Short Code"
            className="p-4 rounded-2xl border bg-transparent text-white"
            required
          />

          <Listbox
            value={formData.regionId}
            onChange={(value) =>
              setFormData((prev) => ({
                ...prev,
                regionId: value,
              }))
            }
          >
            <div className="relative">
              <Listbox.Button className="p-4 rounded-2xl border w-full text-left text-white bg-transparent">
                {formData.regionId
                  ? regions.find((region) => region.id === formData.regionId)
                      ?.name || "Select Region"
                  : "Select Region"}
              </Listbox.Button>

              <Listbox.Options className="absolute z-10 bg-[#121218] mt-1 w-full rounded-2xl shadow-lg max-h-60 overflow-auto">
                {regions.map((region) => (
                  <Listbox.Option
                    key={region.id}
                    value={region.id}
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
