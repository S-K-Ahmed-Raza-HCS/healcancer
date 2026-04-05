import { 
  LiteHero, 
  LiteFeatureSplit, 
  LiteFeaturesGrid, 
  LiteValueSection, 
  LiteCTA, 
  LiteDisclaimer 
} from "@/components/oncoclarity-lite/LiteComponents";

export const metadata = {
  title: "OncoClarity Lite – Cancer Report Review by Experts",
  description: "Get your cancer report reviewed by clinical experts. Simple explanations, biomarker checks, and cost insights for just INR 499.",
};

export default function OncoClarityLitePage() {
  return (
    <>
      {/* Hero Section */}
      <LiteHero 
        title="Your Cancer Report Deserves a Second Pair of Expert Eyes"
        subtitle="How OncoClarity Lite Puts a Clinical Pharmacist and Oncology Nurse in Your Corner — Before Your Next Appointment"
        primaryCTA={{
          label: "Send Report on WhatsApp",
          action: "https://wa.me/918826993748"
        }}
        secondaryCTA={{
          label: "Learn More",
          scroll_to: "story"
        }}
        image="/images/oncoclarity-lite/hero.png"
      />

      {/* Story Section */}
      <LiteFeatureSplit 
        id="story"
        title="There is a moment that almost every cancer patient and their family knows."
        content={[
          "You return home with your report — pathology, radiology — filled with complex medical terms.",
          "Words feel foreign. Google makes it worse.",
          "This is the exact moment OncoClarity Lite was built for."
        ]}
        image="/images/oncoclarity-lite/story.png"
        badge="A Patient's Journey"
      />

      {/* Expert Section */}
      <LiteFeatureSplit 
        title="A Clinical Expert Who Has Actually Read Your Report"
        content={[
          "Your report is reviewed by a clinical pharmacist and an oncology nurse.",
          "Not a generic platform. Not AI alone.",
          "Real clinical experts backed by smart prediction tools.",
          "Focused on what you need to know and what to ask your doctor."
        ]}
        image="/images/oncoclarity-lite/expert.png"
        reverse
        badge="Expert Review"
      />

      {/* Features Grid */}
      <LiteFeaturesGrid 
        title="What You Receive"
        items={[
          {
            title: "Plain-Language Clinical Summary",
            description: "Understand your report in simple language. Walk into your appointment confident and informed.",
            icon: "FileText"
          },
          {
            title: "Biomarker Checklist",
            description: "Identify missing tests and critical gaps before treatment begins.",
            icon: "CheckCircle"
          },
          {
            title: "Cost Impact Mini",
            description: "Save lakhs with clinically valid cost optimizations like biosimilars.",
            icon: "IndianRupee"
          },
          {
            title: "Straight to WhatsApp",
            description: "No apps. No login. Your report delivered where you already are.",
            icon: "MessageCircle"
          }
        ]}
      />

      {/* Pricing Section */}
      <LiteFeatureSplit 
        title="Why INR 499 — and Why That Number Matters"
        content={[
          "This service was designed to be accessible to every patient.",
          "Early insights can prevent ineffective treatments.",
          "Small decisions can save lakhs.",
          "INR 499 ensures clinical clarity is not a privilege."
        ]}
        highlight="INR 499"
        image="/images/oncoclarity-lite/pricing.png"
        badge="Accessible Care"
      />

      {/* Value Section */}
      <LiteValueSection 
        title="This Is Not a Diagnosis. It Is Something More Valuable."
        content={[
          "We do not replace your oncologist.",
          "We give you understanding.",
          "Confidence to ask the right questions.",
          "Clarity that changes everything."
        ]}
      />

      {/* Continuation Section */}
      <LiteCTA 
        title="If You Need More — We Are Already With You"
        content={[
          "Upgrade to Onco-Second Opinion Engine.",
          "Tumor board specialist review.",
          "Seamless continuation without restarting."
        ]}
      />

      {/* Final CTA */}
      <LiteCTA 
        title="One Report. One Clinical Review. INR 499."
        cta={{
          label: "Send Your Report Now",
          action: "https://wa.me/918826993748"
        }}
        secondary_info="Reach us on WhatsApp: +91 88269 93748 | healcancersupport.com"
        isFinal
      />

      {/* Disclaimer */}
      <LiteDisclaimer 
        content="OncoClarity Lite is a clinical support service and does not replace your oncologist. All decisions must be made with your medical team."
      />
    </>
  );
}
