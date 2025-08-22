// frontend/src/components/Layout.jsx
import { useNavigate } from 'react-router-dom';
import { FaTachometerAlt, FaExchangeAlt, FaTasks, FaShoppingCart, FaClipboardList, FaSignOutAlt } from 'react-icons/fa';

const Layout = ({ children, role }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-green-900 text-white flex flex-col">
        <div className="text-center py-6 font-bold text-xl border-b border-green-700">
          Military Ops
        </div>
        <nav className="flex-1 px-4 py-6 space-y-4">
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-3 hover:bg-green-800 p-3 rounded-lg w-full">
            <FaTachometerAlt /> Dashboard
          </button>
          <button onClick={() => navigate('/purchase')} className="flex items-center gap-3 hover:bg-green-800 p-3 rounded-lg w-full">
            <FaShoppingCart /> Purchase
          </button>
          <button onClick={() => navigate('/transfer')} className="flex items-center gap-3 hover:bg-green-800 p-3 rounded-lg w-full">
            <FaExchangeAlt /> Transfer
          </button>
          <button onClick={() => navigate('/assignment')} className="flex items-center gap-3 hover:bg-green-800 p-3 rounded-lg w-full">
            <FaTasks /> Assignment
          </button>
          <button onClick={() => navigate('/logs')} className="flex items-center gap-3 hover:bg-green-800 p-3 rounded-lg w-full">
            <FaClipboardList /> Logs
          </button>
        </nav>
        <div className="p-4 border-t border-green-700">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg w-full"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Topbar */}
        <header className="bg-green-800 text-white p-4 flex justify-between items-center">
          <h1 className="text-lg font-semibold">Military Operations System</h1>
          <span className="bg-green-600 px-3 py-1 rounded-md text-sm">Role: {role || 'N/A'}</span>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
