import { Facebook, Instagram, Linkedin, X } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';

export default async function Footer() {
  const t = await getTranslations('Footer');

  return (
    <footer id="footer" className="bg-slate-900 text-white pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-16">
          {/* Left Side */}
          <div>
            <Link href="/" className="text-3xl font-bold text-white flex items-center mb-6">
              <span className="text-brand-pink opacity-80 mr-1">&lt;</span>
              heal cancer
              <span className="text-brand-pink opacity-80 ml-1">&gt;</span>
              <span className="ml-2 text-sm font-normal uppercase tracking-wider mt-1">support</span>
            </Link>
            <p className="text-slate-300 mb-8 max-w-md text-lg">
              {t('tagline')}
            </p>
            
            <div className="mt-12 text-slate-400 text-sm">
              © 2025 Harley Street Concierge Ltd t/a Heal Cancer 
            </div>
          </div>

          {/* Right Side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
             {/* Links */}
             <div>
                <h4 className="text-xl font-bold mb-6 text-white">{t('quickLinks')}</h4>
                <ul className="space-y-3 text-slate-300">
                  <li><Link href="/patient/login" className="hover:text-brand-pink transition-colors">Patient Login</Link></li>
                  <li><Link href="#" className="hover:text-brand-pink transition-colors">Accessibility</Link></li>
                  <li><Link href="#" className="hover:text-brand-pink transition-colors">Join our team</Link></li>
                  <li><Link href="/blogs" className="hover:text-brand-pink transition-colors">Blog & resources</Link></li>
                </ul>
             </div>

             {/* Policies & Contact */}
             <div>
                <ul className="space-y-3 text-slate-300 mb-12">
                  <li><Link href="#" className="hover:text-brand-pink transition-colors">FAQs</Link></li>
                  <li><Link href="#" className="hover:text-brand-pink transition-colors">Privacy Policy</Link></li>
                  <li><Link href="#" className="hover:text-brand-pink transition-colors">Information Policy</Link></li>
                  <li><Link href="#" className="hover:text-brand-pink transition-colors">Modern Slavery Policy</Link></li>
                  <li><Link href="#" className="hover:text-brand-pink transition-colors">Legal</Link></li>
                </ul>

                <h4 className="text-xl font-bold mb-6 text-white">{t('contact')}</h4>
                <div className="text-slate-300 space-y-2">
                    <p>{t('enquiries')}: <span className="font-bold text-white">(+91) 8826993748</span></p>
                </div>

                <div className="flex space-x-4 mt-8">
                    <Link href="#" className="bg-white text-slate-900 p-2 rounded-sm hover:bg-brand-pink transition-colors" target="_blank"><Facebook size={20} /></Link>
                    <Link href="https://www.linkedin.com/company/105932412/admin/dashboard/" className="bg-white text-slate-900 p-2 rounded-sm hover:bg-brand-pink transition-colors" target="_blank"><Linkedin size={20} /></Link>
                    <Link href="#" className="bg-white text-slate-900 p-2 rounded-sm hover:bg-brand-pink transition-colors" target="_blank"><X size={20} /></Link>
                    <Link href="#" className="bg-white text-slate-900 p-2 rounded-sm hover:bg-brand-pink transition-colors" target="_blank"><Instagram size={20} /></Link>
                </div>
             </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
