import React from 'react';
import { Link } from '@/i18n/routing';
import { Award, Users, BookOpen, Heart, User, CheckCircle2 } from 'lucide-react';
import { Metadata } from 'next';
import Image from 'next/image';

export const metadata: Metadata = {
  title: "Our Team | Heal Cancer Support – Clinical Leadership & Medical Experts",
  description: "Meet the clinical leadership and expert team behind Heal Cancer Support — India's first AI-powered cancer navigation platform. Oncologists, nurse practitioners, psycho-oncology counsellors, and research scientists united by one mission.",
  keywords: "Heal Cancer Support team, oncology experts India, cancer care navigation, psycho-oncology counsellor, Chief Medical Advisor oncology, Sheena Jacob NP, cancer second opinion India",
  openGraph: {
    title: "Our Team | Heal Cancer Support",
    description: "Meet India's leading cancer care navigation team — clinical advisors, oncologists, survivor advocates and research scientists.",
    type: "website",
    url: "https://www.healcancersupport.com/en/about-us/our-team"
  },
  alternates: {
    canonical: "https://www.healcancersupport.com/en/about-us/our-team"
  }
};

export default function OurTeam() {
  const schemaData = {
    "@context": "https://schema.org",
    "@type": "MedicalOrganization",
    "name": "Heal Cancer Support",
    "url": "https://www.healcancersupport.com/en",
    "description": "India's first AI-powered cancer navigation platform offering second opinions, teleconsultation, and palliative care support.",
    "medicalSpecialty": "Oncology",
    "employee": [
      {
        "@type": "Physician",
        "name": "Dr. Antara Sanyal",
        "description": "M.B.B.S. (Gold Medalist), M.D. Radiation Oncology, D.M. Medical Oncology, ECMO, Certified in Psycho-Oncology. 8+ years clinical experience.",
        "jobTitle": "Chief Medical Advisor",
        "worksFor": { "@type": "Organization", "name": "Heal Cancer Support" }
      },
      {
        "@type": "Nurse",
        "name": "Sheena Jacob",
        "jobTitle": "Chief Clinical Advisor",
        "description": "Nurse Practitioner (Ontario, Canada) with MHA. Anchors care quality workflows combining clinical design with tech engineering frameworks.",
        "worksFor": { "@type": "Organization", "name": "Heal Cancer Support" }
      },
      {
        "@type": "Person",
        "name": "Rita Shah",
        "jobTitle": "Senior Psycho-Oncology Counsellor & Survivor Advocate",
        "description": "Expert Cancer Care & Patient Advocacy Specialist with deep expertise in psycho-oncology and cancer survivor support.",
        "worksFor": { "@type": "Organization", "name": "Heal Cancer Support" }
      },
      {
        "@type": "Person",
        "name": "Dr. Sonu Singhal",
        "jobTitle": "PhD, Medical Editorial Lead",
        "description": "4+ years extensive experience in medical content writing. Specialization in oncology, molecular biology, protein biology and immunology.",
        "worksFor": { "@type": "Organization", "name": "Heal Cancer Support" }
      },
      {
        "@type": "Person",
        "name": "Rutuja Sawant",
        "jobTitle": "M.Sc. Microbiology, Microbiome Researcher",
        "description": "Intensive researcher on gut microbiome and its role in cancer care and recovery.",
        "worksFor": { "@type": "Organization", "name": "Heal Cancer Support" }
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />
      
      <main className="min-h-screen bg-slate-550 bg-slate-50">
        {/* Page Header Hero */}
        <header className="relative bg-gradient-to-br from-teal-950 via-teal-900 to-emerald-950 text-white overflow-hidden py-24 px-6 sm:px-8 text-center" role="banner">
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />
          
          <div className="max-w-4xl mx-auto z-10 relative">
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-teal-200 mb-8">
              <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-ping" />
              Heal Cancer Support · India
            </span>
            
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-6 leading-tight">
              The <em className="italic text-teal-300 font-normal">people</em> behind<br />every care decision
            </h1>
            
            <p className="text-lg text-teal-100/80 max-w-2xl mx-auto mb-12 leading-relaxed">
              Clinicians, counsellors, and researchers who bring rigour, compassion, and lived experience to India's most complex cancer journeys.
            </p>
            
            <div className="flex flex-wrap justify-center gap-8 sm:gap-12 border-t border-white/10 pt-8 max-w-3xl mx-auto">
              <div className="text-center">
                <span className="block text-3xl font-extrabold text-white">5+</span>
                <span className="text-xs text-teal-200/60 font-medium">Clinical &amp; research specialists</span>
              </div>
              <div className="text-center">
                <span className="block text-3xl font-extrabold text-white">8+</span>
                <span className="text-xs text-teal-200/60 font-medium">Years avg. clinical experience</span>
              </div>
              {/* <div className="text-center">
                <span className="block text-3xl font-extrabold text-white">3</span>
                <span className="text-xs text-teal-200/60 font-medium">Countries represented</span>
              </div> */}
              <div className="text-center">
                <span className="block text-3xl font-extrabold text-white">4+</span>
                <span className="text-xs text-teal-200/60 font-medium">Oncology sub-specialties</span>
              </div>
            </div>
          </div>
        </header>

        {/* Clinical Leadership Section */}
        <section className="max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:px-8" aria-labelledby="clinical-heading">
          <div className="mb-16 text-left">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-teal-700 mb-3">
              <span className="w-5 h-[2px] bg-teal-700" />
              Clinical leadership
            </span>
            <h2 id="clinical-heading" className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mb-4">
              The advisors who anchor every care pathway
            </h2>
            <p className="text-slate-500 max-w-2xl leading-relaxed text-sm sm:text-base">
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
                  width={400}
                  height={400}
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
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
                    href="/services/cancer-navigation"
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
                  width={400}
                  height={400}
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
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
                    href="/services/cancer-navigation"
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
                  width={400}
                  height={400}
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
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
                    href="/about-us/our-team/rita-shah"
                    className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-4 py-2.5 rounded-full transition-colors"
                  >
                    Consult →
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <hr className="border-slate-200" />
        </div>

        {/* Clinical & Scientific Content Section */}
        <section className="max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:px-8" aria-labelledby="content-heading">
          <div className="mb-16 text-left">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-teal-700 mb-3">
              <span className="w-5 h-[2px] bg-teal-700" />
              Clinical &amp; scientific content
            </span>
            <h2 id="content-heading" className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mb-4">
              Evidence-based knowledge, rigorously authored
            </h2>
            <p className="text-slate-500 max-w-2xl leading-relaxed text-sm sm:text-base">
              Every article, research summary, and patient guide is produced by credentialled scientists — not generalists — with deep specialisation in oncology and translational biology.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl">
            {/* Card 4: Dr. Sonu Singhal */}
            <article className="bg-white rounded-[2rem] border border-slate-100 p-4 shadow-sm hover:shadow-lg hover:border-teal-200 hover:-translate-y-1 transition-all duration-300 flex flex-col">
              <div className="aspect-[4/4.2] w-full relative rounded-[1.5rem] overflow-hidden bg-slate-50 border border-slate-100">
                <Image
                  src="/images/sonu-singhal_v2.png"
                  alt="Dr. Sonu Singhal"
                  fill
                  className="object-cover object-top hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="pt-5 pb-2 px-2 flex-1 flex flex-col">
                <span className="inline-flex items-center self-start bg-purple-50 text-purple-800 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider mb-2.5 font-bold">
                  Medical Content
                </span>
                <div className="flex items-center gap-1.5 mb-1">
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">Dr. Sonu Singhal</h3>
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-50" />
                </div>
                <div className="text-xs font-bold text-teal-700 uppercase tracking-wide mb-3">
                  Medical Editorial Lead
                </div>
                <p className="text-[11px] font-medium text-slate-400 mb-3 leading-snug border-b border-slate-100 pb-3">
                  PhD
                </p>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">
                  Dr. Singhal translates cutting-edge oncology research into clear, clinically accurate content for patients and practitioners. Her expertise spans tumour immunology, protein biology, and molecular oncology — ensuring Heal Cancer Support's knowledge library reflects the current state of cancer science.
                </p>
                <div className="flex flex-wrap gap-1 mt-4 mb-5">
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">Oncology</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">Molecular Biology</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">Immunology</span>
                </div>
                <div className="border-t border-slate-50 pt-4 mt-auto flex items-center justify-between">
                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
                    <span className="flex items-center gap-1">
                      <Award className="w-4 h-4 text-slate-400" />
                      4+ Yrs Medical Writing
                    </span>
                  </div>
                  <Link
                    href="/services/cancer-navigation"
                    className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-4 py-2.5 rounded-full transition-colors"
                  >
                    Read →
                  </Link>
                </div>
              </div>
            </article>

            {/* Card 5: Rutuja Sawant */}
            <article className="bg-white rounded-[2rem] border border-slate-100 p-4 shadow-sm hover:shadow-lg hover:border-teal-200 hover:-translate-y-1 transition-all duration-300 flex flex-col">
              <div className="aspect-[4/4.2] w-full relative rounded-[1.5rem] overflow-hidden bg-slate-50 border border-slate-100">
                <Image
                  src="/images/Rutuja Sawant.jpeg"
                  alt="Rutuja Sawant"
                  fill
                  className="object-cover object-top hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="pt-5 pb-2 px-2 flex-1 flex flex-col">
                <span className="inline-flex items-center self-start bg-amber-50 text-amber-800 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider mb-2.5 font-bold">
                  Research
                </span>
                <div className="flex items-center gap-1.5 mb-1">
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">Rutuja Sawant</h3>
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-50" />
                </div>
                <div className="text-xs font-bold text-teal-700 uppercase tracking-wide mb-3">
                  Microbiome Researcher
                </div>
                <p className="text-[11px] font-medium text-slate-400 mb-3 leading-snug border-b border-slate-100 pb-3">
                  M.Sc. Microbiology
                </p>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">
                  Rutuja investigates the increasingly understood connection between gut microbiome composition and cancer risk, treatment response, and recovery. Her research informs the nutritional guidance and personalised care protocols embedded in Heal Cancer Support's Continuum Care module.
                </p>
                <div className="flex flex-wrap gap-1 mt-4 mb-5">
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">Gut Microbiome</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">Microbiology</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">Nutrition</span>
                </div>
                <div className="border-t border-slate-50 pt-4 mt-auto flex items-center justify-between">
                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-4 h-4 text-slate-400" />
                      M.Sc. Researcher
                    </span>
                  </div>
                  <Link
                    href="/services/cancer-navigation"
                    className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-4 py-2.5 rounded-full transition-colors"
                  >
                    Read →
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Trust Band / CTA */}
        <section className="bg-teal-950 text-teal-100 py-16 px-6 text-center">
          <div className="max-w-3xl mx-auto">
            <p className="text-base sm:text-lg mb-8 leading-relaxed text-teal-100/80">
              Every care decision at Heal Cancer Support is reviewed by a credentialled clinician. Our team spans medical oncology, psycho-oncology, advanced nursing, molecular research, and microbiome science — so no question goes unanswered.
            </p>
            <Link
              href="/services/cancer-navigation"
              className="inline-flex items-center justify-center bg-teal-400 hover:bg-white text-teal-950 font-bold text-sm px-8 py-3.5 rounded-full transition-colors duration-300 shadow-md hover:shadow-xl"
            >
              Explore our second opinion service →
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
