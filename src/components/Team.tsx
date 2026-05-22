import Image from 'next/image';

export default function Team() {
  return (
    <section id="team" className="pt-10 pb-10 lg:pt-10 lg:pb-10 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Clinical Leadership</h2>
          <p className="text-slate-600 text-sm">Combining clinical design with tech engineering frameworks.</p>
        </div>
        <div className="grid sm:grid-cols-3 gap-8 justify-center">
          <div className="text-center space-y-3 sm:col-start-2">
            <div className="w-32 h-32 mx-auto rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center relative">
              <Image 
                src="/images/Sheena_Jacob.png" 
                alt="Sheena Jacob" 
                fill 
                className="object-cover" 
              />
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-900">Sheena Jacob, NP, MHA</h4>
              <p className="text-xs font-semibold text-pink-600 uppercase tracking-wider">Chief Clinical Advisor</p>
            </div>
            <p className="text-xs text-slate-500 px-4">Nurse Practitioner (Ontario, Canada) anchoring care quality workflows.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
