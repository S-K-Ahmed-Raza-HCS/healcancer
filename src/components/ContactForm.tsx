"use client";

import React, { useState, useTransition } from 'react';
import { RefreshCw, CheckCircle2, MessageCircle } from 'lucide-react';

export default function ContactForm() {
  const [isPending, startTransition] = useTransition();
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [lastWhatsAppUrl, setLastWhatsAppUrl] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    botField: '', // Honeypot field for bot spam prevention
    agree: false
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  // Indian phone number validation: allows optional +91 or 91 prefix, starts with 6, 7, 8, or 9, followed by 9 digits
  const cleanedPhone = formData.phone.replace(/[\s-]/g, '');
  const isValidPhone = /^(?:\+91|91)?[6789]\d{9}$/.test(cleanedPhone);
  const isFormValid = formData.fullName.trim() !== '' && isValidPhone && formData.agree;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSuccess(false);

    if (!isFormValid) {
      setErrorMsg("Please provide a valid Name and 10-digit Indian Phone Number.");
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: formData.fullName.trim(),
            phone: cleanedPhone,
            agree: formData.agree,
            botField: formData.botField,
          }),
        });

        const result = await res.json();
        if (res.ok && result.success) {
          setIsSuccess(true);

          // WhatsApp pre-filled message url
          const messageText = `Hi, I am ${formData.fullName.trim()}, my phone number is ${cleanedPhone}. I would like to get quick care.`;
          const waUrl = `https://wa.me/919911942395?text=${encodeURIComponent(messageText)}`;
          setLastWhatsAppUrl(waUrl);

          // Try opening WhatsApp in a new tab
          window.open(waUrl, '_blank', 'noopener,noreferrer');

          // Reset form state
          setFormData({
            fullName: '',
            phone: '',
            botField: '',
            agree: false,
          });
        } else {
          setErrorMsg(result.error || "Failed to submit inquiry. Please try again.");
        }
      } catch (err) {
        console.error("[Contact Form] submission error:", err);
        setErrorMsg("Failed to connect to the server. Please check your internet connection.");
      }
    });
  };

  return (
    <section id="contact-form" className="bg-[#f3efe5] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4 tracking-tight">
            Contact our team
          </h2>
          <p className="text-slate-700 font-medium">
            Please fill in the details below to get quick care.
          </p>
        </div>

        {isSuccess ? (
          <div className="bg-green-50 border border-green-200 text-green-800 p-8 rounded-2xl flex flex-col items-center justify-center space-y-4 shadow-sm animate-in fade-in duration-500">
            <CheckCircle2 className="w-12 h-12 text-green-500" />
            <h3 className="text-xl font-bold">Redirecting to WhatsApp...</h3>
            <p className="text-center text-green-700 max-w-md">
              We have received your details! If WhatsApp did not open automatically, click the button below to continue chat with our care team.
            </p>
            {lastWhatsAppUrl && (
              <a
                href={lastWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold rounded-xl transition-all shadow-md mt-2"
              >
                <MessageCircle className="w-5 h-5" />
                Open WhatsApp Chat
              </a>
            )}
            <button 
              onClick={() => {
                setIsSuccess(false);
                setLastWhatsAppUrl(null);
              }}
              className="mt-4 px-6 py-2 bg-green-100 hover:bg-green-200 text-green-800 font-semibold rounded-full transition-colors text-sm"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Honeypot field - visually hidden to catch automated bots */}
            <div className="hidden" aria-hidden="true" style={{ display: 'none' }}>
              <label htmlFor="botField">Do not fill this out if you are human:</label>
              <input
                type="text"
                id="botField"
                name="botField"
                value={formData.botField}
                onChange={handleChange}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Full Name */}
              <div className="space-y-2">
                <label htmlFor="fullName" className="block text-sm font-medium text-slate-700">
                  Full Name*
                </label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Your full name"
                  className="w-full bg-transparent border-b border-slate-400 focus:border-slate-900 outline-none py-2 transition-colors"
                  required
                />
              </div>

              {/* Phone No */}
              <div className="space-y-2">
                <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
                  Phone No.*
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g. 9876543210"
                  className="w-full bg-transparent border-b border-slate-400 focus:border-slate-900 outline-none py-2 transition-colors"
                  required
                />
                {formData.phone && !isValidPhone && (
                  <p className="text-red-500 text-xs mt-1">Please enter a valid 10-digit Indian phone number.</p>
                )}
              </div>
            </div>

            {/* Agreement Checkbox */}
            <div className="flex items-start gap-3 pt-4">
              <div className="flex items-center h-5">
                <input
                  id="agree"
                  name="agree"
                  type="checkbox"
                  checked={formData.agree}
                  onChange={handleChange}
                  className="w-5 h-5 border-slate-400 rounded text-slate-900 focus:ring-slate-900 cursor-pointer"
                  required
                />
              </div>
              <label htmlFor="agree" className="text-sm text-slate-700">
                By using this form you agree with the storage and handling of your data by this website.*
              </label>
            </div>

            {/* Disclaimer */}
            <p className="text-xs text-slate-600 leading-relaxed">
              Heal Cancer needs the contact information you provide to us to contact you about our products and services. You may unsubscribe from these communications at any time. For more information on how to unsubscribe, as well as our privacy practices and commitment to protecting your privacy, please review our <a href="/privacy-policy" className="text-blue-600 hover:underline">Privacy Policy</a>.
            </p>

            {/* Error Message */}
            {errorMsg && (
              <div className="text-red-600 text-sm font-medium text-center bg-red-50 p-3 rounded-lg border border-red-200">
                {errorMsg}
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-center pt-4">
              <button
                type="submit"
                disabled={isPending || !isFormValid}
                className="bg-[#333333] text-white font-bold py-3 px-8 rounded hover:bg-black transition-colors shadow-md disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isPending && <RefreshCw className="w-5 h-5 animate-spin" />}
                {isPending ? 'Redirecting...' : 'Get your quick care on WhatsApp'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
