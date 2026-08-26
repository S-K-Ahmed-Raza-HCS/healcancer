import { PhaseKey } from "./DashboardClient";

export default function DietCard({ activePhase }: { activePhase: PhaseKey }) {
  const isEmphasis = activePhase === 'aarambh';

  return (
    <div className={`dash-card ${isEmphasis ? 'emphasis' : ''}`} id="card-diet">
      <div className="card-head">
        <div>
          <p className="card-eyebrow">This week's chart</p>
          <p className="card-title" style={{ fontFamily: 'var(--font-fraunces)' }}>Sanjeevani diet plan</p>
        </div>
        <span className="card-meta">Updated by Anam · 2 days ago</span>
      </div>
      
      <span className="diet-phase-tag">Digestion-recovery phase · fibre-adjusted</span>
      
      <div className="progress-outer">
        <div className="progress-inner" style={{ width: '82%' }}></div>
      </div>
      
      <div className="progress-caption">
        <b>82% adherence</b> to the Sanjeevani plan this month — up from 68% in week 1.
      </div>
      
      <ul className="diet-list">
        <li><span className="dot sage"></span>Dalia khichdi with ghee</li>
        <li><span className="dot sage"></span>Moong dal with vegetables</li>
        <li><span className="dot sage"></span>Curd rice with roasted jeera</li>
        <li><span className="dot sage"></span>Sattu drink, mid-morning</li>
      </ul>
      
      <div className="meal-check">
        <div>
          <span className="meal-name">Breakfast</span> — <span className="meal-food">dalia khichdi</span>
        </div>
        <span className="meal-status done">Logged 8:40 AM</span>
      </div>
      <div className="meal-check">
        <div>
          <span className="meal-name">Lunch</span> — <span className="meal-food">moong dal, rice</span>
        </div>
        <span className="meal-status done">Logged 1:15 PM</span>
      </div>
      <div className="meal-check">
        <div>
          <span className="meal-name">Dinner</span> — <span className="meal-food">curd rice, jeera</span>
        </div>
        <span className="meal-status pending">Pending</span>
      </div>
    </div>
  );
}
