import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, MapPin } from 'lucide-react';
import { buildLocaleAlternates } from '@/lib/seo';

interface Props {
    params: Promise<{ id: string; locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id, locale } = await params;
    const goBackendUrl = process.env.NEXT_PUBLIC_GO_API_URL || process.env.GO_API_URL || "http://127.0.0.1:8080";

    try {
        const res = await fetch(`${goBackendUrl}/api/reviewers/profile/${id}`, {
            cache: 'no-store',
        });
        if (!res.ok) {
            return { title: 'Medical Reviewer | Heal Cancer Support' };
        }
        const reviewer = await res.json();
        const title = reviewer?.name
            ? `${reviewer.name} — Medical Reviewer | Heal Cancer Support`
            : 'Medical Reviewer | Heal Cancer Support';
        const description = reviewer?.occupation
            ? `${reviewer.name}, ${reviewer.occupation}. Verified oncology content reviewer at Heal Cancer Support.`
            : 'Verified oncology medical reviewer at Heal Cancer Support.';

        return {
            title,
            description,
            alternates: buildLocaleAlternates(locale, `/reviewers/${id}`),
        };
    } catch {
        return { title: 'Medical Reviewer | Heal Cancer Support' };
    }
}

export default async function ReviewerInfoPage({ params }: Props) {
    const { id } = await params;
    const goBackendUrl = process.env.NEXT_PUBLIC_GO_API_URL || process.env.GO_API_URL || "http://127.0.0.1:8080";

    let reviewer: any = null;
    try {
        const res = await fetch(`${goBackendUrl}/api/reviewers/profile/${id}`, {
            cache: 'no-store',
        });
        if (res.ok) {
            reviewer = await res.json();
        }
    } catch (e) {
        console.error('Failed to fetch reviewer profile from Go API:', e);
    }

    if (!reviewer) {
        notFound();
    }

    let careerList: string[] = [];
    try {
        if (Array.isArray(reviewer.career)) {
            careerList = reviewer.career as string[];
        } else if (reviewer.career && typeof reviewer.career === 'string') {
            careerList = JSON.parse(reviewer.career);
        }
    } catch (e) {
        console.error('Failed to parse career milestones', e);
    }

    // Check if the location is an embed link or a standard link
    const isEmbedUrl = reviewer.officeLocation?.includes('google.com/maps/embed') || reviewer.officeLocation?.includes('<iframe');
    let embedSrc = reviewer.officeLocation || '';
    if (embedSrc.startsWith('<iframe')) {
        const match = embedSrc.match(/src="([^"]+)"/);
        if (match) {
            embedSrc = match[1];
        }
    }

    return (
        <main className="min-h-screen bg-white pt-28 pb-16 font-sans text-slate-800">
            <div className="max-w-[1100px] mx-auto px-6 md:px-8">
                {/* Back Button */}
                <Link 
                    href="/blogs" 
                    className="inline-flex items-center text-sm font-semibold text-slate-500 hover:text-slate-900 mb-10 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to articles
                </Link>

                {/* Top Section */}
                <div className="flex flex-col md:flex-row items-center md:items-start gap-10 lg:gap-16 mb-12">
                    {/* Left: Avatar with verification badge */}
                    <div className="relative w-48 h-48 md:w-56 md:h-56 shrink-0 rounded-full overflow-visible">
                        <div className="relative w-full h-full rounded-full overflow-hidden border-2 border-slate-100 bg-slate-50">
                            {reviewer.image ? (
                                <Image 
                                    src={reviewer.image} 
                                    alt={reviewer.name} 
                                    fill 
                                    className="object-cover"
                                    priority
                                />
                            ) : (
                                <div className="w-full h-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-5xl font-bold">
                                    {reviewer.name.charAt(0)}
                                </div>
                            )}
                        </div>
                        {/* Verification badge */}
                        <div className="absolute bottom-2 right-2 md:bottom-3 md:right-3 bg-teal-600 text-white p-3 rounded-full shadow-md flex items-center justify-center border-4 border-white">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                    </div>

                    {/* Right: Text Details */}
                    <div className="flex-1 text-center md:text-left space-y-4">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
                                {reviewer.name}
                            </h1>
                            {reviewer.occupation && (
                                <p className="text-sm md:text-base text-slate-500 mt-2 font-medium">
                                    {reviewer.occupation}
                                </p>
                            )}
                        </div>

                        {reviewer.description && (
                            <p className="text-slate-600 leading-relaxed text-[15px] md:text-base max-w-3xl">
                                {reviewer.description}
                            </p>
                        )}
                    </div>
                </div>

                {/* Horizontal Divider */}
                <hr className="border-t border-slate-200/80 mb-12" />

                {/* Two-Column Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-12 lg:gap-20">
                    
                    {/* Left Column (Expertise & Quote) */}
                    <div className="space-y-10">
                        {/* Areas of Expertise */}
                        {reviewer.occupation && (
                            <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                                    Areas of expertise
                                </h3>
                                <p className="text-sm font-bold text-slate-900">
                                    {reviewer.occupation}
                                </p>
                            </div>
                        )}

                        {/* Signature Quote */}
                        {reviewer.signatureQuote && (
                            <div className="space-y-4">
                                <span className="text-teal-600 text-5xl font-serif leading-none block h-5">
                                    “
                                </span>
                                <p className="text-[15px] italic font-semibold text-slate-700 leading-relaxed">
                                    {reviewer.signatureQuote}
                                </p>
                                <p className="text-xs text-slate-400 font-medium">
                                    — {reviewer.name}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Right Column (Career & Maps Location) */}
                    <div className="space-y-12">
                        {/* Career Milestone List */}
                        {careerList.length > 0 && (
                            <div className="space-y-4">
                                <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">
                                    Career
                                </h2>
                                <ul className="space-y-3">
                                    {careerList.map((milestone, idx) => (
                                        <li key={idx} className="flex items-start gap-3 text-[15px] text-slate-600">
                                            <span className="w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0 mt-2.5" />
                                            <span className="leading-normal">{milestone}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Office Location Map */}
                        {reviewer.officeLocation && (
                            <div className="space-y-4">
                                <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                                    <MapPin className="w-4 h-4 text-teal-600" /> Office Location
                                </h2>
                                
                                {isEmbedUrl ? (
                                    <div className="w-full h-64 rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm">
                                        <iframe 
                                            src={embedSrc} 
                                            width="100%" 
                                            height="100%" 
                                            style={{ border: 0 }} 
                                            allowFullScreen={false} 
                                            loading="lazy"
                                            referrerPolicy="no-referrer-when-downgrade"
                                        />
                                    </div>
                                ) : (
                                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/50 flex flex-col gap-3 justify-center items-start">
                                        <p className="text-xs text-slate-500 truncate max-w-full">{reviewer.officeLocation}</p>
                                        <a 
                                            href={reviewer.officeLocation}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold py-2.5 px-4 transition-colors gap-1.5"
                                        >
                                            <MapPin className="w-3.5 h-3.5" />
                                            Open in Google Maps
                                        </a>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </main>
    );
}
