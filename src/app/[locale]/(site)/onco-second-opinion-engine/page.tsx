import FAQSchema from '@/components/SEO/FAQSchema';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { CheckCircle2, Award, Heart } from 'lucide-react';
import styles from './hero.module.css';

export const metadata = {
  title: "OncoClarity Lite – Cancer Report Review by Experts",
  description: "Get your cancer report reviewed by clinical experts. Simple explanations, biomarker checks, and cost insights for just INR 499.",
};

const secondOpinionFaqs = [
  {
    question: "Why should I get a second opinion for a cancer diagnosis?",
    answer: "Cancer diagnoses and treatment paths are highly complex and constantly evolving. A second opinion confirms the exact subtype and staging of the cancer, validates your current treatment plan, and introduces you to cutting-edge clinical trials or advanced therapies that may not have been initially discussed."
  },
  {
    question: "Will my primary oncologist be offended if I ask for a second opinion?",
    answer: "Not at all. Seeking a second opinion is a standard, highly respected practice in oncology. Professional oncologists welcome independent reviews because it confirms their diagnosis or brings new collaborative strategies to your treatment plan."
  },
  {
    question: "What medical documents do I need to submit for a second opinion?",
    answer: "You will need to securely upload your latest pathology (biopsy) reports, clinical imaging scans (PET, CT, or MRI), current treatment summaries, blood test results, and any genetic or molecular sequencing profiles."
  },
  {
    question: "How long does it take to receive an expert second opinion?",
    answer: "Once all required clinical documents and reports are securely uploaded, our network of senior oncologists typically provides a comprehensive, written second opinion review within 48 to 72 hours."
  }
];

