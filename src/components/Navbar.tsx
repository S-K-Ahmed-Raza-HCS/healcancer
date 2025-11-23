"use client";

import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const [bgColor, setBgColor] = useState('bg-brand-pink');

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 100; // Offset for navbar height

      const sections = ['hero', 'healthcare-hero', 'services', 'testimonials', 'feature-split', 'timeline', 'partners', 'audience-grid', 'footer'];
      
      let currentSectionId = '';

      for (const sectionId of sections) {
        const section = document.getElementById(sectionId);
        if (section) {
          const sectionTop = section.offsetTop;
          const sectionHeight = section.offsetHeight;

          if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            currentSectionId = sectionId;
            break;
          }
        }
      }

      // Map section IDs to background colors
      switch (currentSectionId) {
        case 'hero':
          setBgColor('bg-brand-pink');
          break;
        case 'healthcare-hero':
          setBgColor('bg-brand-purple');
          break;
        case 'services':
        case 'testimonials':
        case 'partners':
          setBgColor('bg-brand-beige');
          break;
        case 'audience-grid':
          setBgColor('bg-brand-lime');
          break;
        case 'feature-split':
          setBgColor('bg-white');
          break;
        case 'timeline':
        case 'footer':
          setBgColor('bg-slate-900');
          break;
        default:
           // Fallback logic: check if we are on the healthcare page by looking for the element
           if (document.getElementById('healthcare-hero')) {
              setBgColor('bg-brand-purple');
           } else {
              setBgColor('bg-brand-pink');
           }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check on mount

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isDarkBg = bgColor === 'bg-slate-900';
  const textColor = isDarkBg ? 'text-white' : 'text-slate-900';
  const hoverColor = isDarkBg ? 'hover:text-teal-400' : 'hover:text-teal-700';
  const logoColor = (bgColor === 'bg-brand-pink' || bgColor === 'bg-brand-purple') ? 'text-white' : 'text-brand-pink';

  return (
    <nav className={`sticky top-0 z-50 transition-colors duration-300 ${bgColor} ${(bgColor === 'bg-brand-pink' || bgColor === 'bg-brand-purple') ? '' : 'shadow-sm'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className={`text-2xl font-bold ${textColor} flex items-center`}>
              <span className={`${logoColor} opacity-80 mr-1`}>&lt;</span>
              reframe
              <span className={`${logoColor} opacity-80 ml-1`}>&gt;</span>
              <span className="ml-2 text-sm font-normal uppercase tracking-wider mt-1">Cancer</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-8 items-center">
            <Link href="/" className={`${textColor} ${hoverColor} font-bold`}>
              Home
            </Link>
            <div className="relative group">
              <button className={`flex items-center ${textColor} ${hoverColor} font-bold focus:outline-none py-4`}>
                Our services
                <ChevronDown className="ml-1 h-4 w-4 transition-transform group-hover:rotate-180" />
              </button>
              {/* Dropdown Menu */}
              <div className="absolute left-0 top-full w-64 bg-white rounded-md shadow-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0">
                <Link href="#" className="block px-8 py-3 text-sm font-bold text-slate-900 hover:bg-brand-pink hover:text-slate-900 transition-colors">
                  Cancer screening
                </Link>
                <Link href="#" className="block px-8 py-3 text-sm font-bold text-slate-900 hover:bg-brand-pink hover:text-slate-900 transition-colors">
                  Cancer navigation
                </Link>
                <Link href="#" className="block px-8 py-3 text-sm font-bold text-slate-900 hover:bg-brand-pink hover:text-slate-900 transition-colors">
                  Carer support
                </Link>
              </div>
            </div>
            <div className="relative group">
              <button className={`flex items-center ${textColor} ${hoverColor} font-bold focus:outline-none py-4`}>
                Who we help
                <ChevronDown className="ml-1 h-4 w-4 transition-transform group-hover:rotate-180" />
              </button>
              {/* Dropdown Menu */}
              <div className="absolute left-0 top-full w-72 bg-white rounded-md shadow-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0">
                <Link href="#" className="block px-8 py-3 text-sm font-bold text-slate-900 hover:bg-brand-pink hover:text-slate-900 transition-colors">
                  For Employers
                </Link>
                <Link href="#" className="block px-8 py-3 text-sm font-bold text-slate-900 hover:bg-brand-pink hover:text-slate-900 transition-colors">
                  For Insurers
                </Link>
                <Link href="#" className="block px-8 py-3 text-sm font-bold text-slate-900 hover:bg-brand-pink hover:text-slate-900 transition-colors">
                  For Brokers
                </Link>
                <Link href="/healthcare-providers" className="block px-8 py-3 text-sm font-bold text-slate-900 hover:bg-brand-pink hover:text-slate-900 transition-colors">
                  For Healthcare Providers
                </Link>
                <Link href="#" className="block px-8 py-3 text-sm font-bold text-slate-900 hover:bg-brand-pink hover:text-slate-900 transition-colors">
                  For Individuals
                </Link>
              </div>
            </div>
            <Link href="#" className={`${textColor} ${hoverColor} font-bold`}>
              Resources
            </Link>
            <Link href="#" className={`${textColor} ${hoverColor} font-bold`}>
              About
            </Link>
            <Link href="#" className={`${textColor} ${hoverColor} font-bold`}>
              Contact
            </Link>
          </div>

          {/* Right Side Actions */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              href="#"
              className="bg-slate-800 text-white px-6 py-2 rounded-md font-bold hover:bg-slate-700 transition-colors"
            >
              Login
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
