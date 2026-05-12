import React, { useEffect, useState } from "react";

export default function MedicalRecordsPage() {
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [filterPatient, setFilterPatient] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const role = localStorage.getItem("role");

  const [formData, setFormData] = useState({
    patient_id: "", diagnosis: "", prescription: "", notes: "", date: ""
  });

  const fetchRecords = () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    setLoading(true);
    fetch("http://localhost:5000/medical-records", { headers })
      .then(r => {
        if (r.status === 403) return [];
        return r.json();
      })
      .then(data => {
        if (Array.isArray(data)) setRecords(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    fetch("http://localhost:5000/patients", { headers })
      .then(r => r.json())
      .then(d => setPatients(d))
      .catch(console.error);
  };

  useEffect(() => { fetchRecords(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:5000/medical-records", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        alert("Medical record created!");
        setShowForm(false);
        setFormData({ patient_id: "", diagnosis: "", prescription: "", notes: "", date: "" });
        fetchRecords();
      } else {
        alert(data.message || "Failed to create record");
      }
    } catch {
      alert("Error creating medical record");
    }
  };

  const filteredRecords = filterPatient === "all"
    ? records
    : records.filter(r => r.patient_id?._id === filterPatient);

  if (role === "receptionist") {
    return (
      <div className="page">
        <h2>Medical Records</h2>
        <div className="panel" style={{ marginTop: 16, textAlign: "center", padding: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔒</div>
          <div style={{ fontWeight: 600, fontSize: 18 }}>Access Restricted</div>
          <div className="muted">Medical records are only accessible to Doctors and Admins.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Medical Records</h2>
          <div className="subtext">View patient medical history and records</div>
        </div>

        {role === "doctor" && (
          <button className="cta-link sm" onClick={() => setShowForm(!showForm)}>
            <span className="cta-ico">+</span>
            <span className="cta-label">Add Record</span>
          </button>
        )}
      </div>

      {/* Create Form (Doctor only) */}
      {showForm && role === "doctor" && (
        <div className="panel" style={{ marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>New Medical Record</h3>
          <form className="form" onSubmit={handleCreate}>
            <div className="field">
              <label className="label">Patient *</label>
              <select className="input" required value={formData.patient_id}
                onChange={e => setFormData({ ...formData, patient_id: e.target.value })}>
                <option value="">Select a patient</option>
                {patients.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>

            <div className="field">
              <label className="label">Diagnosis *</label>
              <input className="input" required placeholder="Enter diagnosis"
                value={formData.diagnosis}
                onChange={e => setFormData({ ...formData, diagnosis: e.target.value })} />
            </div>

            <div className="field">
              <label className="label">Prescription</label>
              <input className="input" placeholder="Enter prescription"
                value={formData.prescription}
                onChange={e => setFormData({ ...formData, prescription: e.target.value })} />
            </div>

            <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
              <div className="field">
                <label className="label">Date</label>
                <input className="input" type="date" value={formData.date}
                  onChange={e => setFormData({ ...formData, date: e.target.value })} />
              </div>
              <div className="field">
                <label className="label">Additional Notes</label>
                <input className="input" placeholder="Notes..." value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })} />
              </div>
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button type="submit" className="primary">Create Record</button>
              <button type="button" className="icon-btn" style={{ padding: "0 12px" }}
                onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="panel" style={{ marginTop: 16 }}>
        <div className="filters">
          <select className="search" value={filterPatient}
            onChange={e => setFilterPatient(e.target.value)}>
            <option value="all">All Patients</option>
            {patients.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="muted" style={{ padding: 20, textAlign: "center" }}>Loading records...</div>
        ) : filteredRecords.length === 0 ? (
          <div className="muted" style={{ padding: 20, textAlign: "center" }}>
            No medical records found. {role === "doctor" && "Click 'Add Record' to create one."}
          </div>
        ) : (
          filteredRecords.map((r) => (
            <div className="record" key={r._id}>
              <div className="record-head">
                <div>
                  <div className="record-name">{r.patient_id?.name || "Unknown Patient"}</div>
                  <div className="muted">
                    {new Date(r.date).toLocaleDateString()} • {r.doctor_id?.name || "Unknown Doctor"}
                  </div>
                </div>
                <div className="note-chip">📃</div>
              </div>

              <div className="pill">Diagnosis</div>
              <div className="pill-body">{r.diagnosis}</div>

              {r.prescription && (
                <>
                  <div className="pill">Prescription</div>
                  <div className="pill-body">{r.prescription}</div>
                </>
              )}

              {r.notes && (
                <>
                  <div className="pill">Additional Notes</div>
                  <div className="pill-body">{r.notes}</div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
