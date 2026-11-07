import './lump-blog.css';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Is a Painless Breast Lump Cancerous? | Heal Cancer Support',
  description: 'A comprehensive clinical guide on breast lumps, pain, and when to seek medical evaluation.',
  alternates: {
    canonical: '/blogs/painless-breast-lump-cancer',
    languages: {
      'en': '/blogs/painless-breast-lump-cancer',
      'hi': '/hi/blogs/painless-breast-lump-cancer',
      'or': '/or/blogs/painless-breast-lump-cancer',
      'x-default': '/blogs/painless-breast-lump-cancer',
    },
  },
};

export default function PainlessLumpBlog() {
  return (
    <div className="lump-blog-wrapper">
      <link href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />

      {/* HERO */}
      <section className="hero">
        <div className="container">
          <div className="hero-tag">🔬 Breast Health · Education</div>
          <h1>Is a Painless Breast Lump More Likely to Be Cancerous?</h1>
          <p className="hero-sub">A comprehensive guide on breast lumps, pain, and when you should seek medical evaluation, backed by clinical evidence.</p>
          <div className="hero-meta">
            <span>📅 Updated: July 2026</span>
            <span>⏱ 8 min read</span>
            <span>✍ Dr. Sonu Singhal & Dr. Priya Mittal Gupta</span>
          </div>
        </div>
      </section>

      {/* BANNER IMAGE */}
      <section className="container" style={{ marginTop: '-40px', position: 'relative', zIndex: 10 }}>
        <img 
          src="/images/painless-breast-lump-cancer-diagnosis.png" 
          alt="Illustration of a doctor explaining to a concerned patient if a painless breast lump is cancerous" 
          style={{ width: '100%', height: 'auto', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
        />
      </section>

      {/* ARTICLE BODY */}
      <main className="container article-body">

        {/* Author bar */}
        <div className="author-bar" style={{ flexDirection: 'column', gap: '20px' }}>

          {/* Reviewer */}
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div className="author-avatar-img" style={{ width: '60px', height: '60px' }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 6C13.66 6 15 7.34 15 9C15 10.66 13.66 12 12 12C10.34 12 9 10.66 9 9C9 7.34 10.34 6 12 6ZM12 20.2C9.5 20.2 7.29 18.92 6 16.98C6.03 14.99 10 13.9 12 13.9C13.99 13.9 17.97 14.99 18 16.98C16.71 18.92 14.5 20.2 12 20.2Z" fill="currentColor"/>
              </svg>
            </div>
            <div className="author-info">
              <div className="author-name-row" style={{ marginBottom: '4px' }}>
                <div className="name" style={{ fontSize: '1.1rem' }}>Dr. Priya Mittal Gupta</div>
                <div className="badge">Reviewed by</div>
              </div>
              <div className="author-desc" style={{ fontSize: '0.85rem' }}>MBBS MS (Obgy)</div>
            </div>
          </div>

          {/* Writer */}
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div className="author-avatar-img" style={{ width: '60px', height: '60px' }}>
              <img src="/images/sonu-singhal.png" alt="Dr. Sonu Singhal" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div className="author-info">
              <div className="author-name-row" style={{ marginBottom: '4px' }}>
                <div className="name" style={{ fontSize: '1.1rem' }}>Dr. Sonu Singhal</div>
                <div className="badge">Written by</div>
              </div>
              <div className="author-desc" style={{ fontSize: '0.85rem' }}>PhD, Medical Editorial Lead</div>
            </div>
          </div>
          
        </div>

        <div className="quick-answer-card">
          <div className="label">⚡ Quick Answer</div>
          <p>No. A painless breast lump is not automatically more likely to be cancerous. Many cancers are painless, but so are most benign lumps such as cysts and fibroadenomas. Pain or the absence of pain cannot tell you whether a lump is cancer — only clinical examination, imaging, and, when needed, a biopsy can. Any new or persistent breast lump should be checked by a doctor within 1–2 weeks.</p>
        </div>

        <h2>Overview</h2>
        <p>Finding a lump in your breast can be frightening, especially if it does not hurt. It is a common but understandable assumption that a painless lump is more dangerous than a painful one. Medical evidence does not support this rule of thumb.</p>
        
        <p>Breast cancer often presents as a painless lump, which is why the symptom draws attention. However, the majority of breast lumps of any kind, painful or painless, turn out to be benign (noncancerous) conditions such as cysts, fibroadenomas, or fibrocystic changes linked to hormonal shifts.</p>
        
        <div className="highlight-box">
          <strong>Key fact:</strong> roughly 8 in 10 breast lumps investigated turn out to be noncancerous, regardless of whether they hurt.
        </div>

        <h2>Does Pain Predict Whether a Lump Is Cancer?</h2>
        <p>No. Pain is not a reliable indicator either way. Malignant lumps are often described as painless, firm, and irregular in shape. But cancer can also be tender or painful, particularly with inflammatory breast cancer, and many painless lumps are entirely benign. Because pain cannot rule cancer in or out, every new or unexplained lump deserves a clinical evaluation rather than a self-diagnosis based on symptoms alone.</p>

        <h2>Benign vs. Potentially Concerning Lumps: A Quick Comparison</h2>
        <p>The table below outlines general patterns clinicians look for. These are tendencies, not guarantees — only a clinical exam and imaging can confirm a diagnosis.</p>

        <table className="comparison-table">
          <thead>
            <tr>
              <th>Feature</th>
              <th>More Often Benign</th>
              <th>More Often Concerning</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Texture</td>
              <td>Smooth, soft, or rubbery</td>
              <td>Hard or firm</td>
            </tr>
            <tr>
              <td>Shape</td>
              <td>Round, well-defined edges</td>
              <td>Irregular or uneven edges</td>
            </tr>
            <tr>
              <td>Mobility</td>
              <td>Moves easily under the skin</td>
              <td>Fixed or feels anchored in place</td>
            </tr>
            <tr>
              <td>Pain</td>
              <td>May be tender, especially with cycle</td>
              <td>Usually painless, though pain does not rule out cancer</td>
            </tr>
            <tr>
              <td>Change over time</td>
              <td>Fluctuates with the menstrual cycle</td>
              <td>Persists or grows steadily</td>
            </tr>
            <tr>
              <td>Skin/nipple changes</td>
              <td>Typically none</td>
              <td>Dimpling, retraction, or discharge may be present</td>
            </tr>
          </tbody>
        </table>

        <h2>Symptoms That Warrant Medical Evaluation</h2>
        <p>See a doctor if you notice any of the following, whether or not the area is painful:</p>
        <ul>
          <li>A new lump in the breast or underarm</li>
          <li>A lump that feels hard or has an irregular shape</li>
          <li>A change in breast size or shape</li>
          <li>Skin dimpling, puckering, or thickening</li>
          <li>Nipple inversion (turning inward)</li>
          <li>Nipple discharge, particularly if bloody</li>
          <li>Persistent breast swelling, redness, or warmth</li>
        </ul>

        <h2>What Causes Breast Lumps?</h2>
        
        <h3>Benign (noncancerous) causes</h3>
        <ul>
          <li><strong>Breast cysts</strong> – fluid-filled sacs, often tender before menstruation</li>
          <li><strong>Fibroadenomas</strong> – smooth, mobile, rubbery lumps common in younger women</li>
          <li><strong>Fibrocystic breast changes</strong> – lumpy, rope-like tissue tied to hormonal cycles</li>
          <li><strong>Fat necrosis</strong> – firm, usually painless lumps following injury or surgery</li>
          <li><strong>Breast infections (mastitis)</strong> – localized swelling, redness, and warmth</li>
        </ul>

        <h3>Malignant (cancerous) causes</h3>
        <ul>
          <li>Invasive breast cancer</li>
          <li>Ductal carcinoma</li>
          <li>Inflammatory breast cancer – can cause redness and swelling without a distinct lump</li>
        </ul>

        <h2>When Should You See a Doctor?</h2>
        <p>Book an appointment promptly if you notice:</p>
        <ul>
          <li>A new breast lump that persists after your menstrual cycle ends</li>
          <li>A lump that feels hard or fixed in place</li>
          <li>Changes in breast skin or nipple appearance</li>
          <li>Bloody nipple discharge</li>
          <li>A lump that is enlarging over time</li>
        </ul>
        <div className="highlight-box">
          A useful rule of thumb: if a lump does not resolve within one full menstrual cycle, or if you are postmenopausal and notice any new lump at all, schedule a clinical breast exam.
        </div>

        <h2>How Is a Breast Lump Diagnosed?</h2>
        <p>A healthcare provider typically uses a combination of the following to reach a diagnosis:</p>
        <ul>
          <li>Clinical breast examination</li>
          <li>Mammography</li>
          <li>Breast ultrasound</li>
          <li>Breast MRI (for higher-risk cases or unclear imaging)</li>
          <li>Breast biopsy – the only test that can confirm or rule out cancer with certainty</li>
        </ul>

        <h2>Can Breast Cancer Be Prevented?</h2>
        <p>Not all breast cancers can be prevented, but regular breast awareness and adherence to recommended screening schedules significantly improve the odds of early detection, when treatment is most effective. Maintaining a healthy weight, limiting alcohol, staying physically active, and knowing your family history all contribute to lowering risk.</p>

        <h2>Frequently Asked Questions</h2>
        
        <div className="faq-item">
          <h4>Is a painless lump always benign?</h4>
          <p>No. Painless lumps can be either benign or cancerous. The absence of pain does not indicate the lump is safe to ignore.</p>
        </div>

        <div className="faq-item">
          <h4>Can a cancerous breast lump be painful?</h4>
          <p>Yes. While classic breast cancer lumps are often painless, some types — including inflammatory breast cancer — can cause pain, tenderness, redness, or warmth.</p>
        </div>

        <div className="faq-item">
          <h4>How fast do benign lumps versus cancerous lumps grow?</h4>
          <p>Benign lumps like fibroadenomas often stay stable for long periods or fluctuate with the menstrual cycle. A lump that steadily enlarges over several weeks warrants prompt evaluation.</p>
        </div>

        <div className="faq-item">
          <h4>Should I wait to see if a painless lump goes away on its own?</h4>
          <p>Give it one menstrual cycle at most. If it persists, changes, or you are postmenopausal, see a doctor without delay.</p>
        </div>

        <div className="faq-item">
          <h4>What percentage of breast lumps are cancerous?</h4>
          <p>Most clinical studies suggest around 80 percent of breast lumps investigated are benign, though this varies by age and risk factors. Only a clinical workup can determine an individual case.</p>
        </div>

        <h2>Bottom Line</h2>
        <p>A painless breast lump is not inherently more dangerous than a painful one — pain alone cannot tell you whether a lump is cancerous. What matters is getting any new or persistent lump evaluated by a healthcare professional through clinical examination and imaging, so it can be diagnosed correctly and treated early if needed.</p>

        <p className="disclaimer">
          Disclaimer: This article is for general health education and does not replace professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider about any breast changes or symptoms.
        </p>

        <hr className="divider" />

        {/* References */}
        <div className="references">
          <h3>📚 References</h3>
          <ul>
            <li>Mayo Clinic Proceedings – mayoclinicproceedings.org</li>
            <li>PMC / National Center for Biotechnology Information – pmc.ncbi.nlm.nih.gov</li>
            <li>National Breast Cancer Foundation – nationalbreastcancer.org</li>
            <li>Cleveland Clinic – my.clevelandclinic.org</li>
            <li>National Cancer Institute (NCI) – cancer.gov</li>
            <li>Breast Cancer Research Foundation – bcrf.org</li>
          </ul>
        </div>

        {/* CTA */}
        <div className="cta-block">
          <h3>Need help navigating next steps after finding a breast lump?</h3>
          <p>Heal Cancer Support helps patients and families in India navigate appointments, diagnostics, and second opinions through a WhatsApp-based care navigation model — without offering clinical or diagnostic advice. If you or a loved one needs support coordinating care, reach out to our team.</p>
          <Link href="/contact" className="cta-btn">Talk to Our Support Team →</Link>
        </div>

      </main>
    </div>
  );
}
