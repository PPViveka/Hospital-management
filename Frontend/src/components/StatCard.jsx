import React from "react";

export default function StatCard({ label, value, icon, color }) {
  return (
    <div className="stat-card">
      <div className="muted">{label}</div>
      <div className="stat-main">
        <div className="stat-value">{value}</div>
        <div className="stat-ico" style={{ background: color }}>{icon}</div>
      </div>
    </div>
  );
}
