import { useNavigate } from "react-router-dom";
import { FaShieldAlt } from "react-icons/fa"; // military shield icon

const Navbar = () => {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="bg-blue-800 text-white px-8 py-4 flex justify-between items-center shadow-lg">
      {/* Left Side - Title with Icon */}
      <div className="flex items-center space-x-3">
        <FaShieldAlt className="text-yellow-400 text-2xl" />
        <h1 className="text-2xl font-bold tracking-wide">
          MILITARY ASSET MANAGEMENT SYSTEM
        </h1>
      </div>

      {/* Right Side - Logout Button */}
      <button
        onClick={logout}
        className="bg-red-500 hover:bg-red-600 px-5 py-2 rounded-lg text-lg font-semibold shadow"
      >
        Logout
      </button>
    </nav>
  );
};

export default Navbar;
