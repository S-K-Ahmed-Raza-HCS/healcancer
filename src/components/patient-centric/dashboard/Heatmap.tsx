import { useState } from "react";
import { PhaseKey } from "./DashboardClient";

const severity = [4,4,3,3,3,2,2,2,1,1,1,1,1,1, 3,3,2,2,2,1,1,1,1,1,1,1,1,1, 3,3];
const adherence = [68,70,74,73,77,79,81,83,85,84,87,88,86,90, 89,91,90,93,92,95,94,96,95,97,96,98,97,98, 95,96];
const anchors: Record<number, string> = {
  1: 'Barely there',
  2: 'Noticeable',
  3: 'Gets in the way',
  4: 'Hard to manage',
  5: 'Needs care team today'
};

function getLevelClass(v: number) {
  if (v <= 2) return 'lv-sage';
  if (v === 3) return 'lv-marigold';
  return 'lv-coral';
}

export default function Heatmap({ activePhase }: { activePhase: PhaseKey }) {
  const isEmphasis = activePhase === 'sanjeevani';
  const isMuted = activePhase === 'aarambh' || activePhase === 'raksha';
  
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  return (
    <div className={`dash-card ${isEmphasis ? 'emphasis' : ''} ${isMuted ? 'muted' : ''}`} id="card-heatmap">
      <div className="card-head">
        <div>
          <p className="card-eyebrow">Last 30 days</p>
          <p className="card-title" style={{ fontFamily: 'var(--font-fraunces)' }}>
            Symptom & ADR heatmap
          </p>
        </div>
        <span className="focus-tag">Primary focus</span>
      </div>

      <div className="heatmap-grid" id="heatmap-grid">
        {severity.map((v, i) => (
          <button
            key={i}
            className={`hm-cell ${getLevelClass(v)} ${selectedIndex === i ? 'selected' : ''}`}
            title={`Day ${i + 1}`}
            onClick={() => setSelectedIndex(i)}
            style={{ fontFamily: 'var(--font-jetbrains-mono)' }}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <div className="heatmap-labels">
        <span>30 days ago</span>
        <span>Today</span>
      </div>

      <div className="adherence-strip" id="adherence-strip">
        {adherence.map((ad, i) => (
          <div
            key={i}
            className="ad-cell"
            style={{ background: `rgba(15, 92, 86, ${(ad / 130).toFixed(2)})` }}
            title={`Adherence: ${ad}%`}
          />
        ))}
      </div>

      <div className="corr-note">
        <span className="dot" style={{ background: 'var(--teal-tint)', border: '1px solid var(--teal-mid)' }}></span>
        Thin bars below each day show diet-plan adherence — tap any day above to see both together.
      </div>

      {selectedIndex !== null && (
        <div className="hm-detail show">
          <div className="d-title">Day {selectedIndex + 1} of last 30</div>
          <div className="d-line">Reported severity: {severity[selectedIndex]}/5 — {anchors[severity[selectedIndex]]}</div>
          <div className="d-line">Diet-plan adherence that day: {adherence[selectedIndex]}%</div>
          <div className="d-line">Logged via WhatsApp by Anjali (caregiver)</div>
        </div>
      )}
    </div>
  );
}
