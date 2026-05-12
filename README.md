# MediCare Full-Stack App

## Quick Start

1. Clone the repository
2. Open two terminals.

### Terminal 1: Backend
```bash
cd Backend
npm install
```

**Important**: The AI Chatbot is now **Role-Aware**! To enable it:
1. Go to [Google AI Studio](https://aistudio.google.com/apikey) and create a Gemini API key.
2. I have already created a `.env` file for you in the `\Backend\` folder.
3. Open `.env` and paste your new key into the `GEMINI_API_KEY=` line.

Run the backend:
```bash
npm start
```

### Terminal 2: Frontend
``bash
cd Frontend
npm install
npm run dev
``
