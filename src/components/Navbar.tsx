"use client";

import { ChevronDown, Menu, X, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useSession } from "next-auth/react";
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import NextLink from 'next/link';
import Image from 'next/image';
import PostLoginHandler from "./auth/PostLoginHandler";
import { CartButton } from "./medicine/CartButton";
import { ProfileDropdown } from "./medicine/ProfileDropdown";
import { LanguageTranslator } from "./LanguageTranslator";

export default function Navbar() {
  const t = useTranslations('Navbar');
  const { status } = useSession();
  const [bgColor, setBgColor] = useState('bg-brand-pink');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 100; // Offset for navbar height

      const sections = [
        'hero', 'healthcare-hero', 'individuals-hero', 'about-hero', 'contact-hero',
        'our-values', 'what-makes-us-different', 'our-commitment', 'join-us', 'who-we-help', 'company-history',
        'contact-form', 'other-ways', 'feedback',
        'stats', 'services', 'journey', 'team', 'features', 'advisors', 'testimonials', 'feature-split', 'timeline', 'partners', 'audience-grid', 'footer'
      ];
      
      let currentSectionId = '';

      for (const sectionId of sections) {
        const section = document.getElementById(sectionId);
        if (section) {
          const rect = section.getBoundingClientRect();
          // The navbar is 80px-100px tall. We check if a point slightly below it (e.g. 101px from viewport top) is within the section.
          if (rect.top <= 101 && rect.bottom > 101) {
            currentSectionId = sectionId;
            break;
          }
        }
      }

      // Map section IDs to background colors
      switch (currentSectionId) {
        case 'timeline':
        case 'footer':
        case 'about-hero':
          setBgColor('bg-slate-900');
          break;
        case 'contact-hero':
          setBgColor('bg-[#f9a8d4]');
          break;
        case 'our-values':
        case 'other-ways':
          setBgColor('bg-[#9cdad6]');
          break;
        case 'what-makes-us-different':
          setBgColor('bg-[#ff8577]');
          break;
        case 'advisors':
          setBgColor('bg-[#f0f9ff]');
          break;
        case 'our-commitment':
          setBgColor('bg-[#bae6fd]');
          break;
        case 'join-us':
          setBgColor('bg-[#e9d5ff]');
          break;
        case 'who-we-help':
          setBgColor('bg-[#dbe88d]');
          break;
        case 'company-history':
        case 'testimonials':
        case 'partners':
        case 'contact-form':
        case 'feedback':
          setBgColor('bg-[#f3efe5]');
          break;
        case 'audience-grid':
          setBgColor('bg-[#e6f088]');
          break;
        case 'stats':
        case 'services':
        case 'journey':
        case 'team':
        case 'features':
        case 'feature-split':
          setBgColor('bg-white');
          break;
        default:
           // Fallback logic: check if we are on the healthcare page by looking for the element
           if (document.getElementById('healthcare-hero')) {
              setBgColor('bg-brand-purple');
           } else if (document.getElementById('individuals-hero')) {
              setBgColor('bg-[#9cdad6]');
           } else {
              setBgColor('bg-brand-pink'); // Default for Home/Hero
           }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check on mount

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isMobileMenuOpen]);

  const isDarkBg = bgColor === 'bg-slate-900';
  const textColor = isDarkBg ? 'text-white' : 'text-slate-900';
  const hoverColor = isDarkBg ? 'hover:text-teal-400' : 'hover:text-teal-700';
  
  // Colors that should have white logo accents (< >)
  const useWhiteLogo = ['bg-brand-pink', 'bg-brand-purple', 'bg-[#9cdad6]', 'bg-[#f9a8d4]', 'bg-[#ff8577]'].includes(bgColor);
  const logoColor = useWhiteLogo ? 'text-white' : 'text-brand-pink';
  
  const hamburgerColor = isDarkBg ? 'text-white' : 'text-slate-900';

  // Sections where we want a seamless look (no shadow)
  const isSeamless = [
    'bg-brand-pink', 'bg-brand-purple', 'bg-[#9cdad6]', 
    'bg-[#f9a8d4]', 'bg-[#ff8577]', 'bg-[#bae6fd]', 
    'bg-[#e9d5ff]', 'bg-[#dbe88d]', 'bg-[#f3efe5]', 'bg-[#e6f088]', 'bg-[#f0f9ff]'
  ].includes(bgColor);

  return (
    <nav className={`sticky top-0 z-[100] transition-colors duration-300 ${bgColor} ${isSeamless ? '' : 'shadow-sm'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center z-50">
            <Link href="/" className="flex items-center gap-3">
              <div className="relative w-12 h-12">
                <Image
                  src="/images/Heal_Cancer_Support_logo-removebg-preview.png"
                  alt="Heal Cancer Support Logo"
                  width={200}
                  height={200}
                  className="w-full h-full object-contain"
                  priority
                />
              </div>
              <span className={`text-xs xs:text-sm sm:text-base md:text-lg xl:text-xl font-black tracking-tight ${textColor} transition-colors duration-300 font-sans whitespace-nowrap`}>
                HEAL CANCER SUPPORT
              </span>
            </Link>
          </div>

          {/* Desktop Menu & Actions (Right Aligned) */}
          <div className="hidden lg:flex items-center space-x-8 xl:space-x-12">
            <div className="flex space-x-4 xl:space-x-6 2xl:space-x-8 items-center text-sm 2xl:text-base">
              <Link href="/" className={`${textColor} ${hoverColor} font-bold`}>
                {t('home')}
              </Link>
              <div className="relative group">
                <button className={`flex items-center ${textColor} ${hoverColor} font-bold focus:outline-none py-4`}>
                  {t('services')}
                  <ChevronDown className="ml-1 h-4 w-4 transition-transform group-hover:rotate-180" />
                </button>
                {/* Dropdown Menu */}
                <div className="absolute left-0 top-full w-72 bg-white rounded-md shadow-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0">
                  {/* <Link href="/services/cancer-navigation" className="block px-8 py-3 text-sm font-bold text-slate-900 hover:bg-brand-pink hover:text-slate-900 transition-colors">
                    Cancer navigation
                  </Link> */}
                  <Link href="/onco-second-opinion-engine" className="block px-8 py-3 text-sm font-bold text-slate-900 hover:bg-brand-pink hover:text-slate-900 transition-colors">
                    {t('secondOpinionEngine')}
                  </Link>
                  <Link href="/continuum-care" className="block px-8 py-3 text-sm font-bold text-slate-900 hover:bg-brand-pink hover:text-slate-900 transition-colors">
                    {t('continuumCare')}
                  </Link>
                </div>
              </div>

              {/* <Link href="/patient-journey" className={`${textColor} ${hoverColor} font-bold`}>
                {t('patientJourney')}
              </Link> */}
              <Link href="/pricing" className={`${textColor} ${hoverColor} font-bold`}>
                {t('pricing')}
              </Link>

              {/* <Link href="/medicines" className={`${textColor} ${hoverColor} font-bold`}>
                Medicines
              </Link> */}
              <Link href="/blogs" className={`${textColor} ${hoverColor} font-bold`}>
                {t('blogs')}
              </Link>
              <div className="relative group">
                <button className={`flex items-center ${textColor} ${hoverColor} font-bold focus:outline-none py-4`}>
                  {t('about')}
                  <ChevronDown className="ml-1 h-4 w-4 transition-transform group-hover:rotate-180" />
                </button>
                {/* Dropdown Menu */}
                <div className="absolute left-0 top-full w-64 bg-white rounded-md shadow-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0 z-50">
                  <Link href="/about-us/about-company" className="block px-8 py-3 text-sm font-bold text-slate-900 hover:bg-brand-pink hover:text-slate-900 transition-colors">
                    {t('aboutCompany')}
                  </Link>
                  <Link href="/about-us/our-team" className="block px-8 py-3 text-sm font-bold text-slate-900 hover:bg-brand-pink hover:text-slate-900 transition-colors">
                    {t('team')}
                  </Link>
                </div>
              </div>
              <Link href="/contact" className={`${textColor} ${hoverColor} font-bold`}>
                {t('contact')}
              </Link>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-3 xl:space-x-4">
               {status === "authenticated" ? (
                 <div className="flex items-center gap-4">
                   <LanguageTranslator textColor={textColor} />
                   {/* <CartButton textColor={textColor} /> */}
                   <ProfileDropdown textColor={textColor} />
                 </div>
               ) : (
                  <div className="flex items-center gap-3">
                    <LanguageTranslator textColor={textColor} />
                    <a
                      href="/login"
                      className="hidden sm:inline-flex items-center gap-1.5 bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-sm"
                    >
                      Portal Sign In
                    </a>
                  </div>
               )}
               <PostLoginHandler />
            </div>
          </div>

          {/* Mobile Right Actions */}
          <div className="lg:hidden flex items-center z-50 gap-3">
            <LanguageTranslator 
              textColor={isMobileMenuOpen ? 'text-slate-900' : hamburgerColor} 
              iconOnly={true} 
            />
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`focus:outline-none transition-colors duration-300 ${isMobileMenuOpen ? 'text-slate-900' : hamburgerColor}`}
            >
              {isMobileMenuOpen ? (
                <X className="h-8 w-8" />
              ) : (
                <Menu className="h-8 w-8" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Menu Sidebar Drawer */}
      <div
        className={`fixed right-0 top-0 bottom-0 max-w-[340px] w-full bg-white z-50 shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] transform ${
          isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        } lg:hidden flex flex-col h-screen`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 h-20 border-b border-slate-100 flex-shrink-0">
          <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">Menu</span>
          <button 
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-2 text-slate-500 hover:text-slate-900 rounded-full hover:bg-slate-50 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Drawer Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto px-6 pt-6 pb-24 space-y-6">
          <div className="flex flex-col space-y-2">
            <Link 
              href="/" 
              className="group flex items-center justify-between w-full py-3 px-4 rounded-xl text-lg font-bold text-slate-800 hover:bg-brand-pink/15 hover:text-slate-950 transition-all"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {t('home')}
              <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-slate-400" />
            </Link>
            
            {/* Services Group */}
            <div className="border-t border-slate-50 pt-4 mt-2">
              <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest mb-3 px-4">{t('services')}</h4>
              <div className="flex flex-col space-y-1">
                <Link 
                  href="/onco-second-opinion-engine" 
                  className="group flex items-center justify-between py-3 px-4 rounded-xl text-base font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-950 transition-all"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span>{t('secondOpinionEngine')}</span>
                  <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-slate-400" />
                </Link>
                <Link 
                  href="/continuum-care" 
                  className="group flex items-center justify-between py-3 px-4 rounded-xl text-base font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-950 transition-all"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span>{t('continuumCare')}</span>
                  <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-slate-400" />
                </Link>
              </div>
            </div>

            {/* Other Core Links */}
            <div className="border-t border-slate-50 pt-4 mt-2 space-y-1">
              {/* <Link 
                href="/patient-journey" 
                className="group flex items-center justify-between w-full py-3 px-4 rounded-xl text-base font-bold text-slate-800 hover:bg-brand-pink/15 hover:text-slate-950 transition-all"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t('patientJourney')}
                <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-slate-400" />
              </Link> */}
              <Link 
                href="/pricing" 
                className="group flex items-center justify-between w-full py-3 px-4 rounded-xl text-base font-bold text-slate-800 hover:bg-brand-pink/15 hover:text-slate-950 transition-all"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t('pricing')}
                <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-slate-400" />
              </Link>
              {/* <Link 
                href="/medicines" 
                className="group flex items-center justify-between w-full py-3 px-4 rounded-xl text-base font-bold text-slate-800 hover:bg-brand-pink/15 hover:text-slate-950 transition-all"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Medicines
                <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-slate-400" />
              </Link> */}
              <Link 
                href="/blogs" 
                className="group flex items-center justify-between w-full py-3 px-4 rounded-xl text-base font-bold text-slate-800 hover:bg-brand-pink/15 hover:text-slate-950 transition-all"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t('blogs')}
                <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-slate-400" />
              </Link>
            </div>

            {/* About Group */}
            <div className="border-t border-slate-50 pt-4 mt-2">
              <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest mb-3 px-4">{t('about')}</h4>
              <div className="flex flex-col space-y-1">
                <Link 
                  href="/about-us/about-company" 
                  className="group flex items-center justify-between py-3 px-4 rounded-xl text-base font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-950 transition-all" 
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span>{t('aboutCompany')}</span>
                  <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-slate-400" />
                </Link>
                <Link 
                  href="/about-us/our-team" 
                  className="group flex items-center justify-between py-3 px-4 rounded-xl text-base font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-950 transition-all" 
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span>{t('team')}</span>
                  <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-slate-400" />
                </Link>
              </div>
            </div>

            {/* Contact Link */}
            <div className="border-t border-slate-50 pt-4 mt-2">
              <Link 
                href="/contact" 
                className="group flex items-center justify-between w-full py-3 px-4 rounded-xl text-base font-bold text-slate-800 hover:bg-brand-pink/15 hover:text-slate-950 transition-all"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t('contact')}
                <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-slate-400" />
              </Link>
            </div>

            {/* Portal Link */}
            {status !== "authenticated" && (
              <div className="border-t border-slate-50 pt-4 mt-2 px-4">
                <a 
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-slate-900 text-white font-bold text-sm shadow-md"
                >
                  Clinical & Patient Portal
                </a>
              </div>
            )}

            {/* Profile Dropdown if logged in */}
            {status === "authenticated" && (
              <div className="border-t border-slate-100 pt-6 mt-6">
                <div className="flex items-center gap-4 px-4 py-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <ProfileDropdown textColor="text-slate-900" />
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-800">Account Profile</span>
                    <span className="text-xs text-slate-400">View details</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
