import { PhaseKey } from "./DashboardClient";

export default function BodyTrend({ activePhase }: { activePhase: PhaseKey }) {
  const isEmphasisWeight = activePhase === 'aarambh' || activePhase === 'raksha';
  
  return (
    <div className="two-col" id="row-body-trend">
      <div className={`dash-card ${isEmphasisWeight ? 'emphasis' : ''}`} id="card-weight">
        <div className="card-head">
          <div>
            <p className="card-eyebrow">Scientific tracking</p>
            <p className="card-title" style={{ fontFamily: 'var(--font-fraunces)' }}>Weight trend</p>
          </div>
        </div>
        <div className="mini-chart-label">Last 10 weeks · weekly reading</div>
        <div className="mini-chart-val" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>
          51.4 kg <span style={{ fontSize: '12px', color: 'var(--coral)', fontWeight: 700 }}>↓ from 54.0 kg</span>
        </div>
        <svg viewBox="0 0 300 105" width="100%" height="105" preserveAspectRatio="none">
          <polyline 
            fill="none" 
            stroke="#0F5C56" 
            strokeWidth="2.2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            points="20,15 48.9,33.5 77.8,58.1 106.7,76.5 135.6,88.9 164.4,95 193.3,88.9 222.2,76.5 251.1,67.3 280,58.1"
          />
          <circle cx="164.4" cy="95" r="5" fill="#fff" stroke="#0F5C56" strokeWidth="2.5" />
        </svg>
        <div className="mini-note">
          Lowest point: Week 6 (51.4 kg) — the expected mid-cycle dip your nutritionist already plans around. Weekly sampling keeps this a trend line, not day-to-day noise.
        </div>
      </div>

      <div className={`dash-card ${isEmphasisWeight ? 'emphasis' : ''}`} id="card-muac">
        <div className="card-head">
          <div>
            <p className="card-eyebrow">Scientific tracking</p>
            <p className="card-title" style={{ fontFamily: 'var(--font-fraunces)' }}>Arm circumference (MUAC)</p>
          </div>
        </div>
        <div className="mini-chart-label">Last 10 weeks · self-measured with tape</div>
        <div className="mini-chart-val" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>
          23.4 cm <span style={{ fontSize: '12px', color: 'var(--coral)', fontWeight: 700 }}>↓ from 24.5 cm</span>
        </div>
        <svg viewBox="0 0 300 105" width="100%" height="105" preserveAspectRatio="none">
          <polyline 
            fill="none" 
            stroke="#C85A78" 
            strokeWidth="2.2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            points="20,15 48.9,29.6 77.8,51.4 106.7,73.2 135.6,87.7 164.4,95 193.3,87.7 222.2,73.2 251.1,58.6 280,44.1"
          />
          <circle cx="164.4" cy="95" r="5" fill="#fff" stroke="#C85A78" strokeWidth="2.5" />
        </svg>
        <div className="mini-note">
          A simple mid-upper-arm tape measurement — a practical proxy for muscle loss a caregiver can take at home, not a body-composition scan.
        </div>
      </div>
    </div>
  );
}