export default function OncoClarityLitePage() {
  return (
    <div className={styles.wrapper}>
      <FAQSchema items={secondOpinionFaqs} />
      
      <section className={`${styles.continuumHero} flex items-center justify-center w-full min-h-[90vh]`}>
          <div className={`${styles.heroContainer} w-full`}>
              <div className={styles.heroLeft}>
                  <div className={styles.eyebrow}>SECOND OPINION PROGRAM</div>
                  <h1 className={styles.heroTitle} style={{ fontSize: '2.5rem', marginBottom: '16px' }}>
                      You deserve clarity before you begin your cancer journey
                  </h1>
                  <p className={styles.heroSubtitle}>
                      A cancer diagnosis changes everything. Before you take the next step, let our world-class oncologists review your case — not to replace your doctor, but to make sure you have the full picture. Because the right treatment plan at the start saves lives, time, and money.
                  </p>

                  <div className={styles.ctaGroup}>
                      <Link href="https://wa.me/?text=I%20want%20to%20get%20a%20second%20opinion%20from%20Heal%20Cancer%20Support%20%E2%80%94%20how%20do%20I%20share%20my%20medical%20records%3F" className={styles.btnPrimary} target="_blank">
                          Request my second opinion
                      </Link>
                  </div>

                  <div className={styles.trustBadges}>
                      <div>
                          <span className={styles.badgeTitle}>Radiation Oncology</span>
                          <span className={styles.badgeText}>Specialist</span>
                      </div>
                      <div>
                          <span className={styles.badgeTitle}>Medical Oncology</span>
                          <span className={styles.badgeText}>Specialist</span>
                      </div>
                      <div>
                          <span className={styles.badgeTitle}>Psycho-Oncology</span>
                          <span className={styles.badgeText}>Certified</span>
                      </div>
                  </div>
              </div>

              <div className={styles.heroRight}>
                  <div className={styles.imageWrapper}>
                      <Image
                          src="/images/antara_sanyal.jpg"
                          alt="Dr. Antara Sanyal"
                          width={800}
                          height={600}
                          className="object-top"
                          unoptimized
                      />

                      <div className={styles.overlayCard}>
                          <h4 className={styles.overlayTitle} style={{ marginBottom: '8px' }}>Dr. Antara Sanyal</h4>
                          <p className="text-[#4db8b3] font-semibold text-[10px] mb-2 tracking-widest uppercase">Chief Medical Advisor</p>
                          <p className="text-[#e5e7eb] text-xs leading-relaxed border-t border-white/20 pt-3">
                              M.B.B.S. (Gold Medalist) · M.D. Radiation Oncology · D.M. Medical Oncology · ECMO · Certified in Psycho-Oncology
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
            &quot;We are not here to sell you a package. We are here because we have seen, firsthand, what the wrong treatment costs a
            family — not just in money, but in months and in hope. Our second opinion program exists to make sure that never happens
            to yours.&quot;
            <span className="mt-2 block text-xs not-italic text-slate-500">— Heal Cancer Support Team</span>
          </p>
        </section>

        <section className="mt-6 grid gap-4 md:mt-8 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
            <span className="block text-3xl font-semibold text-emerald-600">30%</span>
            <span className="mt-1 block text-xs leading-5 text-slate-500">Cancer diagnoses change after a specialist second opinion</span>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
            <span className="block text-3xl font-semibold text-emerald-600">₹2L+</span>
            <span className="mt-1 block text-xs leading-5 text-slate-500">Average savings by avoiding unnecessary procedures</span>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
            <span className="block text-3xl font-semibold text-emerald-600">Within 4 Days</span>
            <span className="mt-1 block text-xs leading-5 text-slate-500">Typical turnaround for your personalised report</span>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900">Why a second opinion isn&apos;t doubt — it&apos;s wisdom</h2>
          <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-600">
            In India, most patients trust the first doctor they see. But studies show that treatment plans change significantly after
            specialist review — especially for complex cancers. It&apos;s not about distrust. It&apos;s about being sure.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-lg">🔬</div>
              <h3 className="text-sm font-semibold text-slate-900">Catch misdiagnoses early</h3>
              <p className="mt-1 text-xs leading-6 text-slate-600">Pathology errors and staging mistakes are more common than people realise. Catching them before treatment begins protects you from months of wrong therapy.</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-lg">💊</div>
              <h3 className="text-sm font-semibold text-slate-900">Avoid unnecessary treatment</h3>
              <p className="mt-1 text-xs leading-6 text-slate-600">Some cancers are overtreated. Our oncologists flag where watchful waiting, less invasive options, or targeted therapies can replace aggressive standard protocols.</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-lg">💰</div>
              <h3 className="text-sm font-semibold text-slate-900">Protect your family&apos;s finances</h3>
              <p className="mt-1 text-xs leading-6 text-slate-600">We tell you exactly which tests, scans, and procedures you actually need — and which ones you can skip, without compromising care.</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50 text-lg">🏥</div>
              <h3 className="text-sm font-semibold text-slate-900">Know your options</h3>
              <p className="mt-1 text-xs leading-6 text-slate-600">Government schemes, clinical trials, generic drug availability, and lower-cost care centres near you — our team maps all of it so you don&apos;t have to figure it out alone.</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-lime-50 text-lg">🧬</div>
              <h3 className="text-sm font-semibold text-slate-900">Reduce recurrence risk</h3>
              <p className="mt-1 text-xs leading-6 text-slate-600">Our oncologists review whether your current plan addresses long-term recurrence prevention — not just acute treatment. Because beating cancer once should mean beating it for good.</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-lg">🤝</div>
              <h3 className="text-sm font-semibold text-slate-900">Walk in with confidence</h3>
              <p className="mt-1 text-xs leading-6 text-slate-600">When you sit across from your treating doctor next time, you&apos;ll know the right questions to ask and what answers to expect. That&apos;s power.</p>
            </article>
          </div>
        </section>

        <section className="mt-10 border-t border-slate-200 pt-10">
          <h2 className="text-2xl font-semibold text-slate-900">What you get from your Heal Cancer second opinion</h2>
          <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-600">
            Every report is prepared by a multidisciplinary team — not one doctor, but a collaborative board that includes medical
            oncologists, surgical specialists, and pathology reviewers.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-slate-900">Second Opinion Snapshot</h3><p className="mt-1 text-xs leading-6 text-slate-600">A clear specialist-grade summary of your diagnosis, what it means, and the questions you must ask your treating doctor.</p></article>
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-slate-900">Personalised cost plan</h3><p className="mt-1 text-xs leading-6 text-slate-600">An itemised estimate of realistic treatment costs with practical guidance on where to reduce spend without reducing quality.</p></article>
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-slate-900">Dose &amp; safety review</h3><p className="mt-1 text-xs leading-6 text-slate-600">Chemotherapy dosing, drug safety checks, and flag of side-effect risks that may affect your treatment choice or cost.</p></article>
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-slate-900">Treatment cost timeline</h3><p className="mt-1 text-xs leading-6 text-slate-600">Month-by-month view of expected expenses so your family can plan ahead and avoid financial shocks mid-treatment.</p></article>
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-slate-900">Family summary report</h3><p className="mt-1 text-xs leading-6 text-slate-600">A one-page plain-language report in your local language for family members or your local doctor to understand the plan.</p></article>
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-slate-900">Local care plan</h3><p className="mt-1 text-xs leading-6 text-slate-600">A map of quality care options closer to your home — including government hospitals, insurance-linked centres, and accredited clinics.</p></article>
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-slate-900">Hospital negotiation guide</h3><p className="mt-1 text-xs leading-6 text-slate-600">Scripts and practical advice to have confident, informed conversations with hospitals about costs and care options.</p></article>
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-slate-900">Symptom triage access</h3><p className="mt-1 text-xs leading-6 text-slate-600">Remote monitoring support so that manageable symptoms don&apos;t turn into avoidable emergency room visits.</p></article>
          </div>
        </section>

        <section className="mt-10 border-t border-slate-200 pt-10">
          <h2 className="text-2xl font-semibold text-slate-900">How it works — 4 simple steps</h2>
          <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-600">
            No complicated forms. No jargon. Just support from people who have spent years inside cancer wards and know exactly what
            patients need.
          </p>

          <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <article className="flex gap-4 p-5"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-900 text-xs font-semibold text-emerald-200">1</div><div><h3 className="text-sm font-semibold text-slate-900">Share your records</h3><p className="mt-1 text-xs leading-6 text-slate-600">Upload your pathology reports, scans, discharge summaries, or prescriptions — whatever you have. Our team handles the rest.</p></div></article>
            <article className="flex gap-4 p-5"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-900 text-xs font-semibold text-emerald-200">2</div><div><h3 className="text-sm font-semibold text-slate-900">Our tumor board reviews your case</h3><p className="mt-1 text-xs leading-6 text-slate-600">A senior multidisciplinary oncology team reviews your full case together — not a single doctor working alone, but a collaborative expert board.</p></div></article>
            <article className="flex gap-4 p-5"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-900 text-xs font-semibold text-emerald-200">3</div><div><h3 className="text-sm font-semibold text-slate-900">Receive your personalised report</h3><p className="mt-1 text-xs leading-6 text-slate-600">Within 4 days, you receive a comprehensive second opinion report in plain language, with specific recommendations for your situation.</p></div></article>
            <article className="flex gap-4 p-5"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-900 text-xs font-semibold text-emerald-200">4</div><div><h3 className="text-sm font-semibold text-slate-900">Talk to us directly</h3><p className="mt-1 text-xs leading-6 text-slate-600">A consultation call with our care navigator to walk you through the report, answer your questions, and help you decide on the right next step.</p></div></article>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-xl font-semibold text-slate-900">Our promise to every patient</h2>
          <ul className="mt-4 space-y-3">
            <li className="flex items-start gap-3 text-sm text-slate-600"><span className="mt-2 h-2 w-2 rounded-full bg-emerald-600" />We will never recommend a test or treatment you do not genuinely need</li>
            <li className="flex items-start gap-3 text-sm text-slate-600"><span className="mt-2 h-2 w-2 rounded-full bg-emerald-600" />We will always tell you about lower-cost alternatives that meet the same standard of care</li>
            <li className="flex items-start gap-3 text-sm text-slate-600"><span className="mt-2 h-2 w-2 rounded-full bg-emerald-600" />We will flag government schemes and insurance benefits you may not know you qualify for</li>
            <li className="flex items-start gap-3 text-sm text-slate-600"><span className="mt-2 h-2 w-2 rounded-full bg-emerald-600" />We will always explain things in language your family can understand — not medical jargon</li>
            <li className="flex items-start gap-3 text-sm text-slate-600"><span className="mt-2 h-2 w-2 rounded-full bg-emerald-600" />We will be honest with you, even when the honest answer is hard to hear</li>
            <li className="flex items-start gap-3 text-sm text-slate-600"><span className="mt-2 h-2 w-2 rounded-full bg-emerald-600" />We will never push you toward any specific hospital, brand, or treatment that benefits us over you</li>
          </ul>
        </section>

        {/* Clinical Leadership Section */}
        <section className="mt-12 border-t border-slate-200 pt-12" aria-labelledby="clinical-heading">
          <div className="mb-10 text-left">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-teal-700 mb-3">
              <span className="w-5 h-[2px] bg-teal-700" />
              Clinical leadership
            </span>
            <h2 id="clinical-heading" className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-4">
              The expert who anchors your care pathway
            </h2>
            <p className="text-slate-500 max-w-2xl leading-relaxed text-sm">
              A board-certified clinician who reviews protocols, validates second opinions, and ensures every recommendation meets the highest safety standard.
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
                  alt="Dr. Antara Sanyal"
                  fill
                  className="object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              </div>
              
              <div className="flex-1 flex flex-col relative z-10">
                <span className="inline-flex items-center self-start bg-teal-50 text-teal-800 text-[10px] sm:text-xs font-extrabold px-3 sm:px-4 py-1.5 rounded-full uppercase tracking-wider mb-4 border border-teal-100 shadow-sm">
                  Clinical Leadership
                </span>
                
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight">Dr. Antara Sanyal</h3>
                  <CheckCircle2 className="w-6 h-6 sm:w-8 sm:h-8 text-emerald-500 fill-emerald-50" />
                </div>
                
                <div className="text-sm sm:text-base font-bold text-teal-700 uppercase tracking-widest mb-4">
                  Chief Medical Advisor
                </div>
                
                <p className="text-xs sm:text-sm font-semibold text-slate-500 mb-5 leading-snug border-b border-slate-100 pb-5">
                  M.B.B.S. (Gold Medalist) <span className="mx-1 text-slate-300">•</span> M.D. Radiation Oncology <span className="mx-1 text-slate-300">•</span> D.M. Medical Oncology <span className="mx-1 text-slate-300">•</span> ECMO <span className="mx-1 text-slate-300">•</span> Certified in Psycho-Oncology
                </p>
                
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-6 max-w-3xl">
                  A rare dual-trained specialist in both Radiation and Medical Oncology, bringing gold-standard academic credentials and frontline clinical expertise to Heal Cancer Support's second opinion engine and OncoClarity Lite platform.
                </p>
                
                <div className="flex flex-wrap gap-2 mb-8">
                  <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200">Radiation Oncology</span>
                  <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200">Medical Oncology</span>
                  <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200">Psycho-Oncology</span>
                </div>
                
                <div className="border-t border-slate-100 pt-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between mt-auto">
                  <div className="flex items-center gap-4 text-sm font-semibold text-slate-600">
                    <span className="flex items-center gap-2 bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-lg">
                      <Award className="w-4 h-4" />
                      8+ Years of Excellence
                    </span>
                  </div>
                  <Link
                    href="https://wa.me/?text=I%20want%20to%20get%20a%20second%20opinion%20from%20Heal%20Cancer%20Support%20%E2%80%94%20how%20do%20I%20share%20my%20medical%20records%3F"
                    className="bg-teal-700 hover:bg-teal-800 text-white text-center font-bold text-sm px-8 py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg w-full sm:w-auto transform hover:-translate-y-0.5"
                  >
                    Consult Dr. Sanyal →
                  </Link>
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
                <h2 className="text-[1.4rem] font-bold text-[#0e2d45] leading-[1.25]">Frequently Asked Questions</h2>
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
          <h2 className="text-2xl font-semibold">Get your second opinion today</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-300">
            For domestic and international patients. Reports delivered within 4 days. Available in multiple Indian languages.
          </p>
          <a
            className="mt-6 inline-flex rounded-lg bg-emerald-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-emerald-500"
            href="https://wa.me/?text=I%20want%20to%20get%20a%20second%20opinion%20from%20Heal%20Cancer%20Support%20%E2%80%94%20how%20do%20I%20share%20my%20medical%20records%3F"
            target="_blank"
            rel="noreferrer"
          >
            Request my second opinion ↗
          </a>
        </section>
      </div>
    </main>
    </div>
  );
}
