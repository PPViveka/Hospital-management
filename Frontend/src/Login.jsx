
import React, { useState } from "react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.role);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        // Force reload or redirect to dashboard
        window.location.href = "/";
      } else {
        setMessage(data.message);
      }
    } catch {
       setMessage("Connection Error");
    } finally {
       setLoading(false);
    }
  };

  return (
    <div className="shell grid">
      {/* Left Panel */}
      <div className="left">
        <div className="brand">
          <div className="brand-icon">
             <div className="dot"></div>
          </div>
          <p className="brand-name">MediCare Pro</p>
        </div>

        <h1 className="headline">
          Healthcare<br />
          Management<br />
          Simplified.
        </h1>
        <p className="subcopy">
          The complete solution for modern hospitals. Manage patients, appointments, and doctors with ease.
        </p>

        <ul className="features">
          <li>
            <div className="fi">⚡</div>
            <div>
              <p className="ft">Real-time Dashboard</p>
              <p className="fd">Track hospital stats instantly and accurately.</p>
            </div>
          </li>
          <li>
             <div className="fi">🛡️</div>
             <div>
               <p className="ft">Secure Access</p>
               <p className="fd">Role-based security for Admins and Doctors.</p>
             </div>
          </li>
        </ul>

        <div className="trust">
           <div className="bullet"></div>
           <span>Trusted by healthcare professionals</span>
        </div>
      </div>

      {/* Right Panel */}
      <div className="right">
        <div className="card">
          <h2 className="title">Welcome Back</h2>
          <p className="subtitle">Sign in to access your dashboard.</p>
          
          <form className="form" onSubmit={handleLogin}>
            <div className="field">
              <label className="label">Email or Username</label>
              <div className="input-wrap">
                <input
                  className="input"
                  placeholder="admin@medicare.com"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="field">
               <label className="label">Password</label>
               <div className="input-wrap">
                 <input
                   className="input"
                   type="password"
                   placeholder="••••••••"
                   value={password}
                   onChange={(e) => setPassword(e.target.value)}
                   required
                 />
               </div>
            </div>
            
            <button className="primary" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
            
            {message && <p style={{ color: "#ef4444", fontSize: "14px", marginTop: "10px", textAlign: "center" }}>{message}</p>}
          </form>

          {/* Optional Demo Help */}
          <div className="demo">
             <div className="demo-head">
                <div className="demo-ico">ℹ️</div>
                <p className="demo-title">Demo Credentials</p>
             </div>
             <div className="demo-body">
               <div className="demo-row" onClick={() => { setUsername('admin@medicare.com'); setPassword('admin123'); }}>
                 <div>Admin</div>
                 <div className="demo-mail">admin@medicare.com / admin123</div>
               </div>
               <div className="demo-row" onClick={() => { setUsername('doctor@medicare.com'); setPassword('doctor123'); }}>
                 <div>Doctor</div>
                 <div className="demo-mail">doctor@medicare.com / doctor123</div>
               </div>
               <div className="demo-row" onClick={() => { setUsername('reception@medicare.com'); setPassword('reception123'); }}>
                 <div>Reception</div>
                 <div className="demo-mail">reception@medicare.com / reception123</div>
               </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}
