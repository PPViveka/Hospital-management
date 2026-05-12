const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  patient_id: { type: mongoose.Schema.Types.ObjectId, ref: "Patient" },
  doctor_id: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  date: Date,
  time: String,
  status: { type: String, default: "Pending" },
  notes: String,
}, { timestamps: true });

module.exports = mongoose.model("Appointment", appointmentSchema);
