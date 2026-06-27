import React from 'react';
import { Link } from '@/i18n/routing';
import { Award, Users, BookOpen, Heart, User, CheckCircle2 } from 'lucide-react';
import { Metadata } from 'next';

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
        "name": "Chief Medical Advisor",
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
      
      <main className="min-h-screen bg-slate-50">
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
              <div className="text-center">
                <span className="block text-3xl font-extrabold text-white">3</span>
                <span className="text-xs text-teal-200/60 font-medium">Countries represented</span>
              </div>
              <div className="text-center">
                <span className="block text-3xl font-extrabold text-white">4+</span>
                <span className="text-xs text-teal-200/60 font-medium">Oncology sub-specialties</span>
              </div>
            </div>
          </div>
        </header>

        {/* Clinical Leadership Section */}
        <section className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8" aria-labelledby="clinical-heading">
          <div className="mb-12">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-teal-700 mb-3">
              <span className="w-5 h-[2px] bg-teal-700" />
              Clinical leadership
            </span>
            <h2 id="clinical-heading" className="text-3xl font-extrabold text-slate-900 tracking-tight mb-4">
              The advisors who anchor every care pathway
            </h2>
            <p className="text-slate-500 max-w-2xl leading-relaxed">
              Board-certified clinicians who review protocols, validate second opinions, and ensure every recommendation meets the highest safety standard.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Card 1: Chief Medical Advisor */}
            <article className="bg-white rounded-2xl border border-teal-200 shadow-md hover:shadow-xl hover:border-teal-400 hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden">
              <div className="aspect-[4/3] bg-gradient-to-br from-teal-50 to-teal-100/50 flex flex-col items-center justify-center relative p-6 border-b border-slate-100">
                <div className="w-20 h-20 bg-teal-600 text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-md shadow-teal-900/20">
                  CMA
                </div>
                <span className="text-xs text-slate-400 font-medium tracking-wide mt-3">Photo coming soon</span>
                <span className="absolute top-4 left-4 bg-teal-550 bg-teal-50 text-teal-800 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                  Clinical Leadership
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-xl font-bold text-slate-900 mb-1">Chief Medical Advisor</h3>
                <p className="text-xs font-semibold text-teal-700 mb-3 leading-snug">
                  M.B.B.S. (Gold Medalist) · M.D. Radiation Oncology · D.M. Medical Oncology · ECMO · Certified in Psycho-Oncology
                </p>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-3 mb-4">
                  Chief Medical Advisor
                </div>
                <p className="text-sm text-slate-650 text-slate-600 leading-relaxed flex-1">
                  A rare dual-trained specialist in both Radiation and Medical Oncology, bringing gold-standard academic credentials and frontline clinical expertise to Heal Cancer Support's second opinion engine and OncoClarity Lite platform.
                </p>
                <div className="flex flex-wrap gap-1.5 mt-6 mb-4">
                  <span className="text-[10px] font-medium bg-slate-105 bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Radiation Oncology</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Medical Oncology</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Psycho-Oncology</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">ECMO</span>
                </div>
                <div className="border-t border-slate-100 pt-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-teal-655 bg-teal-600" />
                  <span className="text-xs text-slate-400 font-medium">
                    <strong className="text-slate-700 font-semibold">8+ years</strong> total clinical experience
                  </span>
                </div>
              </div>
            </article>

            {/* Card 2: Sheena Jacob */}
            <article className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-teal-400 hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden">
              <div className="aspect-[4/3] bg-gradient-to-br from-teal-50 to-teal-100/50 flex flex-col items-center justify-center relative p-6 border-b border-slate-100">
                <div className="w-20 h-20 bg-teal-600 text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-md shadow-teal-900/20">
                  SJ
                </div>
                <span className="text-xs text-slate-400 font-medium tracking-wide mt-3">Photo coming soon</span>
                <span className="absolute top-4 left-4 bg-teal-50 text-teal-800 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                  Clinical Leadership
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-xl font-bold text-slate-900 mb-1">Sheena Jacob</h3>
                <p className="text-xs font-semibold text-teal-700 mb-3 leading-snug">
                  NP · MHA
                </p>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-3 mb-4">
                  Chief Clinical Advisor
                </div>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">
                  A licensed Nurse Practitioner in Ontario, Canada, Sheena bridges clinical practice and health systems design. She leads care quality workflows at Heal Cancer Support, applying her dual training in advanced nursing and healthcare administration to ensure every patient touchpoint meets rigorous safety standards.
                </p>
                <div className="flex flex-wrap gap-1.5 mt-6">
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Care Quality Workflows</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Health Systems Design</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Ontario, Canada</span>
                </div>
              </div>
            </article>

            {/* Card 3: Rita Shah */}
            <article className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-teal-400 hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden">
              <div className="aspect-[4/3] bg-gradient-to-br from-coral-50 to-orange-100/30 flex flex-col items-center justify-center relative p-6 border-b border-slate-100">
                <div className="w-20 h-20 bg-orange-650 bg-orange-600 text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-md shadow-orange-950/20">
                  RS
                </div>
                <span className="text-xs text-slate-400 font-medium tracking-wide mt-3">Photo coming soon</span>
                <span className="absolute top-4 left-4 bg-orange-50 text-orange-850 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                  Psycho-Oncology
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-xl font-bold text-slate-900 mb-1">Rita Shah</h3>
                <p className="text-xs font-semibold text-teal-700 mb-3 leading-snug">
                  Expert Cancer Care &amp; Patient Advocacy Specialist
                </p>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-3 mb-4">
                  Senior Psycho-Oncology Counsellor &amp; Survivor Advocate
                </div>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">
                  Rita brings the irreplaceable perspective of lived experience to Heal Cancer Support's psychosocial care model. As a cancer survivor turned specialist advocate, she provides teleconsultation support, guides patients through emotional and social challenges, and amplifies patient voices through ongoing education initiatives.
                </p>
                <div className="flex flex-wrap gap-1.5 mt-6">
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Psycho-Oncology</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Survivor Advocacy</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Patient Counselling</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Mumbai</span>
                </div>
              </div>
            </article>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <hr className="border-slate-200" />
        </div>

        {/* Clinical & Scientific Content Section */}
        <section className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8" aria-labelledby="content-heading">
          <div className="mb-12">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-teal-700 mb-3">
              <span className="w-5 h-[2px] bg-teal-700" />
              Clinical &amp; scientific content
            </span>
            <h2 id="content-heading" className="text-3xl font-extrabold text-slate-900 tracking-tight mb-4">
              Evidence-based knowledge, rigorously authored
            </h2>
            <p className="text-slate-500 max-w-2xl leading-relaxed">
              Every article, research summary, and patient guide is produced by credentialled scientists — not generalists — with deep specialisation in oncology and translational biology.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
            {/* Card 4: Dr. Sonu Singhal */}
            <article className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-teal-400 hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden">
              <div className="aspect-[4/3] bg-gradient-to-br from-purple-50 to-indigo-100/30 flex flex-col items-center justify-center relative p-6 border-b border-slate-100">
                <div className="w-20 h-20 bg-indigo-600 text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-md shadow-indigo-950/20">
                  SS
                </div>
                <span className="text-xs text-slate-400 font-medium tracking-wide mt-3">Photo coming soon</span>
                <span className="absolute top-4 left-4 bg-purple-50 text-purple-800 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                  Medical Content
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-xl font-bold text-slate-900 mb-1">Dr. Sonu Singhal</h3>
                <p className="text-xs font-semibold text-teal-700 mb-3 leading-snug">
                  PhD
                </p>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-3 mb-4">
                  Medical Editorial Lead
                </div>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">
                  Dr. Singhal translates cutting-edge oncology research into clear, clinically accurate content for patients and practitioners. Her expertise spans tumour immunology, protein biology, and molecular oncology — ensuring Heal Cancer Support's knowledge library reflects the current state of cancer science.
                </p>
                <div className="flex flex-wrap gap-1.5 mt-6 mb-4">
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Oncology</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Molecular Biology</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Protein Biology</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Immunology</span>
                </div>
                <div className="border-t border-slate-100 pt-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-teal-655 bg-teal-600" />
                  <span className="text-xs text-slate-400 font-medium">
                    <strong className="text-slate-700 font-semibold">4+ years</strong> medical content writing
                  </span>
                </div>
              </div>
            </article>

            {/* Card 5: Rutuja Sawant */}
            <article className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-teal-400 hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden">
              <div className="aspect-[4/3] bg-gradient-to-br from-amber-50 to-yellow-100/30 flex flex-col items-center justify-center relative p-6 border-b border-slate-100">
                <div className="w-20 h-20 bg-amber-600 text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-md shadow-amber-950/20">
                  RuS
                </div>
                <span className="text-xs text-slate-400 font-medium tracking-wide mt-3">Photo coming soon</span>
                <span className="absolute top-4 left-4 bg-amber-50 text-amber-850 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                  Research
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-xl font-bold text-slate-900 mb-1">Rutuja Sawant</h3>
                <p className="text-xs font-semibold text-teal-700 mb-3 leading-snug">
                  M.Sc. Microbiology
                </p>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-3 mb-4">
                  Microbiome Researcher
                </div>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">
                  Rutuja investigates the increasingly understood connection between gut microbiome composition and cancer risk, treatment response, and recovery. Her research informs the nutritional guidance and personalised care protocols embedded in Heal Cancer Support's Continuum Care module.
                </p>
                <div className="flex flex-wrap gap-1.5 mt-6">
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Gut Microbiome</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Microbiology</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Cancer Nutrition</span>
                  <span className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">Maharashtra</span>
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
