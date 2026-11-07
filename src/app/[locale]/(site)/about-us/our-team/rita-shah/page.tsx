import React from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { Link } from '@/i18n/routing';

export const metadata: Metadata = {
  title: "Rita Shah, Onco-Psychology Counsellor | Heal Cancer Support",
  description: "Rita Shah — Onco-Psychology Counsellor & Cancer Survivor. 5,000+ patients counselled across Nair and KEM hospitals, Mumbai. Emotional, psychological and survivorship support for cancer patients and caregivers.",
  openGraph: {
    title: "Rita Shah, Onco-Psychology Counsellor | Heal Cancer Support",
    description: "Rita Shah — Onco-Psychology Counsellor & Cancer Survivor. 5,000+ patients counselled across Nair and KEM hospitals, Mumbai. Emotional, psychological and survivorship support for cancer patients and caregivers.",
    type: "website",
    url: "https://healcancersupport.com/about-us/our-team/rita-shah"
  },
  alternates: {
    canonical: "/about-us/our-team/rita-shah",
    languages: {
      'en': "/about-us/our-team/rita-shah",
      'hi': "/hi/about-us/our-team/rita-shah",
      'or': "/or/about-us/our-team/rita-shah",
      'x-default': "/about-us/our-team/rita-shah",
    }
  }
};

