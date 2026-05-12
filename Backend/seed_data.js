const mongoose = require("mongoose");
const Patient = require("./models/Patient");
const Appointment = require("./models/Appointment");
const User = require("./models/Users");
const MedicalRecord = require("./models/MedicalRecord");
require("dotenv").config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/medicare");
    console.log("✅ Connected to MongoDB for seeding");

    // 1. Get some doctors
    const doctors = await User.find({ role: "doctor" });
    if (doctors.length === 0) {
      console.log("❌ No doctors found. Please run the server first to seed users.");
      process.exit(1);
    }

    // 2. Add Patients
    const patientData = [
      { name: "John Doe", age: 45, gender: "Male", contact: "123-456-7890", address: "123 Maple St", assignedDoctor: doctors[0].name },
      { name: "Jane Smith", age: 32, gender: "Female", contact: "987-654-3210", address: "456 Oak Ave", assignedDoctor: doctors[1]?.name || doctors[0].name },
      { name: "Robert Wilson", age: 67, gender: "Male", contact: "555-0199", address: "789 Pine Rd", assignedDoctor: doctors[2]?.name || doctors[0].name },
      { name: "Emily Brown", age: 24, gender: "Female", contact: "555-0123", address: "321 Elm St", assignedDoctor: doctors[0].name },
      { name: "Michael Garcia", age: 51, gender: "Male", contact: "555-0188", address: "654 Birch Blvd", assignedDoctor: doctors[1]?.name || doctors[0].name }
    ];

    const createdPatients = await Patient.insertMany(patientData);
    console.log(`✅ Seeded ${createdPatients.length} patients`);

    // 3. Add Appointments
    const appointmentData = [
      { 
        patient_id: createdPatients[0]._id, 
        doctor_id: doctors[0]._id, 
        date: new Date(Date.now() + 86400000), 
        time: "10:00 AM", 
        status: "Scheduled", 
        notes: "Routine checkup" 
      },
      { 
        patient_id: createdPatients[1]._id, 
        doctor_id: doctors[1]?._id || doctors[0]._id, 
        date: new Date(Date.now() + 172800000), 
        time: "02:30 PM", 
        status: "Scheduled", 
        notes: "Follow-up on blood tests" 
      },
      { 
        patient_id: createdPatients[2]._id, 
        doctor_id: doctors[0]._id, 
        date: new Date(Date.now() - 86400000), 
        time: "09:00 AM", 
        status: "Completed", 
        notes: "Annual physical" 
      }
    ];

    const createdAppointments = await Appointment.insertMany(appointmentData);
    console.log(`✅ Seeded ${createdAppointments.length} appointments`);

    // 4. Add Medical Records
    const recordData = [
      {
        patient_id: createdPatients[0]._id,
        doctor_id: doctors[0]._id,
        diagnosis: "Hypertension",
        prescription: "Lisinopril 10mg once daily",
        notes: "Patient advised to reduce salt intake.",
        date: new Date(Date.now() - 604800000)
      },
      {
        patient_id: createdPatients[2]._id,
        doctor_id: doctors[0]._id,
        diagnosis: "Type 2 Diabetes",
        prescription: "Metformin 500mg twice daily",
        notes: "Schedule follow-up in 3 months.",
        date: new Date(Date.now() - 2592000000)
      }
    ];

    const createdRecords = await MedicalRecord.insertMany(recordData);
    console.log(`✅ Seeded ${createdRecords.length} medical records`);

    console.log("🌟 Seeding completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding error:", error);
    process.exit(1);
  }
};

seedData();
