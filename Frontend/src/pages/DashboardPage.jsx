import React, { useEffect, useState } from "react";
import StatCard from "../components/StatCard";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale, LinearScale, BarElement, ArcElement,
  PointElement, LineElement, Title, Tooltip, Legend, Filler
);

export default function DashboardPage() {
  const [stats, setStats] = useState({ patients: 0, doctors: 0, appointments: 0, records: 0 });
  const [genderData, setGenderData] = useState([]);
  const [apptPerDay, setApptPerDay] = useState([]);
  const [statusData, setStatusData] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    fetch("http://localhost:5000/dashboard/stats", { headers })
      .then(r => r.json()).then(d => setStats(d)).catch(console.error);

    fetch("http://localhost:5000/analytics/patient-gender", { headers })
      .then(r => r.json()).then(d => setGenderData(d)).catch(console.error);

    fetch("http://localhost:5000/analytics/appointments-per-day", { headers })
      .then(r => r.json()).then(d => setApptPerDay(d)).catch(console.error);

    fetch("http://localhost:5000/analytics/appointment-status", { headers })
      .then(r => r.json()).then(d => setStatusData(d)).catch(console.error);
  }, []);

  // --- Chart Configs ---
  const genderLabels = ["Male", "Female", "Other"];
  const genderCounts = genderLabels.map(label => {
    const item = genderData.find(d => d._id === label);
    return item ? item.count : 0;
  });

  const genderChart = {
    labels: genderLabels,
    datasets: [{
      data: genderCounts,
      backgroundColor: ["#5f98f4", "#f472b6", "#a78bfa"],
      borderWidth: 0,
      hoverOffset: 8
    }]
  };

  const apptDayChart = {
    labels: apptPerDay.map(d => d._id),
    datasets: [{
      label: "Appointments",
      data: apptPerDay.map(d => d.count),
      backgroundColor: "rgba(16, 178, 166, 0.25)",
      borderColor: "#10b2a6",
      borderWidth: 2,
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointBackgroundColor: "#10b2a6"
    }]
  };

  const statusChart = {
    labels: statusData.map(d => d._id || "Unknown"),
    datasets: [{
      data: statusData.map(d => d.count),
      backgroundColor: ["#fbbf24", "#34d399", "#f87171", "#818cf8"],
      borderWidth: 0,
      hoverOffset: 8
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "bottom", labels: { padding: 16, usePointStyle: true, font: { size: 12 } } }
    }
  };

  const lineOptions = {
    ...chartOptions,
    scales: {
      y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: 11 } }, grid: { color: "#f0f0f0" } },
      x: { ticks: { font: { size: 10 } }, grid: { display: false } }
    }
  };

  const role = localStorage.getItem("role");

  return (
    <div className="dashboard-main">
      <h2>{role === "admin" ? "Admin" : role === "doctor" ? "Doctor" : "Receptionist"} Dashboard</h2>
      <div className="subtext">Overview of system statistics & analytics</div>

      <div className="stats-row">
        <StatCard label="Total Patients" value={stats.patients} icon="👤" color="#5f98f4" />
        <StatCard label="Total Doctors" value={stats.doctors} icon="🩺" color="#37ee83" />
        <StatCard label="Total Appointments" value={stats.appointments} icon="📅" color="#b975fa" />
        <StatCard label="Medical Records" value={stats.records} icon="📋" color="#f59e0b" />
      </div>

      <div className="charts-grid">
        <div className="chart-panel">
          <div className="chart-title">Patients by Gender</div>
          <div className="chart-container">
            {genderData.length > 0
              ? <Doughnut data={genderChart} options={chartOptions} />
              : <div className="muted chart-empty">No patient data yet</div>
            }
          </div>
        </div>

        <div className="chart-panel">
          <div className="chart-title">Appointment Status</div>
          <div className="chart-container">
            {statusData.length > 0
              ? <Doughnut data={statusChart} options={chartOptions} />
              : <div className="muted chart-empty">No appointment data yet</div>
            }
          </div>
        </div>

        <div className="chart-panel wide">
          <div className="chart-title">Appointments (Last 30 Days)</div>
          <div className="chart-container tall">
            {apptPerDay.length > 0
              ? <Line data={apptDayChart} options={lineOptions} />
              : <div className="muted chart-empty">No recent appointment data</div>
            }
          </div>
        </div>
      </div>
    </div>
  );
}
