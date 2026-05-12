const express = require("express");
require("dotenv").config();
const cors = require("cors");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const Patient = require("./models/Patient");
const Appointment = require("./models/Appointment");
const User = require("./models/Users");
const MedicalRecord = require("./models/MedicalRecord");

// --- Gemini AI Setup ---
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
let geminiModel = null;
let genAI = null;
if (GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  geminiModel = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  console.log("✅ Gemini AI initialized (gemini-2.5-flash)");
} else {
  console.warn("⚠️  GEMINI_API_KEY not set — AI features will use fallback mode");
}

// --- Retry helper: retries up to maxRetries times on 429 rate-limit errors ---
// Extract retry delay in ms from Gemini 429 error message
const extractRetryDelay = (errMsg) => {
  const match = errMsg && errMsg.match(/retry.*?(\d+(?:\.\d+)?)s/i);
  if (match) return Math.ceil(parseFloat(match[1]) * 1000) + 1000; // add 1s buffer
  return 8000; // default 8s
};

// Retry helper with smart delay based on Gemini's retryDelay hint
const callWithRetry = async (fn, maxRetries = 3) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const isRateLimit = err.message && (err.message.includes("429") || err.message.includes("RESOURCE_EXHAUSTED"));
      const isDailyExhausted = err.message && err.message.includes("limit: 0");
      // If daily quota is fully exhausted, don't bother retrying
      if (isDailyExhausted) throw err;
      if (isRateLimit && attempt < maxRetries) {
        const waitMs = extractRetryDelay(err.message);
        console.log(`⏳ Gemini rate limited. Retrying in ${waitMs / 1000}s... (attempt ${attempt}/${maxRetries})`);
        await new Promise(r => setTimeout(r, waitMs));
      } else {
        throw err;
      }
    }
  }
};

const app = express();
app.use(cors());
app.use(express.json());

// --- Configuration ---
const PORT = 5000;
const SECRET_KEY = process.env.JWT_SECRET || "secret123";

// --- MongoDB Connection & Seeding ---
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/medicare")
  .then(() => {
    console.log("✅ MongoDB Connected");
    seedUsers();
  })
  .catch((err) => console.log(err));

// Seed default users if they don't exist
const seedUsers = async () => {
  try {
    const predefinedUsers = [
        { name: "Admin User", email: "admin@medicare.com", password: bcrypt.hashSync("admin123", 8), role: "admin" },
        { name: "Dr. Smith", email: "doctor@medicare.com", password: bcrypt.hashSync("doctor123", 8), role: "doctor" },
        { name: "Receptionist", email: "reception@medicare.com", password: bcrypt.hashSync("reception123", 8), role: "receptionist" },
        { name: "Dr. Sarah Johnson", email: "sarah@medicare.com", password: bcrypt.hashSync("password", 8), role: "doctor" },
        { name: "Dr. Michael Chen", email: "michael@medicare.com", password: bcrypt.hashSync("password", 8), role: "doctor" },
        { name: "Dr. Emily Davis", email: "emily@medicare.com", password: bcrypt.hashSync("password", 8), role: "doctor" },
        { name: "Dr. James Wilson", email: "james@medicare.com", password: bcrypt.hashSync("password", 8), role: "doctor" }
    ];

    for (const u of predefinedUsers) {
        const exists = await User.findOne({ email: u.email });
        if (!exists) {
            await User.create(u);
            console.log(`✅ Seeded user: ${u.name}`);
        }
    }
  } catch (error) {
    console.error("❌ Error seeding users:", error);
  }
};

// ===================== MIDDLEWARE =====================

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (token == null) return res.sendStatus(401);

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied: Insufficient permissions" });
    }
    next();
  };
};

// ===================== ROUTES =====================

app.get("/", (req, res) => {
  res.send("Hello World from MediCare Pro Backend!");
});

// ================== AUTH ==================

