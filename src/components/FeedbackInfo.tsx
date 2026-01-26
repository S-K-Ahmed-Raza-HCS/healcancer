import React from 'react';

export default function FeedbackInfo() {
  return (
    <section id="feedback" className="bg-[#f3efe5] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Feedback and complaints */}
          <div>
            <h2 className="text-3xl font-black text-slate-900 mb-6 tracking-tight">
              Feedback and complaints
            </h2>
            <div className="space-y-4 text-slate-700 text-sm font-medium leading-relaxed">
              <p>
                Heal Cancer is committed to delivering a high-quality service to our customers and clients and quality assurance is a key part of our delivery. We are continually striving to improve the quality of the service we deliver and appreciate your feedback to help us to achieve this. Should we not meet your expectations we are committed to resolving these issues to mutual satisfaction.
              </p>
              <p className="pt-4">
                Call : <span className="font-bold text-slate-900">0207 965 0286</span>
              </p>
              <p>
                Email: <a href="mailto:enquiries@healcancer.com" className="text-blue-600 hover:underline">enquiries@healcancer.com</a>
              </p>
            </div>
          </div>

          {/* What happens next? */}
          <div>
            <h2 className="text-3xl font-black text-slate-900 mb-6 tracking-tight">
              What happens next?
            </h2>
            <div className="space-y-4 text-slate-700 text-sm font-medium leading-relaxed">
              <p>
                A written acknowledgement will be provided within 3 working days of receiving a complaint. A full written response will be provided within 20 working days of receiving a complaint when the outcome of the investigation is known, and findings have concluded. Where this is not possible due to the complexity of the investigation, a holding letter will be provided within 20 working days explaining the reason for not being able to provide a full and final response and indicate when one will be likely. A copy of our complaint policy is available upon request.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
