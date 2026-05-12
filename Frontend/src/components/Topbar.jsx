import React from "react";
import { useNavigate } from "react-router-dom";

export default function Topbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // Login stores user as JSON: { name, email }
  let displayName = "User";
  try {
    const userObj = JSON.parse(localStorage.getItem("user"));
    displayName = userObj?.name || "User";
  } catch {
    displayName = "User";
  }

  const role = localStorage.getItem("role") || "Role";
  // Capitalize role for display
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <header className="topbar">
      <div />
      <div className="topbar-right">
        <div className="user-block">
          <div style={{ fontWeight: 600 }}>{displayName}</div>
          <div className="user-role">{roleLabel}</div>
        </div>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </div>
    </header>
  );
}
