import Link from 'next/link';
import { Calendar, Heart, Shield, Compass, Sparkles, ArrowLeft, ArrowRight } from 'lucide-react';

export default function PatientJourneyComingSoon() {
    const steps = [
        {
            icon: Compass,
            title: "Navigation & Planning",
            description: "Understanding your diagnosis and mapping out the clinical pathway with expert guides."
        },
        {
            icon: Shield,
            title: "Treatment Support",
            description: "Real-time side-effect logging, clinical reminders, and symptom monitoring."
        },
        {
            icon: Heart,
            title: "Holistic Wellness",
            description: "Nutrition, mental health resources, and recovery tracking tailored for cancer survivors."
        }
    ];

    return (
        <main className="min-h-screen bg-slate-50/50 flex flex-col justify-center items-center pt-28 pb-16 px-6 relative overflow-hidden">
            {/* Background Decorative Gradients */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-teal-200/20 blur-[120px] rounded-full pointer-events-none -z-10" />
            <div className="absolute bottom-10 left-1/3 w-[300px] h-[300px] bg-pink-200/20 blur-[100px] rounded-full pointer-events-none -z-10" />

            <div className="max-w-[800px] w-full text-center space-y-12">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 bg-teal-50 border border-teal-100 text-teal-800 text-xs font-semibold px-4 py-1.5 rounded-full shadow-sm animate-pulse">
                    <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                    <span>Patient Journey Companion — Launching Soon</span>
                </div>

                {/* Main Heading & Description */}
                <div className="space-y-4 max-w-[640px] mx-auto">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 leading-tight" style={{ fontFamily: 'var(--font-playfair-display)' }}>
                        Your Guided Path to <span className="text-teal-600">Recovery</span>
                    </h1>
                    <p className="text-lg text-gray-600 leading-relaxed">
                        We are building an interactive patient companion. Heal Cancer Support will soon provide step-by-step navigation, treatment logs, and wellness tracking to simplify your oncology journey.
                    </p>
                </div>

                {/* Timeline / Feature Preview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left pt-6 max-w-4xl mx-auto">
                    {steps.map((step, idx) => {
                        const Icon = step.icon;
                        return (
                            <div 
                                key={idx} 
                                className="bg-white/80 backdrop-blur-md border border-gray-100/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300 relative group"
                            >
                                <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center mb-4 group-hover:bg-teal-600 group-hover:text-white transition-colors duration-300 text-teal-600">
                                    <Icon className="w-6 h-6" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
                                <p className="text-sm text-gray-500 leading-relaxed">{step.description}</p>
                            </div>
                        );
                    })}
                </div>

                {/* Call to Actions */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
                    <Link 
                        href="/" 
                        className="inline-flex items-center justify-center bg-slate-900 text-white font-bold h-12 px-6 rounded-full hover:bg-slate-800 transition-colors shadow-sm w-full sm:w-auto"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Home
                    </Link>
                    <Link 
                        href="/contact" 
                        className="inline-flex items-center justify-center bg-white border border-gray-200 text-gray-700 font-bold h-12 px-6 rounded-full hover:bg-gray-50 transition-colors w-full sm:w-auto"
                    >
                        Get Notified
                        <ArrowRight className="w-4 h-4 ml-2 text-gray-400" />
                    </Link>
                </div>
            </div>
        </main>
    );
}
