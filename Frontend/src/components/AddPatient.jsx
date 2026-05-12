import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function AddPatient() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [assignedDoctor, setAssignedDoctor] = useState("");
  const [address, setAddress] = useState("");

  const handleAdd = async (e) => {
    e.preventDefault();
    try {

      const token = localStorage.getItem('token');
      const res = await fetch("http://localhost:5000/patients/new", {
        method: "POST",
        headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          age,
          gender,
          contact,
          assignedDoctor,
          address,
        }),
      });
      const data = await res.json();
      setMessage(data?.message || "Patient added.");
      setName("");
      setAge("");
      setGender("");
      setContact("");
      setAddress("");
      setAssignedDoctor("");
    } catch {
      setMessage("Failed to add patient. Check server.");
    }
  };

  return (
    <div className="page">
      <div className="page-head">
        <div className="head-left">
          <button
            className="icon-btn"
            onClick={() => navigate(-1)}
            aria-label="Back"
            title="Back"
          >
            ←
          </button>
          <div className="head-title">
            <h2>Add New Patient</h2>
            <div className="subtext">Enter patient details</div>
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>Patient Information</h3>

        <form className="form" onSubmit={handleAdd}>
          <div className="field">
            <label className="label">Full Name *</label>
            <input
              className="input"
              placeholder="Enter full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div
            style={{ display: "grid", gap: 16, gridTemplateColumns: "1fr 1fr" }}
          >
            <div className="field">
              <label className="label">Phone / Contact *</label>
              <input
                className="input"
                placeholder="1234567890"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label className="label">Age *</label>
              <input
                className="input"
                type="number"
                placeholder="Example: 30"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                required
              />
            </div>
          </div>

          <div
            style={{ display: "grid", gap: 16, gridTemplateColumns: "1fr 1fr" }}
          >
            <div className="field">
              <label className="label">Gender *</label>
              <select 
                className="input"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            {/* Removed Date of Birth as backend uses 'age' */}
          </div>

          <div className="field">
            <label className="label">Assigned Doctor *</label>
            <select
              className="input"
              required
              value={assignedDoctor}
              onChange={(e) => setAssignedDoctor(e.target.value)}
            >
              <option value="">Select a doctor</option>
              <option value="Dr. Sarah Johnson">Dr. Sarah Johnson</option>
              <option value="Dr. Michael Chen">Dr. Michael Chen</option>
              <option value="Dr. Emily Davis">Dr. Emily Davis</option>
              <option value="Dr. James Wilson">Dr. James Wilson</option>
            </select>
          </div>

          <div className="field">
            <label className="label">Address</label>
            <input
              className="input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street, City, ZIP"
            />
          </div>

          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <button type="submit" className="primary">
              Add Patient
            </button>
            <Link
              to="/patients"
              className="icon-btn"
              style={{
                textDecoration: "none",
                padding: "0 12px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              Cancel
            </Link>
          </div>

          {message ? (
            <div className="subtext" style={{ marginTop: 10 }}>
              {message}
            </div>
          ) : null}
        </form>
      </div>
    </div>
  );
}
