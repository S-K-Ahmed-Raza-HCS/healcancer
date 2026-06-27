"use client";

import { ChevronDown, Menu, X, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useSession } from "next-auth/react";
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import NextLink from 'next/link';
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
            <Link href="/" className={`text-2xl font-bold ${isMobileMenuOpen ? 'text-slate-900' : textColor} flex items-center transition-colors duration-300`}>
              <span className={`${isMobileMenuOpen ? 'text-brand-pink' : logoColor} opacity-80 mr-1 transition-colors duration-300`}>&lt;</span>
              heal cancer
              <span className={`${isMobileMenuOpen ? 'text-brand-pink' : logoColor} opacity-80 ml-1 transition-colors duration-300`}>&gt;</span>
              <span className="ml-2 text-sm font-normal uppercase tracking-wider mt-1">support</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden lg:flex space-x-3 xl:space-x-5 2xl:space-x-8 items-center text-sm 2xl:text-base">
            <Link href="/" className={`${textColor} ${hoverColor} font-bold`}>
              {t('home')}
            </Link>
            <div className="relative group">
              <button className={`flex items-center ${textColor} ${hoverColor} font-bold focus:outline-none py-4`}>
                {t('services')}
                <ChevronDown className="ml-1 h-4 w-4 transition-transform group-hover:rotate-180" />
              </button>
              {/* Dropdown Menu */}
              <div className="absolute left-0 top-full w-64 bg-white rounded-md shadow-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0">
                <Link href="/services/cancer-navigation" className="block px-8 py-3 text-sm font-bold text-slate-900 hover:bg-brand-pink hover:text-slate-900 transition-colors">
                  Cancer navigation
                </Link>
              </div>
            </div>

            <Link href="/patient-journey" className={`${textColor} ${hoverColor} font-bold`}>
              {t('patientJourney')}
            </Link>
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
                {/* <Link href="/about-us/our-team" className="block px-8 py-3 text-sm font-bold text-slate-900 hover:bg-brand-pink hover:text-slate-900 transition-colors">
                  {t('team')}
                </Link> */}
              </div>
            </div>
            <Link href="/contact" className={`${textColor} ${hoverColor} font-bold`}>
              {t('contact')}
            </Link>
          </div>

          {/* Right Side Actions (Desktop) */}
          <div className="hidden lg:flex items-center space-x-3 xl:space-x-6">
             {status === "authenticated" ? (
               <div className="flex items-center gap-4">
                 <LanguageTranslator textColor={textColor} />
                 {/* <CartButton textColor={textColor} /> */}
                 <ProfileDropdown textColor={textColor} />
               </div>
            ) : (
               <div className="flex items-center gap-3">
                 <LanguageTranslator textColor={textColor} />
                  <NextLink
                    href="/patient/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="bg-slate-800 text-white px-6 py-2 rounded-md font-bold hover:bg-slate-700 transition-colors"
                  >
                    {t('login')}
                  </NextLink>
               </div>
            )}
            <PostLoginHandler />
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

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 bg-white/95 backdrop-blur-xl z-40 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] transform ${
          isMobileMenuOpen ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
        } lg:hidden`}
        style={{ top: '0', paddingTop: '80px' }}
      >
        <div className="flex flex-col h-full overflow-y-auto px-6 pb-8 pt-2">
          <div className="flex flex-col space-y-3">
            <Link 
              href="/" 
              className="group flex items-center justify-between w-full py-4 px-4 rounded-2xl text-xl font-bold text-slate-800 hover:bg-brand-pink/20 hover:text-brand-pink transition-all"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {t('home')}
              <ChevronRight className="w-5 h-5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
            </Link>
            
            {/* Mobile "Our services" */}
            <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100 shadow-sm">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-2">{t('services')}</h3>
              <div className="flex flex-col space-y-1">
                <Link href="/services/cancer-navigation" className="group flex items-center justify-between py-3 px-3 rounded-xl text-base font-semibold text-slate-700 hover:bg-white hover:text-brand-pink hover:shadow-sm transition-all duration-300" onClick={() => setIsMobileMenuOpen(false)}>
                  <span>Cancer navigation</span>
                  <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                </Link>
              </div>
            </div>

            <Link 
              href="/patient-journey" 
              className="group flex items-center justify-between w-full py-4 px-4 rounded-2xl text-xl font-bold text-slate-800 hover:bg-brand-pink/20 hover:text-brand-pink transition-all"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {t('patientJourney')}
              <ChevronRight className="w-5 h-5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
            </Link>
            <Link 
              href="/pricing" 
              className="group flex items-center justify-between w-full py-4 px-4 rounded-2xl text-xl font-bold text-slate-800 hover:bg-brand-pink/20 hover:text-brand-pink transition-all"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {t('pricing')}
              <ChevronRight className="w-5 h-5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
            </Link>

            <Link 
              href="/medicines" 
              className="group flex items-center justify-between w-full py-4 px-4 rounded-2xl text-xl font-bold text-slate-800 hover:bg-brand-pink/20 hover:text-brand-pink transition-all"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Medicines
              <ChevronRight className="w-5 h-5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
            </Link>
            <Link 
              href="/blogs" 
              className="group flex items-center justify-between w-full py-4 px-4 rounded-2xl text-xl font-bold text-slate-800 hover:bg-brand-pink/20 hover:text-brand-pink transition-all"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {t('blogs')}
              <ChevronRight className="w-5 h-5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
            </Link>

            <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100 shadow-sm">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-2">{t('about')}</h3>
              <div className="flex flex-col space-y-1">
                <Link 
                  href="/about-us/about-company" 
                  className="group flex items-center justify-between py-3 px-3 rounded-xl text-base font-semibold text-slate-700 hover:bg-white hover:text-brand-pink hover:shadow-sm transition-all duration-300" 
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span>{t('aboutCompany')}</span>
                  <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                </Link>
                {/* <Link 
                  href="/about-us/our-team" 
                  className="group flex items-center justify-between py-3 px-3 rounded-xl text-base font-semibold text-slate-700 hover:bg-white hover:text-brand-pink hover:shadow-sm transition-all duration-300" 
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span>{t('team')}</span>
                  <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                </Link> */}
              </div>
            </div>
            <Link 
              href="/contact" 
              className="group flex items-center justify-between w-full py-4 px-4 rounded-2xl text-xl font-bold text-slate-800 hover:bg-brand-pink/20 hover:text-brand-pink transition-all"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {t('contact')}
              <ChevronRight className="w-5 h-5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
            </Link>

            <div className="pt-8 mt-2 pb-12">
              {status === "authenticated" ? (
                <div className="flex justify-around mb-4 mt-2 p-5 bg-white shadow-md shadow-brand-pink/10 rounded-2xl border border-brand-pink/20">
                  {/* <div className="flex flex-col items-center">
                    <CartButton textColor="text-slate-900" />
                    <span className="text-xs font-bold mt-2 text-slate-500 uppercase tracking-widest">Cart</span>
                  </div> */}
                  <div className="flex flex-col items-center">
                    <ProfileDropdown textColor="text-slate-900" />
                    <span className="text-xs font-bold mt-2 text-slate-500 uppercase tracking-widest">Profile</span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col space-y-4 shadow-[0_-10px_40px_rgba(255,255,255,1)]">
                  <NextLink
                    href="/patient/login"
                    className="flex items-center justify-center w-full bg-slate-900 text-white px-6 py-4 rounded-2xl font-bold text-lg hover:bg-brand-pink hover:text-slate-900 transition-all duration-300 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_8px_30px_rgba(249,168,212,0.4)] hover:-translate-y-1"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Patient Login
                  </NextLink>
                  <NextLink
                    href="/staff/login"
                    className="flex items-center justify-center w-full border-2 border-slate-200 text-slate-600 px-6 py-4 rounded-2xl font-bold text-lg hover:border-slate-900 hover:text-slate-900 transition-all duration-300 bg-white hover:-translate-y-1"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Staff Login
                  </NextLink>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
