"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "What is the Onco-Second Opinion Engine?",
    answer:
      "Our Second Opinion Engine provides a virtual tumor board review, dosage safety checks, and independent expert validation to give you absolute certainty about your treatment plan.",
  },
  {
    question: "How does Continuum Care support patients?",
    answer:
      "Continuum Care acts as your 24/7 personal care companion, offering comprehensive palliative care support, remote symptom tracking, and personalized, cancer-safe nutrition plans.",
  },
  {
    question: "Who makes up the Heal Cancer Support team?",
    answer:
      "We are backed by clinical leadership, including highly experienced Nurse Practitioners, Medical Oncologists, and specialized caregivers who guide you through every step of the pathway.",
  },
  {
    question: "Do you offer financial guidance for cancer treatments?",
    answer:
      "Yes, we provide a personalized cost-impact map and hospital negotiation guide to help families navigate the financial complexities of cancer care effectively.",
  },
  {
    question: "How can I start using your services?",
    answer:
      "You can begin by taking our Free Risk Analysis or scheduling a callback with our care team to discuss the best patient-centric modules for your specific needs.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <section className="py-24 bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="max-w-4xl mx-auto px-6 md:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Find answers to common questions about our patient-centric modules, expert opinions, and comprehensive care.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={false}
              className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 hover:bg-slate-100 transition-colors duration-300"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
              >
                <span className="text-lg font-semibold text-slate-800 pr-8">
                  {faq.question}
                </span>
                <div
                  className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-300 ${
                    openIndex === index
                      ? "bg-slate-800 text-white"
                      : "bg-white text-slate-500 shadow-sm"
                  }`}
                >
                  <motion.div
                    animate={{ rotate: openIndex === index ? 180 : 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <ChevronDown size={18} />
                  </motion.div>
                </div>
              </button>

              <AnimatePresence initial={false}>
                {openIndex === index && (
                  <motion.div
                    key="content"
                    initial="collapsed"
                    animate="open"
                    exit="collapsed"
                    variants={{
                      open: { opacity: 1, height: "auto" },
                      collapsed: { opacity: 0, height: 0 },
                    }}
                    transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
                  >
                    <div className="px-6 pb-6 text-slate-600 leading-relaxed">
                      <div className="pt-2 border-t border-slate-200/50 mt-2">
                        {faq.answer}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
