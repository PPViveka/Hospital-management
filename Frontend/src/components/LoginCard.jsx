import { useState } from "react";

const Field = ({ label, type="text", placeholder, value, onChange, right }) => (
  <div className="field">
    <label className="label">{label}</label>
    <div className="input-wrap">
      <input
        className="input"
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />
      {right && <div className="right-slot">{right}</div>}
    </div>
  </div>
);

const DemoRow = ({ role, email, onClick }) => (
  <button type="button" className="demo-row" onClick={onClick}>
    <span>{role}</span>
    <span className="demo-mail">{email}</span>
  </button>
);

export default function LoginCard() {
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");

  const fill = (e) => {
    setEmail(e);
    setPwd("password");
  };

  return (
    <div className="card">
      <h3 className="title">Welcome back</h3>
      <p className="subtitle">
        Please enter your credentials to access your account
      </p>

      <form className="form" onSubmit={(e)=>e.preventDefault()}>
        <Field
          label="Email Address"
          type="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
        />
        <Field
          label="Password"
          type="password"
          placeholder="Enter your password"
          value={pwd}
          onChange={(e)=>setPwd(e.target.value)}
          right={
            <button
              type="button"
              className="link"
              onClick={()=>alert("Reset password flow")}
            >
              Forgot password?
            </button>
          }
        />
        <button className="primary" type="submit">Sign In</button>
      </form>

      <div className="demo">
        <div className="demo-head">
          <div className="demo-ico">👤</div>
          <p className="demo-title">Demo Accounts</p>
        </div>
        <div className="demo-body">
          <DemoRow role="Admin" email="admin@medicare.com" onClick={()=>fill("admin@medicare.com")} />
          <DemoRow role="Doctor" email="doctor@medicare.com" onClick={()=>fill("doctor@medicare.com")} />
          <DemoRow role="Receptionist" email="receptionist@medicare.com" onClick={()=>fill("receptionist@medicare.com")} />
          <p className="demo-note">Password: password</p>
        </div>
      </div>

      <p className="foot">
        Need help? <button className="link" type="button" onClick={()=>alert("Contact Support")}>Contact Support</button>
      </p>
    </div>
  );
}