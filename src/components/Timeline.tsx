import { Stethoscope, Activity, UserPlus, FileText, HeartPulse, Smile, ArrowRight } from 'lucide-react';

export default function Timeline() {
  const steps = [
    { title: "Prevention & awareness", desc: "Providing information to help you make informed decisions.", icon: Activity },
    { title: "Screening", desc: "Personalised guidance on NHS screening eligibility.", icon: Stethoscope },
    { title: "Symptoms", desc: "Helping people access care at the earliest sign.", icon: Activity },
    { title: "Speaking to a GP/clinician", desc: "Advocating for patients and chasing referrals.", icon: UserPlus },
    { title: "Diagnosis", desc: "Talking through diagnosis and guiding through appointments.", icon: FileText },
    { title: "Treatment", desc: "Advice on treatment options and managing side effects.", icon: HeartPulse },
    { title: "Follow up care", desc: "Explaining medical terminology and emotional support.", icon: HeartPulse },
    { title: "Life after cancer", desc: "Return to work support and long-term guidance.", icon: Smile },
  ];

  return (
    <section id="timeline" className="bg-slate-900 py-16 md:py-24 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Advocating through the entire cancer pathway</h2>
          <p className="text-slate-300 text-lg max-w-2xl mx-auto">
            Comprehensive clinical navigation and support that improves outcomes
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => {
             const Icon = step.icon;
             return (
              <div key={index} className="bg-slate-800 p-6 rounded-lg border border-slate-700 hover:border-teal-500 transition-colors">
                <div className="bg-teal-900/50 w-12 h-12 rounded-lg flex items-center justify-center mb-4 text-teal-400">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                <p className="text-slate-400 text-sm">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
