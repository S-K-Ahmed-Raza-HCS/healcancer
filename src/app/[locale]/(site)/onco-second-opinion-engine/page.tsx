import FAQSchema from '@/components/SEO/FAQSchema';
import Image from 'next/image';
import { CheckCircle2, Award, Heart } from 'lucide-react';
import styles from './hero.module.css';
import { getTranslations } from 'next-intl/server';
import { useTranslations } from 'next-intl';
import { buildLocaleAlternates } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'OncoSecondOpinion.Metadata' });
  return {
    title: t('title'),
    description: t('description'),
    alternates: buildLocaleAlternates(locale, '/onco-second-opinion-engine'),
  };
}

export default function OncoClarityLitePage() {
  const t = useTranslations('OncoSecondOpinion');
  const tc = useTranslations('OncoSecondOpinion.Content');

  const secondOpinionFaqs = [
    { question: t('Faqs.q1'), answer: t('Faqs.a1') },
    { question: t('Faqs.q2'), answer: t('Faqs.a2') },
    { question: t('Faqs.q3'), answer: t('Faqs.a3') },
    { question: t('Faqs.q4'), answer: t('Faqs.a4') }
  ];
  return (
    <div className={styles.wrapper}>
      <FAQSchema items={secondOpinionFaqs} />
      
      <section className={`${styles.continuumHero} flex items-center justify-center w-full min-h-[90vh]`}>
          <div className={`${styles.heroContainer} w-full`}>
              <div className={styles.heroLeft}>
                  <div className={styles.eyebrow}>{t('Hero.eyebrow')}</div>
                  <h1 className={styles.heroTitle} style={{ fontSize: '2.5rem', marginBottom: '16px' }}>
                      {t('Hero.title')}
                  </h1>
                  <p className={styles.heroSubtitle}>
                      {t('Hero.subtitle')}
                  </p>

                  <div className={styles.ctaGroup}>
                      <a href="https://wa.me/?text=I%20want%20to%20get%20a%20second%20opinion%20from%20Heal%20Cancer%20Support%20%E2%80%94%20how%20do%20I%20share%20my%20medical%20records%3F" className={styles.btnPrimary} target="_blank" rel="noopener noreferrer">
                          {t('Hero.cta')}
                      </a>
                  </div>

                  <div className={styles.trustBadges}>
                      <div>
                          <span className={styles.badgeTitle}>{tc('doctorTag1')}</span>
                          <span className={styles.badgeText}>Specialist</span>
                      </div>
                      <div>
                          <span className={styles.badgeTitle}>{tc('doctorTag2')}</span>
                          <span className={styles.badgeText}>Specialist</span>
                      </div>
                      <div>
                          <span className={styles.badgeTitle}>{tc('doctorTag3')}</span>
                          <span className={styles.badgeText}>Certified</span>
                      </div>
                  </div>
              </div>

              <div className={styles.heroRight}>
                  <div className={styles.imageWrapper}>
                      <Image
                          src="/images/antara_sanyal.jpg"
                          alt={tc('doctorName')}
                          width={800}
                          height={600}
                          className="object-top"
                          priority={true}
                      />

                      <div className={styles.overlayCard}>
                          <h3 className={styles.overlayTitle} style={{ marginBottom: '8px' }}>{tc('doctorName')}</h3>
                          <p className="text-[#4db8b3] font-semibold text-[10px] mb-2 tracking-widest uppercase">{tc('doctorTitle')}</p>
                          <p className="text-[#e5e7eb] text-xs leading-relaxed border-t border-white/20 pt-3">
                              {tc('doctorDegree')}
                          </p>
                      </div>
                  </div>
              </div>
          </div>
      </section>

      <main className="bg-slate-50 py-8 text-slate-800 md:py-12">
        <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6">

        <section className="mt-8 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm md:p-7">
          <p className="border-l-4 border-emerald-600 pl-4 text-sm italic leading-7 text-slate-600 md:text-base">
            {tc('quote')}
            <span className="mt-2 block text-xs not-italic text-slate-500">{tc('quoteAuthor')}</span>
          </p>
        </section>

        <section className="mt-6 grid gap-4 md:mt-8 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
            <span className="block text-3xl font-semibold text-emerald-600">{tc('stat1Value')}</span>
            <span className="mt-1 block text-xs leading-5 text-slate-500">{tc('stat1Desc')}</span>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
            <span className="block text-3xl font-semibold text-emerald-600">{tc('stat2Value')}</span>
            <span className="mt-1 block text-xs leading-5 text-slate-500">{tc('stat2Desc')}</span>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
            <span className="block text-3xl font-semibold text-emerald-600">{tc('stat3Value')}</span>
            <span className="mt-1 block text-xs leading-5 text-slate-500">{tc('stat3Desc')}</span>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900">{tc('whyTitle')}</h2>
          <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-600">
            {tc('whyDesc')}
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-lg">🔬</div>
              <h3 className="text-sm font-semibold text-slate-900">{tc('whyItem1Title')}</h3>
              <p className="mt-1 text-xs leading-6 text-slate-600">{tc('whyItem1Desc')}</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-lg">💊</div>
              <h3 className="text-sm font-semibold text-slate-900">{tc('whyItem2Title')}</h3>
              <p className="mt-1 text-xs leading-6 text-slate-600">{tc('whyItem2Desc')}</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-lg">💰</div>
              <h3 className="text-sm font-semibold text-slate-900">{tc('whyItem3Title')}</h3>
              <p className="mt-1 text-xs leading-6 text-slate-600">{tc('whyItem3Desc')}</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50 text-lg">🏥</div>
              <h3 className="text-sm font-semibold text-slate-900">{tc('whyItem4Title')}</h3>
              <p className="mt-1 text-xs leading-6 text-slate-600">{tc('whyItem4Desc')}</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-lime-50 text-lg">🧬</div>
              <h3 className="text-sm font-semibold text-slate-900">{tc('whyItem5Title')}</h3>
              <p className="mt-1 text-xs leading-6 text-slate-600">{tc('whyItem5Desc')}</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-lg">🤝</div>
              <h3 className="text-sm font-semibold text-slate-900">{tc('whyItem6Title')}</h3>
              <p className="mt-1 text-xs leading-6 text-slate-600">{tc('whyItem6Desc')}</p>
            </article>
          </div>
        </section>

        <section className="mt-10 border-t border-slate-200 pt-10">
          <h2 className="text-2xl font-semibold text-slate-900">{tc('whatTitle')}</h2>
          <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-600">
            {tc('whatDesc')}
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-slate-900">{tc('whatItem1Title')}</h3><p className="mt-1 text-xs leading-6 text-slate-600">{tc('whatItem1Desc')}</p></article>
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-slate-900">{tc('whatItem2Title')}</h3><p className="mt-1 text-xs leading-6 text-slate-600">{tc('whatItem2Desc')}</p></article>
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-slate-900">{tc('whatItem3Title')}</h3><p className="mt-1 text-xs leading-6 text-slate-600">{tc('whatItem3Desc')}</p></article>
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-slate-900">{tc('whatItem4Title')}</h3><p className="mt-1 text-xs leading-6 text-slate-600">{tc('whatItem4Desc')}</p></article>
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-slate-900">{tc('whatItem5Title')}</h3><p className="mt-1 text-xs leading-6 text-slate-600">{tc('whatItem5Desc')}</p></article>
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-slate-900">{tc('whatItem6Title')}</h3><p className="mt-1 text-xs leading-6 text-slate-600">{tc('whatItem6Desc')}</p></article>
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-slate-900">{tc('whatItem7Title')}</h3><p className="mt-1 text-xs leading-6 text-slate-600">{tc('whatItem7Desc')}</p></article>
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-slate-900">{tc('whatItem8Title')}</h3><p className="mt-1 text-xs leading-6 text-slate-600">{tc('whatItem8Desc')}</p></article>
          </div>
        </section>

        <section className="mt-10 border-t border-slate-200 pt-10">
          <h2 className="text-2xl font-semibold text-slate-900">{tc('howTitle')}</h2>
          <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-600">
            {tc('howDesc')}
          </p>

          <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <article className="flex gap-4 p-5"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-900 text-xs font-semibold text-emerald-200">1</div><div><h3 className="text-sm font-semibold text-slate-900">{tc('howItem1Title')}</h3><p className="mt-1 text-xs leading-6 text-slate-600">{tc('howItem1Desc')}</p></div></article>
            <article className="flex gap-4 p-5"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-900 text-xs font-semibold text-emerald-200">2</div><div><h3 className="text-sm font-semibold text-slate-900">{tc('howItem2Title')}</h3><p className="mt-1 text-xs leading-6 text-slate-600">{tc('howItem2Desc')}</p></div></article>
            <article className="flex gap-4 p-5"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-900 text-xs font-semibold text-emerald-200">3</div><div><h3 className="text-sm font-semibold text-slate-900">{tc('howItem3Title')}</h3><p className="mt-1 text-xs leading-6 text-slate-600">{tc('howItem3Desc')}</p></div></article>
            <article className="flex gap-4 p-5"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-900 text-xs font-semibold text-emerald-200">4</div><div><h3 className="text-sm font-semibold text-slate-900">{tc('howItem4Title')}</h3><p className="mt-1 text-xs leading-6 text-slate-600">{tc('howItem4Desc')}</p></div></article>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-xl font-semibold text-slate-900">{tc('promiseTitle')}</h2>
          <ul className="mt-4 space-y-3">
            <li className="flex items-start gap-3 text-sm text-slate-600"><span className="mt-2 h-2 w-2 rounded-full bg-emerald-600" />{tc('promise1')}</li>
            <li className="flex items-start gap-3 text-sm text-slate-600"><span className="mt-2 h-2 w-2 rounded-full bg-emerald-600" />{tc('promise2')}</li>
            <li className="flex items-start gap-3 text-sm text-slate-600"><span className="mt-2 h-2 w-2 rounded-full bg-emerald-600" />{tc('promise3')}</li>
            <li className="flex items-start gap-3 text-sm text-slate-600"><span className="mt-2 h-2 w-2 rounded-full bg-emerald-600" />{tc('promise4')}</li>
            <li className="flex items-start gap-3 text-sm text-slate-600"><span className="mt-2 h-2 w-2 rounded-full bg-emerald-600" />{tc('promise5')}</li>
            <li className="flex items-start gap-3 text-sm text-slate-600"><span className="mt-2 h-2 w-2 rounded-full bg-emerald-600" />{tc('promise6')}</li>
          </ul>
        </section>

        {/* Clinical Leadership Section */}
        <section className="mt-12 border-t border-slate-200 pt-12" aria-labelledby="clinical-heading">
          <div className="mb-10 text-left">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-teal-700 mb-3">
              <span className="w-5 h-[2px] bg-teal-700" />
              {tc('clinicalLabel')}
            </span>
            <h2 id="clinical-heading" className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-4">
              {tc('clinicalTitle')}
            </h2>
            <p className="text-slate-500 max-w-2xl leading-relaxed text-sm">
              {tc('clinicalDesc')}
            </p>
          </div>

          <div className="mt-8">
            {/* Full-width Card: Dr. Antara Sanyal */}
            <article className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-10 shadow-sm hover:shadow-xl hover:border-teal-200 transition-all duration-300 flex flex-col md:flex-row gap-8 lg:gap-12 items-center relative overflow-hidden">
              {/* Abstract decoration */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-teal-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/3 pointer-events-none" />
              
              <div className="w-full md:w-2/5 lg:w-1/3 aspect-square sm:aspect-[4/3] md:aspect-[3/4] relative rounded-[1.5rem] overflow-hidden bg-slate-50 border border-slate-100 shrink-0 shadow-md group">
                <Image
                  src="/images/antara_sanyal_v2.jpg"
                  alt={tc('doctorName')}
                  width={400}
                  height={400}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              </div>
              
              <div className="flex-1 flex flex-col relative z-10">
                <span className="inline-flex items-center self-start bg-teal-50 text-teal-800 text-[10px] sm:text-xs font-extrabold px-3 sm:px-4 py-1.5 rounded-full uppercase tracking-wider mb-4 border border-teal-100 shadow-sm">
                  {tc('clinicalLabel')}
                </span>
                
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight">{tc('doctorName')}</h3>
                  <CheckCircle2 className="w-6 h-6 sm:w-8 sm:h-8 text-emerald-500 fill-emerald-50" />
                </div>
                
                <div className="text-sm sm:text-base font-bold text-teal-700 uppercase tracking-widest mb-4">
                  {tc('doctorTitle')}
                </div>
                
                <p className="text-xs sm:text-sm font-semibold text-slate-500 mb-5 leading-snug border-b border-slate-100 pb-5">
                  {tc('doctorDegree')}
                </p>
                
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-6 max-w-3xl">
                  {tc('doctorBio')}
                </p>
                
                <div className="flex flex-wrap gap-2 mb-8">
                  <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200">{tc('doctorTag1')}</span>
                  <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200">{tc('doctorTag2')}</span>
                  <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200">{tc('doctorTag3')}</span>
                </div>
                
                <div className="border-t border-slate-100 pt-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between mt-auto">
                  <div className="flex items-center gap-4 text-sm font-semibold text-slate-600">
                    <span className="flex items-center gap-2 bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-lg">
                      <Award className="w-4 h-4" />
                      {tc('doctorExp')}
                    </span>
                  </div>
                  <a
                    href="https://wa.me/?text=I%20want%20to%20get%20a%20second%20opinion%20from%20Heal%20Cancer%20Support%20%E2%80%94%20how%20do%20I%20share%20my%20medical%20records%3F"
                    className="bg-teal-700 hover:bg-teal-800 text-white text-center font-bold text-sm px-8 py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg w-full sm:w-auto transform hover:-translate-y-0.5"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {tc('doctorCta')}
                  </a>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* FAQs Section */}
        <section className="mt-10 py-10 px-6 bg-[#faf8f5] rounded-3xl">
          <div className="max-w-[800px] mx-auto">
            <div className="text-center mb-8">
                <span className="inline-block text-[0.65rem] font-medium tracking-widest uppercase text-[#0e7b7b] px-[0.65rem] py-1 rounded-full bg-[#e8f4f4] mb-3">FAQ</span>
                <h2 className="text-[1.4rem] font-bold text-[#0e2d45] leading-[1.25]">{t('Faqs.title')}</h2>
            </div>
            <div className="space-y-4">
                {secondOpinionFaqs.map((faq, idx) => (
                    <div key={idx} className="bg-white border border-[#d4e7e7] rounded-[10px] p-6 shadow-sm">
                        <h3 className="text-[1rem] font-semibold text-[#0e2d45] mb-2">{faq.question}</h3>
                        <p className="text-[0.82rem] text-[#3d5454] leading-[1.65]">{faq.answer}</p>
                    </div>
                ))}
            </div>
          </div>
        </section>

        <section className="mt-10 rounded-3xl bg-slate-900 px-6 py-10 text-center text-white shadow-xl md:px-10">
          <h2 className="text-2xl font-semibold">{tc('bottomTitle')}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-300">
            {tc('bottomDesc')}
          </p>
          <a
            className="mt-6 inline-flex rounded-lg bg-emerald-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-emerald-500"
            href="https://wa.me/?text=I%20want%20to%20get%20a%20second%20opinion%20from%20Heal%20Cancer%20Support%20%E2%80%94%20how%20do%20I%20share%20my%20medical%20records%3F"
            target="_blank"
            rel="noopener noreferrer"
          >
            {tc('bottomCta')}
          </a>
        </section>
      </div>
    </main>
    </div>
  );
}
