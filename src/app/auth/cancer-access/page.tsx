
"use client";

import { useState } from "react";
import { ArrowLeft, Loader2, Check } from "lucide-react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { registerUser } from "@/actions/register";

import { PatientSignupForm } from "@/components/auth/PatientSignupForm";
import { PatientLoginForm } from "@/components/auth/PatientLoginForm";

export default function AuthPage() {
  const [isFlipped, setIsFlipped] = useState(false);
  
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 overflow-hidden relative">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-teal-100/40 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-pink-100/40 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="z-10 w-full max-w-md perspective-1200">
        <div 
          className={`relative w-full transition-transform duration-700 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}
          style={{ height: '650px' }} // Increased height slightly for new form
        >
          
          {/* Front Face: Sign In */}
          <div className="absolute w-full h-full backface-hidden bg-white rounded-2xl shadow-xl border border-slate-100 p-8 flex flex-col justify-center">
             <div className="mb-8 text-center">
               <Link href="/" className="inline-block mb-4 text-slate-400 hover:text-teal-600 transition-colors">
                 <span className="sr-only">Back to Home</span>
                 <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                 </svg>
               </Link>
               <h1 className="text-3xl font-bold text-slate-900">Welcome Back</h1>
               <p className="text-slate-500 mt-2">Sign in to continue your journey.</p>
             </div>

             <PatientLoginForm />

             <div className="mt-6 text-center">
               <p className="text-slate-600">
                 New here?{' '}
                 <button 
                   onClick={() => setIsFlipped(true)}
                   className="text-teal-600 font-bold hover:underline focus:outline-none"
                 >
                   Create an account
                 </button>
               </p>
             </div>
          </div>

          {/* Back Face: Sign Up */}
          <div className="absolute w-full h-full backface-hidden rotate-y-180 bg-white rounded-2xl shadow-xl border border-slate-100 p-8 flex flex-col justify-center">
             <div className="mb-6 text-center">
               <h1 className="text-3xl font-bold text-slate-900">Create Account</h1>
               <p className="text-slate-500 mt-2">Personalized analysis awaits.</p>
             </div>

             <PatientSignupForm />

             <div className="mt-6 text-center">
               <p className="text-slate-600">
                 Already have an account?{' '}
                 <button 
                   onClick={() => setIsFlipped(false)}
                   className="text-teal-600 font-bold hover:underline focus:outline-none"
                 >
                   Sign in
                 </button>
               </p>
             </div>
          </div>

        </div>
      </div>
      
      {/* CSS Utility for 3D Transform Classes if custom Tailwind config missing */}
      <style jsx global>{`
        .perspective-1200 { perspective: 1200px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
}
