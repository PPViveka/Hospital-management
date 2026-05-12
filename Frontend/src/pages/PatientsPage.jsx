import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AISymptomChecker from "../components/AISymptomChecker";

export default function PatientsPage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const role = localStorage.getItem("role");

  const fetchPatients = () => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/login"); return; }

    fetch("http://localhost:5000/patients", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => { if (!res.ok) throw new Error("Unauthorized"); return res.json(); })
      .then(data => setRows(data))
      .catch(err => console.error(err));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchPatients(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this patient?")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/patients/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        alert("Patient deleted!");
        fetchPatients();
      } else {
        alert(data.message || "Delete failed");
      }
    } catch {
      alert("Error deleting patient");
    }
  };

  const startEdit = (patient) => {
    setEditingId(patient._id);
    setEditForm({
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      contact: patient.contact,
      assignedDoctor: patient.assignedDoctor,
      address: patient.address
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = async (id) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/patients/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(editForm)
      });
      const data = await res.json();
      if (res.ok) {
        alert("Patient updated!");
        setEditingId(null);
        fetchPatients();
      } else {
        alert(data.message || "Update failed");
      }
    } catch {
      alert("Error updating patient");
    }
  };

  const filtered = rows.filter(r =>
    r.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.contact?.toLowerCase().includes(search.toLowerCase()) ||
    r.assignedDoctor?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Patient Management</h2>
          <div className="subtext">View and manage patient records</div>
        </div>

        {(role === "admin" || role === "receptionist") && (
          <button className="cta-link sm" onClick={() => navigate("/patients/new")}>
            <span className="cta-ico">+</span>
            <span className="cta-label">Add Patient</span>
          </button>
        )}
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        <input
          className="search"
          placeholder="Search by name, contact, or doctor..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="table">
          <div className="thead">
            <div>Patient ID</div>
            <div>Name</div>
            <div>Age / Gender</div>
            <div>Contact</div>
            <div>Doctor Assigned</div>
            <div>Actions</div>
          </div>

          {filtered.map((r) => (
            <div className="trow" key={r._id}>
              {editingId === r._id ? (
                <>
                  <div style={{ fontSize: "12px" }} title={r._id}>#{r._id.slice(-6)}</div>
                  <div>
                    <input className="input inline-edit" value={editForm.name}
                      onChange={e => setEditForm({ ...editForm, name: e.target.value })} />
                  </div>
                  <div style={{ display: "flex", gap: 4 }}>
                    <input className="input inline-edit" type="number" value={editForm.age} style={{ width: 50 }}
                      onChange={e => setEditForm({ ...editForm, age: e.target.value })} />
                    <select className="input inline-edit" value={editForm.gender}
                      onChange={e => setEditForm({ ...editForm, gender: e.target.value })}>
                      <option value="Male">M</option>
                      <option value="Female">F</option>
                      <option value="Other">O</option>
                    </select>
                  </div>
                  <div>
                    <input className="input inline-edit" value={editForm.contact}
                      onChange={e => setEditForm({ ...editForm, contact: e.target.value })} />
                  </div>
                  <div>
                    <input className="input inline-edit" value={editForm.assignedDoctor}
                      onChange={e => setEditForm({ ...editForm, assignedDoctor: e.target.value })} />
                  </div>
                  <div className="actions">
                    <button className="icon-btn" onClick={() => saveEdit(r._id)} title="Save">✅</button>
                    <button className="icon-btn" onClick={cancelEdit} title="Cancel">❌</button>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontSize: "12px" }} title={r._id}>#{r._id.slice(-6)}</div>
                  <div style={{ fontWeight: 600 }}>{r.name}</div>
                  <div>{r.age} / {r.gender}</div>
                  <div>{r.contact}</div>
                  <div>{r.assignedDoctor}</div>
                  <div className="actions">
                    {(role === "admin" || role === "receptionist") && (
                      <>
                        <button className="icon-btn" onClick={() => startEdit(r)} title="Edit">✏️</button>
                        {role === "admin" && (
                          <button className="icon-btn danger" onClick={() => handleDelete(r._id)} title="Delete">🗑</button>
                        )}
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="muted" style={{ padding: 20, textAlign: "center" }}>
              {search ? "No patients match your search" : "No patients found"}
            </div>
          )}
        </div>
      </div>

      <AISymptomChecker />
    </div>
  );
}
