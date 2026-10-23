"use client";

import React, { useState, useTransition, useRef, useEffect } from 'react';
import { RefreshCw, CheckCircle2 } from 'lucide-react';

export default function ContactForm() {
  const [isPending, startTransition] = useTransition();
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    whoFor: '',
    message: '',
    phone: '',
    agree: false
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSuccess(false);

    startTransition(async () => {
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const result = await res.json();
        if (result.success) {
          setIsSuccess(true);
          setFormData({
            fullName: '',
            email: '',
            whoFor: '',
            message: '',
            phone: '',
            agree: false
          });
        } else {
          setErrorMsg(result.error || "An error occurred.");
        }
      } catch (err) {
        console.error("Contact form error:", err);
        setErrorMsg("Failed to submit form. Please check your connection and try again.");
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
            Please fill in the details below and we will contact you shortly.
          </p>
        </div>

        {isSuccess ? (
          <div className="bg-green-50 border border-green-200 text-green-800 p-8 rounded-2xl flex flex-col items-center justify-center space-y-4 shadow-sm animate-in fade-in duration-500">
            <CheckCircle2 className="w-12 h-12 text-green-500" />
            <h3 className="text-xl font-bold">Message Sent Successfully!</h3>
            <p className="text-center text-green-700 max-w-md">Thank you for reaching out to us. Our team will review your inquiry and get back to you shortly.</p>
            <button 
              onClick={() => setIsSuccess(false)}
              className="mt-4 px-6 py-2 bg-green-100 hover:bg-green-200 text-green-800 font-semibold rounded-full transition-colors"
            >
              Send another message
            </button>
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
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
                className="w-full bg-transparent border-b border-slate-400 focus:border-slate-900 outline-none py-2 transition-colors"
                required
              />
            </div>

            {/* Email Address */}
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                Email Address*
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-transparent border-b border-slate-400 focus:border-slate-900 outline-none py-2 transition-colors"
                required
              />
            </div>
          </div>

          {/* Who for */}
          <div className="space-y-2 relative" ref={dropdownRef}>
            <label htmlFor="whoFor" className="block text-sm font-medium text-slate-700">
              Who for*
            </label>
            <div 
              className="relative cursor-pointer"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <div className="w-full bg-transparent border-b border-slate-400 focus-within:border-slate-900 outline-none py-2 flex justify-between items-center transition-colors h-10">
                <span className={formData.whoFor ? "text-slate-900" : "text-slate-400"}>
                  {formData.whoFor || "Select an option"}
                </span>
                <svg className={`w-4 h-4 text-slate-900 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
            
            {/* Custom Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-slate-100 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                {['Myself', 'Family Member', 'Friend', 'Other'].map((option) => (
                  <div
                    key={option}
                    className="px-4 py-3 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700 cursor-pointer transition-colors"
                    onClick={() => {
                      setFormData(prev => ({ ...prev, whoFor: option }));
                      setIsDropdownOpen(false);
                    }}
                  >
                    {option}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Message */}
          <div className="space-y-2">
            <label htmlFor="message" className="block text-sm font-medium text-slate-700">
              Message*
            </label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              rows={4}
              className="w-full bg-transparent border-b border-slate-400 focus:border-slate-900 outline-none py-2 resize-none transition-colors"
              required
            />
          </div>

          {/* Phone No */}
          <div className="space-y-2">
            <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
              Phone No.
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full bg-transparent border-b border-slate-400 focus:border-slate-900 outline-none py-2 transition-colors"
            />
          </div>

          {/* Agreement Checkbox */}
          <div className="flex items-start gap-3 pt-4">
            <div className="flex items-center h-5">
              <input
                id="agree"
                name="agree"
                type="checkbox"
                checked={formData.agree}
                onChange={handleCheckboxChange}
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
            Heal Cancer needs the contact information you provide to us to contact you about our products and services. Heal Cancer uses pixel and link tracking in our email communications. We use email tracking in order to understand engagement with our services and to improve and customise the services we provide you. You may unsubscribe from these communications at any time. For more information on how to unsubscribe, as well as our privacy practices and commitment to protecting your privacy, please review our <a href="#" className="text-blue-600 hover:underline">Privacy Policy</a>.
          </p>

          {/* reCAPTCHA Placeholder */}
          {/* <div className="bg-[#f9f9f9] border border-gray-300 rounded w-fit p-2 flex items-center gap-4 shadow-sm">
            <div className="bg-[#4a90e2] text-white text-xs font-bold px-2 py-6 rounded-sm flex flex-col items-center justify-center w-16">
              <span>protected by reCAPTCHA</span>
            </div>
            <div className="flex flex-col items-center text-gray-500">
              <RefreshCw className="w-6 h-6 mb-1" />
              <span className="text-[10px]">Privacy - Terms</span>
            </div>
          </div> */}

          {/* Error Message */}
          {errorMsg && (
            <div className="text-red-600 text-sm font-medium text-center bg-red-50 p-3 rounded">
              {errorMsg}
            </div>
          )}

          {/* Submit Button */}
          <div className="flex justify-center pt-4">
            <button
              type="submit"
              disabled={isPending}
              className="bg-[#333333] text-white font-bold py-3 px-8 rounded hover:bg-black transition-colors shadow-md disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {isPending && <RefreshCw className="w-5 h-5 animate-spin" />}
              {isPending ? 'Submitting...' : 'Submit Details'}
            </button>
          </div>
        </form>
        )}
      </div>
    </section>
  );
}
