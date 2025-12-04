import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

const ArmUserDetail = () => {
  const { id } = useParams();
  const [userDetail, setUserDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [cashData, setCashData] = useState([]);

  const BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Token not found");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(`${BASE_URL}/api/cash-collection/user/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setUserDetail(response.data.user || {});
        setCashData(response.data.cashCollection || response.data || []);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch user details.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) return <p className="text-white p-6">Loading...</p>;
  if (error) return <p className="text-red-500 p-6">{error}</p>;

  return (
    <div className="text-white p-6">
      <button
        onClick={() => setShowModal(true)}
        className="mt-6 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        View Cash Collection Details
      </button>

      {/* Side Modal */}
      <div
        className={`fixed inset-0 z-50 flex transition-all duration-300 ${
          showModal ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ pointerEvents: showModal ? 'auto' : 'none' }}
      >
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-black bg-opacity-40"
          onClick={() => setShowModal(false)}
        />

        {/* Sidebar panel */}
        <div className="ml-auto w-full max-w-2xl bg-white text-black h-full shadow-lg p-6 relative z-50 overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Cash Collection Details</h2>
            <button
              onClick={() => setShowModal(false)}
              className="text-gray-600 hover:text-gray-800 text-xl"
            >
              ✕
            </button>
          </div>

          {cashData.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full table-auto border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-200">
                    <th className="border border-gray-300 px-4 py-2">Centre ID</th>
                    <th className="border border-gray-300 px-4 py-2">Centre Name</th>
                    <th className="border border-gray-300 px-4 py-2">Area (Branch ID)</th>
                    <th className="border border-gray-300 px-4 py-2">Amount Received</th>
                  </tr>
                </thead>
                <tbody>
                  {cashData.map((entry) => (
                    <tr key={entry._id}>
                      <td className="border border-gray-300 px-4 py-2">
                        {entry.centreId?.centreId || "N/A"}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {entry.centreId?.name || "N/A"}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {entry.branchId || "N/A"}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {entry.amountReceived?.toLocaleString() || 0}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No cash collection data available.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ArmUserDetail;
