const axios = require('axios');
const fs = require('fs');

const BASE_URL = 'http://localhost:5000';

async function testAppointments() {
  const result = { success: false, steps: [], error: null };
  
  try {
    // 1. Login
    result.steps.push("Logging in...");
    const loginRes = await axios.post(`${BASE_URL}/login`, {
      email: "admin@medicare.com",
      password: "admin123"
    });
    const token = loginRes.data.token;
    const headers = { Authorization: `Bearer ${token}` };

    // 2. Search/Get Doctors
    result.steps.push("Fetching doctors...");
    const doctorsRes = await axios.get(`${BASE_URL}/doctors`, { headers });
    if (doctorsRes.data.length === 0) throw new Error("No doctors found");
    const doctor = doctorsRes.data[0];

    // 3. Create Patient
    result.steps.push("Creating patient...");
    const patientPayload = {
      name: "Test Patient " + Date.now(),
      age: 30,
      gender: "Male",
      contact: "555-TEST",
      assignedDoctor: doctor.name,
      address: "123 Test St"
    };
    const patientRes = await axios.post(`${BASE_URL}/patients/new`, patientPayload, { headers });
    const patient = patientRes.data.patient;

    // 4. Create Appointment
    result.steps.push("Creating appointment...");
    const apptPayload = {
      patient_id: patient._id,
      doctor_id: doctor._id,
      date: "2025-12-25",
      time: "10:00",
      status: "pending",
      notes: "Test appointment"
    };
    const apptRes = await axios.post(`${BASE_URL}/appointments/new`, apptPayload, { headers });

    // 5. Fetch Appointments
    result.steps.push("Fetching appointments...");
    const listRes = await axios.get(`${BASE_URL}/appointments`, { headers });
    const appts = listRes.data;
    
    const myAppt = appts.find(a => a._id === apptRes.data.appointment._id);
    
    if (myAppt) {
        if (!myAppt.patient_id || !myAppt.patient_id.name) {
             result.error = "POPULATION FAILED: patient_id is missing or has no name";
        } else if (!myAppt.doctor_id || !myAppt.doctor_id.name) {
             result.error = "POPULATION FAILED: doctor_id is missing or has no name";
        } else {
             result.success = true;
             result.steps.push("VERIFIED: Population successful for " + myAppt.patient_id.name);
        }
    } else {
        result.error = "Created appointment not found in list";
    }

  } catch (error) {
    result.error = error.response ? JSON.stringify(error.response.data) : error.message;
  }
  
  fs.writeFileSync('result.json', JSON.stringify(result, null, 2));
  console.log("Done");
}

testAppointments();
