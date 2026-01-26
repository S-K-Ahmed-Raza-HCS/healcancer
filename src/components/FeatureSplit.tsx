import Image from 'next/image';
import { CheckCircle } from 'lucide-react';

export default function FeatureSplit() {
  const features = [
    "National standards of quality ensuring a safe, effective and patient focused service.",
    "Prioritising patient care to drive optimal health outcomes.",
    "Clinical guidance from oncology nurses.",
    "Clinical navigation through NHS and private care."
  ];

  return (
    <section id="feature-split" className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center gap-12 lg:gap-20">
          {/* Image Side */}
          <div className="w-full md:w-1/2 relative h-[400px] lg:h-[500px] rounded-xl overflow-hidden shadow-lg">
            <Image
              src="/images/img_2.webp"
              alt="Nurse Consultation"
              fill
              className="object-cover"
              unoptimized
            />
          </div>

          {/* Content Side */}
          <div className="w-full md:w-1/2">
            <div className="inline-block bg-teal-50 text-teal-700 px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
              With Regulated Cancer Experts
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-8">
              ML Powered tech support system in which we help the patients to reduce 30-40%  the overall cost and better guidance with our clinical experts.
            </h2>
            {/* <ul className="space-y-4">
              {features.map((feature, index) => (
                <li key={index} className="flex items-start">
                  <CheckCircle className="h-6 w-6 text-teal-600 flex-shrink-0 mt-0.5 mr-3" />
                  <span className="text-gray-700 text-lg">{feature}</span>
                </li>
              ))}
            </ul> */}
          </div>
        </div>
      </div>
    </section>
  );
}