app.post("/login", async (req, res) => {
  try {
    const { password } = req.body;
    const identifier = req.body.username || req.body.email;

    if (!identifier || !password) {
      return res.status(400).json({ message: "Email/username and password are required" });
    }

    let searchEmail = identifier;
    if (identifier === "admin") searchEmail = "admin@medicare.com";
    if (identifier === "doctor") searchEmail = "doctor@medicare.com";
    if (identifier === "receptionist") searchEmail = "reception@medicare.com";

    const user = await User.findOne({ email: searchEmail });
    if (!user) return res.status(400).json({ message: "User not found" });

    const passwordIsValid = bcrypt.compareSync(password, user.password);
    if (!passwordIsValid) return res.status(401).json({ message: "Invalid password" });

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      SECRET_KEY,
      { expiresIn: "1h" }
    );

    res.json({ message: "Login successful", token, role: user.role, user: { name: user.name, email: user.email } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error during login" });
  }
});

app.post("/logout", (req, res) => {
  res.json({ message: "Logged out successfully" });
});

// ================== DASHBOARD STATS ==================

app.get("/dashboard/stats", authenticateToken, async (req, res) => {
  try {
    const patientCount = await Patient.countDocuments();
    const doctorCount = await User.countDocuments({ role: 'doctor' });
    const appointmentCount = await Appointment.countDocuments();
    const recordCount = await MedicalRecord.countDocuments();

    res.json({
        patients: patientCount,
        doctors: doctorCount,
        appointments: appointmentCount,
        records: recordCount
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching stats" });
  }
});

// ================== USERS / DOCTORS ==================

app.get("/doctors", authenticateToken, async (req, res) => {
  try {
    const doctors = await User.find({ role: 'doctor' }).select('-password');
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: "Error fetching doctors" });
  }
});

// ================== PATIENTS (FULL CRUD) ==================

// GET all patients
app.get("/patients", authenticateToken, async (req, res) => {
  try {
    const patients = await Patient.find();
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: "Error fetching patients" });
  }
});

// GET single patient by ID
app.get("/patients/:id", authenticateToken, async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ message: "Patient not found" });
    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: "Error fetching patient" });
  }
});

// CREATE patient — Admin & Receptionist only
app.post("/patients/new", authenticateToken, authorizeRoles('admin', 'receptionist'), async (req, res) => {
  try {
    const { name, age, gender, contact, assignedDoctor, address } = req.body;

    // Validation
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Patient name is required" });
    }
    if (!age || age <= 0 || age > 150) {
      return res.status(400).json({ message: "Valid age is required (1-150)" });
    }
    if (!gender) {
      return res.status(400).json({ message: "Gender is required" });
    }
    if (!contact || !contact.trim()) {
      return res.status(400).json({ message: "Contact is required" });
    }

    const newPatient = new Patient({
        name: name.trim(),
        age,
        gender,
        contact: contact.trim(),
        assignedDoctor: assignedDoctor || "",
        address: address || ""
    });

    await newPatient.save();
    res.json({ message: "Patient added successfully!", patient: newPatient });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error adding patient" });
  }
});

// UPDATE patient — Admin & Receptionist only
app.put("/patients/:id", authenticateToken, authorizeRoles('admin', 'receptionist'), async (req, res) => {
  try {
    const { name, age, gender, contact, assignedDoctor, address } = req.body;

    if (name !== undefined && !name.trim()) {
      return res.status(400).json({ message: "Patient name cannot be empty" });
    }
    if (age !== undefined && (age <= 0 || age > 150)) {
      return res.status(400).json({ message: "Valid age is required (1-150)" });
    }

    const updated = await Patient.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: "Patient not found" });
    res.json({ message: "Patient updated successfully", patient: updated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Update failed" });
  }
});

// DELETE patient — Admin only
app.delete("/patients/:id", authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const deleted = await Patient.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Patient not found" });
    res.json({ message: "Patient deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Delete failed" });
  }
});

// ================== APPOINTMENTS (FULL CRUD) ==================

