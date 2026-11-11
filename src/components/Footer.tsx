import { Facebook, Instagram, Linkedin, Youtube, Mail, Phone, MapPin } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';

export default async function Footer({ locale = 'en' }: { locale?: string }) {
  const t = await getTranslations({ locale, namespace: 'Footer' });

  return (
    <footer id="footer" className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8">

        {/* Column 1: Brand & Links */}
        <div className="space-y-6">
          <div className="space-y-3">
            <Link href="/" className="text-xl font-bold text-white flex items-center mb-2 hover:text-brand-pink transition-colors">
              <span className="text-brand-pink opacity-80 mr-1">&lt;</span>
              heal cancer
              <span className="text-brand-pink opacity-80 ml-1">&gt;</span>
              <span className="ml-2 text-[10px] font-normal uppercase tracking-wider mt-1">support</span>
            </Link>
            <p className="leading-relaxed pr-4">{t('tagline')}</p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-bold text-white">{t('quickLinks')}</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-2">
              <li><Link href="/patient/login" className="hover:text-brand-pink transition-colors">{t('patientLogin')}</Link></li>
              <li><Link href="#" className="hover:text-brand-pink transition-colors">{t('accessibility')}</Link></li>
              <li><Link href="#" className="hover:text-brand-pink transition-colors">{t('joinTeam')}</Link></li>
              <li><Link href="/blogs" className="hover:text-brand-pink transition-colors">{t('blog')}</Link></li>
            </ul>
          </div>

          <p>{t('rights')}</p>
        </div>

        {/* Column 2: Contact */}
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-bold text-white">{t('contactChannels')}</p>
            <p className="flex items-center"><Mail className="w-4 h-4 mr-2 text-slate-500" /> founder@healcancersupport.com</p>
            <p className="flex items-center"><Phone className="w-4 h-4 mr-2 text-slate-500" /> (+91) 8826993748</p>
            <p className="flex items-center"><MapPin className="w-4 h-4 mr-2 text-slate-500" /> East Laxmi Market, New Govindpura, Laxmi Nagar, New Delhi</p>
          </div>

          <div className="pt-2">
            <div className="flex space-x-4">
              <Link href="https://www.facebook.com/profile.php?id=61587197564651" className="bg-slate-800 text-slate-300 p-2 rounded-full hover:bg-brand-pink hover:text-slate-900 transition-colors" target="_blank"><Facebook size={16} /></Link>
              <Link href="https://www.linkedin.com/company/healcancersupport/posts/?feedView=all" className="bg-slate-800 text-slate-300 p-2 rounded-full hover:bg-brand-pink hover:text-slate-900 transition-colors" target="_blank"><Linkedin size={16} /></Link>
              <Link href="https://www.youtube.com/@user-rh2wr1bk2/shorts" className="bg-slate-800 text-slate-300 p-2 rounded-full hover:bg-brand-pink hover:text-slate-900 transition-colors" target="_blank"><Youtube size={16} /></Link>
              <Link href="#" className="bg-slate-800 text-slate-300 p-2 rounded-full hover:bg-brand-pink hover:text-slate-900 transition-colors" target="_blank"><Instagram size={16} /></Link>
            </div>
          </div>
        </div>

        {/* Column 3: Disclaimer & Policies */}
        <div className="space-y-6 text-slate-500">
          <div className="space-y-3">
            <p className="text-sm font-bold text-slate-400">{t('medicalDisclaimer')}</p>
            <p className="leading-relaxed pr-4">{t('disclaimerText')}</p>
          </div>

          <div className="pt-2">
            <ul className="flex flex-wrap gap-x-4 gap-y-2">
              <li><Link href="#" className="hover:text-brand-pink transition-colors">{t('faqs')}</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-brand-pink transition-colors">{t('privacyPolicy')}</Link></li>
            </ul>
          </div>
        </div>

      </div>
    </footer>
  );
}
