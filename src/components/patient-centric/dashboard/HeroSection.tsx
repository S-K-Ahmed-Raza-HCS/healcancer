import { PhaseKey } from "./DashboardClient";

interface HeroSectionProps {
  userName: string;
  activePhase: PhaseKey;
}

const phaseConfig = {
  aarambh: {
    heroPhase: 'Aarambh · Prep phase',
    heroCycle: 'Day 12 of 20',
    focus: 'Primary focus this phase: baseline capture & diet adherence.',
  },
  sanjeevani: {
    heroPhase: 'Sanjeevani · Active treatment',
    heroCycle: 'Cycle 3 · Day 14',
    focus: 'Primary focus this phase: chemo-cycle ADR management.',
  },
  raksha: {
    heroPhase: 'Raksha · Recovery',
    heroCycle: 'Week 5 of Recovery',
    focus: 'Primary focus this phase: strength rebuilding & survivorship.',
  }
};

export default function HeroSection({ userName, activePhase }: HeroSectionProps) {
  const config = phaseConfig[activePhase];

  return (
    <div className="dash-hero">
      <div className="hero-top">
        <div>
          <p className="hero-greeting" style={{ fontFamily: 'var(--font-fraunces)' }}>
            {userName}'s dashboard
          </p>
          <p className="hero-sub">
            Everything below fills in automatically from your family's daily WhatsApp updates — there's nothing extra to open or install.
          </p>
        </div>
        <div className="badge-row">
          <span className="phase-badge">{config.heroPhase}</span>
          <span className="cycle-badge" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>
            {config.heroCycle}
          </span>
        </div>
      </div>
      <div className="hero-note">
        Update logged by <b>Anjali</b> (caregiver) via WhatsApp at 8:40 AM today.
      </div>
      <div className="focus-note">
        {config.focus}
      </div>
    </div>
  );
}
