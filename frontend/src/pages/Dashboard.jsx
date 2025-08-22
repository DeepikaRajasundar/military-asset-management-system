import { useEffect, useState } from "react";
import jwtDecode from "jwt-decode";
import api from "../api";
import {
  ShoppingCartIcon,
  ClipboardDocumentCheckIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
} from "@heroicons/react/24/outline";
import { FaTachometerAlt, FaShoppingCart, FaUpload, FaFileAlt } from "react-icons/fa";

// Sidebar stays same
const Sidebar = () => (
  <aside className="w-64 bg-blue-900 text-white flex flex-col p-6 min-h-screen">
    <h2 className="text-3xl font-bold mb-10">Menu</h2>
    <nav className="flex flex-col gap-4 text-lg">
      <a
        href="/dashboard"
        className="flex items-center gap-3 p-3 rounded hover:bg-blue-700 bg-blue-800"
      >
        <FaTachometerAlt className="w-5 h-5" /> Dashboard
      </a>
      <a
        href="/purchase"
        className="flex items-center gap-3 p-3 rounded hover:bg-blue-700"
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

// 🔹 Role Badge with dynamic colors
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

// 🔹 TopBar with Role + Logout
const TopBar = ({ role }) => {
  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <div className="w-full bg-white shadow flex justify-between items-center px-6 py-4">
      <h2 className="text-2xl font-bold text-blue-900">Military Asset Dashboard</h2>
      <div className="flex items-center gap-4">
        <RoleBadge role={role} />
        
        
       
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState([]);
  const [userRole, setUserRole] = useState("");
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (token) {
      const decoded = jwtDecode(token);
      setUserRole(decoded.role);
    }
  }, [token]);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get("/dashboard", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setDashboardData(res.data.dashboard || []);
      } catch (err) {
        console.error("Dashboard fetch failed:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [token]);

  const getTotal = (key) =>
    dashboardData && dashboardData.length > 0
      ? dashboardData.reduce((acc, item) => acc + (item[key] || 0), 0)
      : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-2xl text-gray-600">
        Loading Dashboard...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar role={userRole} />
        <main className="flex-1 p-8">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card
              title="Total Purchases"
              value={getTotal("purchases")}
              icon={<ShoppingCartIcon className="h-10 w-10 text-blue-600" />}
              color="bg-white"
            />
            <Card
              title="Total Assigned"
              value={getTotal("assigned")}
              icon={<ClipboardDocumentCheckIcon className="h-10 w-10 text-green-600" />}
              color="bg-white"
            />
            <Card
              title="Total Expended"
              value={getTotal("expended")}
              icon={<CurrencyDollarIcon className="h-10 w-10 text-yellow-600" />}
              color="bg-white"
            />
            <Card
              title="Closing Balance"
              value={getTotal("closingBalance")}
              icon={<ChartBarIcon className="h-10 w-10 text-purple-600" />}
              color="bg-white"
            />
          </div>

          {/* Asset-wise Breakdown */}
          <div className="bg-white shadow-lg rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-4 text-gray-700">
              Asset Breakdown
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border p-3 font-semibold">Asset</th>
                    <th className="border p-3 font-semibold">Purchased</th>
                    <th className="border p-3 font-semibold">Assigned</th>
                    <th className="border p-3 font-semibold">Expended</th>
                    <th className="border p-3 font-semibold">Closing</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.length > 0 ? (
                    dashboardData.map((item) => (
                      <tr key={item.assetType} className="hover:bg-gray-50">
                        <td className="border p-3">{item.assetType}</td>
                        <td className="border p-3">{item.purchases}</td>
                        <td className="border p-3">{item.assigned}</td>
                        <td className="border p-3">{item.expended}</td>
                        <td className="border p-3">{item.closingBalance}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center p-4 text-gray-500">
                        No data available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

const Card = ({ title, value, icon, color }) => (
  <div className={`${color} p-6 rounded-lg shadow-md flex flex-col items-center`}>
    {icon}
    <p className="text-sm text-gray-600 mt-2">{title}</p>
    <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
  </div>
);

export default Dashboard;
