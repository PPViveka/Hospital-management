const mongoose = require("mongoose");
const Patient = require("./models/Patient");
const Appointment = require("./models/Appointment");
const User = require("./models/Users");
const MedicalRecord = require("./models/MedicalRecord");
require("dotenv").config();

const heavySeed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/medicare");
    console.log("✅ Connected to MongoDB for Heavy Seeding");

    // 1. Clear existing dynamic data (but keep Users/Doctors)
    await Patient.deleteMany({});
    await Appointment.deleteMany({});
    await MedicalRecord.deleteMany({});
    console.log("🗑️  Cleared existing patients, appointments, and records");

    // 2. Get Doctors
    const doctors = await User.find({ role: "doctor" });
    if (doctors.length < 2) {
      console.log("❌ Not enough doctors found. Seed users first.");
      process.exit(1);
    }

    // 3. Create 25 Diverse Patients
    const firstNames = ["James", "Mary", "Robert", "Patricia", "John", "Jennifer", "Michael", "Linda", "William", "Elizabeth", "David", "Barbara", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Charles", "Karen", "Christopher", "Nancy", "Daniel", "Lisa", "Matthew"];
    const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin"];
    
    const patients = [];
    for (let i = 0; i < 25; i++) {
      const gender = Math.random() > 0.5 ? "Male" : "Female";
      const fName = firstNames[i % firstNames.length];
      const lName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const doc = doctors[Math.floor(Math.random() * doctors.length)];
      
      patients.push({
        name: `${fName} ${lName}`,
        age: Math.floor(Math.random() * (85 - 18) + 18),
        gender: gender,
        contact: `555-${1000 + i}`,
        address: `${100 + i} Medical Lane, Health City`,
        assignedDoctor: doc.name
      });
    }

    const createdPatients = await Patient.insertMany(patients);
    console.log(`✅ Created ${createdPatients.length} patients`);

    // 4. Create 40 Medical Records (History)
    const diagnoses = [
      { d: "Seasonal Allergies", p: "Cetirizine 10mg daily", n: "Avoid pollen heavy areas." },
      { d: "Type 2 Diabetes", p: "Metformin 500mg BID", n: "Low carb diet recommended." },
      { d: "Hypertension", p: "Lisinopril 10mg daily", n: "Monitor blood pressure weekly." },
      { d: "Asthma", p: "Albuterol inhaler as needed", n: "Keep inhaler accessible at all times." },
      { d: "Migraine", p: "Sumatriptan 50mg", n: "Identify dietary triggers." },
      { d: "Hyperlipidemia", p: "Atorvastatin 20mg daily", n: "Increase cardiovascular exercise." },
      { d: "Gastroesophageal Reflux", p: "Omeprazole 20mg", n: "Avoid eating 3 hours before bed." },
      { d: "Iron Deficiency Anemia", p: "Ferrous Sulfate 325mg", n: "Take with Vitamin C for absorption." },
      { d: "Acute Bronchitis", p: "Guaifenesin 600mg", n: "Increase fluid intake." },
      { d: "Osteoarthritis", p: "Naproxen 500mg as needed", n: "Physical therapy recommended." }
    ];

    const records = [];
    for (let i = 0; i < 40; i++) {
      const patient = createdPatients[Math.floor(Math.random() * createdPatients.length)];
      const doctor = doctors[Math.floor(Math.random() * doctors.length)];
      const diag = diagnoses[Math.floor(Math.random() * diagnoses.length)];
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 365));

      records.push({
        patient_id: patient._id,
        doctor_id: doctor._id,
        diagnosis: diag.d,
        prescription: diag.p,
        notes: diag.n,
        date: date
      });
    }
    await MedicalRecord.insertMany(records);
    console.log(`✅ Created 40 medical records`);

    // 5. Create 50 Appointments (Past, Today, Future)
    const statuses = ["Scheduled", "Completed", "Cancelled", "Pending"];
    const times = ["09:00 AM", "10:30 AM", "11:15 AM", "01:00 PM", "02:45 PM", "04:00 PM"];
    const appts = [];

    for (let i = 0; i < 50; i++) {
      const patient = createdPatients[Math.floor(Math.random() * createdPatients.length)];
      const doctor = doctors[Math.floor(Math.random() * doctors.length)];
      const date = new Date();
      // Spread from 10 days ago to 20 days in future
      date.setDate(date.getDate() + (Math.floor(Math.random() * 30) - 10));

      appts.push({
        patient_id: patient._id,
        doctor_id: doctor._id,
        date: date,
        time: times[Math.floor(Math.random() * times.length)],
        status: date < new Date() ? (Math.random() > 0.2 ? "Completed" : "Cancelled") : "Scheduled",
        notes: i % 3 === 0 ? "General consultation" : "Follow-up visit"
      });
    }
    await Appointment.insertMany(appts);
    console.log(`✅ Created 50 appointments`);

    console.log("\n🚀 DATABASE FULLY SEEDED WITH HEAVY DATA!");
    console.log("Dashboard analytics and Chatbot will now be much more effective.");
    process.exit(0);
  } catch (err) {
    console.error("❌ Heavy Seed Error:", err);
    process.exit(1);
  }
};

heavySeed();
