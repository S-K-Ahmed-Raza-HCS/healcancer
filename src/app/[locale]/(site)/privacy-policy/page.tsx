import React from 'react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | Heal Cancer Support',
  description: 'Privacy Policy for Heal Cancer Support platform.',
  alternates: {
    canonical: '/privacy-policy',
    languages: {
      'en': '/privacy-policy',
      'hi': '/hi/privacy-policy',
      'or': '/or/privacy-policy',
      'x-default': '/privacy-policy',
    },
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-white py-12 lg:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div>
          {/* Header */}
          <div className="text-left mb-12 border-b border-slate-100 pb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">PRIVACY POLICY</h1>
            <p className="text-lg text-brand-pink font-medium mb-2">HEAL CANCER SUPPORT</p>
            <p className="text-slate-600 mb-6">India's First Human + AI Cancer Care Navigation Platform</p>
            <div className="flex justify-start items-center gap-4 text-sm text-slate-500">
              <span>Effective Date: [Insert Date]</span>
              <span className="w-1 h-1 rounded-full bg-slate-300"></span>
              <span>Last Updated: [Insert Date]</span>
            </div>
          </div>

          {/* Content */}
          <div className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-headings:font-semibold prose-p:text-slate-600 prose-li:text-slate-600 prose-a:text-brand-pink">
            
            <p className="lead text-lg mb-8">
              This Privacy Policy explains how Heal Cancer Support ("HCS," "we," "us," or "our") collects, uses, and discloses information when you use www.healcancersupport.com, our WhatsApp-based care navigation service, or any related applications (the "Platform"). "Personal Data" refers to information that can identify you, such as name, contact details, health reports, or medication lists.
            </p>

            <h2 className="text-xl font-bold mt-8 mb-4">IS REGISTRATION NECESSARY?</h2>
            <p>
              Registration or basic identification (such as your phone number) is required to access our care navigation services, coordinate your care over time, and recover your information if you change devices. If you reach us through a program offered by an employer, hospital, or insurer, you may need to register with them and share Personal Data, for which HCS is not responsible.
            </p>

            <h2 className="text-xl font-bold mt-8 mb-4">WHAT INFORMATION DO WE COLLECT?</h2>
            <p>We collect:</p>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li><strong>Personal Data:</strong> Name, phone number, email, address, age/date of birth, gender, and, for Sakhi users, menstrual cycle information. We may record or log WhatsApp and call conversations for quality and continuity of care.</li>
              <li><strong>Health Content:</strong> Uploaded pathology reports, lab results, scans, prescriptions, discharge summaries, vitals, and medication lists shared for Second Opinion review, Continuum Care, or Onco Nutrition planning.</li>
              <li><strong>Third-Party Data:</strong> Personal Data provided by a hospital, employer program, or family member registering you for care.</li>
              <li><strong>Automatically Collected Data:</strong> IP address, device/browser type, and activity on the Platform. This is not Personal Data unless linked to identifiable information.</li>
              <li><strong>Cookies/Web Beacons:</strong> Used to understand website interactions and improve services. You can manage cookie preferences via browser settings.</li>
            </ul>
            <p>
              By using the Platform, you consent to the collection, storage, processing, disclosure, and transfer of your Personal Data per this Privacy Policy and applicable Indian law. You provide this data voluntarily, understanding its purpose and use.
            </p>

            <h2 className="text-xl font-bold mt-8 mb-4">HOW DO WE USE THE INFORMATION WE COLLECT?</h2>
            <p>We use Personal Data to:</p>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li>Coordinate Second Opinion review, Continuum Care, Onco Nutrition, and Sakhi cycle tracking.</li>
              <li>Identify government schemes, insurance benefits, and lower-cost care options you may qualify for.</li>
              <li>Respond to inquiries and provide care-navigator support.</li>
              <li>Analyse usage trends and improve our tools and chatbot.</li>
              <li>Send transactional updates and, with consent, wellness or promotional communications.</li>
              <li>Detect and prevent misuse of the Platform.</li>
            </ul>
            <p>
              We do not use your health information to make a final clinical or treatment decision on our own — every clinical output is reviewed by a qualified member of our clinical team, and the decision always rests with you and your treating doctor.
            </p>

            <h2 className="text-xl font-bold mt-8 mb-4">SHARING PERSONAL DATA</h2>
            <p>We share Personal Data only as follows:</p>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li>With our clinical team and multidisciplinary board, to review your case.</li>
              <li>With hospitals, labs, and diagnostic partners, to coordinate tests or a second opinion you've requested.</li>
              <li>With government scheme administrators or insurers, where you've asked us to help you access a benefit.</li>
              <li>With third-party service providers (cloud storage, messaging infrastructure, payment processing, analytics) under confidentiality obligations.</li>
              <li>With authorities, to comply with legal obligations.</li>
              <li>To protect HCS's or users' rights, safety, or property.</li>
            </ul>
            <p>We do not sell or rent Personal Data for marketing purposes.</p>

            <h2 className="text-xl font-bold mt-8 mb-4">YOUR RIGHTS</h2>
            <p>You have the right to:</p>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li>Access or correct your Personal Data.</li>
              <li>Opt out of marketing communications at any time.</li>
              <li>Withdraw consent by contacting our Grievance Officer at privacy@healcancersupport.com. Withdrawal may limit your access to certain services.</li>
              <li>Request amendments to inaccurate or incomplete Personal Data.</li>
              <li>Request deletion, subject to legal or clinical record-keeping requirements. Deletion occurs within 30 days, though archived copies may remain as required by law.</li>
            </ul>

            <h2 className="text-xl font-bold mt-8 mb-4">LINKS TO OTHER SITES OR APPLICATIONS</h2>
            <p>
              The Platform may link to third-party sites, apps, or messaging services (such as WhatsApp), which are governed by their own privacy policies. HCS is not responsible for their content or practices.
            </p>

            <h2 className="text-xl font-bold mt-8 mb-4">INTERNATIONAL USERS</h2>
            <p>
              Our clinical team is licensed to practise in India, and our servers and operations are based in India. If you use the Platform from outside India, your Personal Data may be transferred to and processed in India. By using the Platform, you consent to this transfer and processing, and you are responsible for compliance with the laws of your own jurisdiction.
            </p>

            <h2 className="text-xl font-bold mt-8 mb-4">OUR POLICY TOWARDS CHILDREN</h2>
            <p>
              The Platform, including Sakhi Care Navigator, is not intended for minors under 18. If we ever support a minor's cancer care through a parent or guardian, that guardian is subject to this Privacy Policy on the minor's behalf.
            </p>

            <h2 className="text-xl font-bold mt-8 mb-4">CHANGES</h2>
            <p>
              We may update this Privacy Policy, notifying you via the Platform, email, WhatsApp, or push notification. Continued use after changes indicates your agreement to the revised policy.
            </p>

            <h2 className="text-xl font-bold mt-8 mb-4">GRIEVANCE OFFICER</h2>
            <p>For concerns about Personal Data processing, contact our Grievance Officer:</p>
            <p>
              Email: <a href="mailto:privacy@healcancersupport.com" className="hover:underline">privacy@healcancersupport.com</a>
            </p>
            <p>We aim to resolve issues within 15 working days.</p>

            <div className="mt-12 pt-8 border-t border-slate-100 text-left">
              <p className="text-lg text-brand-pink font-medium italic">
                Heal Cancer Support — no one should have to navigate a cancer diagnosis alone.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
