import React, { useState, useEffect } from "react";

export default function AppointmentsPage() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const role = localStorage.getItem("role");

  const [formData, setFormData] = useState({
    patient_id: "", doctor_id: "", date: "", time: "", status: "pending", notes: ""
  });

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const fetchData = () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    fetch("http://localhost:5000/appointments", { headers })
      .then(r => r.json())
      .then(data => {
        const formatted = data.map(curr => ({
          ...curr,
          patient: curr.patient_id?.name || "Unknown",
          doctor: curr.doctor_id?.name || "Unknown",
          dateDisplay: new Date(curr.date).toLocaleDateString(),
        }));
        setRows(formatted);
      }).catch(console.error);

    fetch("http://localhost:5000/patients", { headers })
      .then(r => r.json()).then(d => setPatients(d)).catch(console.error);

    fetch("http://localhost:5000/doctors", { headers })
      .then(r => r.json()).then(d => setDoctors(d)).catch(console.error);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSchedule = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:5000/appointments/new", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        alert("Appointment Scheduled!");
        setOpen(false);
        fetchData();
        setFormData({ patient_id: "", doctor_id: "", date: "", time: "", status: "pending", notes: "" });
      } else {
        alert(data.message || "Failed to schedule");
      }
    } catch {
      alert("Error scheduling appointment");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this appointment?")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/appointments/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) { alert("Deleted!"); fetchData(); }
      else alert(data.message || "Delete failed");
    } catch { alert("Error deleting"); }
  };

  const startStatusEdit = (row) => {
    setEditingId(row._id);
    setEditForm({ status: row.status || "pending", notes: row.notes || "" });
  };

  const saveStatusEdit = async (id) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/appointments/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(editForm)
      });
      if (res.ok) { setEditingId(null); fetchData(); }
      else { const d = await res.json(); alert(d.message || "Update failed"); }
    } catch { alert("Error updating"); }
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Appointment Management</h2>
          <div className="subtext">Schedule and manage appointments</div>
        </div>

        {(role === "admin" || role === "receptionist" || role === "doctor") && (
          <button className="cta-link sm" onClick={() => setOpen(true)}>
            <span className="cta-ico">+</span>
            <span className="cta-label">Add Appointment</span>
          </button>
        )}
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        <div className="appt-table">
          <div className="appt-thead">
            <div className="col date">Date</div>
            <div className="col time">Time</div>
            <div className="col patient">Patient</div>
            <div className="col doctor">Doctor</div>
            <div className="col status">Status</div>
            <div className="col notes">Notes</div>
            <div className="col actions">Actions</div>
          </div>

          {rows.map((r) => (
            <div className="appt-row" key={r._id}>
              <div className="col date"><div className="date-main">{r.dateDisplay}</div></div>
              <div className="col time">{r.time}</div>
              <div className="col patient">{r.patient}</div>
              <div className="col doctor">{r.doctor}</div>
              <div className="col status">
                {editingId === r._id ? (
                  <select className="input inline-edit" value={editForm.status}
                    onChange={e => setEditForm({ ...editForm, status: e.target.value })}>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                ) : (
                  <span className={`badge ${r.status?.toLowerCase()}`}>{r.status}</span>
                )}
              </div>
              <div className="col notes">
                {editingId === r._id ? (
                  <input className="input inline-edit" value={editForm.notes}
                    onChange={e => setEditForm({ ...editForm, notes: e.target.value })} />
                ) : (
                  r.notes
                )}
              </div>
              <div className="col actions">
                {editingId === r._id ? (
                  <div className="actions">
                    <button className="icon-btn" onClick={() => saveStatusEdit(r._id)} title="Save">✅</button>
                    <button className="icon-btn" onClick={() => setEditingId(null)} title="Cancel">❌</button>
                  </div>
                ) : (
                  <div className="actions">
                    <button className="icon-btn" onClick={() => startStatusEdit(r)} title="Edit Status">✏️</button>
                    {role === "admin" && (
                      <button className="icon-btn danger" onClick={() => handleDelete(r._id)} title="Delete">🗑</button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {rows.length === 0 && (
            <div className="muted" style={{ padding: 20, textAlign: "center" }}>
              No appointments found
            </div>
          )}
        </div>
      </div>

      {/* Schedule Modal */}
      {open && (
        <>
          <div className="modal-overlay" onClick={() => setOpen(false)} />
          <div className="modal">
            <div className="modal-card">
              <div className="modal-head">
                <h3 style={{ margin: 0 }}>Schedule New Appointment</h3>
                <button className="modal-close" onClick={() => setOpen(false)}>×</button>
              </div>
              <div className="subtext" style={{ marginTop: -6, marginBottom: 10 }}>
                Fill in the details to schedule a new appointment.
              </div>

              <form className="form" onSubmit={handleSchedule}>
                <div className="field">
                  <label className="label">Patient *</label>
                  <select className="input" required value={formData.patient_id}
                    onChange={e => setFormData({ ...formData, patient_id: e.target.value })}>
                    <option value="">Select a patient</option>
                    {patients.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                  </select>
                </div>

                <div className="field">
                  <label className="label">Doctor *</label>
                  <select className="input" required value={formData.doctor_id}
                    onChange={e => setFormData({ ...formData, doctor_id: e.target.value })}>
                    <option value="">Select a doctor</option>
                    {doctors.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                  </select>
                </div>

                <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
                  <div className="field">
                    <label className="label">Date *</label>
                    <input className="input" type="date" required value={formData.date}
                      onChange={e => setFormData({ ...formData, date: e.target.value })} />
                  </div>
                  <div className="field">
                    <label className="label">Time *</label>
                    <input className="input" type="time" required value={formData.time}
                      onChange={e => setFormData({ ...formData, time: e.target.value })} />
                  </div>
                </div>

                <div className="field">
                  <label className="label">Status</label>
                  <select className="input" value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value })}>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="field">
                  <label className="label">Notes</label>
                  <input className="input" placeholder="Optional notes" value={formData.notes}
                    onChange={e => setFormData({ ...formData, notes: e.target.value })} />
                </div>

                <button className="primary full-width" style={{ marginTop: 6 }}>
                  Schedule Appointment
                </button>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
