import { TrendingUp, Pill, LineChart, CheckCircle2, Clock, Circle } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

export default async function Features({ locale = 'en' }: { locale?: string }) {
  const t = await getTranslations({ locale, namespace: 'Features' });

  return (
    <section id="features" className="pt-10 pb-20 lg:pt-10 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-5 space-y-6">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
            {t('title')}
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            {t('description')}
          </p>
          <div className="space-y-4 pt-2">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center mt-1 shrink-0">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{t('feature1.title')}</h3>
                <p className="text-xs text-slate-500">{t('feature1.desc')}</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center mt-1 shrink-0">
                <Pill className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{t('feature2.title')}</h3>
                <p className="text-xs text-slate-500">{t('feature2.desc')}</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center mt-1 shrink-0">
                <LineChart className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{t('feature3.title')}</h3>
                <p className="text-xs text-slate-500">{t('feature3.desc')}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl text-white font-mono text-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-red-500"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
              <span className="w-3 h-3 rounded-full bg-green-500"></span>
            </div>
            <span className="text-slate-500 text-[10px]">{t('system.status')}</span>
          </div>
          
          <div className="space-y-4">
            <p className="text-indigo-400">{t('system.loading')}</p>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <p className="text-slate-400 font-sans text-xs">{t('system.patientProfile')} <span className="text-white font-bold">{t('system.patientName')}</span></p>
              <p className="text-slate-400 font-sans text-xs">{t('system.assignedRisk')} <span className="text-red-500 font-bold">{t('system.riskLevel')}</span></p>
              <p className="text-slate-400 font-sans text-xs">{t('system.actionRoadmap')}</p>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-sans pt-1">
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-emerald-400 flex items-center">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-2 shrink-0" /> {t('system.step1')}
                </div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-emerald-400 flex items-center">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-2 shrink-0" /> {t('system.step2')}
                </div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-amber-400 flex items-center">
                  <Clock className="w-3.5 h-3.5 mr-2 shrink-0" /> {t('system.step3')}
                </div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-500 flex items-center">
                  <Circle className="w-3.5 h-3.5 mr-2 shrink-0" /> {t('system.step4')}
                </div>
              </div>
            </div>
            
            <div className="space-y-1">
              <p className="text-slate-500 text-[10px]">{t('system.chartGenerated')}</p>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-sans text-slate-400 text-[11px] space-y-1">
                <p>{t('system.chartDesc')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
