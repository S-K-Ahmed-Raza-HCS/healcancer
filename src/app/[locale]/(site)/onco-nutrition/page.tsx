import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import './onco-nutrition.css';
import { buildLocaleAlternates } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: 'Onco-Nutrition Support (Sanjeevani Plan) | Heal Cancer Support',
    description: 'Personalized cancer nutrition guidance built for Indian kitchens to manage nausea, appetite loss, and strength through every chemotherapy cycle.',
    alternates: buildLocaleAlternates(locale, '/onco-nutrition'),
  };
}

// Set to true when ready to launch the pricing plans in the future
const SHOW_PRICING_PLANS = false;

export default function OncoNutritionPage() {
  return (
    <div className="onco-wrapper">


      <main>
        {/* HERO */}
        <section className="hero">
          <div className="wrap hero-inner">
            <span className="eyebrow"><span className="dot"></span>Onco-Nutrition Support · Sanjeevani Plan</span>
            <h1 className="hero-head">Because what your patient eats today decides how they feel <em>through tomorrow's chemo cycle.</em></h1>
            <p className="lede">Treatment doesn't stay the same from one week to the next — nausea one day, mouth ulcers the next, no appetite through it all. Sanjeevani is our onco-nutrition programme that stays with your family through every one of those changes, in your own kitchen, in your own language.</p>
            <div className="hero-cta">
              <Link href="#contact" className="btn btn-primary">Talk to our Onco-Nutritionist →</Link>
              <Link href="#included" className="btn btn-ghost">See what's included</Link>
            </div>
            <div className="trust-strip">
              <div className="item">9+ years in clinical nutrition · 5+ years in oncology</div>
              <div className="item">Built for Tier 2, Tier 3 &amp; rural families</div>
              <div className="item">Hindi &amp; regional-language support</div>
            </div>
          </div>
        </section>

        {/* THE GAP WE FILL */}
        <section id="gap">
          <div className="wrap">
            <div className="section-head">
              <span className="eyebrow"><span className="dot"></span>Why we built this</span>
              <h2 className="section-title">Cancer treatment moves week to week. Most nutrition advice doesn't.</h2>
              <p>A patient's body changes constantly through chemo — appetite, taste, digestion, immunity. Families told us the hardest part wasn't understanding what "eat more protein" means. It was knowing what to cook <em>tonight</em>, with what's already in the kitchen, when something changes suddenly. That's the gap Sanjeevani is built to close.</p>
            </div>
            <div className="gap-grid">
              <div className="gap-card">
                <span className="num">Always reachable</span>
                <h3>Support that doesn't wait for an appointment</h3>
                <p>Symptoms don't follow office hours. With unlimited daily WhatsApp access to your dedicated onco-nutritionist, a 10pm question about vomiting or mouth ulcers gets a same-day answer, not a booking form.</p>
              </div>
              <div className="gap-card">
                <span className="num">Diet that keeps up</span>
                <h3>Charts that change as the body does</h3>
                <p>One printed diet sheet can't cover three months of treatment. We review your patient's weight and symptoms every week and update the food plan to match — soft and cooling one week, fibre-focused the next.</p>
              </div>
              <div className="gap-card">
                <span className="num">Preventing setbacks</span>
                <h3>Keeping strength up, so cycles aren't missed</h3>
                <p>Poor nutrition during chemo can weaken the body enough to delay the next cycle or need urgent hospital care. Daily attention to diet at home is one of the simplest ways to help patients stay strong enough to complete their treatment on schedule.</p>
              </div>
              <div className="gap-card">
                <span className="num">Rooted in your kitchen</span>
                <h3>Built around what you already cook</h3>
                <p>No imported superfoods or costly protein powders. We work with sattu, dalia, khichdi, curd and everyday dals — guiding you on how to prepare them to maximise protein and calories without straining the patient's stomach or your budget.</p>
              </div>
            </div>
          </div>
        </section>

        {/* SIGNATURE: PHASE TRACKER */}
        <section id="phases">
          <div className="wrap">
            <div className="phase-section">
              <div className="section-head">
                <span className="eyebrow"><span className="dot"></span>How the weekly chart works</span>
                <h2 className="section-title">One chemo cycle, three different bodies to feed</h2>
                <p>This is a real pattern we track for every patient — the same two weeks after chemo can move through three distinct phases. Your weekly call tells us which phase your patient is in, and the diet chart adjusts accordingly.</p>
              </div>
              <div className="phase-track">
                <div className="phase-line"></div>
                <div className="phase">
                  <div className="phase-dot">01</div>
                  <div className="phase-label">Days 1–3</div>
                  <h4>Post-chemo nausea phase</h4>
                  <p>Easy, cold, clear-liquid foods that settle the stomach and stop vomiting from turning into dehydration.</p>
                </div>
                <div className="phase">
                  <div className="phase-dot">02</div>
                  <div className="phase-label">Days 4–7</div>
                  <h4>Mouth-ulcer phase</h4>
                  <p>Soft, non-acidic, pureed foods that go down without pain, while still meeting protein and calorie needs.</p>
                </div>
                <div className="phase">
                  <div className="phase-dot">03</div>
                  <div className="phase-label">Days 8–14</div>
                  <h4>Digestion-recovery phase</h4>
                  <p>Fibre adjusted up or down to bring sudden diarrhoea or constipation back under control before the next cycle.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* WHAT'S INCLUDED */}
        <section id="included">
          <div className="wrap">
            <div className="section-head">
              <span className="eyebrow"><span className="dot"></span>What's included</span>
              <h2 className="section-title">Everything in the Sanjeevani plan</h2>
              <p>One sheet, one WhatsApp number, everything your family needs to manage nutrition through active treatment.</p>
            </div>
            <div className="included-grid">
              <div className="check-item">
                <div className="ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 12l5 5L20 6" stroke="#0F5C56" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
                <div><h4>Weekly body &amp; symptom call</h4><p>Your onco-nutritionist calls every week to track weight, blood report trends and current side effects.</p></div>
              </div>
              <div className="check-item">
                <div className="ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 12l5 5L20 6" stroke="#0F5C56" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
                <div><h4>Dynamic 7-day diet charts</h4><p>Updated every single week based on exactly how the patient is feeling that week.</p></div>
              </div>
              <div className="check-item">
                <div className="ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 12l5 5L20 6" stroke="#0F5C56" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
                <div><h4>100% local, affordable ingredients</h4><p>Meal plans built around what's already at your neighbourhood market — no imported items.</p></div>
              </div>
              <div className="check-item">
                <div className="ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 12l5 5L20 6" stroke="#0F5C56" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
                <div><h4>Unlimited daily WhatsApp support</h4><p>For the panic moments — "the patient has severe acidity right now, what can we give at home?"</p></div>
              </div>
              <div className="check-item">
                <div className="ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 12l5 5L20 6" stroke="#0F5C56" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
                <div><h4>Oncologist-reviewed care</h4><p>Your nutritionist works alongside our medical team, who review progress and flag anything that needs urgent medical attention.</p></div>
              </div>
              <div className="check-item">
                <div className="ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 12l5 5L20 6" stroke="#0F5C56" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
                <div><h4>No hidden fees</h4><p>One transparent monthly amount — no per-question charges, no surprise consultation costs.</p></div>
              </div>
            </div>
          </div>
        </section>

        {/* EXPERT */}
        <section id="expert">
          <div className="wrap">
            <div className="expert-card">
              <div className="expert-photo">
                <img src="/images/anam_golandaz.jpeg" alt="Anam Golandaz, Onco-Nutrition Expert at Heal Cancer Support" />
                <div className="expert-badge">
                  <span>Anam Golandaz</span>
                  <span>Onco-Nutrition Expert</span>
                </div>
              </div>
              <div className="expert-content">
                <span className="eyebrow"><span className="dot"></span>Meet your nutritionist</span>
                <h3>Anam Golandaz</h3>
                <div className="role">Onco-Nutrition Expert, Heal Cancer Support</div>
                <p className="expert-quote">"You are what you eat."</p>
                <p className="bio">Anam leads onco-nutrition care at Heal Cancer Support, working directly with patients and families to translate clinical dietary guidance into food that's practical, affordable and easy to prepare at home — especially for families managing treatment far from a major hospital.</p>
                <div className="credential-row">
                  <div className="credential"><b>9+ yrs</b><span>Clinical nutrition experience</span></div>
                  <div className="credential"><b>5+ yrs</b><span>Focused in oncology nutrition</span></div>
                  <div className="credential"><b>1:1</b><span>Dedicated WhatsApp access</span></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PLANS (Preserved for future use) */}
        {SHOW_PRICING_PLANS && (
          <section id="plans">
            <div className="wrap">
              <div className="section-head">
                <span className="eyebrow"><span className="dot"></span>Care plans</span>
                <h2 className="section-title">Support matched to where your patient is in treatment</h2>
                <p>Nutrition needs change across the treatment journey — from preparing the body before treatment starts, to staying strong through active chemo, to rebuilding afterwards. Choose the plan that matches where your family is right now.</p>
              </div>
              <div className="plans-grid">
                <div className="plan-card">
                  <span className="plan-stage">Stage 1 · Before treatment begins</span>
                  <h3>Aarambh</h3>
                  <p className="plan-sub">Treatment-prep plan, from diagnosis to the first chemo or surgery session (usually 15–30 days).</p>
                  <div className="plan-price">₹1,499 <span>one-time, first month</span></div>
                  <div className="plan-goal">
                    <b>Goal</b>
                    Build body weight, ease anxiety around eating, and prepare the gut before treatment starts.
                  </div>
                  <Link href="#contact" className="btn btn-ghost">Start with Aarambh</Link>
                </div>
                <div className="plan-card featured">
                  <span className="plan-tag">Most families choose this</span>
                  <span className="plan-stage">Stage 2 · During active treatment</span>
                  <h3>Sanjeevani</h3>
                  <p className="plan-sub">Active chemo support, from the first cycle through to the last (typically 3–6 months).</p>
                  <div className="plan-price">₹1,999 <span>/ month</span></div>
                  <div className="plan-goal">
                    <b>Goal</b>
                    Manage side effects week by week so treatment isn't delayed by weakness or low blood counts.
                  </div>
                  <Link href="#contact" className="btn btn-primary">Start with Sanjeevani</Link>
                </div>
                <div className="plan-card">
                  <span className="plan-stage">Stage 3 · After treatment ends</span>
                  <h3>Raksha</h3>
                  <p className="plan-sub">Recovery &amp; strength plan for the 2–3 months after active treatment ends.</p>
                  <div className="plan-price">₹1,199 <span>/ month</span></div>
                  <div className="plan-goal">
                    <b>Goal</b>
                    Rebuild muscle, heal the mouth and gut lining, and restore immunity for the long term.
                  </div>
                  <Link href="#contact" className="btn btn-ghost">Start with Raksha</Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TRUST */}
        <section id="trust">
          <div className="wrap">
            <div className="section-head">
              <span className="eyebrow"><span className="dot"></span>Why families trust us</span>
              <h2 className="section-title">Built for families who've never had a nutritionist on call before</h2>
            </div>
            <div className="trust-grid">
              <div className="trust-tile">
                <h4>Oncology-focused, not generic</h4>
                <p>Every recommendation is specific to chemo side effects — not a general wellness diet.</p>
              </div>
              <div className="trust-tile">
                <h4>Medically overseen</h4>
                <p>Your nutritionist's plans are reviewed alongside our clinical team, so nothing goes unchecked.</p>
              </div>
              <div className="trust-tile">
                <h4>Dedicated daily support</h4>
                <p>Ongoing nutritional guidance tailored to daily symptoms — directly via WhatsApp.</p>
              </div>
              <div className="trust-tile">
                <h4>Made for Tier 2, 3 &amp; rural India</h4>
                <p>Guidance in Hindi and regional languages, built around food that's actually available locally.</p>
              </div>
            </div>
          </div>
        </section>

        {/* FOOTER CTA */}
        <section id="contact">
          <div className="wrap">
            <div className="footer-cta">
              <div>
                <h2>Talk to our onco-nutrition team today</h2>
                <p>Message us on WhatsApp with your patient's current treatment stage — our team will guide you to the right plan.</p>
                <p className="quote-mini">"You are what you eat." — Anam Golandaz, Onco-Nutrition Expert</p>
              </div>
              <Link href="#" className="btn" style={{ background: 'var(--turmeric)', color: 'var(--teal-ink)', whiteSpace: 'nowrap' }}>Message us on WhatsApp →</Link>
            </div>
          </div>
        </section>
      </main>


    </div>
  );
}
