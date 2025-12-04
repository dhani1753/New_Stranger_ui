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

const Region = () => {
  const [regions, setRegions] = useState([]);
  const BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingRegionId, setEditingRegionId] = useState(null);
  const [loading, setLoading] = useState(true); // Initialize loading state

  const fetchRegions = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
  
    setLoading(true); // Start loading before fetching data
    try {
      const response = await axios.get(`${BASE_URL}/api/regions/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRegions(response.data);
    } catch (error) {
      toast.error("Error fetching regions");
    } finally {
      setLoading(false); // Stop loading after fetching data
    }
  };
  
  useEffect(() => {
    fetchRegions();
  }, []);

  const handleDelete = (regionId) => {
    confirmAlert({
      title: "Confirm Deletion",
      message: "Are you sure you want to delete this region?",
      buttons: [
        {
          label: "Yes",
          onClick: async () => {
            const token = localStorage.getItem("token");
            try {
              await axios.delete(`${BASE_URL}/api/regions/delete/${regionId}`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              setRegions(regions.filter((region) => region._id !== regionId));
              toast.success("Region deleted successfully");
            } catch (error) {
              toast.error("Error deleting region");
            }
          },
        },
        { label: "No" },
      ],
    });
  };

  const handleAddRegion = () => {
    setEditingRegionId(null);
    setIsDrawerOpen(true);
  };

  const handleEdit = (regionId) => {
    setEditingRegionId(regionId);
    setIsDrawerOpen(true);
  };
  if (loading) return <p className="text-white"><Loader/></p>;

  return (
    <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-13 text-white">
      <Toaster position="top-center" reverseOrder={false} />
      <NavbarMain />
      <NavbarRouting />
      <div className="w-full mt-6 h-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold">Regions</h1>
        <div onClick={handleAddRegion} className="cursor-pointer flex py-3 px-4 h-auto bg-[#6F5FE7] rounded-2xl">
          <button className="text-sm font-semibold">Add Region</button>
          <GoPlus size={24} />
        </div>
      </div>

      <div className="overflow-x-auto mt-6">
        <table className="w-full text-left border border-gray-600">
          <thead>
            <tr className="bg-[#6F5FE7] text-center text-white">
              <th className="py-3 px-4 border">Sr no.</th>
              <th className="py-3 px-4 border">Region ID</th>
              <th className="py-3 px-4 border">Region Name</th>
              <th className="py-3 px-4 border">Action</th>
            </tr>
          </thead>
          <tbody>
            {regions.map((region, index) => (
              <tr key={region._id} className="border text-center border-gray-600">
                <td className="py-3 px-4 border">{index + 1}</td>
                <td className="py-3 px-4 border">{region._id}</td>
                <td className="py-3 px-4 border"><span className="w-full flex justify-center items-center gap-2">{region.name}<FaPen
                  className="cursor-pointer text-[#6F5FE7] mr-4"
                  onClick={() => handleEdit(region._id)}
                /></span></td>
                <td className="py-3 px-4 border">
                 <span className="w-full flex justify-center items-center gap-2"> Delete
                  <FaTimes
                    className="cursor-pointer text-[#F44336]"
                    onClick={() => handleDelete(region._id)}
                  /></span>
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
        regionId={editingRegionId}
        fetchRegions={fetchRegions}
      />
    </div>
  );
};

export default Region;
