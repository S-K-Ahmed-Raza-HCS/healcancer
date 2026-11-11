import { getTranslations } from 'next-intl/server';

export default async function Stats({ locale = 'en' }: { locale?: string }) {
  const t = await getTranslations({ locale, namespace: 'Stats' });

  return (
    <section id="stats" className="py-16 bg-white ">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-3 gap-8 text-center">
          <div className="p-6 space-y-2">
            <p className="text-4xl lg:text-5xl font-black text-slate-900">{t('stat1.value')}</p>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{t('stat1.title')}</p>
            <p className="text-sm text-slate-500">{t('stat1.desc')}</p>
          </div>
          <div className="p-6 space-y-2 border-y sm:border-y-0 sm:border-x border-slate-200">
            <p className="text-4xl lg:text-5xl font-black text-pink-600">{t('stat2.value')}</p>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{t('stat2.title')}</p>
            <p className="text-sm text-slate-500">{t('stat2.desc')}</p>
          </div>
          <div className="p-6 space-y-2">
            <p className="text-4xl lg:text-5xl font-black text-indigo-600">{t('stat3.value')}</p>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{t('stat3.title')}</p>
            <p className="text-sm text-slate-500">{t('stat3.desc')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
