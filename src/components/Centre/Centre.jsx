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
import Drawer from "./Drawer"; // Existing centre drawer

const Centre = () => {
  const [centres, setCentres] = useState([]);
  const BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingCentreId, setEditingCentreId] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔑 new state for UPI drawer
  const [isUpiDrawerOpen, setIsUpiDrawerOpen] = useState(false);
  const [currentUpis, setCurrentUpis] = useState([]);
  const [activeCentreId, setActiveCentreId] = useState(null);

  // Define the custom sorting order for regions
  const regionSortOrder = [
    "Navi Mumbai",
    "Mumbai", 
    "Thane",
    "Kalyan Dombivali",
    "Vasai Virar",
    "Pune",
    "Pimpri Chinchwad",
    "Rest of Maharashtra",
    "Goa",
    "Bengaluru",
    "Karnataka",
    "Delhi",
    "Gujarat",
    "Rajasthan",
    "Uttarpradesh",
    "Uttrakhand",
    "Kerela",
    "Hydrabad"
  ];

  // Function to sort centres by region
  const sortCentresByRegion = (centresArray) => {
    return centresArray.sort((a, b) => {
      const regionA = a.regionId?.name || "Unknown";
      const regionB = b.regionId?.name || "Unknown";
      
      const indexA = regionSortOrder.indexOf(regionA);
      const indexB = regionSortOrder.indexOf(regionB);
      
      // If region not found in sort order, place at end
      const orderA = indexA === -1 ? regionSortOrder.length : indexA;
      const orderB = indexB === -1 ? regionSortOrder.length : indexB;
      
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      
      // If same region order, sort alphabetically by region name
      return regionA.localeCompare(regionB);
    });
  };

  const fetchCentres = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setLoading(true);

    try {
      const response = await axios.get(`${BASE_URL}/api/centres/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      // Sort centres by region before setting state
      const sortedCentres = sortCentresByRegion(response.data);
      setCentres(sortedCentres);
    } catch (error) {
      toast.error("Error fetching centres");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCentres();
  }, []);

  const handleDelete = (centreId) => {
    confirmAlert({
      title: "Confirm Deletion",
      message: "Are you sure you want to delete this centre?",
      buttons: [
        {
          label: "Yes",
          onClick: async () => {
            const token = localStorage.getItem("token");
            try {
              await axios.delete(`${BASE_URL}/api/centres/${centreId}`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              const updatedCentres = centres.filter((centre) => centre._id !== centreId);
              setCentres(sortCentresByRegion(updatedCentres));
              toast.success("Centre deleted successfully");
            } catch (error) {
              toast.error("Error deleting centre");
            }
          },
        },
        { label: "No" },
      ],
    });
  };

  const handleAddCentre = () => {
    setEditingCentreId(null);
    setIsDrawerOpen(true);
  };

  const handleEdit = (centreId) => {
    setEditingCentreId(centreId);
    setIsDrawerOpen(true);
  };

  const handleStatusChange = async (centreId, currentStatus) => {
    const token = localStorage.getItem("token");
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    try {
      await axios.put(
        `${BASE_URL}/api/centres/${centreId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchCentres(); // This will automatically sort the updated data
      toast.success(`Centre status updated to ${newStatus}`);
    } catch (error) {
      console.error("Update Error:", error.response?.data || error);
      toast.error("Error updating centre status");
    }
  };

  // === UPI Drawer handlers ===
  const handleOpenUpiDrawer = (id) => {
    const centre = centres.find((c) => c._id === id);
    setCurrentUpis(centre.upis || []);
    setActiveCentreId(id);
    setIsUpiDrawerOpen(true);
  };

  const handleUpiChange = (index, field, value) => {
    const updated = [...currentUpis];
    updated[index][field] = value;
    setCurrentUpis(updated);
  };

  const addUpiField = () => {
    if (currentUpis.length < 4) {
      setCurrentUpis([...currentUpis, { upiId: "", accountHolder: "" }]);
    } else {
      toast.error("Max 4 UPI accounts");
    }
  };

  const saveUpis = async () => {
    const token = localStorage.getItem("token");
    try {
      await axios.patch(
        `${BASE_URL}/api/centres/centres/${activeCentreId}/upis`,
        { upis: currentUpis },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("UPI details saved");
      fetchCentres(); // This will fetch and sort the updated data
      setIsUpiDrawerOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save UPI details");
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="w-full py-5 min-h-screen h-auto bg-[#0D0D11] px-13 text-white">
      <Toaster position="top-center" reverseOrder={false} />
      <NavbarMain />
      <NavbarRouting />

      <div className="w-full mt-6 h-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold">Centres</h1>
        <div
          onClick={handleAddCentre}
          className="cursor-pointer flex py-3 px-4 h-auto bg-[#6F5FE7] rounded-2xl"
        >
          <button className="text-sm font-semibold">Add Centre</button>
          <GoPlus size={24} />
        </div>
      </div>

      <div className="overflow-x-auto mt-6">
        <table className="w-full text-left border border-gray-600">
          <thead>
            <tr className="bg-[#6F5FE7] text-center text-white">
              <th className="py-3 px-4 border">Sr no.</th>
              <th className="py-3 px-4 border">Centre ID</th>
              <th className="py-3 px-4 border">Centre Name</th>
              <th className="py-3 px-4 border">Area Name</th>
              <th className="py-3 px-4 border">Region Name</th>
              <th className="py-3 px-4 border">Pay Criteria</th>
              <th className="py-3 px-4 border">Status</th>
              <th className="py-3 px-4 border">Action</th>
            </tr>
          </thead>
          <tbody>
            {centres.map((centre, index) => (
              <tr key={centre._id} className="border text-center border-gray-600">
                <td className="py-3 px-4 border">{index + 1}</td>
                <td className="py-3 px-4 border">{centre.centreId}</td>
                <td className="py-3 px-4 border">
                  <span className="w-full flex justify-center items-center gap-2">
                    {centre.name}
                    <FaPen
                      className="cursor-pointer text-[#6F5FE7] mr-4"
                      onClick={() => handleEdit(centre._id)}
                    />
                  </span>
                </td>
                <td className="py-3 px-4 border">{centre.branchId.name}</td>
                <td className="py-3 px-4 border">
                  {centre.regionId?.name || "N/A"}
                </td>
                <td className="py-3 px-4 border">
                  <div
                    className={`py-1 px-2 rounded-xl ${
                      centre.payCriteria === "plus"
                        ? "bg-blue-500"
                        : "bg-emerald-400"
                    } text-white`}
                  >
                    {centre.payCriteria}
                  </div>
                </td>

                <td className="py-3 px-4 border">
                  <button
                    onClick={() => handleStatusChange(centre._id, centre.status)}
                    className={`py-1 px-4 rounded-xl ${
                      centre.status === "active"
                        ? "bg-green-500"
                        : "bg-red-500"
                    } text-white`}
                  >
                    {centre.status}
                  </button>
                </td>

                <td className="py-3 px-4 border">
                  <span className="w-full flex justify-center items-center gap-3">
                    <button
                      onClick={() => handleOpenUpiDrawer(centre._id)}
                      className="text-sm text-[#6F5FE7] underline"
                    >
                      Manage UPI
                    </button>
                    Delete
                    <FaTimes
                      className="cursor-pointer text-[#F44336]"
                      onClick={() => handleDelete(centre._id)}
                    />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Existing Add/Edit Centre Drawer */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        centreId={editingCentreId}
        fetchCentres={fetchCentres}
      />

      {/* New UPI Drawer */}
      {isUpiDrawerOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#0D0D11] border border-gray-600 rounded-xl p-6 w-[90%] max-w-md text-white">
            <h2 className="text-xl font-semibold mb-4">Manage UPI Accounts</h2>

            {currentUpis.map((item, idx) => (
              <div key={idx} className="mb-4">
                <input
                  className="w-full mb-2 px-3 py-2 bg-transparent border border-gray-500 rounded"
                  placeholder="UPI ID"
                  value={item.upiId}
                  onChange={(e) =>
                    handleUpiChange(idx, "upiId", e.target.value)
                  }
                />
                <input
                  className="w-full px-3 py-2 bg-transparent border border-gray-500 rounded"
                  placeholder="Account Holder"
                  value={item.accountHolder}
                  onChange={(e) =>
                    handleUpiChange(idx, "accountHolder", e.target.value)
                  }
                />
              </div>
            ))}

            <button
              onClick={addUpiField}
              className="mb-4 px-4 py-2 bg-[#6F5FE7] rounded hover:bg-[#5a4fd0]"
            >
              + Add UPI
            </button>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsUpiDrawerOpen(false)}
                className="px-4 py-2 bg-gray-600 rounded"
              >
                Cancel
              </button>
              <button
                onClick={saveUpis}
                className="px-4 py-2 bg-green-600 rounded"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Centre;