// GET all appointments
app.get("/appointments", authenticateToken, async (req, res) => {
  try {
    const appts = await Appointment.find()
      .populate("patient_id", "name")
      .populate("doctor_id", "name")
      .sort({ date: 1, time: 1 });
    res.json(appts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching appointments" });
  }
});

// CREATE appointment — Admin, Receptionist, Doctor
app.post("/appointments/new", authenticateToken, authorizeRoles('admin', 'receptionist', 'doctor'), async (req, res) => {
  try {
    const { patient_id, doctor_id, date, time, status, notes } = req.body;

    if (!patient_id || !doctor_id) {
      return res.status(400).json({ message: "Patient ID and Doctor ID are required" });
    }
    if (!date) {
      return res.status(400).json({ message: "Date is required" });
    }
    if (!time) {
      return res.status(400).json({ message: "Time is required" });
    }

    const appt = new Appointment({ patient_id, doctor_id, date, time, status, notes });
    await appt.save();
    res.json({ message: "Appointment scheduled successfully!", appointment: appt });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error scheduling appointment" });
  }
});

// UPDATE appointment — Admin, Receptionist, Doctor
app.put("/appointments/:id", authenticateToken, authorizeRoles('admin', 'receptionist', 'doctor'), async (req, res) => {
  try {
    const updated = await Appointment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Appointment not found" });
    res.json({ message: "Appointment updated successfully", appointment: updated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Update failed" });
  }
});

// DELETE appointment — Admin only
app.delete("/appointments/:id", authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const deleted = await Appointment.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Appointment not found" });
    res.json({ message: "Appointment deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Delete failed" });
  }
});

// ================== MEDICAL RECORDS ==================

// GET records for a patient — Admin & Doctor
app.get("/medical-records/:patientId", authenticateToken, authorizeRoles('admin', 'doctor'), async (req, res) => {
  try {
    const records = await MedicalRecord.find({ patient_id: req.params.patientId })
      .populate("patient_id", "name")
      .populate("doctor_id", "name")
      .sort({ date: -1 });
    res.json(records);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching medical records" });
  }
});

// GET all records — Admin & Doctor
app.get("/medical-records", authenticateToken, authorizeRoles('admin', 'doctor'), async (req, res) => {
  try {
    const records = await MedicalRecord.find()
      .populate("patient_id", "name")
      .populate("doctor_id", "name")
      .sort({ date: -1 });
    res.json(records);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching medical records" });
  }
});

// CREATE medical record — Doctor only
app.post("/medical-records", authenticateToken, authorizeRoles('doctor'), async (req, res) => {
  try {
    const { patient_id, diagnosis, prescription, notes, date } = req.body;

    if (!patient_id) {
      return res.status(400).json({ message: "Patient ID is required" });
    }
    if (!diagnosis || !diagnosis.trim()) {
      return res.status(400).json({ message: "Diagnosis is required" });
    }

    const record = new MedicalRecord({
      patient_id,
      doctor_id: req.user.id,
      diagnosis: diagnosis.trim(),
      prescription: prescription || "",
      notes: notes || "",
      date: date || new Date()
    });

    await record.save();
    res.json({ message: "Medical record created successfully!", record });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating medical record" });
  }
});

// ================== ANALYTICS ==================

// Patients grouped by gender
app.get("/analytics/patient-gender", authenticateToken, async (req, res) => {
  try {
    const data = await Patient.aggregate([
      { $group: { _id: "$gender", count: { $sum: 1 } } }
    ]);
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching analytics" });
  }
});

// Appointments per day (last 30 days)
app.get("/analytics/appointments-per-day", authenticateToken, async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const data = await Appointment.aggregate([
      { $match: { date: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching analytics" });
  }
});

// Appointments by status
app.get("/analytics/appointment-status", authenticateToken, async (req, res) => {
  try {
    const data = await Appointment.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching analytics" });
  }
});

// ================== AI SUGGEST (Gemini-Powered) ==================

app.post("/ai/suggest", authenticateToken, async (req, res) => {
  try {
    const { symptoms } = req.body;

    if (!symptoms || !symptoms.trim()) {
      return res.status(400).json({ message: "Symptoms are required" });
    }

    if (!geminiModel) {
      return res.status(503).json({ message: "AI service not configured. Please set GEMINI_API_KEY in .env" });
    }

    const prompt = `You are a medical AI assistant for a hospital management system called MediCare.
A patient reports the following symptoms: "${symptoms.trim()}"

Analyze the symptoms and respond ONLY with valid JSON in this exact format (no markdown, no code fences):
{
  "matches": [
    {
      "symptom": "identified symptom",
      "suggestion": "possible condition",
      "risk": "Low or Medium or High",
      "action": "recommended action"
    }
  ],
  "summary": "brief overall summary",
  "overallRisk": "Low or Medium or High"
}

IMPORTANT: Add a disclaimer that this is AI-generated and not a substitute for professional medical advice. Include it in the summary.`;

    const result = await callWithRetry(() => geminiModel.generateContent(prompt));
    const text = result.response.text().trim();

    // Try to parse the JSON from Gemini's response
    let parsed;
    try {
      // Strip markdown code fences if present
      const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      parsed = JSON.parse(cleaned);
    } catch {
      // If JSON parsing fails, return the raw text as summary
      parsed = {
        matches: [],
        summary: text,
        overallRisk: "Unknown"
      };
    }

    res.json(parsed);
  } catch (error) {
    console.error("Gemini AI suggest error:", error.message);
    res.status(500).json({ message: "AI suggestion error: " + error.message });
  }
});

// ================== CHATBOT (Gemini-Powered) ==================

// Store chat histories per session (in-memory)
const chatHistories = new Map();

app.post("/chatbot", authenticateToken, async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    const userRole = req.user.role;
    // Strip any existing "Dr." prefix to avoid "Dr. Dr. Smith"
    const rawName = req.user.name || "";
    const userName = rawName.replace(/^Dr\.\s*/i, "").trim();

    if (!message || !message.trim()) {
      return res.json({ reply: "Please type a message so I can help you!" });
    }

    if (!genAI) {
      return res.json({ reply: "AI service is not configured. Please add GEMINI_API_KEY to the server .env file." });
    }

    // Fetch live context stats to make the AI less generic
    const patientCount = await Patient.countDocuments();
    const doctorsList = await User.find({ role: "doctor" }).select("name");
    const doctorNames = doctorsList.map(d => d.name).join(", ");
    const doctorCount = doctorsList.length;
    const appointmentCount = await Appointment.countDocuments();
    const recordCount = await MedicalRecord.countDocuments();

    // Get or create chat history for this user
    const sid = sessionId || req.user.id;
    if (!chatHistories.has(sid)) {
      chatHistories.set(sid, []);
    }
    const history = chatHistories.get(sid);

    // Build role-specific system context
    const roleInstructions = {
      admin: `You are serving an **Admin** user named ${userName}. Admins have full system access.

YOUR FOCUS FOR ADMINS:
- Provide detailed system-wide analytics and statistics.
- Help interpret hospital performance data (patient counts, appointment trends, doctor workloads).
- Guide on user management: adding/removing doctors, managing roles.
- Answer questions about system configuration and data integrity.
- If asked about current stats, ALWAYS cite the exact real numbers above.
- You CAN discuss medical record summaries at a high/administrative level (not individual patient clinical details).`,

      doctor: `You are serving **Dr. ${userName}**, a licensed medical doctor. Doctors can view patients, manage their appointments, and create/view medical records.

YOUR FOCUS FOR DOCTORS:
- Provide clinically informed, professional guidance.
- Help with writing diagnosis notes, prescription summaries, and patient record documentation.
- When asked about symptoms or conditions, give a professional clinical summary (NOT generic consumer health advice).
- Help navigate patient lists and appointment scheduling within the system.
- Guide on creating medical records via: Patients → Select Patient → Add Medical Record.
- Remind the doctor if they ask about admin-level tasks (e.g., deleting users) that this requires Admin access.
- NEVER give advice that contradicts established medical guidelines.`,

      receptionist: `You are serving **${userName}**, a front-desk Receptionist. Receptionists can register patients and schedule appointments but CANNOT access medical records.

YOUR FOCUS FOR RECEPTIONISTS:
- Guide patient registration: navigate to Patients → Add New Patient → fill Name, Age, Gender, Contact, Assigned Doctor.
- Guide appointment scheduling: navigate to Appointments → New Appointment → select patient, doctor, date/time.
- Answer questions about patient contact info and appointment status.
- If the receptionist asks to view or create medical records, politely refuse: "Medical records are restricted to Doctors and Admins. You can see patient registration details and appointments."
- Help troubleshoot common front-desk tasks (rescheduling, finding patients by name, etc.).`
    };

    const roleContext = roleInstructions[userRole] || roleInstructions.admin;

    const systemContext = `You are MediCare Assistant — a specialized, role-aware AI agent embedded in the MediCare Hospital Management System. You are NOT a generic AI. Every response must be tailored to the user's role and grounded in the live system data below.

━━━ LIVE SYSTEM DATA ━━━
- Registered Patients: ${patientCount}
- Doctors on Staff: ${doctorCount} (${doctorNames || "None registered yet"})
- Total Appointments: ${appointmentCount}
- Medical Records: ${recordCount}

━━━ ACTIVE USER ━━━
- Name: ${userName}
- Role: ${userRole.toUpperCase()}

━━━ ROLE-SPECIFIC MANDATE ━━━
${roleContext}

━━━ UNIVERSAL RULES ━━━
1. NEVER say "As an AI" or "I'm just an AI" — you are a domain expert assistant.
2. ALWAYS use the real system numbers above when answering data questions. Never say "I don't have that information" if it's in the data above.
3. PERMISSION HARD RULES: Receptionists cannot access medical records. If requested, refuse clearly and explain the restriction.
4. FORMAT: Use Markdown — bold key terms, use bullet points for steps, use headers for multi-part answers.
5. CONCISE: Keep responses under 150 words unless a step-by-step guide is explicitly needed.
6. For clinical questions from non-doctors, give a very brief note and recommend consulting the assigned doctor.`;

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: systemContext
    });

    const formattedHistory = history.slice(-6).map(h => ({
      role: h.role === "assistant" ? "model" : "user",
      parts: [{ text: h.text }]
    }));

    const chat = model.startChat({ history: formattedHistory });

    const result = await callWithRetry(() => chat.sendMessage(message.trim()));
    const reply = result.response.text().trim();

    // Save to history  
    history.push({ role: "user", text: message.trim() });
    history.push({ role: "assistant", text: reply });

    // Cap at 20 entries
    if (history.length > 20) history.splice(0, history.length - 20);

    res.json({ reply });
  } catch (error) {
    console.error("Gemini chatbot error:", error.message);
    const isRateLimited = error.message && (
      error.message.includes("429") ||
      error.message.includes("RESOURCE_EXHAUSTED")
    );
    const isDailyExhausted = error.message && error.message.includes("limit: 0");

    if (isDailyExhausted) {
      return res.status(429).json({
        reply: "⚠️ The AI service has reached its daily usage limit for this API key. Please try again tomorrow or contact your admin to upgrade the API plan at [ai.google.dev](https://ai.google.dev)."
      });
    }
    if (isRateLimited) {
      const waitSec = Math.ceil(extractRetryDelay(error.message) / 1000);
      return res.status(429).json({
        reply: `⏳ The AI is momentarily busy. Please wait about ${waitSec} seconds and try again.`
      });
    }

    res.status(500).json({ reply: "Sorry, I encountered a server issue connecting to the AI. Please try again in a moment! 🙏" });
  }
});

// ===================== START SERVER =====================

app.listen(PORT, () =>
  console.log(`✅ Server running on http://localhost:${PORT}`)
);
