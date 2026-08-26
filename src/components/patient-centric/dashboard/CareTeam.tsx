export default function CareTeam() {
  return (
    <div className="dash-card">
      <div className="card-head">
        <p className="card-eyebrow" style={{ marginBottom: 0 }}>Care team</p>
      </div>
      <div className="care-row">
        <div className="avatar" style={{ fontFamily: 'var(--font-fraunces)' }}>AG</div>
        <div>
          <div className="care-name">Anam Golandaz</div>
          <div className="care-role">Onco-Nutrition Expert</div>
        </div>
        <div className="care-next">
          <div className="label">Next weekly call</div>
          <div className="value" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>Thu · 4:00 PM</div>
        </div>
      </div>
    </div>
  );
}
