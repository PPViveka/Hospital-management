export default function LeftPanel() {
  return (
    <aside className="left">
      <div className="brand">
        <div className="brand-icon">
          <span className="dot" />
        </div>
        <h1 className="brand-name">MediCare</h1>
      </div>

      <h2 className="headline">
        Healthcare Management<br />Made Simple
      </h2>

      <p className="subcopy">
        Streamline your medical practice with our comprehensive
        patient management system
      </p>

      <ul className="features">
        <li>
          <div className="fi">👤</div>
          <div>
            <p className="ft">Patient Management</p>
            <p className="fd">Centralized records and scheduling</p>
          </div>
        </li>
        <li>
          <div className="fi">📈</div>
          <div>
            <p className="ft">Real-time Monitoring</p>
            <p className="fd">Track vitals and updates</p>
          </div>
        </li>
        <li>
          <div className="fi">🛡️</div>
          <div>
            <p className="ft">Secure & Compliant</p>
            <p className="fd">Encryption-first workflow</p>
          </div>
        </li>
      </ul>

      <div className="trust">
        Trusted by healthcare professionals worldwide
      </div>
    </aside>
  );
}