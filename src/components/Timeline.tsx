import { Stethoscope, Activity, UserPlus, FileText, HeartPulse, Smile } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

export default async function Timeline() {
  const t = await getTranslations('Timeline');

  const steps = [
    { title: t('step1.title'), desc: t('step1.desc'), icon: Activity },
    { title: t('step2.title'), desc: t('step2.desc'), icon: Stethoscope },
    { title: t('step3.title'), desc: t('step3.desc'), icon: Activity },
    { title: t('step4.title'), desc: t('step4.desc'), icon: UserPlus },
    { title: t('step5.title'), desc: t('step5.desc'), icon: FileText },
    { title: t('step6.title'), desc: t('step6.desc'), icon: HeartPulse },
    { title: t('step7.title'), desc: t('step7.desc'), icon: HeartPulse },
    { title: t('step8.title'), desc: t('step8.desc'), icon: Smile },
  ];

  return (
    <section id="timeline" className="bg-slate-900 py-16 md:py-24 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('title')}</h2>
          <p className="text-slate-300 text-lg max-w-2xl mx-auto">
            {t('description')}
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
