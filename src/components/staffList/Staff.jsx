import { Listbox } from "@headlessui/react";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import { FaAngleDown, FaEdit } from "react-icons/fa";
import { GoPasskeyFill, GoPlus } from "react-icons/go";
import NavbarRouting from "../dashboard/NavbarRouting";
import Loader from "../Loader";
import NavbarMain from "../NavbarMain";
import AccessModal from "./AccessModal";
import Drawer from "./Drawer";
import EditStaffModal from "./EditStaffModal";

const Staff = () => {
  const [staffList, setStaffList] = useState([]);
  const [filteredStaff, setFilteredStaff] = useState([]);
  const [selectedRole, setSelectedRole] = useState("All");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [staffToEdit, setStaffToEdit] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const roles = ["CM", "ARM", "Vision", "ID", "BSS", "OT", "CT", "FM","ACC","HEAD"];

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("No token found");
        return;
      }

      const response = await axios.get(`${BASE_URL}/api/users/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setStaffList(response.data);
      setFilteredStaff(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    let result = [...staffList];
    if (selectedRole !== "All") {
      result = result.filter((staff) => staff.role === selectedRole);
    }
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (staff) =>
          (staff.name && staff.name.toLowerCase().includes(query)) ||
          (staff.loginId && staff.loginId.toLowerCase().includes(query)) ||
          (staff.mobileNumber && staff.mobileNumber.includes(query)) ||
          (staff.role && staff.role.toLowerCase().includes(query)) ||
          (Array.isArray(staff.centreIds) && staff.centreIds.some(center => center?.centreId?.toLowerCase().includes(query))) ||
          (Array.isArray(staff.regionIds) && staff.regionIds.some(region => region?.name?.toLowerCase().includes(query))) ||
          (staff.pin && staff.pin.toLowerCase().includes(query))
      );
    }

    setFilteredStaff(result);
  }, [selectedRole, searchQuery, staffList]);

  const handleRoleFilter = (role) => {
    setSelectedRole(role);
  };

  const handleAccessClick = (staff) => {
    setSelectedStaff(staff);
    setIsModalOpen(true);
  };

  const handleEditClick = (staff) => {
    setStaffToEdit(staff);
    setIsEditModalOpen(true);
  };

  return (
    <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-13 text-white">
      <Toaster position="top-center" reverseOrder={false} />
      <NavbarMain />
      <NavbarRouting />

      <div className="flex flex-wrap gap-4 mt-5 mb-5">
        <div className="relative">
          <Listbox value={selectedRole} onChange={handleRoleFilter}>
            <Listbox.Button className="w-48 h-auto py-2 px-4 text-left text-white border border-gray-500 bg-zinc-800 rounded-lg flex items-center justify-between">
              {selectedRole} <FaAngleDown className="ml-5" size={20} />
            </Listbox.Button>
            <Listbox.Options className="absolute w-full z-10 bg-[#0D0D11] mt-1 border border-gray-700 rounded-lg shadow-lg">
              {["All", ...roles].map((role) => (
                <Listbox.Option key={role} value={role} className="cursor-pointer px-4 py-2 text-gray-300">
                  {role}
                </Listbox.Option>
              ))}
            </Listbox.Options>
          </Listbox>
        </div>

        <input
          type="text"
          placeholder="Search center..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="border bg-zinc-800 border-gray-500 p-2 text-white rounded-lg w-full sm:w-1/2 md:w-1/3"
        />

        <div onClick={() => setIsDrawerOpen(true)} className="ml-auto">
          <div className="cursor-pointer gap-1 px-6 flex justify-center items-center h-10 bg-[#6F5FE7] rounded-lg">
            <button className="text-sm cursor-pointer font-semibold">Add Staff</button>
            <GoPlus size={20} />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="w-full flex justify-center items-center mt-6">
          <Loader />
        </div>
      ) : filteredStaff.length === 0 ? (
        <div className="w-full flex justify-center items-center mt-10 text-gray-400">
          No staff members found matching your criteria
        </div>
      ) : (
        <div className="overflow-x-auto mt-6">
          <table className="w-full text-left border border-gray-600">
            <thead>
              <tr className="bg-[#6F5FE7] text-center text-white">
                <th className="py-3 px-4 border">Sr no.</th>
                <th className="py-3 px-4 border">Center ID</th>
                <th className="py-3 px-4 border">Login ID</th>
                <th className="py-3 px-4 border">Pin</th>
                <th className="py-3 px-4 border">Staff Name</th>
                <th className="py-3 px-4 border">Mobile</th>
                <th className="py-3 px-4 border">Role</th>
                <th className="py-3 px-4 border">Area</th>
                <th className="py-3 px-4 border">Access</th>
                <th className="py-3 px-4 border">Edit</th>
              </tr>
            </thead>
            <tbody>
              {filteredStaff.map((staff, index) => (
                <tr key={staff._id?.$oid || index} className="border text-center border-gray-600">
                  <td className="py-3 px-4 border">{index + 1}</td>
                  <td className="py-3 px-4 border">
                    {Array.isArray(staff.centreIds) && staff.centreIds.length > 0
                      ? staff.centreIds.map((center) => center?.centreId || center.$oid || "Unknown").join(", ")
                      : "N/A"}
                  </td>
                  <td className="py-3 px-4 border">{staff.loginId || "N/A"}</td>
                  <td className="py-3 px-4 border">{staff.pin || "N/A"}</td>
                  <td className="py-3 px-4 border">{staff.name || "N/A"}</td>
                  <td className="py-3 px-4 border">{staff.mobileNumber || "N/A"}</td>
                  <td className="py-3 px-4 border">{staff.role || "N/A"}</td>
                  <td className="py-3 px-4 border">
                    {Array.isArray(staff.regionIds) && staff.regionIds.length > 0
                      ? staff.regionIds.map((region) => region?.name || region.$oid || "Unknown").join(", ")
                      : "N/A"}
                  </td>
                  <td className="py-3 px-4 border text-center">
                    <span
                      onClick={() => handleAccessClick(staff)}
                      className="text-lg text-blue-500 text-center flex justify-center items-center cursor-pointer"
                    >
                      <GoPasskeyFill />
                    </span>
                  </td>
                  <td className="py-3 px-4 border text-center">
                    <span
                      onClick={() => handleEditClick(staff)}
                      className="text-lg text-green-500 text-center flex justify-center items-center cursor-pointer hover:text-green-400 transition-colors"
                    >
                      <FaEdit />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Drawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} fetchUsers={fetchUsers} />
      <AccessModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} staff={selectedStaff} />
      <EditStaffModal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
        staff={staffToEdit} 
        fetchUsers={fetchUsers}
      />
    </div>
  );
};

export default Staff;