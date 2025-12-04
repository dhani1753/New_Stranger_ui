import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { FaTimes } from "react-icons/fa";

const EditStaffModal = ({ isOpen, onClose, staff, fetchUsers }) => {
  const [formData, setFormData] = useState({
    name: "",
    loginId: "",
    pin: "",
    role: "",
    mobileNumber: "",
    centreIds: [],
    regionIds: []
  });
  const [isLoading, setIsLoading] = useState(false);
  const BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const roles = ["CM", "ARM", "Vision", "ID", "BSS", "OT", "CT", "FM","ACC"];

  useEffect(() => {
    if (staff && isOpen) {
      setFormData({
        name: staff.name || "",
        loginId: staff.loginId || "",
        pin: staff.pin || "",
        role: staff.role || "",
        mobileNumber: staff.mobileNumber || "",
        centreIds: staff.centreIds || [],
        regionIds: staff.regionIds || []
      });
    }
  }, [staff, isOpen]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!staff || !staff._id) {
      toast.error("Invalid staff data");
      return;
    }

    try {
      setIsLoading(true);
      const token = localStorage.getItem("token");
      
      if (!token) {
        toast.error("Authentication token not found");
        return;
      }

      // Prepare data for API call - only send non-empty fields
      const updateData = {};
      Object.keys(formData).forEach(key => {
        if (formData[key] !== "" && formData[key] !== null && formData[key] !== undefined) {
          updateData[key] = formData[key];
        }
      });

      const staffId = staff._id?.$oid || staff._id;
      
      const response = await axios.patch(
        `${BASE_URL}/api/users/update/${staffId}`,
        updateData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      if (response.status === 200) {
        toast.success("Staff updated successfully!");
        fetchUsers(); // Refresh the staff list
        onClose(); // Close the modal
      }
    } catch (error) {
      console.error("Error updating staff:", error);
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.message || 
                          "Failed to update staff";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: "",
      loginId: "",
      pin: "",
      role: "",
      mobileNumber: "",
      centreIds: [],
      regionIds: []
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-[#1a1a1a] p-6 rounded-lg w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Edit Staff</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <FaTimes size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Staff Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full p-2 bg-zinc-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              placeholder="Enter staff name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Login ID
            </label>
            <input
              type="text"
              name="loginId"
              value={formData.loginId}
              onChange={handleInputChange}
              className="w-full p-2 bg-zinc-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              placeholder="Enter login ID"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              PIN
            </label>
            <input
              type="text"
              name="pin"
              value={formData.pin}
              onChange={handleInputChange}
              className="w-full p-2 bg-zinc-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              placeholder="Enter PIN"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Role
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              className="w-full p-2 bg-zinc-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              <option value="">Select Role</option>
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Mobile Number
            </label>
            <input
              type="tel"
              name="mobileNumber"
              value={formData.mobileNumber}
              onChange={handleInputChange}
              className="w-full p-2 bg-zinc-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              placeholder="Enter mobile number"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-2 px-4 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 py-2 px-4 bg-[#6F5FE7] text-white rounded-lg hover:bg-[#5f4fd7] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? "Updating..." : "Update Staff"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditStaffModal;