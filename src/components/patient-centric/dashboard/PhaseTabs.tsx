import { PhaseKey } from "./DashboardClient";

interface PhaseTabsProps {
  activePhase: PhaseKey;
  onPhaseChange: (phase: PhaseKey) => void;
}

export default function PhaseTabs({ activePhase, onPhaseChange }: PhaseTabsProps) {
  return (
    <div className="tab-row">
      <button 
        className={`tab-btn ${activePhase === 'aarambh' ? 'active' : ''}`}
        onClick={() => onPhaseChange('aarambh')}
      >
        Aarambh · Prep
      </button>
      <button 
        className={`tab-btn ${activePhase === 'sanjeevani' ? 'active' : ''}`}
        onClick={() => onPhaseChange('sanjeevani')}
      >
        Sanjeevani · Active
      </button>
      <button 
        className={`tab-btn ${activePhase === 'raksha' ? 'active' : ''}`}
        onClick={() => onPhaseChange('raksha')}
      >
        Raksha · Recovery
      </button>
      <span className="tab-hint">— preview how the dashboard reprioritises by phase</span>
    </div>
  );
}
