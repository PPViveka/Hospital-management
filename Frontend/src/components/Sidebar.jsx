import React from "react";
import { NavLink } from "react-router-dom";

export default function Sidebar() {
  const role = localStorage.getItem('role');
  const link = ({ isActive }) =>
    "sidebar-link" + (isActive ? " active" : "");

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">❤</div>
        <span className="brand-title">MediCare</span>
      </div>
      <nav className="sidebar-menu">
        <NavLink to="/" className={link}>
          <span className="sidebar-ico"></span> Dashboard
        </NavLink>
        <NavLink to="/patients" className={link}>
          <span className="sidebar-ico"></span> Patients
        </NavLink>
        <NavLink to="/appointments" className={link}>
          <span className="sidebar-ico"></span> Appointments
        </NavLink>
        
        {/* Medical Records - Hidden for Receptionists */}
        {role !== 'receptionist' && (
          <NavLink to="/medical-records" className={link}>
            <span className="sidebar-ico"></span> Medical Records
          </NavLink>
        )}
      </nav>
    </aside>
  );
}
