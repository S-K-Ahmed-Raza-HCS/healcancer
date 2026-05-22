import React from 'react';

export default function FeedbackInfo() {
  return (
    <section id="feedback" className="bg-[#f3efe5] py-16 px-4 sm:px-6 lg:px-8 border-t border-slate-200/50">
      <div className="max-w-2xl mx-auto">
        <div className="p-6 md:p-10 rounded-2xl bg-white shadow-sm border border-slate-100">
          <h2 className="text-2xl font-black text-slate-900 mb-4 tracking-tight">
            Feedback & Complaints
          </h2>
          <div className="space-y-4 text-slate-700 text-sm md:text-base leading-relaxed font-medium">
            <p>
              Heal Cancer Support is committed to delivering a high-quality service. We are continually striving to improve the quality of the service we deliver and appreciate your feedback.
            </p>
            <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 mt-2">
              <div className="flex items-center gap-3">
                <div className="text-slate-500 shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                </div>
                <span className="font-bold text-slate-900 text-lg tracking-tight">8826993748</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-slate-500 shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>
                </div>
                <a href="mailto:founder@healcancersupport.com" className="font-bold text-slate-900 text-base md:text-lg hover:text-slate-600 transition-colors break-all">founder@healcancersupport.com</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
