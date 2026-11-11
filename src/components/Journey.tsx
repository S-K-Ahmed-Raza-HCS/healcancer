import { getTranslations } from 'next-intl/server';

export default async function Journey({ locale = 'en' }: { locale?: string }) {
  const t = await getTranslations({ locale, namespace: 'Journey' });

  return (
    <section id="journey" className="pt-20 pb-10 lg:pt-28 lg:pb-10 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            {t('title')}
          </h2>
          <p className="text-slate-600">
            {t('description')}
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-6 xl:gap-8 relative">
          <div className="space-y-3 relative">
            <p className="text-5xl font-black text-slate-200">01</p>
            <h4 className="text-lg font-bold text-slate-900">{t('step1.title')}</h4>
            <p className="text-sm text-slate-500">
              {t('step1.desc')}
            </p>
          </div>
          <div className="space-y-3 relative">
            <p className="text-5xl font-black text-slate-200">02</p>
            <h4 className="text-lg font-bold text-slate-900">{t('step2.title')}</h4>
            <p className="text-sm text-slate-500">
              {t('step2.desc')}
            </p>
          </div>
          <div className="space-y-3 relative">
            <p className="text-5xl font-black text-slate-200">03</p>
            <h4 className="text-lg font-bold text-slate-900">{t('step3.title')}</h4>
            <p className="text-sm text-slate-500">
              {t('step3.desc')}
            </p>
          </div>
          <div className="space-y-3 relative">
            <p className="text-5xl font-black text-slate-200">04</p>
            <h4 className="text-lg font-bold text-slate-900">{t('step4.title')}</h4>
            <p className="text-sm text-slate-500">
              {t('step4.desc')}
            </p>
          </div>
          <div className="space-y-3 relative sm:col-span-2 lg:col-span-1">
            <p className="text-5xl font-black text-slate-200">05</p>
            <h4 className="text-lg font-bold text-slate-900">{t('step5.title')}</h4>
            <p className="text-sm text-slate-500">
              {t('step5.desc')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
