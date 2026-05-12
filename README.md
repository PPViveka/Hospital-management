# 🏥 MediCare Pro: Advanced Hospital Management System

MediCare Pro is a comprehensive, full-stack hospital management platform designed to streamline clinical workflows, manage patient data efficiently, and provide AI-driven insights for healthcare professionals. Built with a modern tech stack, it features a robust backend, a dynamic frontend dashboard, and an integrated AI assistant.

---

## 🚀 Key Features

### 📊 Intelligent Dashboard
- Real-time visualization of hospital statistics using **Chart.js**.
- Tracking of patient admissions, appointments, and medical trends.
- Quick access to critical system metrics.

### 👤 Patient Management
- Comprehensive patient database with detailed profiles.
- Simplified "Add Patient" workflow with validation.
- Easy search and filtering of patient records.

### 📅 Appointment Scheduling
- Streamlined appointment booking and management system.
- Calendar views for doctors and administrative staff.
- Status tracking (Scheduled, Completed, Cancelled).

### 📁 Digital Medical Records
- Secure storage and retrieval of patient medical histories.
- Organized record-keeping for prescriptions, diagnoses, and lab results.

### 🤖 Role-Aware AI Chatbot
- Integrated **Google Gemini AI** assistant.
- **Role-Awareness**: The assistant adapts its responses based on the logged-in user (Admin, Doctor, or Staff).
- Helps with clinical queries, system navigation, and data retrieval.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Routing**: [React Router DOM](https://reactrouter.com/)
- **Data Visualization**: [Chart.js](https://www.chartjs.org/) & [React-Chartjs-2](https://react-chartjs-2.js.org/)
- **Styling**: Modern CSS with a focus on UX/UI.

### Backend
- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express.js](https://expressjs.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/)
- **Authentication**: JWT (JSON Web Tokens) & BcryptJS
- **AI Integration**: [Google Generative AI (Gemini)](https://ai.google.dev/)

---

## 📂 Project Structure

```text
MediCare-feature-advanced-features/
├── Backend/                # Express server & MongoDB models
│   ├── models/             # Mongoose schemas
│   ├── server.js           # Main application entry point
│   └── seed_data.js        # Script for demo data population
├── Frontend/               # React application
│   ├── src/
│   │   ├── components/     # Reusable UI components (Sidebar, Topbar, etc.)
│   │   ├── pages/          # Full page views (Dashboard, Patients, etc.)
│   │   └── main.jsx        # App entry point
│   └── vite.config.js      # Vite configuration
└── README.md               # Project documentation
```

---

## ⚙️ Installation & Setup

Follow these steps to get the project running locally:

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB](https://www.mongodb.com/try/download/community) (running locally or a cloud instance)

### 2. Clone the Repository
```bash
git clone https://github.com/PPViveka/Hospital-management.git
cd Hospital-management
```

### 3. Backend Setup
1. Navigate to the Backend folder:
   ```bash
   cd Backend
   npm install
   ```
2. **AI Chatbot Configuration**:
   - Obtain a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).
   - Create a `.env` file in the `Backend` directory.
   - Add your API key:
     ```env
     GEMINI_API_KEY=your_actual_api_key_here
     PORT=5000
     MONGO_URI=your_mongodb_connection_string
     ```
3. Start the server:
   ```bash
   npm start
   ```

### 4. Frontend Setup
1. Open a new terminal and navigate to the Frontend folder:
   ```bash
   cd Frontend
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open your browser and navigate to `http://localhost:5173`.

---

## 📝 License
Distributed under the ISC License. See `LICENSE` for more information (if applicable).

---
*Built with ❤️ for better healthcare management.*
