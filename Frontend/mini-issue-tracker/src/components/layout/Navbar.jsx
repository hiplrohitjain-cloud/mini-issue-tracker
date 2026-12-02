import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { resolveAssetUrl } from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch {
      navigate("/login");
    }
  };

  const avatarUrl = resolveAssetUrl(user?.profileImage);
  const initial = (user?.name || user?.email || "U").charAt(0).toUpperCase();

  return (
    <header className="navbar">
      <div>
        <h3>My Workspace</h3>
        <p>Manage your work and stay organized.</p>
      </div>

      <div className="navbar-user">
        <div className="avatar-circle small">
          {avatarUrl ? (
            <img src={avatarUrl} alt={user?.name || "Profile"} />
          ) : (
            <span>{initial}</span>
          )}
        </div>

        <span>{user?.name || user?.email}</span>

        <button onClick={handleLogout} title="Logout">
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </header>
  );
}
