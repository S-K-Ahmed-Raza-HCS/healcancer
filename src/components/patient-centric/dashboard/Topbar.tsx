export default function Topbar() {
  return (
    <div className="dashboard-topbar">
      <div className="dashboard-brand">
        <div className="dashboard-brand-mark" style={{ fontFamily: 'var(--font-fraunces)' }}>H</div>
        <span style={{ fontFamily: 'var(--font-fraunces)' }}>Heal Cancer Support</span>
      </div>
      <div className="sync-pill">
        <span className="sync-dot"></span>
        Data synced from WhatsApp · today 8:40 AM
      </div>
    </div>
  );
}
