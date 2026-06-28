"use client";

import { useLocale } from "next-intl";
import { routing, usePathname, useRouter } from "@/i18n/routing";
import { Languages, Check } from "lucide-react";
import { useState, useRef, useEffect } from "react";

export function LanguageTranslator({ textColor, iconOnly = false }: { textColor: string, iconOnly?: boolean }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const languages = [
    { code: "en", label: "English", native: "English" },
    { code: "hi", label: "Hindi", native: "हिन्दी" },
    { code: "or", label: "Odia", native: "ଓଡ଼ିଆ" },
  ];

  const handleLocaleChange = (newLocale: string) => {
    setIsOpen(false);
    router.replace(pathname, { locale: newLocale as any });
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-center transition-all duration-300 ${
          iconOnly 
            ? 'p-2.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-current' 
            : 'gap-2 px-3 py-2 rounded-lg border-2 border-current/20 hover:border-current/100 text-xs font-black uppercase tracking-tighter hover:bg-white/10'
        } ${textColor}`}
      >
        <Languages className="w-5 h-5" />
        {!iconOnly && <span>{languages.find(l => l.code === locale)?.native || "हिन्दी"}</span>}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-[110] animate-in fade-in slide-in-from-top-2 duration-200">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLocaleChange(lang.code)}
              className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <div className="flex flex-col items-start">
                <span className="text-slate-900">{lang.native}</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">{lang.label}</span>
              </div>
              {locale === lang.code && <Check className="w-4 h-4 text-teal-600" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
