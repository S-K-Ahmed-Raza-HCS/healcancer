import Image from 'next/image';
import Link from 'next/link';
import styles from './continuum.module.css';
import FAQSchema from '@/components/SEO/FAQSchema';

const continuumCareFaqs = [
    {
        question: "What is cancer continuum care?",
        answer: "Continuum care is an end-to-end, coordinated healthcare model. It supports cancer patients through every phase of their journey—from initial screening and pre-diagnosis, through active treatment (surgery, chemo, radiation), and into long-term survivorship, rehabilitation, and palliative support."
    },
    {
        question: "How does a digital tumor board improve my cancer care?",
        answer: "A digital tumor board brings together a multi-disciplinary panel of specialists (surgical, medical, and radiation oncologists, radiologists, and pathologists) to review your case collectively. This collaborative approach ensures that your treatment plan is vetted by multiple experts rather than a single doctor."
    },
    {
        question: "Does continuum care include nutritional and emotional support?",
        answer: "Yes, holistic recovery requires more than clinical treatment. Our continuum care programs offer direct access to specialized oncology nutritionists, emotional counselors, mental health therapists, and patient support groups to support both patients and their families."
    },
    {
        question: "Can family members or primary caregivers participate in continuum care planning?",
        answer: "Absolutely. Family support is a critical component of successful recovery. Caregivers are given full access to care coordinators, educational resources, medication trackers, and counseling sessions to help them navigate caregiving with confidence and reduced stress."
    }
];

