import { PhaseKey } from "./DashboardClient";

export default function TodaySnapshot({ activePhase }: { activePhase: PhaseKey }) {
  const isEmphasis = activePhase === 'sanjeevani';
  const metaText = activePhase === 'aarambh' ? 'Day 12 · Pre-treatment prep' : 
                   activePhase === 'sanjeevani' ? 'Day 14 · Digestion-recovery phase' : 
                   'Week 5 · Post-treatment';

  return (
    <div className={`today-card ${isEmphasis ? 'emphasis' : 'muted'}`} id="card-today">
      <div className="card-head">
        <div>
          <p className="card-eyebrow">Today's check-in</p>
          <p className="card-title" style={{ fontFamily: 'var(--font-fraunces)' }}>
            How Meena is feeling right now
          </p>
        </div>
        <span className="card-meta">{metaText}</span>
      </div>

      <div className="ring-row">
        <div className="ring-item">
          <svg className="ring-svg" viewBox="0 0 80 80">
            <circle className="ring-bg" cx="40" cy="40" r="34" />
            <circle 
              className="ring-fg hydration" 
              cx="40" cy="40" r="34" 
              strokeDasharray="213.6" 
              strokeDashoffset="53.4" 
              transform="rotate(-90 40 40)" 
            />
          </svg>
          <div>
            <div className="ring-label">Hydration</div>
            <div className="ring-value" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>1.5 / 2.0 L</div>
          </div>
        </div>
        <div className="ring-item">
          <svg className="ring-svg" viewBox="0 0 80 80">
            <circle className="ring-bg" cx="40" cy="40" r="34" />
            <circle 
              className="ring-fg meals" 
              cx="40" cy="40" r="34" 
              strokeDasharray="213.6" 
              strokeDashoffset="70.5" 
              transform="rotate(-90 40 40)" 
            />
          </svg>
          <div>
            <div className="ring-label">Meal plan followed</div>
            <div className="ring-value" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>2 / 3 meals</div>
          </div>
        </div>
      </div>

      <div className="symptom-grid">
        <div className="symptom-tile">
          <span className="label">Appetite loss</span>
          <div className="value" style={{ fontFamily: 'var(--font-fraunces)' }}>2 / 5 · Noticeable</div>
          <div className="bar5"><span className="on-sage"></span><span className="on-sage"></span><span></span><span></span><span></span></div>
        </div>
        <div className="symptom-tile">
          <span className="label">Nausea</span>
          <div className="value" style={{ fontFamily: 'var(--font-fraunces)' }}>1 / 5 · Barely there</div>
          <div className="bar5"><span className="on-sage"></span><span></span><span></span><span></span><span></span></div>
        </div>
        <div className="symptom-tile">
          <span className="label">Mouth ulcers</span>
          <div className="value" style={{ fontFamily: 'var(--font-fraunces)' }}>1 / 5 · Barely there</div>
          <div className="bar5"><span className="on-sage"></span><span></span><span></span><span></span><span></span></div>
        </div>
        <div className="symptom-tile">
          <span className="label">Fatigue</span>
          <div className="value" style={{ fontFamily: 'var(--font-fraunces)' }}>2 / 5 · Noticeable</div>
          <div className="bar5"><span className="on-sage"></span><span className="on-sage"></span><span></span><span></span><span></span></div>
        </div>
      </div>
      
      <div className="logline">
        Scale is caregiver-reported in plain language, not a clinician grade — 1 barely there, 5 needs the care team today.
      </div>
    </div>
  );
}
