import FAQSchema from '@/components/SEO/FAQSchema';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { CheckCircle2, Award, Heart } from 'lucide-react';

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
    <main className="bg-slate-50 py-8 text-slate-800 md:py-12">
      <FAQSchema items={secondOpinionFaqs} />
      <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6">
        <img 
          src="/images/cancer-ribon.png" 
          alt="Cancer Ribbon" 
          className="absolute -right-2 -top-12 md:-top-15 z-20 w-40 opacity-50 -rotate-[15deg] pointer-events-none select-none md:w-56"
        />
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-900 p-6 text-white shadow-xl md:p-10">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-300/10 blur-2xl" />
          <div className="absolute -bottom-20 left-1/3 h-44 w-44 rounded-full bg-sky-300/10 blur-2xl" />

          <div className="relative z-10 grid gap-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-8 lg:col-span-7">
              <span className="inline-flex rounded-full border border-emerald-200/30 bg-emerald-400/20 px-3 py-1 text-xs font-medium uppercase tracking-wider text-emerald-200">
                Second Opinion Program
              </span>
              <h1 className="mt-4 text-3xl font-semibold leading-tight md:text-4xl lg:text-5xl">
                You deserve clarity before you begin your cancer journey
              </h1>
              <p className="mt-4 text-sm leading-7 text-slate-200 md:text-base lg:text-lg max-w-xl">
                A cancer diagnosis changes everything. Before you take the next step, let our world-class oncologists review your case
                — not to replace your doctor, but to make sure you have the full picture. Because the right treatment plan at the
                start saves lives, time, and money.
              </p>
            </div>
            
            <div className="flex justify-center md:col-span-4 lg:col-span-5 md:justify-end">
              <div className="relative h-56 w-56 overflow-hidden rounded-full border-4 border-emerald-100/20 shadow-2xl md:h-72 md:w-72 lg:h-80 lg:w-80">
                <img
                  src="/images/antara_sanyal.jpg"
                  alt="Dr. Antara Sanyal"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </section>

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
              The advisors who anchor every care pathway
            </h2>
            <p className="text-slate-500 max-w-2xl leading-relaxed text-sm">
              Board-certified clinicians who review protocols, validate second opinions, and ensure every recommendation meets the highest safety standard.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Card 1: Dr. Antara Sanyal */}
            <article className="bg-white rounded-[2rem] border border-slate-100 p-4 shadow-sm hover:shadow-lg hover:border-teal-200 hover:-translate-y-1 transition-all duration-300 flex flex-col">
              <div className="aspect-[4/4.2] w-full relative rounded-[1.5rem] overflow-hidden bg-slate-50 border border-slate-100">
                <Image
                  src="/images/antara_sanyal_v2.jpg"
                  alt="Dr. Antara Sanyal"
                  fill
                  className="object-cover object-top hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="pt-5 pb-2 px-2 flex-1 flex flex-col">
                <span className="inline-flex items-center self-start bg-teal-50 text-teal-800 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider mb-2.5">
                  Clinical Leadership
                </span>
                <div className="flex items-center gap-1.5 mb-1">
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">Dr. Antara Sanyal</h3>
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-50" />
                </div>
                <div className="text-xs font-bold text-teal-700 uppercase tracking-wide mb-3">
                  Chief Medical Advisor
                </div>
                <p className="text-[11px] font-medium text-slate-400 mb-3 leading-snug border-b border-slate-100 pb-3">
                  M.B.B.S. (Gold Medalist) · M.D. Radiation Oncology · D.M. Medical Oncology · ECMO · Certified in Psycho-Oncology
                </p>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">
                  A rare dual-trained specialist in both Radiation and Medical Oncology, bringing gold-standard academic credentials and frontline clinical expertise to Heal Cancer Support's second opinion engine and OncoClarity Lite platform.
                </p>
                <div className="flex flex-wrap gap-1 mt-4 mb-5">
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">Radiation Oncology</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">Medical Oncology</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">Psycho-Oncology</span>
                </div>
                <div className="border-t border-slate-50 pt-4 mt-auto flex items-center justify-between">
                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
                    <span className="flex items-center gap-1">
                      <Award className="w-4 h-4 text-slate-400" />
                      8+ Yrs Exp
                    </span>
                  </div>
                  <Link
                    href="https://wa.me/?text=I%20want%20to%20get%20a%20second%20opinion%20from%20Heal%20Cancer%20Support%20%E2%80%94%20how%20do%20I%20share%20my%20medical%20records%3F"
                    className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-4 py-2.5 rounded-full transition-colors"
                  >
                    Consult →
                  </Link>
                </div>
              </div>
            </article>

            {/* Card 2: Sheena Jacob */}
            <article className="bg-white rounded-[2rem] border border-slate-100 p-4 shadow-sm hover:shadow-lg hover:border-teal-200 hover:-translate-y-1 transition-all duration-300 flex flex-col">
              <div className="aspect-[4/4.2] w-full relative rounded-[1.5rem] overflow-hidden bg-slate-50 border border-slate-100">
                <Image
                  src="/images/Sheena_Jacob_1.png"
                  alt="Sheena Jacob"
                  fill
                  className="object-cover object-top hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="pt-5 pb-2 px-2 flex-1 flex flex-col">
                <span className="inline-flex items-center self-start bg-teal-50 text-teal-800 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider mb-2.5">
                  Clinical Leadership
                </span>
                <div className="flex items-center gap-1.5 mb-1">
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">Sheena Jacob</h3>
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-50" />
                </div>
                <div className="text-xs font-bold text-teal-700 uppercase tracking-wide mb-3">
                  Chief Clinical Advisor
                </div>
                <p className="text-[11px] font-medium text-slate-400 mb-3 leading-snug border-b border-slate-100 pb-3">
                  NP · MHA
                </p>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">
                  A licensed Nurse Practitioner in Ontario, Canada, Sheena bridges clinical practice and health systems design. She leads care quality workflows at Heal Cancer Support, applying her dual training in advanced nursing and healthcare administration to ensure every patient touchpoint meets rigorous safety standards.
                </p>
                <div className="flex flex-wrap gap-1 mt-4 mb-5">
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">Care Quality</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">Health Systems</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">Canada</span>
                </div>
                <div className="border-t border-slate-50 pt-4 mt-auto flex items-center justify-between">
                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
                    <span className="flex items-center gap-1">
                      <Award className="w-4 h-4 text-slate-400" />
                      Nurse Practitioner
                    </span>
                  </div>
                  <Link
                    href="https://wa.me/?text=I%20want%20to%20get%20a%20second%20opinion%20from%20Heal%20Cancer%20Support%20%E2%80%94%20how%20do%20I%20share%20my%20medical%20records%3F"
                    className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-4 py-2.5 rounded-full transition-colors"
                  >
                    Consult →
                  </Link>
                </div>
              </div>
            </article>

            {/* Card 3: Rita Shah */}
            <article className="bg-white rounded-[2rem] border border-slate-100 p-4 shadow-sm hover:shadow-lg hover:border-teal-200 hover:-translate-y-1 transition-all duration-300 flex flex-col">
              <div className="aspect-[4/4.2] w-full relative rounded-[1.5rem] overflow-hidden bg-slate-50 border border-slate-100">
                <Image
                  src="/images/rita_shah_v2.png"
                  alt="Rita Shah"
                  fill
                  className="object-cover object-top hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="pt-5 pb-2 px-2 flex-1 flex flex-col">
                <span className="inline-flex items-center self-start bg-orange-50 text-orange-800 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider mb-2.5 font-bold">
                  Psycho-Oncology
                </span>
                <div className="flex items-center gap-1.5 mb-1">
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">Rita Shah</h3>
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-50" />
                </div>
                <div className="text-xs font-bold text-teal-700 uppercase tracking-wide mb-3">
                  Senior Psycho-Oncology Counsellor &amp; Survivor Advocate
                </div>
                <p className="text-[11px] font-medium text-slate-400 mb-3 leading-snug border-b border-slate-100 pb-3">
                  Expert Cancer Care &amp; Patient Advocacy Specialist
                </p>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">
                  Rita brings the irreplaceable perspective of lived experience to Heal Cancer Support's psychosocial care model. As a cancer survivor turned specialist advocate, she provides teleconsultation support, guides patients through emotional and social challenges, and amplifies patient voices through ongoing education initiatives.
                </p>
                <div className="flex flex-wrap gap-1 mt-4 mb-5">
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">Psychosocial</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">Advocacy</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">Counselling</span>
                </div>
                <div className="border-t border-slate-50 pt-4 mt-auto flex items-center justify-between">
                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
                    <span className="flex items-center gap-1">
                      <Heart className="w-4 h-4 text-slate-400" />
                      Survivor Advocate
                    </span>
                  </div>
                  <Link
                    href="https://wa.me/?text=I%20want%20to%20get%20a%20second%20opinion%20from%20Heal%20Cancer%20Support%20%E2%80%94%20how%20do%20I%20share%20my%20medical%20records%3F"
                    className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-4 py-2.5 rounded-full transition-colors"
                  >
                    Consult →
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
  );
}
