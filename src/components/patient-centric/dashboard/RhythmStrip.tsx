import { PhaseKey } from "./DashboardClient";

export default function RhythmStrip({ activePhase }: { activePhase: PhaseKey }) {
  const isMuted = activePhase === 'aarambh' || activePhase === 'raksha';

  return (
    <div className={`dash-card ${isMuted ? 'muted' : ''}`} id="card-rhythm">
      <div className="card-head">
        <div>
          <p className="card-eyebrow">This chemo cycle</p>
          <p className="card-title" style={{ fontFamily: 'var(--font-fraunces)' }}>
            14-day rhythm strip
          </p>
        </div>
        <div className="legend-row">
          <span className="legend-item"><span className="dot sage"></span>Steady</span>
          <span className="legend-item"><span className="dot marigold"></span>Watch</span>
          <span className="legend-item"><span className="dot coral"></span>Discuss at next call</span>
        </div>
      </div>

      <div className="phase-track">
        <div className="phase-group" style={{ flex: '3 1 0' }}>
          <div className="phase-group-inner phase-nausea">
            <div className="phase-label">Days 1–3 · Nausea phase</div>
            <div className="day-row">
              <div className="day-cell">
                <div className="day-num" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>1</div>
                <div className="day-dot-wrap"><div className="day-dot lvl-2"></div></div>
                <div className="tip">Day 1 · Nausea: 4/5</div>
              </div>
              <div className="day-cell">
                <div className="day-num" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>2</div>
                <div className="day-dot-wrap"><div className="day-dot lvl-2"></div></div>
                <div className="tip">Day 2 · Nausea: 4/5</div>
              </div>
              <div className="day-cell">
                <div className="day-num" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>3</div>
                <div className="day-dot-wrap"><div className="day-dot lvl-1"></div></div>
                <div className="tip">Day 3 · Nausea: 3/5, settling</div>
              </div>
            </div>
          </div>
        </div>

        <div className="phase-group" style={{ flex: '4 1 0' }}>
          <div className="phase-group-inner phase-ulcer">
            <div className="phase-label">Days 4–7 · Mouth-ulcer phase</div>
            <div className="day-row">
              <div className="day-cell">
                <div className="day-num" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>4</div>
                <div className="day-dot-wrap"><div className="day-dot lvl-1"></div></div>
                <div className="tip">Day 4 · Ulcers: 3/5</div>
              </div>
              <div className="day-cell">
                <div className="day-num" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>5</div>
                <div className="day-dot-wrap"><div className="day-dot lvl-1"></div></div>
                <div className="tip">Day 5 · Ulcers: 3/5</div>
              </div>
              <div className="day-cell">
                <div className="day-num" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>6</div>
                <div className="day-dot-wrap"><div className="day-dot lvl-0"></div></div>
                <div className="tip">Day 6 · Ulcers: 2/5</div>
              </div>
              <div className="day-cell">
                <div className="day-num" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>7</div>
                <div className="day-dot-wrap"><div className="day-dot lvl-0"></div></div>
                <div className="tip">Day 7 · Ulcers: 2/5</div>
              </div>
            </div>
          </div>
        </div>

        <div className="phase-group" style={{ flex: '7 1 0' }}>
          <div className="phase-group-inner phase-recovery">
            <div className="phase-label">Days 8–14 · Digestion-recovery phase</div>
            <div className="day-row">
              {[8, 9, 10, 11, 12, 13].map((day) => (
                <div className="day-cell" key={day}>
                  <div className="day-num" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>{day}</div>
                  <div className="day-dot-wrap"><div className="day-dot lvl-0"></div></div>
                  <div className="tip">Day {day} · Steady</div>
                </div>
              ))}
              
              <div className="day-cell is-today">
                <span className="today-tag">TODAY</span>
                <div className="day-num" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>14</div>
                <div className="day-dot-wrap"><div className="day-dot lvl-0"></div></div>
                <div className="tip">Day 14 · Steady, low fatigue</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="strip-foot">
        Zoomed in on the current 14-day cycle. The phases are Sanjeevani's own clinical pattern, not a generic symptom tracker.
      </div>
    </div>
  );
}
