// frontend/src/pages/Logs.jsx
import { useEffect, useState } from 'react';
import jwtDecode from "jwt-decode";
import api from '../api';
import { FaTachometerAlt, FaShoppingCart, FaUpload, FaFileAlt } from 'react-icons/fa';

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
      <a href="/assignment" className="flex items-center gap-3 p-3 rounded hover:bg-blue-700">
        <FaFileAlt className="w-5 h-5" /> Assignment
      </a>
      <a href="/logs" className="flex items-center gap-3 p-3 rounded hover:bg-blue-700 bg-blue-800">
        <FaFileAlt className="w-5 h-5" /> Logs
      </a>
    </nav>
  </aside>
);

// 🔹 TopBar with Role Badge
const TopBar = ({ role }) => (
  <div className="w-full bg-white shadow flex justify-between items-center px-6 py-4">
    <h2 className="text-2xl font-bold text-blue-900">System Logs</h2>
    <RoleBadge role={role} />
  </div>
);

const Logs = () => {
  const [logs, setLogs] = useState([]);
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

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await api.get('/logs', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setLogs(res.data || []);
      } catch (err) {
        console.error('Error fetching logs:', err);
      }
    };
    fetchLogs();
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        {/* ✅ TopBar with Role Badge */}
        <TopBar role={role} />

        <main className="flex-1 p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-md flex flex-col items-center">
              <p className="text-sm text-gray-600 mt-2">Total Logs</p>
              <h3 className="text-2xl font-bold text-gray-800">{logs.length}</h3>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md flex flex-col items-center">
              <p className="text-sm text-gray-600 mt-2">Unique Users</p>
              <h3 className="text-2xl font-bold text-gray-800">
                {new Set(logs.map(l => l.userId)).size}
              </h3>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md flex flex-col items-center">
              <p className="text-sm text-gray-600 mt-2">Recent Actions</p>
              <h3 className="text-2xl font-bold text-gray-800">
                {logs.slice(0,5).map(l => l.action).join(', ') || '—'}
              </h3>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md flex flex-col items-center">
              <p className="text-sm text-gray-600 mt-2">Most Active User</p>
              <h3 className="text-2xl font-bold text-gray-800">{mostActiveUser(logs)}</h3>
            </div>
          </div>

          <div className="bg-white shadow-lg rounded-lg p-6 mb-8">
            <h3 className="text-xl font-semibold mb-4 text-gray-700">Recent Logs</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border p-3 font-semibold">Time</th>
                    <th className="border p-3 font-semibold">Action</th>
                    <th className="border p-3 font-semibold">User</th>
                    <th className="border p-3 font-semibold">Asset Type</th>
                    <th className="border p-3 font-semibold">Quantity</th>
                    <th className="border p-3 font-semibold">From</th>
                    <th className="border p-3 font-semibold">To</th>
                    <th className="border p-3 font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.length > 0 ? logs.map((log) => (
                    <tr key={log._id} className="hover:bg-gray-50">
                      <td className="border p-3">{new Date(log.timestamp).toLocaleString()}</td>
                      <td className="border p-3">{log.action}</td>
                      <td className="border p-3">
                        {log.userName || (log.userId?.name) || 'Unknown'} {log.userRole ? `(${log.userRole})` : ''}
                      </td>
                      <td className="border p-3">{log.assetType || '—'}</td>
                      <td className="border p-3">{log.quantity ?? '—'}</td>
                      <td className="border p-3">{log.fromBaseId || '—'}</td>
                      <td className="border p-3">{log.toBaseId || '—'}</td>
                      <td className="border p-3">
                        <pre className="whitespace-pre-wrap break-words text-xs">
                          {JSON.stringify(log.details || {}, null, 2)}
                        </pre>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="8" className="text-center p-4 text-gray-500">No logs found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white shadow-lg rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-4 text-gray-700">Activity Notes</h3>
            <ul className="list-disc pl-5 space-y-2 text-gray-600 text-sm">
              <li>All transfers, purchases, and assignments are logged for audit.</li>
              <li>Use filters on the backend route <code>/logs?action=Asset%20Transferred</code> etc. to fetch specific types.</li>
              <li>Export logs from the backend for offline audits.</li>
            </ul>
          </div>
        </main>
      </div>
    </div>
  );
};

const mostActiveUser = (logs) => {
  const counts = {};
  logs.forEach(l => {
    const name = l.userName || (l.userId && l.userId.name) || 'Unknown';
    counts[name] = (counts[name] || 0) + 1;
  });
  const entries = Object.entries(counts).sort((a,b) => b[1] - a[1]);
  return entries.length ? `${entries[0][0]} (${entries[0][1]})` : 'N/A';
};

export default Logs;
