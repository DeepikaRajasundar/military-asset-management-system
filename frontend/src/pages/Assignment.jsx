// frontend/src/pages/Assignment.jsx
import { useEffect, useState } from 'react';
import jwtDecode from "jwt-decode";
import api from '../api';
import {
  FaTachometerAlt,
  FaShoppingCart,
  FaUpload,
  FaFileAlt,
  FaClipboardList,
  FaHashtag,
  FaUserAlt,
  FaBoxOpen,
} from 'react-icons/fa';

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
      <a href="/transfer" className="flex items-center gap-3 p-3 rounded hover:bg-blue-700">
        <FaUpload className="w-5 h-5" /> Transfer
      </a>
      <a href="/assignment" className="flex items-center gap-3 p-3 rounded hover:bg-blue-700 bg-blue-800">
        <FaFileAlt className="w-5 h-5" /> Assignment
      </a>
      <a href="/logs" className="flex items-center gap-3 p-3 rounded hover:bg-blue-700">
        <FaFileAlt className="w-5 h-5" /> Logs
      </a>
    </nav>
  </aside>
);

// 🔹 TopBar
const TopBar = ({ role }) => (
  <div className="w-full bg-white shadow flex justify-between items-center px-6 py-4">
    <h2 className="text-2xl font-bold text-blue-900">Assign Assets</h2>
    <RoleBadge role={role} />
  </div>
);

const Assignment = () => {
  const [form, setForm] = useState({
    assetType: '',
    quantity: '',
    assignedTo: '',
    type: 'assigned',
  });

  const [message, setMessage] = useState('');
  const [role, setRole] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setRole(decoded.role);
      } catch (e) {}
    }
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      const res = await api.post('/assignments', form, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setMessage(res.data.message);
      setForm({ assetType: '', quantity: '', assignedTo: '', type: 'assigned' });
    } catch (err) {
      setMessage(err.response?.data?.message || 'Assignment failed');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        {/* ✅ TopBar */}
        <TopBar role={role} />

        <main className="flex-1 p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Assignment Form */}
            <div className="lg:col-span-2 bg-white p-10 rounded-2xl shadow-xl border border-gray-200">
              <h3 className="text-2xl font-bold mb-6 text-gray-800">Assignment Form</h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Asset Type */}
                <div className="relative">
                  <FaBoxOpen className="absolute left-3 top-3.5 text-blue-700 text-lg" />
                  <input
                    type="text"
                    name="assetType"
                    placeholder="Asset Type (e.g., Rifle)"
                    value={form.assetType}
                    onChange={handleChange}
                    className="w-full p-3 pl-10 border rounded focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                {/* Quantity */}
                <div className="relative">
                  <FaHashtag className="absolute left-3 top-3.5 text-blue-700 text-lg" />
                  <input
                    type="number"
                    name="quantity"
                    placeholder="Quantity"
                    value={form.quantity}
                    onChange={handleChange}
                    className="w-full p-3 pl-10 border rounded focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                {/* Assigned To */}
                <div className="relative">
                  <FaUserAlt className="absolute left-3 top-3.5 text-blue-700 text-lg" />
                  <input
                    type="text"
                    name="assignedTo"
                    placeholder="Assigned To (e.g., Soldier ID)"
                    value={form.assignedTo}
                    onChange={handleChange}
                    className="w-full p-3 pl-10 border rounded focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                {/* Type */}
                <div className="relative">
                  <FaClipboardList className="absolute left-3 top-3.5 text-blue-700 text-lg" />
                  <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    className="w-full p-3 pl-10 border rounded focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="assigned">Assign</option>
                    <option value="expended">Expend</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-900 text-white py-3 rounded-lg hover:bg-blue-800 transition flex items-center justify-center gap-2 shadow-lg font-semibold"
                >
                  Submit Assignment
                </button>
              </form>

              {message && (
                <p className="mt-6 text-center text-green-600 font-semibold">{message}</p>
              )}
            </div>

            {/* Guidelines / Notes */}
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-200">
              <h3 className="text-2xl font-bold mb-4 text-gray-800">Assignment Guidelines</h3>
              <ul className="space-y-4 text-gray-700 text-base leading-relaxed">
                <li>✅ Assignments reduce available stock in the inventory.</li>
                <li>✅ Use "Expend" when assets are consumed or used in the field.</li>
                <li>✅ Ensure correct Soldier ID before assigning assets.</li>
                <li>
                  ✅ All assignments are logged and visible in the{" "}
                  <a href="/logs" className="text-blue-600 hover:underline">Logs</a> page.
                </li>
              </ul>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Assignment;
