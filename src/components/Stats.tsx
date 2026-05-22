export default function Stats() {
  return (
    <section id="stats" className="py-16 bg-white border-y border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-3 gap-8 text-center">
          <div className="p-6 space-y-2">
            <p className="text-4xl lg:text-5xl font-black text-slate-900">1.4M+</p>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">New Diagnoses Annually</p>
            <p className="text-sm text-slate-500">Every year across Indian communities facing navigation challenges.</p>
          </div>
          <div className="p-6 space-y-2 border-y sm:border-y-0 sm:border-x border-slate-100">
            <p className="text-4xl lg:text-5xl font-black text-pink-600">70%</p>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Late Stage Discovery</p>
            <p className="text-sm text-slate-500">Diagnosed at Stage III or IV because initial warnings were ignored or confused.</p>
          </div>
          <div className="p-6 space-y-2">
            <p className="text-4xl lg:text-5xl font-black text-indigo-600">₹4-8L</p>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Avg. Out-of-Pocket Spend</p>
            <p className="text-sm text-slate-500">Unnecessary diagnostic paths drive severe financial strain and delays.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