export default function ContinuumCarePage() {
    return (
        <div className={styles.wrapper}>
            <FAQSchema items={continuumCareFaqs} />
            <section className={`${styles.continuumHero} min-h-[100vh] flex items-center justify-center w-full`}>
                <div className={`${styles.heroContainer} w-full`}>
                    <div className={styles.heroLeft}>
                        <div className={styles.eyebrow}>CONTINUUM CARE • YOUR DIGITAL COMPANION</div>
                        <h1 className={styles.heroTitle}>
                            Cancer doesn&apos;t stop between appointments.<br />
                            <span className={styles.highlight}>Neither do we.</span>
                        </h1>
                        <p className={styles.heroSubtitle}>
                            A dedicated clinical companion by your side every single day. We proactively monitor
                            symptoms, guide your daily nutrition, and step in before complications become
                            emergencies. Because your safety at home matters just as much as your time in the
                            hospital.
                        </p>

                        <div className={styles.ctaGroup}>
                            <Link href="#" className={styles.btnPrimary}>
                                Start My Care Assessment
                            </Link>
                            <Link href="#" className={styles.btnSecondary}>
                                How we support you &darr;
                            </Link>
                        </div>

                        <div className={styles.trustBadges}>
                            <div>
                                <span className={styles.badgeTitle}>24/7</span>
                                <span className={styles.badgeText}>
                                    AI-Powered<br />
                                    Triage
                                </span>
                            </div>
                            <div>
                                <span className={styles.badgeTitle}>Family-First</span>
                                <span className={styles.badgeText}>
                                    Caregiver Support<br />
                                    Included
                                </span>
                            </div>
                            <div>
                                <span className={styles.badgeTitle}>PM-JAY</span>
                                <span className={styles.badgeText}>
                                    Government Scheme<br />
                                    Routing
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className={styles.heroRight}>
                        <div className={styles.imageWrapper}>
                            <Image
                                src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?q=80&w=800&auto=format&fit=crop"
                                alt="A caregiver and patient looking reassured while checking a digital care plan on a smartphone"
                                width={800}
                                height={533}
                                unoptimized
                            />

                            <div className={styles.overlayCard}>
                                <h4 className={styles.overlayTitle}>Your Daily Care Team Includes:</h4>
                                <ul className={styles.featureList}>
                                    <li>
                                        <span className={styles.check}>✓</span> Proactive daily symptom monitoring
                                    </li>
                                    <li>
                                        <span className={styles.check}>✓</span> Personalized oncology nutrition plans
                                    </li>
                                    <li>
                                        <span className={styles.check}>✓</span> A dedicated human care companion
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* New Sections */}
            <div className="text-[#1a2a2a] bg-white text-[14px] leading-[1.6]" style={{ fontFamily: '"DM Sans", system-ui, sans-serif' }}>
                {/* QUOTE SECTION */}
                <section className="py-10 px-6">
                    <div className="bg-[#0a5c5c] rounded-[16px] p-8 max-w-[620px] mx-auto relative before:content-['\201C'] before:font-serif before:text-[5rem] before:leading-none before:text-white/10 before:absolute before:top-1 before:left-4">
                        <p className="font-serif text-[0.95rem] text-white leading-[1.7] italic relative z-10">
                            We built Continuum Care because we watched families fall apart in
                            the gaps — between chemotherapy sessions, between hospital visits,
                            between one 3 AM panic and the next. A diagnosis doesn&apos;t give you a
                            guide. We do. Not a chatbot. Not a helpline. A real care partner who
                            checks in every day and actually knows your case.
                        </p>
                        <p className="mt-4 text-[0.75rem] text-white/50 relative z-10">— Heal Cancer Support, East Delhi, India</p>
                    </div>
                </section>

                {/* WHAT'S INCLUDED SECTION */}
                <section className="py-10 px-6 bg-[#faf8f5]">
                    <div className="text-center max-w-[560px] mx-auto mb-8">
                        <span className="inline-block text-[0.65rem] font-medium tracking-widest uppercase text-[#0e7b7b] px-[0.65rem] py-1 rounded-full bg-[#e8f4f4] mb-3">What&apos;s Included</span>
                        <h2 className="font-serif text-[1.4rem] font-bold text-[#0e2d45] leading-[1.25] mb-[0.6rem]">Everything you need, held together in one place</h2>
                        <p className="text-[0.82rem] text-[#3d5454]">
                            Twelve dimensions of support — clinical, nutritional, psychological,
                            and practical — designed specifically for Indian cancer patients and
                            their families.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-6xl mx-auto">
                        {/* Card 1 */}
                        <div className="bg-white border border-[#d4e7e7] rounded-[12px] p-5 relative">
                            <div className="w-9 h-9 rounded-[8px] bg-[#e8f4f4] flex items-center justify-center text-[1rem] mb-[0.9rem]">🤝</div>
                            <h3 className="font-serif text-[0.9rem] font-semibold text-[#0e2d45] mb-2">Personal Care Companion</h3>
                            <p className="text-[0.78rem] text-[#3d5454] leading-[1.7]">
                                A single, dedicated support partner who knows your diagnosis,
                                treatment protocol, family situation, and concerns. Every
                                question goes to a person who already knows your story.
                            </p>
                            <span className="inline-block mt-3 text-[0.65rem] font-medium text-[#0e7b7b] bg-[#e8f4f4] px-[0.55rem] py-[0.2rem] rounded-full">Core Service</span>
                        </div>
                        {/* Card 2 */}
                        <div className="bg-white border border-[#d4e7e7] rounded-[12px] p-5 relative">
                            <div className="w-9 h-9 rounded-[8px] bg-[#e8f4f4] flex items-center justify-center text-[1rem] mb-[0.9rem]">📋</div>
                            <h3 className="font-serif text-[0.9rem] font-semibold text-[#0e2d45] mb-2">Symptom Guidance & Triage</h3>
                            <p className="text-[0.78rem] text-[#3d5454] leading-[1.7]">
                                Daily structured check-ins help you distinguish between what is
                                expected, what needs monitoring, and what requires contacting
                                your physician today.
                            </p>
                            <span className="inline-block mt-3 text-[0.65rem] font-medium text-[#0e7b7b] bg-[#e8f4f4] px-[0.55rem] py-[0.2rem] rounded-full">Daily Check-in</span>
                        </div>
                        {/* Card 3 */}
                        <div className="bg-white border border-[#d4e7e7] rounded-[12px] p-5 relative">
                            <div className="w-9 h-9 rounded-[8px] bg-[#e8f4f4] flex items-center justify-center text-[1rem] mb-[0.9rem]">💊</div>
                            <h3 className="font-serif text-[0.9rem] font-semibold text-[#0e2d45] mb-2">Medicine Continuity Support</h3>
                            <p className="text-[0.78rem] text-[#3d5454] leading-[1.7]">
                                Timely reminders, reliable medicine sourcing including generic
                                alternatives, and early flagging of any gaps before they become
                                clinical risks.
                            </p>
                            <span className="inline-block mt-3 text-[0.65rem] font-medium text-[#0e7b7b] bg-[#e8f4f4] px-[0.55rem] py-[0.2rem] rounded-full">Adherence Support</span>
                        </div>
                        {/* Card 4 */}
                        <div className="bg-white border border-[#d4e7e7] rounded-[12px] p-5 relative after:content-['NEW'] after:absolute after:top-[0.9rem] after:right-[0.9rem] after:bg-[#c9813a] after:text-white after:text-[0.6rem] after:font-semibold after:px-[0.45rem] after:py-[0.15rem] after:rounded-full">
                            <div className="w-9 h-9 rounded-[8px] bg-[#e8f4f4] flex items-center justify-center text-[1rem] mb-[0.9rem]">🥗</div>
                            <h3 className="font-serif text-[0.9rem] font-semibold text-[#0e2d45] mb-2">Personalised Nutrition Support</h3>
                            <p className="text-[0.78rem] text-[#3d5454] leading-[1.7]">
                                Specific to your cancer type, treatment stage, blood counts, and
                                Indian dietary habits — including regional cuisines and
                                religious considerations.
                            </p>
                            <span className="inline-block mt-3 text-[0.65rem] font-medium text-[#0e7b7b] bg-[#e8f4f4] px-[0.55rem] py-[0.2rem] rounded-full">Dietician Guided</span>
                        </div>
                        {/* Card 5 */}
                        <div className="bg-white border border-[#d4e7e7] rounded-[12px] p-5 relative after:content-['NEW'] after:absolute after:top-[0.9rem] after:right-[0.9rem] after:bg-[#c9813a] after:text-white after:text-[0.6rem] after:font-semibold after:px-[0.45rem] after:py-[0.15rem] after:rounded-full">
                            <div className="w-9 h-9 rounded-[8px] bg-[#fdf3e8] flex items-center justify-center text-[1rem] mb-[0.9rem]">🧠</div>
                            <h3 className="font-serif text-[0.9rem] font-semibold text-[#0e2d45] mb-2">Mental Health & Emotional Wellness</h3>
                            <p className="text-[0.78rem] text-[#3d5454] leading-[1.7]">
                                Trained counsellors for anxiety, depression, treatment fatigue,
                                and fear of recurrence. Available in Hindi and regional
                                languages. Private and judgement-free.
                            </p>
                            <span className="inline-block mt-3 text-[0.65rem] font-medium text-[#0e7b7b] bg-[#e8f4f4] px-[0.55rem] py-[0.2rem] rounded-full">Counsellor Supported</span>
                        </div>
                        {/* Card 6 */}
                        <div className="bg-white border border-[#d4e7e7] rounded-[12px] p-5 relative after:content-['NEW'] after:absolute after:top-[0.9rem] after:right-[0.9rem] after:bg-[#c9813a] after:text-white after:text-[0.6rem] after:font-semibold after:px-[0.45rem] after:py-[0.15rem] after:rounded-full">
                            <div className="w-9 h-9 rounded-[8px] bg-[#fdf3e8] flex items-center justify-center text-[1rem] mb-[0.9rem]">🕊️</div>
                            <h3 className="font-serif text-[0.9rem] font-semibold text-[#0e2d45] mb-2">Palliative Care & Pain Guidance</h3>
                            <p className="text-[0.78rem] text-[#3d5454] leading-[1.7]">
                                Pain management protocols, specialist coordination, and
                                sensitive conversations around comfort and dignity — woven in
                                from day one, not as a last resort.
                            </p>
                            <span className="inline-block mt-3 text-[0.65rem] font-medium text-[#0e7b7b] bg-[#e8f4f4] px-[0.55rem] py-[0.2rem] rounded-full">Specialist Coordinated</span>
                        </div>
                        {/* Card 7 */}
                        <div className="bg-white border border-[#d4e7e7] rounded-[12px] p-5 relative">
                            <div className="w-9 h-9 rounded-[8px] bg-[#e8f4f4] flex items-center justify-center text-[1rem] mb-[0.9rem]">👩</div>
                            <h3 className="font-serif text-[0.9rem] font-semibold text-[#0e2d45] mb-2">Family & Caregiver Support</h3>
                            <p className="text-[0.78rem] text-[#3d5454] leading-[1.7]">
                                In India, cancer reshapes an entire family. We include your
                                caregivers, teach them what to watch for, and offer emotional
                                support to prevent burnout.
                            </p>
                            <span className="inline-block mt-3 text-[0.65rem] font-medium text-[#0e7b7b] bg-[#e8f4f4] px-[0.55rem] py-[0.2rem] rounded-full">Family Included</span>
                        </div>
                        {/* Card 8 */}
                        <div className="bg-white border border-[#d4e7e7] rounded-[12px] p-5 relative">
                            <div className="w-9 h-9 rounded-[8px] bg-[#fdf3e8] flex items-center justify-center text-[1rem] mb-[0.9rem]">🏛️</div>
                            <h3 className="font-serif text-[0.9rem] font-semibold text-[#0e2d45] mb-2">Government Scheme Navigation</h3>
                            <p className="text-[0.78rem] text-[#3d5454] leading-[1.7]">
                                PM-JAY, CGHS, ESI, and pharmaceutical assistance — we identify
                                every scheme you qualify for and walk you through the process,
                                paperwork and all.
                            </p>
                            <span className="inline-block mt-3 text-[0.65rem] font-medium text-[#0e7b7b] bg-[#e8f4f4] px-[0.55rem] py-[0.2rem] rounded-full">India-Specific</span>
                        </div>
                        {/* Card 9 */}
                        <div className="bg-white border border-[#d4e7e7] rounded-[12px] p-5 relative">
                            <div className="w-9 h-9 rounded-[8px] bg-[#e8f4f4] flex items-center justify-center text-[1rem] mb-[0.9rem]">💰</div>
                            <h3 className="font-serif text-[0.9rem] font-semibold text-[#0e2d45] mb-2">Monthly Cost-Savings Report</h3>
                            <p className="text-[0.78rem] text-[#3d5454] leading-[1.7]">
                                Every month, we show you exactly what you saved — itemised,
                                transparent, and honest. Because financial toxicity is a real
                                clinical risk.
                            </p>
                            <span className="inline-block mt-3 text-[0.65rem] font-medium text-[#0e7b7b] bg-[#e8f4f4] px-[0.55rem] py-[0.2rem] rounded-full">Financial Transparency</span>
                        </div>
                    </div>
                </section>

                {/* WHY WE'RE DIFFERENT SECTION */}
                <section className="py-10 px-6 bg-[#f2fafa]">
                    <div className="text-center max-w-[560px] mx-auto mb-8">
                        <span className="inline-block text-[0.65rem] font-medium tracking-widest uppercase text-[#0e7b7b] px-[0.65rem] py-1 rounded-full bg-[#e8f4f4] mb-3">Why We&apos;re Different</span>
                        <h2 className="font-serif text-[1.4rem] font-bold text-[#0e2d45] leading-[1.25] mb-[0.6rem]">Built for the Indian cancer experience</h2>
                        <p className="text-[0.82rem] text-[#3d5454]">
                            Designed from scratch for how cancer actually unfolds in Indian
                            families — not adapted from Western models.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-[640px] mx-auto">
                        {/* Box 1 */}
                        <div className="flex gap-4 items-start p-5 rounded-[10px] bg-white border border-[#d4e7e7]">
                            <div className="font-serif text-[1.6rem] font-bold text-transparent leading-[1] shrink-0 w-8" style={{ WebkitTextStroke: '1.5px #0e7b7b' }}>01</div>
                            <div>
                                <h4 className="font-serif text-[0.85rem] font-semibold text-[#0e2d45] mb-1">Hindi & regional language support</h4>
                                <p className="text-[0.75rem] text-[#3d5454] leading-[1.65]">Check-ins and reports in Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, and Punjabi.</p>
                            </div>
                        </div>
                        {/* Box 2 */}
                        <div className="flex gap-4 items-start p-5 rounded-[10px] bg-white border border-[#d4e7e7]">
                            <div className="font-serif text-[1.6rem] font-bold text-transparent leading-[1] shrink-0 w-8" style={{ WebkitTextStroke: '1.5px #0e7b7b' }}>02</div>
                            <div>
                                <h4 className="font-serif text-[0.85rem] font-semibold text-[#0e2d45] mb-1">Government + private system fluency</h4>
                                <p className="text-[0.75rem] text-[#3d5454] leading-[1.65]">We navigate PM-JAY networks, CGHS, and private oncology centres seamlessly.</p>
                            </div>
                        </div>
                        {/* Box 3 */}
                        <div className="flex gap-4 items-start p-5 rounded-[10px] bg-white border border-[#d4e7e7]">
                            <div className="font-serif text-[1.6rem] font-bold text-transparent leading-[1] shrink-0 w-8" style={{ WebkitTextStroke: '1.5px #0e7b7b' }}>03</div>
                            <div>
                                <h4 className="font-serif text-[0.85rem] font-semibold text-[#0e2d45] mb-1">Family-centred model</h4>
                                <p className="text-[0.75rem] text-[#3d5454] leading-[1.65]">Up to 3 caregivers included in the care loop — as active, supported participants.</p>
                            </div>
                        </div>
                        {/* Box 4 */}
                        <div className="flex gap-4 items-start p-5 rounded-[10px] bg-white border border-[#d4e7e7]">
                            <div className="font-serif text-[1.6rem] font-bold text-transparent leading-[1] shrink-0 w-8" style={{ WebkitTextStroke: '1.5px #0e7b7b' }}>04</div>
                            <div>
                                <h4 className="font-serif text-[0.85rem] font-semibold text-[#0e2d45] mb-1">One companion, every day</h4>
                                <p className="text-[0.75rem] text-[#3d5454] leading-[1.65]">The same person every day — someone who knows your case, your name, your family.</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* HOW IT WORKS SECTION */}
                <section className="py-10 px-6">
                    <div className="text-center max-w-[560px] mx-auto mb-8">
                        <span className="inline-block text-[0.65rem] font-medium tracking-widest uppercase text-[#0e7b7b] px-[0.65rem] py-1 rounded-full bg-[#e8f4f4] mb-3">How It Works</span>
                        <h2 className="font-serif text-[1.4rem] font-bold text-[#0e2d45] leading-[1.25] mb-[0.6rem]">From enrolment to daily care in 24 hours</h2>
                    </div>

                    <div className="flex flex-col md:flex-row gap-6 md:gap-0 max-w-[640px] mx-auto relative before:hidden md:before:block before:content-[''] before:absolute before:top-[22px] before:left-[calc(12.5%+22px)] before:right-[calc(12.5%+22px)] before:h-[1px] before:bg-[#d4e7e7] before:z-0">
                        {/* Step 1 */}
                        <div className="flex-1 text-center px-3 relative z-10">
                            <div className="w-11 h-11 rounded-full bg-[#0a5c5c] text-white font-serif text-[1.1rem] font-bold flex items-center justify-center mx-auto mb-4 border-[3px] border-white ring-2 ring-[#0a5c5c]">1</div>
                            <h4 className="font-serif text-[0.82rem] font-semibold text-[#0e2d45] mb-1">Share your records</h4>
                            <p className="text-[0.72rem] text-[#3d5454] leading-[1.6]">Upload reports and prescriptions. We handle the medical review.</p>
                        </div>
                        {/* Step 2 */}
                        <div className="flex-1 text-center px-3 relative z-10">
                            <div className="w-11 h-11 rounded-full bg-[#0a5c5c] text-white font-serif text-[1.1rem] font-bold flex items-center justify-center mx-auto mb-4 border-[3px] border-white ring-2 ring-[#0a5c5c]">2</div>
                            <h4 className="font-serif text-[0.82rem] font-semibold text-[#0e2d45] mb-1">Meet your companion</h4>
                            <p className="text-[0.72rem] text-[#3d5454] leading-[1.6]">Matched within 24 hours. First call sets up your daily rhythm.</p>
                        </div>
                        {/* Step 3 */}
                        <div className="flex-1 text-center px-3 relative z-10">
                            <div className="w-11 h-11 rounded-full bg-[#0a5c5c] text-white font-serif text-[1.1rem] font-bold flex items-center justify-center mx-auto mb-4 border-[3px] border-white ring-2 ring-[#0a5c5c]">3</div>
                            <h4 className="font-serif text-[0.82rem] font-semibold text-[#0e2d45] mb-1">Daily check-ins begin</h4>
                            <p className="text-[0.72rem] text-[#3d5454] leading-[1.6]">Simple WhatsApp or call check-ins. Under 5 minutes each day.</p>
                        </div>
                        {/* Step 4 */}
                        <div className="flex-1 text-center px-3 relative z-10">
                            <div className="w-11 h-11 rounded-full bg-[#0a5c5c] text-white font-serif text-[1.1rem] font-bold flex items-center justify-center mx-auto mb-4 border-[3px] border-white ring-2 ring-[#0a5c5c]">4</div>
                            <h4 className="font-serif text-[0.82rem] font-semibold text-[#0e2d45] mb-1">Monthly review</h4>
                            <p className="text-[0.72rem] text-[#3d5454] leading-[1.6]">Treatment summary, cost-savings report, and planning call every 4 weeks.</p>
                        </div>
                    </div>
                </section>

                {/* AVAILABLE LANGUAGES SECTION */}
                <section className="py-10 px-6 bg-[#faf8f5]">
                    <div className="text-center max-w-[560px] mx-auto mb-6">
                        <span className="inline-block text-[0.65rem] font-medium tracking-widest uppercase text-[#0e7b7b] px-[0.65rem] py-1 rounded-full bg-[#e8f4f4] mb-3">Available In</span>
                        <h2 className="font-serif text-[1.4rem] font-bold text-[#0e2d45] leading-[1.25]">Care in your language, not ours</h2>
                    </div>
                    <div className="flex flex-wrap gap-[0.6rem] justify-center mt-5">
                        <span className="bg-[#e8f4f4] text-[#0a5c5c] text-[0.78rem] px-[0.9rem] py-1.5 rounded-full border border-[#d4e7e7]">हिंदी — Hindi</span>
                        <span className="bg-[#e8f4f4] text-[#0a5c5c] text-[0.78rem] px-[0.9rem] py-1.5 rounded-full border border-[#d4e7e7]">বাংলা — Bengali</span>
                        <span className="bg-[#e8f4f4] text-[#0a5c5c] text-[0.78rem] px-[0.9rem] py-1.5 rounded-full border border-[#d4e7e7]">தமிழ் — Tamil</span>
                        <span className="bg-[#e8f4f4] text-[#0a5c5c] text-[0.78rem] px-[0.9rem] py-1.5 rounded-full border border-[#d4e7e7]">తెలుగు — Telugu</span>
                        <span className="bg-[#e8f4f4] text-[#0a5c5c] text-[0.78rem] px-[0.9rem] py-1.5 rounded-full border border-[#d4e7e7]">मराठी — Marathi</span>
                        <span className="bg-[#e8f4f4] text-[#0a5c5c] text-[0.78rem] px-[0.9rem] py-1.5 rounded-full border border-[#d4e7e7]">ગુજરાતી — Gujarati</span>
                        <span className="bg-[#e8f4f4] text-[#0a5c5c] text-[0.78rem] px-[0.9rem] py-1.5 rounded-full border border-[#d4e7e7]">ਪੰਜਾਬੀ — Punjabi</span>
                        <span className="bg-[#e8f4f4] text-[#0a5c5c] text-[0.78rem] px-[0.9rem] py-1.5 rounded-full border border-[#d4e7e7]">English</span>
                    </div>
                </section>

                {/* OUR PROMISE SECTION */}
                <section className="py-10 px-6">
                    <div className="text-center max-w-[560px] mx-auto mb-8">
                        <span className="inline-block text-[0.65rem] font-medium tracking-widest uppercase text-[#0e7b7b] px-[0.65rem] py-1 rounded-full bg-[#e8f4f4] mb-3">Our Promise</span>
                        <h2 className="font-serif text-[1.4rem] font-bold text-[#0e2d45] leading-[1.25]">What we will always do</h2>
                    </div>

                    <div className="max-w-[600px] mx-auto flex flex-col gap-3">
                        {/* Item 1 */}
                        <div className="flex gap-4 items-start p-4 rounded-[10px] bg-white border border-[#e6eeee] border-l-[3px] border-l-[#0e7b7b]">
                            <span className="text-[1.1rem] shrink-0 mt-[1px]">🛡️</span>
                            <p className="text-[0.82rem] text-[#3d5454] leading-[1.65]">
                                <strong className="text-[#0e2d45] font-medium">We will never recommend a test or treatment you don&apos;t need.</strong>
                                If it&apos;s not clinically indicated, we will say so — even if it costs us a referral.
                            </p>
                        </div>
                        {/* Item 2 */}
                        <div className="flex gap-4 items-start p-4 rounded-[10px] bg-white border border-[#e6eeee] border-l-[3px] border-l-[#0e7b7b]">
                            <span className="text-[1.1rem] shrink-0 mt-[1px]">💬</span>
                            <p className="text-[0.82rem] text-[#3d5454] leading-[1.65]">
                                <strong className="text-[#0e2d45] font-medium">We will always explain things in language your family can understand.</strong>
                                Not in medical jargon. Not in English if you prefer Hindi.
                            </p>
                        </div>
                        {/* Item 3 */}
                        <div className="flex gap-4 items-start p-4 rounded-[10px] bg-white border border-[#e6eeee] border-l-[3px] border-l-[#0e7b7b]">
                            <span className="text-[1.1rem] shrink-0 mt-[1px]">🏥</span>
                            <p className="text-[0.82rem] text-[#3d5454] leading-[1.65]">
                                <strong className="text-[#0e2d45] font-medium">We will always flag government schemes and entitlements you qualify for.</strong>
                                Every scheme. Every entitlement. Without you needing to ask.
                            </p>
                        </div>
                        {/* Item 4 */}
                        <div className="flex gap-4 items-start p-4 rounded-[10px] bg-white border border-[#e6eeee] border-l-[3px] border-l-[#0e7b7b]">
                            <span className="text-[1.1rem] shrink-0 mt-[1px]">🌿</span>
                            <p className="text-[0.82rem] text-[#3d5454] leading-[1.65]">
                                <strong className="text-[#0e2d45] font-medium">We will never push palliative care aside.</strong>
                                Comfort and dignity are clinical outcomes — we treat them with the same seriousness as your treatment protocol.
                            </p>
                        </div>
                    </div>
                </section>

                {/* FAQs SECTION */}
                <section className="py-10 px-6 bg-[#faf8f5]">
                    <div className="max-w-[800px] mx-auto">
                        <div className="text-center mb-8">
                            <span className="inline-block text-[0.65rem] font-medium tracking-widest uppercase text-[#0e7b7b] px-[0.65rem] py-1 rounded-full bg-[#e8f4f4] mb-3">FAQ</span>
                            <h2 className="font-serif text-[1.4rem] font-bold text-[#0e2d45] leading-[1.25]">Frequently Asked Questions</h2>
                        </div>
                        <div className="space-y-4">
                            {continuumCareFaqs.map((faq, idx) => (
                                <div key={idx} className="bg-white border border-[#d4e7e7] rounded-[10px] p-6">
                                    <h3 className="font-serif text-[1rem] font-semibold text-[#0e2d45] mb-2">{faq.question}</h3>
                                    <p className="text-[0.82rem] text-[#3d5454] leading-[1.65]">{faq.answer}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* FINAL CTA SECTION */}
                <section className="py-10 px-6">
                    <div className="bg-[#0e2d45] rounded-[20px] p-10 text-center max-w-[600px] mx-auto">
                        <h2 className="font-serif text-[1.4rem] text-white mb-3 leading-[1.3]">You should not have to navigate this alone. No one should.</h2>
                        <p className="text-white/60 max-w-[420px] mx-auto mb-7 text-[0.82rem]">
                            For ₹999 a month — less than a single hospital consultation fee —
                            you get 30 days of daily clinical support, a dedicated companion,
                            and a team that keeps your entire care plan together.
                        </p>
                        <div className="flex gap-3 justify-center flex-wrap">
                            <div className="bg-white text-[#0e2d45] px-6 py-2.5 rounded-full text-[0.82rem] font-medium cursor-pointer">Start Continuum Care →</div>
                            <div className="border-[1.5px] border-white/30 text-white/80 px-6 py-2.5 rounded-full text-[0.82rem] cursor-pointer">Talk to us first</div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
