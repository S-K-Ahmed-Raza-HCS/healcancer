import React from 'react';
import { 
  MessageSquareHeart, 
  LockOpen, 
  Sparkles, 
  UserPlus, 
  Stethoscope, 
  ClipboardCheck 
} from 'lucide-react';

const features = [
  {
    icon: MessageSquareHeart,
    title: "Elevate patient experience and satisfaction",
    description: "A compassionate care experience that patients remember and recommend"
  },
  {
    icon: LockOpen,
    title: "Unlock new revenue streams",
    description: "A scalable way to grow revenue while delivering meaningful impact to patients"
  },
  {
    icon: Sparkles,
    title: "Differentiate your brand in a competitive market",
    description: "Enhanced brand profile and a stronger proposition for patients and referrers"
  },
  {
    icon: UserPlus,
    title: "Attract new patients & referrals",
    description: "A broader referral network and increased patient acquisition"
  },
  {
    icon: Stethoscope,
    title: "Reduce pressure on clinical teams",
    description: "More time for clinicians to focus on what they do best—delivering medical care"
  },
  {
    icon: ClipboardCheck,
    title: "Actionable insights & reporting",
    description: "Data-driven reporting for CQC, investors, or partners"
  }
];

export default function WhyPartner() {
  return (
    <section className="bg-[#9cdad6] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight">
            Why partner with Heal Cancer?
          </h2>
          <div className="max-w-3xl mx-auto space-y-4 text-slate-800 text-lg font-medium leading-relaxed">
            <p>
              Heal Cancer is a trusted partner for healthcare providers seeking to enhance their cancer care offering.
            </p>
            <p>
              As a CQC regulated organisation, we provide integrated, evidence-based solutions that complement clinical treatment - improving patient outcomes and delivering measurable business value.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-6xl mx-auto">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className="bg-white rounded-lg p-6 flex items-start gap-4 shadow-sm hover:shadow-md transition-shadow duration-300"
            >
              <div className="flex-shrink-0 mt-1">
                <feature.icon className="w-8 h-8 text-slate-900" strokeWidth={2} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
