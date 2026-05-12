import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";

// Role-specific quick prompts
const ROLE_PROMPTS = {
  admin: [
    "Show me system stats",
    "How many patients do we have?",
    "List all doctors",
    "What are today's appointments?",
  ],
  doctor: [
    "Help me write a patient diagnosis note",
    "What are my appointments today?",
    "Symptoms for hypertension management?",
    "How do I create a medical record?",
  ],
  receptionist: [
    "How do I register a new patient?",
    "How do I schedule an appointment?",
    "What info do I need for patient registration?",
    "How many patients are registered?",
  ],
};

// Role-specific greeting
const getRoleGreeting = (role, name) => {
  const displayName = name || "there";
  switch (role) {
    case "admin":
      return `Hello, **${displayName}** 👋\n\nI'm your MediCare Admin Assistant. I have full access to system data — patients, doctors, appointments, and analytics. What would you like to know?`;
    case "doctor":
      return `Hello, **Dr. ${displayName}** 👋\n\nI'm your clinical assistant. I can help you with patient records, appointment scheduling, diagnosis notes, and medical guidance. How can I assist you today?`;
    case "receptionist":
      return `Hello, **${displayName}** 👋\n\nI'm here to help with patient registration, appointment scheduling, and front-desk operations. What do you need help with?`;
    default:
      return `Hello, **${displayName}** 👋\n\nI'm MediCare Assistant. How can I help you today?`;
  }
};

export default function Chatbot() {
  // Get user info from localStorage
  const role = localStorage.getItem("role") || "user";
  const userJson = localStorage.getItem("user");
  let userName = "";
  try {
    const parsed = JSON.parse(userJson);
    // Strip "Dr." prefix from stored name to avoid "Dr. Dr. Smith" in greeting
    const raw = parsed?.name || "";
    userName = raw.replace(/^Dr\.\s*/i, "").trim();
  } catch {
    userName = "";
  }

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => [
    { from: "bot", text: getRoleGreeting(role, userName) },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  // Unique session ID for this tab session
  const sessionId = useRef(
    localStorage.getItem("chatSessionId") ||
      (() => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        localStorage.setItem("chatSessionId", id);
        return id;
      })()
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const sendMessage = async (text) => {
    const userMsg = (text || input).trim();
    if (!userMsg) return;

    setMessages((prev) => [...prev, { from: "user", text: userMsg }]);
    setInput("");
    setLoading(true);
    setShowSuggestions(false);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/chatbot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({
          message: userMsg,
          sessionId: sessionId.current,
        }),
      });

      let data;
      const textResponse = await res.text();
      try {
        data = JSON.parse(textResponse);
      } catch {
        data = { reply: textResponse || "Failed to parse server response." };
      }

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            from: "bot",
            text:
              data.reply ||
              "⚠️ Server error. Please try again.",
          },
        ]);
        return;
      }

      setMessages((prev) => [...prev, { from: "bot", text: data.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          from: "bot",
          text: "⚠️ Could not connect to the server. Please check your connection and try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleSuggestion = (prompt) => {
    sendMessage(prompt);
  };

  const quickPrompts = ROLE_PROMPTS[role] || ROLE_PROMPTS.admin;

  const roleBadge = {
    admin: { label: "Admin", color: "#7c3aed" },
    doctor: { label: "Doctor", color: "#0891b2" },
    receptionist: { label: "Receptionist", color: "#059669" },
  }[role] || { label: "User", color: "#64748b" };

  return (
    <>
      {/* Floating Action Button */}
      <button
        className="chatbot-fab"
        onClick={() => setIsOpen(!isOpen)}
        title="Chat with MediCare Assistant"
        id="chatbot-fab-btn"
      >
        {isOpen ? "✕" : "💬"}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="chatbot-window" id="chatbot-window">
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar">🤖</div>
              <div>
                <div className="chatbot-name">MediCare Assistant</div>
                <div className="chatbot-status">
                  ●&nbsp;
                  <span
                    style={{
                      background: roleBadge.color,
                      borderRadius: 4,
                      padding: "1px 6px",
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: 0.3,
                    }}
                  >
                    {roleBadge.label} Mode
                  </span>
                </div>
              </div>
            </div>
            <button
              className="chatbot-close"
              onClick={() => setIsOpen(false)}
              id="chatbot-close-btn"
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div className="chatbot-messages" id="chatbot-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chatbot-msg ${msg.from}`}>
                <div className="chatbot-bubble">
                  {msg.from === "bot" ? (
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  ) : (
                    msg.text
                  )}
                </div>
              </div>
            ))}

            {/* Quick suggestions (shown only at start) */}
            {showSuggestions && !loading && (
              <div className="chatbot-suggestions">
                <p className="chatbot-suggestions-label">Try asking:</p>
                {quickPrompts.map((prompt, i) => (
                  <button
                    key={i}
                    className="chatbot-suggestion-chip"
                    onClick={() => handleSuggestion(prompt)}
                    id={`suggestion-chip-${i}`}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {/* Typing indicator */}
            {loading && (
              <div className="chatbot-msg bot">
                <div className="chatbot-bubble typing">
                  <span className="dot-pulse"></span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input area */}
          <form
            className="chatbot-input-area"
            onSubmit={handleSubmit}
            id="chatbot-form"
          >
            <input
              ref={inputRef}
              className="chatbot-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask as ${roleBadge.label}...`}
              disabled={loading}
              id="chatbot-input"
            />
            <button
              className="chatbot-send"
              type="submit"
              disabled={loading || !input.trim()}
              id="chatbot-send-btn"
            >
              ➤
            </button>
          </form>
        </div>
      )}
    </>
  );
}
