const mongoose = require("mongoose");

const medicalRecordSchema = new mongoose.Schema({
  patient_id: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
  doctor_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  diagnosis: { type: String, required: true },
  prescription: { type: String, default: "" },
  notes: { type: String, default: "" },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model("MedicalRecord", medicalRecordSchema);