export default function RitaShahProfile() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .rita-shah-page {
          --teal-deep: #0d3b3e;
          --teal: #13585c;
          --teal-light: #bfe3e0;
          --gold: #c79a3e;
          --gold-light: #f3e3bd;
          --dark: #161b1b;
          --cream: #faf7f1;
          --ink: #2a2a28;
          --rule: rgba(13,59,62,0.15);

          background: var(--cream);
          color: var(--ink);
          font-family: 'Iowan Old Style', 'Georgia', serif;
          line-height: 1.6;
        }

        .rita-shah-page .sans {
          font-family: 'Helvetica Neue', Arial, sans-serif;
        }

        .rita-shah-page img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        /* ===== HERO ===== */
        .rita-shah-page .hero {
          position: relative;
          background: linear-gradient(135deg, var(--teal-deep) 0%, var(--teal) 60%, #1d6a6a 100%);
          color: var(--cream);
          padding: 80px 6vw 70px;
          overflow: hidden;
        }

        .rita-shah-page .hero::after {
          content: "";
          position: absolute;
          right: -10%;
          top: -30%;
          width: 600px;
          height: 600px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(199,154,62,0.18), transparent 70%);
          pointer-events: none;
        }

        .rita-shah-page .hero-inner {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          gap: 60px;
          max-width: 1180px;
          margin: 0 auto;
          align-items: center;
        }

        .rita-shah-page .eyebrow {
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: 12px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--gold-light);
          margin-bottom: 18px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .rita-shah-page .eyebrow::before {
          content: "";
          width: 28px;
          height: 1px;
          background: var(--gold);
        }

        .rita-shah-page h1 {
          font-size: clamp(36px, 4.4vw, 58px);
          font-weight: 400;
          line-height: 1.08;
          letter-spacing: -0.01em;
        }

        .rita-shah-page h1 em {
          font-style: italic;
          color: var(--gold-light);
        }

        .rita-shah-page .hero-role {
          font-family: 'Helvetica Neue', Arial, sans-serif;
          margin-top: 18px;
          font-size: 16px;
          color: var(--teal-light);
          letter-spacing: 0.02em;
        }

        .rita-shah-page .hero-lede {
          margin-top: 22px;
          font-size: 18px;
          max-width: 46ch;
          color: rgba(250, 247, 241, 0.92);
        }

        .rita-shah-page .hero-stats {
          margin-top: 34px;
          display: flex;
          gap: 36px;
          flex-wrap: wrap;
        }

        .rita-shah-page .stat .num {
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: 30px;
          color: var(--gold-light);
          font-weight: 600;
        }

        .rita-shah-page .stat .lab {
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: 12px;
          letter-spacing: 0.04em;
          color: rgba(250, 247, 241, 0.7);
          text-transform: uppercase;
          margin-top: 2px;
        }

        .rita-shah-page .hero-portrait-frame {
          position: relative;
          aspect-ratio: 4/5;
          border: 1px solid rgba(199, 154, 62, 0.45);
          padding: 14px;
        }

        .rita-shah-page .hero-portrait-frame .frame-inner {
          width: 100%;
          height: 100%;
          overflow: hidden;
          background: #0a2a2c;
        }

        .rita-shah-page .hero-portrait-frame::before {
          content: "";
          position: absolute;
          inset: -14px -14px auto auto;
          width: 70px;
          height: 70px;
          border-top: 1px solid var(--gold);
          border-right: 1px solid var(--gold);
          pointer-events: none;
        }

        /* ===== INTRO QUOTE ===== */
        .rita-shah-page .quote-band {
          background: var(--cream);
          padding: 64px 6vw;
          border-bottom: 1px solid var(--rule);
        }

        .rita-shah-page .quote-band blockquote {
          max-width: 760px;
          margin: 0 auto;
          text-align: center;
          font-size: clamp(20px, 2.4vw, 28px);
          font-style: italic;
          color: var(--teal-deep);
          line-height: 1.5;
        }

        .rita-shah-page .quote-band cite {
          display: block;
          margin-top: 18px;
          font-style: normal;
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: 12px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--gold);
        }

        /* ===== SECTION SHELL ===== */
        .rita-shah-page section {
          padding: 70px 6vw;
          max-width: 1180px;
          margin: 0 auto;
        }

        .rita-shah-page .section-head {
          margin-bottom: 42px;
          max-width: 680px;
        }

        .rita-shah-page .section-tag {
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: 12px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--gold);
          margin-bottom: 10px;
        }

        .rita-shah-page .section-title {
          font-size: clamp(26px, 3vw, 36px);
          color: var(--teal-deep);
          font-weight: 400;
        }

        /* ===== JOURNEY / BIO ===== */
        .rita-shah-page .bio-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 60px;
          align-items: start;
        }

        .rita-shah-page .bio-grid p {
          margin-bottom: 18px;
          font-size: 16.5px;
          color: var(--ink);
        }

        .rita-shah-page .pull-fact {
          margin-top: 30px;
          border-left: 2px solid var(--gold);
          padding-left: 22px;
        }

        .rita-shah-page .pull-fact .pf-num {
          font-size: 42px;
          color: var(--teal-deep);
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-weight: 300;
        }

        .rita-shah-page .pull-fact .pf-text {
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: 13px;
          color: var(--ink);
          letter-spacing: 0.02em;
          margin-top: 4px;
          text-transform: uppercase;
        }

        /* ===== SERVICES ===== */
        .rita-shah-page .services-section {
          background: var(--teal-deep);
          color: var(--cream);
          max-width: 100%;
          width: 100%;
        }

        .rita-shah-page .services-section .section-tag {
          color: var(--gold-light);
        }

        .rita-shah-page .services-section .section-title {
          color: var(--cream);
        }

        .rita-shah-page .services-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1px;
          background: rgba(250, 247, 241, 0.14);
          border: 1px solid rgba(250, 247, 241, 0.14);
        }

        .rita-shah-page .service-card {
          background: var(--teal-deep);
          padding: 30px 26px;
        }

        .rita-shah-page .service-card .sc-title {
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: 15px;
          letter-spacing: 0.01em;
          color: var(--gold-light);
          margin-bottom: 8px;
        }

        .rita-shah-page .service-card .sc-desc {
          font-size: 14.5px;
          color: rgba(250, 247, 241, 0.78);
          font-family: 'Helvetica Neue', Arial, sans-serif;
          line-height: 1.55;
        }

        /* ===== FIELD WORK GALLERY ===== */
        .rita-shah-page .field-section .section-head {
          max-width: 760px;
        }

        .rita-shah-page .field-block {
          display: grid;
          grid-template-columns: 0.85fr 1.15fr;
          gap: 0;
          margin-bottom: 2px;
          border: 1px solid var(--rule);
        }

        .rita-shah-page .field-block:nth-child(even) {
          grid-template-columns: 1.15fr 0.85fr;
        }

        .rita-shah-page .field-block:nth-child(even) .field-text {
          order: 2;
        }

        .rita-shah-page .field-block:nth-child(even) .field-imgs {
          order: 1;
        }

        .rita-shah-page .field-text {
          padding: 42px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          background: #fff;
        }

        .rita-shah-page .field-tag {
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: 11px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--gold);
          margin-bottom: 12px;
        }

        .rita-shah-page .field-title {
          font-size: 23px;
          color: var(--teal-deep);
          margin-bottom: 12px;
        }

        .rita-shah-page .field-desc {
          font-size: 15.5px;
          color: var(--ink);
        }

        .rita-shah-page .field-imgs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2px;
          background: var(--rule);
        }

        .rita-shah-page .field-imgs .fimg {
          aspect-ratio: 4/5;
          overflow: hidden;
          background: #ddd;
          position: relative;
        }

        .rita-shah-page .field-imgs .fimg img {
          transition: transform .5s ease;
        }

        .rita-shah-page .field-imgs .fimg:hover img {
          transform: scale(1.04);
        }

        .rita-shah-page .fimg {
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--teal-light);
          border: 1px dashed var(--teal);
        }

        .rita-shah-page .ph-label {
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: 11px;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: var(--teal-deep);
          text-align: center;
          padding: 12px;
        }

        /* ===== CLOSING CTA ===== */
        .rita-shah-page .cta-section {
          text-align: center;
          padding: 90px 6vw 100px;
          background: linear-gradient(180deg, var(--cream), var(--gold-light) 220%);
        }

        .rita-shah-page .cta-section .section-title {
          margin: 0 auto 16px;
          color: var(--teal-deep);
        }

        .rita-shah-page p {
          max-width: 560px;
          margin: 0 auto 34px;
          font-size: 16.5px;
          color: var(--ink);
        }

        .rita-shah-page .cta-buttons {
          display: flex;
          gap: 18px;
          justify-content: center;
          flex-wrap: wrap;
        }

        .rita-shah-page .btn {
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: 13px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          padding: 16px 32px;
          border: 1px solid var(--teal-deep);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .rita-shah-page .btn-primary {
          background: var(--teal-deep);
          color: var(--cream);
        }

        .rita-shah-page .btn-primary:hover {
          background: var(--teal);
        }

        .rita-shah-page .btn-secondary {
          color: var(--teal-deep);
        }

        .rita-shah-page .btn-secondary:hover {
          background: rgba(13, 59, 62, 0.06);
        }

        @media (max-width: 880px) {
          .rita-shah-page .hero {
            padding: 50px 24px 40px;
          }
          .rita-shah-page .hero-inner {
            grid-template-columns: 1fr;
            gap: 40px;
          }
          .rita-shah-page .hero-portrait-frame {
            width: calc(100% - 28px);
            max-width: 320px;
            margin: 20px auto 0;
          }
          .rita-shah-page section {
            padding: 50px 24px;
          }
          .rita-shah-page .field-text {
            padding: 24px;
          }
          .rita-shah-page .bio-grid {
            grid-template-columns: 1fr;
            gap: 30px;
          }
          .rita-shah-page .services-grid {
            grid-template-columns: 1fr 1fr;
          }
          .rita-shah-page .field-block, .rita-shah-page .field-block:nth-child(even) {
            grid-template-columns: 1fr;
          }
          .rita-shah-page .field-block:nth-child(even) .field-text {
            order: 1;
          }
          .rita-shah-page .field-block:nth-child(even) .field-imgs {
            order: 2;
          }
        }

        @media (max-width: 560px) {
          .rita-shah-page .services-grid {
            grid-template-columns: 1fr;
          }
          .rita-shah-page .field-imgs {
            grid-template-columns: 1fr 1fr;
          }
        }
      ` }} />

      <div className="rita-shah-page">
        {/* HERO SECTION */}
        <header className="hero">
          <div className="hero-inner">
            <div>
              <div className="eyebrow">Onco-Psychology &amp; Survivorship</div>
              <h1>Rita Shah</h1>
              <div className="hero-role">Onco-Psychology Counsellor · NLP Practitioner · Cancer Survivor</div>
              <p className="hero-lede">Rita has spent seven years sitting beside patients in Mumbai's busiest government cancer wards — Nair and KEM Hospital — helping them carry the emotional weight of diagnosis, treatment, and recovery that medicine alone cannot.</p>
              <div className="hero-stats">
                <div className="stat">
                  <div className="num">5,000+</div>
                  <div className="lab">Patients &amp; Caregivers Counselled</div>
                </div>
                <div className="stat">
                  <div className="num">7</div>
                  <div className="lab">Years at Nair &amp; KEM Hospital</div>
                </div>
                <div className="stat">
                  <div className="num">200+</div>
                  <div className="lab">Reached in a Single Workshop</div>
                </div>
              </div>
            </div>
            <div className="hero-portrait-frame">
              <div className="frame-inner relative w-full h-full">
                <Image
                  src="/images/rita_shah_v2.png?v=1"
                  alt="Rita Shah"
                  width={400}
                  height={400}
                  className="w-full h-full object-cover object-top"
                  sizes="(max-width: 880px) 320px, 400px"
                  priority
                />
              </div>
            </div>
          </div>
        </header>

        {/* INTRO QUOTE */}
        <div className="quote-band">
          <blockquote>
            "Hiding a symptom never changes the reality — it only delays your healing. Your life is incredibly precious to your family. Don't let fear win."
            <cite>— Rita Shah</cite>
          </blockquote>
        </div>

        {/* HER WORK / BIO */}
        <section className="bio-section">
          <div className="section-head">
            <div className="section-tag">Her Work</div>
            <div className="section-title">A counsellor who has sat in the waiting rooms herself</div>
          </div>
          <div className="bio-grid">
            <div>
              <p>As a Cancer Survivor Counsellor, Rita has counselled 5000+ cancer patients and caregivers in government hospitals across Mumbai, providing emotional, psychological, and practical support throughout the cancer journey. Her own experience as a survivor shapes a counselling style built on lived understanding rather than clinical distance.</p>
              <p>Rita uses Neuro-Linguistic Programming (NLP) and structured counselling techniques to help patients move past the fear, shame, and "burden complex" that so often delay early diagnosis in Indian households — replacing silence with informed, timely action.</p>
            </div>
            <div>
              <div className="pull-fact">
                <div className="pf-num">01</div>
                <div className="pf-text">Hospitals: Nair &amp; KEM, Mumbai</div>
              </div>
              <div className="pull-fact">
                <div className="pf-num">02</div>
                <div className="pf-text">Specialisation: Onco-psychology, NLP, breast cancer support groups</div>
              </div>
              <div className="pull-fact">
                <div className="pf-num">03</div>
                <div className="pf-text">Reach: Public hospitals, CSR workshops, community seminars</div>
              </div>
            </div>
          </div>
        </section>

        {/* SERVICES OFFERED */}
        <section className="services-section">
          <div className="section-head">
            <div className="section-tag">Services Offered</div>
            <div className="section-title">Support across the full cancer journey</div>
          </div>
          <div className="services-grid">
            <div className="service-card">
              <div className="sc-title">Patient &amp; Caregiver Counselling</div>
              <div className="sc-desc">Emotional and psychological support for patients and the families walking the journey with them.</div>
            </div>
            <div className="service-card">
              <div className="sc-title">Spiritual &amp; Emotional Healing</div>
              <div className="sc-desc">Guidance that addresses the inner, often unspoken, weight of a diagnosis.</div>
            </div>
            <div className="service-card">
              <div className="sc-title">Breast Cancer Awareness</div>
              <div className="sc-desc">Sessions on early detection, self-examination, and overcoming silence around symptoms.</div>
            </div>
            <div className="service-card">
              <div className="sc-title">Mental Health Awareness</div>
              <div className="sc-desc">Community and hospital sessions building everyday literacy around psychological wellbeing.</div>
            </div>
            <div className="service-card">
              <div className="sc-title">Sexuality Counselling</div>
              <div className="sc-desc">Honest, private conversations for patients and caregivers navigating intimacy after treatment.</div>
            </div>
            <div className="service-card">
              <div className="sc-title">Meditation &amp; Stress Management</div>
              <div className="sc-desc">Practical techniques for calming the nervous system during high-anxiety phases of care.</div>
            </div>
            <div className="service-card">
              <div className="sc-title">Post-Surgery Care Guidance</div>
              <div className="sc-desc">Exercise and recovery guidance tailored for breast cancer patients post-surgery.</div>
            </div>
            <div className="service-card">
              <div className="sc-title">Anxiety, Fear &amp; Depression Support</div>
              <div className="sc-desc">Structured support for the psychological concerns that surface across diagnosis and treatment.</div>
            </div>
            <div className="service-card">
              <div className="sc-title">Women's Empowerment</div>
              <div className="sc-desc">Helping women reclaim agency and confidence through their cancer journey.</div>
            </div>
            <div className="service-card">
              <div className="sc-title">NLP for Trauma</div>
              <div className="sc-desc">Neuro-Linguistic Programming sessions to reframe painful memories and emotional trauma.</div>
            </div>
            <div className="service-card">
              <div className="sc-title">Survivorship Support</div>
              <div className="sc-desc">Continued post-treatment care as patients rebuild life after active treatment ends.</div>
            </div>
            <div className="service-card">
              <div className="sc-title">Group &amp; Community Workshops</div>
              <div className="sc-desc">Stress management and wellbeing sessions for organisations and community groups.</div>
            </div>
          </div>
        </section>

        {/* IN THE FIELD */}
        <section className="field-section">
          <div className="section-head">
            <div className="section-tag">In The Field</div>
            <div className="section-title">Where Rita has shown up — in wards, halls, and waiting rooms</div>
          </div>

          <div className="field-block">
            <div className="field-text">
              <div className="field-tag">SRCC Children's Hospital, Mumbai</div>
              <div className="field-title">International Retinoblastoma Awareness CME &amp; Workshop</div>
              <p className="field-desc">Invited to support an international Retinoblastoma awareness programme, contributing counselling sessions with the parents of young patients alongside the clinical CME and workshop.</p>
            </div>
            <div className="field-imgs">
              <div className="fimg">
                <Image
                  src="/images/CME & Workshop-01.jpeg?v=1"
                  alt="SRCC Hospital — Retinoblastoma Workshop"
                  fill
                  className="object-cover"
                  sizes="(max-width: 880px) 50vw, 30vw"
                />
              </div>
              <div className="fimg">
                <Image
                  src="/images/CME & Workshop-02.jpeg?v=1"
                  alt="SRCC Hospital — Parent Counselling"
                  fill
                  className="object-cover"
                  sizes="(max-width: 880px) 50vw, 30vw"
                />
              </div>
            </div>
          </div>

          <div className="field-block">
            <div className="field-text">
              <div className="field-tag">Western Railway Employees Union, Mumbai</div>
              <div className="field-title">International Women's Day: Rise Above Stress</div>
              <p className="field-desc">Conducted a stress-management session for approximately 200 Mumbai Central railway staff, on the occasion of International Women's Day.</p>
            </div>
            <div className="field-imgs">
              <div className="fimg">
                <Image
                  src="/images/railway-01.jpeg?v=1"
                  alt="Western Railway Seminar 1"
                  fill
                  className="object-cover"
                  sizes="(max-width: 880px) 50vw, 30vw"
                />
              </div>
              <div className="fimg">
                <Image
                  src="/images/railway-02.jpeg?v=1"
                  alt="Western Railway Seminar 2"
                  fill
                  className="object-cover"
                  sizes="(max-width: 880px) 50vw, 30vw"
                />
              </div>
            </div>
          </div>

          <div className="field-block">
            <div className="field-text">
              <div className="field-tag">KEM Hospital, Mumbai · Budhrani Trust</div>
              <div className="field-title">Support Groups for Breast Cancer Patients</div>
              <p className="field-desc">Invited by the Budhrani Trust to run ongoing support groups for breast cancer patients undergoing treatment within KEM Hospital's wards.</p>
            </div>
            <div className="field-imgs">
              <div className="fimg">
                <Image
                  src="/images/KEM Hospital-01.jpeg?v=1"
                  alt="KEM Hospital — Support Group 1"
                  fill
                  className="object-cover"
                  sizes="(max-width: 880px) 50vw, 30vw"
                />
              </div>
              <div className="fimg">
                <Image
                  src="/images/KEM Hospital-02.jpeg?v=1"
                  alt="KEM Hospital — Support Group 2"
                  fill
                  className="object-cover"
                  sizes="(max-width: 880px) 50vw, 30vw"
                />
              </div>
            </div>
          </div>

          <div className="field-block">
            <div className="field-text">
              <div className="field-tag">B.Y.L. Nair Hospital, Mumbai · MSW Department</div>
              <div className="field-title">Psycho-Oncology Counselling Education</div>
              <p className="field-desc">Invited by the Medical Social Work department of Nair Hospital to educate cancer patients on psycho-oncology counselling, in partnership with Avashya Foundation's "Jeevan: Coping with Cancer" initiative.</p>
            </div>
            <div className="field-imgs">
              <div className="fimg">
                <Image
                  src="/images/Nair Hospital-01.jpeg?v=1"
                  alt="Nair Hospital — Jeevan Coping 1"
                  fill
                  className="object-cover"
                  sizes="(max-width: 880px) 50vw, 30vw"
                />
              </div>
              <div className="fimg">
                <Image
                  src="/images/Nair Hospital-02.jpeg?v=1"
                  alt="Nair Hospital — Jeevan Coping 2"
                  fill
                  className="object-cover"
                  sizes="(max-width: 880px) 50vw, 30vw"
                />
              </div>
            </div>
          </div>
        </section>

        {/* CLOSING CTA */}
        <section className="cta-section">
          <div className="section-tag">Get Support</div>
          <div className="section-title">Speak with Rita's team, privately</div>
          <p>If fear or hesitation is holding you or a loved one back from getting checked, Heal Cancer Support connects you with empathetic clinical and emotional guidance — completely confidentially.</p>
          <div className="cta-buttons">
            <Link className="btn btn-primary" href="/">Visit Heal Cancer Support</Link>
            <Link className="btn btn-secondary" href="/contact">Ask a Question Privately</Link>
          </div>
        </section>
      </div>
    </>
  );
}
