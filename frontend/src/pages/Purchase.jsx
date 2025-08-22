import { useState, useEffect } from "react";
import jwtDecode from "jwt-decode";
import api from "../api";
import { FaTachometerAlt, FaShoppingCart, FaUpload, FaFileAlt, FaClipboardCheck } from "react-icons/fa";

// 🔹 Sidebar (same as Dashboard)
const Sidebar = () => (
  <aside className="w-64 bg-blue-900 text-white flex flex-col p-6 min-h-screen">
    <h2 className="text-3xl font-bold mb-10">Menu</h2>
    <nav className="flex flex-col gap-4 text-lg">
      <a
        href="/dashboard"
        className="flex items-center gap-3 p-3 rounded hover:bg-blue-700"
      >
        <FaTachometerAlt className="w-5 h-5" /> Dashboard
      </a>
      <a
        href="/purchase"
        className="flex items-center gap-3 p-3 rounded bg-blue-800 hover:bg-blue-700"
      >
        <FaShoppingCart className="w-5 h-5" /> Purchase
      </a>
      <a
        href="/transfer"
        className="flex items-center gap-3 p-3 rounded hover:bg-blue-700"
      >
        <FaUpload className="w-5 h-5" /> Transfer
      </a>
      <a
        href="/assignment"
        className="flex items-center gap-3 p-3 rounded hover:bg-blue-700"
      >
        <FaFileAlt className="w-5 h-5" /> Assignment
      </a>
      <a
        href="/logs"
        className="flex items-center gap-3 p-3 rounded hover:bg-blue-700"
      >
        <FaFileAlt className="w-5 h-5" /> Logs
      </a>
    </nav>
  </aside>
);

// 🔹 Role Badge
const RoleBadge = ({ role }) => {
  let colors = "bg-blue-100 text-blue-900";
  if (role === "admin") colors = "bg-red-100 text-red-700";
  if (role === "logistics") colors = "bg-green-100 text-green-700";
  if (role === "commander") colors = "bg-purple-100 text-purple-700";

  return (
    <span
      className={`${colors} font-semibold px-4 py-2 rounded-full shadow text-sm uppercase tracking-wide`}
    >
      {role}
    </span>
  );
};

// 🔹 TopBar
const TopBar = ({ role }) => {
  return (
    <div className="w-full bg-white shadow flex justify-between items-center px-6 py-4">
      <h2 className="text-2xl font-bold text-blue-900">Purchase</h2>
      <div className="flex items-center gap-4">
        <RoleBadge role={role} />
      </div>
    </div>
  );
};

const Purchase = () => {
  const [assetType, setAssetType] = useState("");
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState("");
  const [summary, setSummary] = useState({ total: 0, recent: [] });
  const [userRole, setUserRole] = useState("");
  const [lastPurchase, setLastPurchase] = useState(null); // ✅ New state

  const token = localStorage.getItem("token");

  // decode role from token
  useEffect(() => {
    if (token) {
      const decoded = jwtDecode(token);
      setUserRole(decoded.role);
    }
  }, [token]);

  // fetch purchase summary
  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await api.get("/purchases/summary", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSummary(res.data);
      } catch (err) {
        console.error("Error fetching summary", err);
      }
    };
    fetchSummary();
  }, [token]);

  // handle purchase
  const handlePurchase = async () => {
    try {
      const res = await api.post(
        "/purchases",
        { assetType, quantity: Number(quantity) },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setMessage(res.data.message);

      // ✅ Store last purchase details
      setLastPurchase({ assetType, quantity });

      setAssetType("");
      setQuantity("");

      // refresh summary
      const summaryRes = await api.get("/purchases/summary", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSummary(summaryRes.data);
    } catch (err) {
      setMessage(err.response?.data?.message || "Error occurred");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar role={userRole} />

        {/* ✅ Main Content */}
        <main className="flex-1 p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Form Card */}
            <div className="bg-white shadow-lg rounded-lg p-6">
              <h3 className="text-xl font-bold text-blue-700 mb-4">
                Add New Asset
              </h3>
              <div className="space-y-5">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Asset Type
                  </label>
                  <input
                    type="text"
                    placeholder="Enter asset type"
                    value={assetType}
                    onChange={(e) => setAssetType(e.target.value)}
                    className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Quantity
                  </label>
                  <input
                    type="number"
                    placeholder="Enter quantity"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  onClick={handlePurchase}
                  className="w-full bg-blue-700 text-white font-semibold py-3 rounded-lg hover:bg-blue-800 transition-all"
                >
                  Add Purchase
                </button>
              </div>
              {message && (
                <div className="mt-4 text-center">
                  <p
                    className={`text-sm font-semibold ${
                      message.toLowerCase().includes("error")
                        ? "text-red-500"
                        : "text-green-600"
                    }`}
                  >
                    {message}
                  </p>
                </div>
              )}

              {/* ✅ Show Last Purchase Details */}
              {lastPurchase && (
                <div className="mt-6 bg-green-50 border border-green-300 p-4 rounded-lg shadow">
                  <h4 className="text-lg font-bold text-green-700 flex items-center gap-2">
                    <FaClipboardCheck /> Last Purchase
                  </h4>
                  <p>
                    <strong>Asset:</strong> {lastPurchase.assetType}
                  </p>
                  <p>
                    <strong>Quantity:</strong> {lastPurchase.quantity}
                  </p>
                </div>
              )}
            </div>

            {/* Summary Card */}
            <div className="bg-white shadow-lg rounded-lg p-6">
              <h3 className="text-xl font-bold text-blue-700 mb-6">
                Purchase Summary
              </h3>
              <div className="space-y-6">
                <div className="flex justify-between text-lg font-semibold text-gray-700">
                  <span>Total Purchases:</span>
                  <span className="text-blue-700">{summary.total || 0}</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-600 mb-2">
                    Recent Purchases:
                  </h4>
                  <ul className="space-y-2">
                    {summary.recent && summary.recent.length > 0 ? (
                      summary.recent.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex justify-between text-gray-700"
                        >
                          <span>{item.assetType}</span>
                          <span className="text-blue-700">{item.quantity}</span>
                        </li>
                      ))
                    ) : (
                      <p className="text-gray-400">No purchases yet</p>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Purchase;
