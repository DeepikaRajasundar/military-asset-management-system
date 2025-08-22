import { useState, useEffect } from 'react';
import jwtDecode from "jwt-decode";
import {
  FaExchangeAlt,
  FaMapMarkerAlt,
  FaBoxOpen,
  FaHashtag,
  FaTachometerAlt,
  FaShoppingCart,
  FaUpload,
  FaFileAlt,
} from 'react-icons/fa';
import api from '../api';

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

// 🔹 Sidebar
const Sidebar = () => (
  <aside className="w-64 bg-blue-900 text-white flex flex-col p-6 min-h-screen">
    <h2 className="text-3xl font-bold mb-10">Menu</h2>
    <nav className="flex flex-col gap-4 text-lg">
      <a href="/dashboard" className="flex items-center gap-3 p-3 rounded hover:bg-blue-700">
        <FaTachometerAlt className="w-5 h-5" /> Dashboard
      </a>
      <a href="/purchase" className="flex items-center gap-3 p-3 rounded hover:bg-blue-700">
        <FaShoppingCart className="w-5 h-5" /> Purchase
      </a>
      <a href="/transfer" className="flex items-center gap-3 p-3 rounded hover:bg-blue-700 bg-blue-800">
        <FaUpload className="w-5 h-5" /> Transfer
      </a>
      <a href="/assignment" className="flex items-center gap-3 p-3 rounded hover:bg-blue-700">
        <FaFileAlt className="w-5 h-5" /> Assignment
      </a>
      <a href="/logs" className="flex items-center gap-3 p-3 rounded hover:bg-blue-700">
        <FaFileAlt className="w-5 h-5" /> Logs
      </a>
    </nav>
  </aside>
);

// 🔹 TopBar with Role
const TopBar = ({ role }) => {
  return (
    <div className="w-full bg-white shadow flex justify-between items-center px-6 py-4">
      <h2 className="text-2xl font-bold text-blue-900">Transfer Asset</h2>
      <div className="flex items-center gap-4">
        <RoleBadge role={role} />
      </div>
    </div>
  );
};

const Transfer = () => {
  const [toBaseId, setToBaseId] = useState('');
  const [assetType, setAssetType] = useState('');
  const [quantity, setQuantity] = useState('');
  const [message, setMessage] = useState('');
  const [userRole, setUserRole] = useState("");

  const token = localStorage.getItem("token");

  // 🔹 Decode role from token
  useEffect(() => {
    if (token) {
      const decoded = jwtDecode(token);
      setUserRole(decoded.role);
    }
  }, [token]);

  const handleTransfer = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(
        '/transfers',
        { toBaseId, assetType, quantity: Number(quantity) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage(res.data.message);
      setToBaseId('');
      setAssetType('');
      setQuantity('');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error occurred');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        {/* TopBar with Role Badge */}
        <TopBar role={userRole} />

        {/* Centered Form */}
        <main className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-2xl bg-white p-10 rounded-2xl shadow-xl border border-gray-200">
            <form onSubmit={handleTransfer} className="space-y-6">
              {/* To Base ID */}
              <div className="relative">
                <FaMapMarkerAlt className="absolute left-3 top-3.5 text-blue-700 text-lg" />
                <input
                  type="text"
                  placeholder="Enter Base ID"
                  value={toBaseId}
                  onChange={(e) => setToBaseId(e.target.value)}
                  className="border border-gray-300 rounded-lg w-full p-3 pl-10 focus:border-blue-500 focus:ring-2 focus:ring-blue-400 outline-none transition"
                  required
                />
              </div>

              {/* Asset Type */}
              <div className="relative">
                <FaBoxOpen className="absolute left-3 top-3.5 text-blue-700 text-lg" />
                <input
                  type="text"
                  placeholder="e.g., Rifle, Ammo"
                  value={assetType}
                  onChange={(e) => setAssetType(e.target.value)}
                  className="border border-gray-300 rounded-lg w-full p-3 pl-10 focus:border-blue-500 focus:ring-2 focus:ring-blue-400 outline-none transition"
                  required
                />
              </div>

              {/* Quantity */}
              <div className="relative">
                <FaHashtag className="absolute left-3 top-3.5 text-blue-700 text-lg" />
                <input
                  type="number"
                  placeholder="Enter Quantity"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="border border-gray-300 rounded-lg w-full p-3 pl-10 focus:border-blue-500 focus:ring-2 focus:ring-blue-400 outline-none transition"
                  required
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="bg-blue-900 hover:bg-blue-800 text-white px-6 py-3 rounded-lg font-semibold w-full flex items-center justify-center gap-2 shadow-lg transition"
              >
                <FaExchangeAlt /> Transfer Asset
              </button>
            </form>

            {message && (
              <p className="mt-6 text-center text-blue-900 font-semibold">{message}</p>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Transfer;
