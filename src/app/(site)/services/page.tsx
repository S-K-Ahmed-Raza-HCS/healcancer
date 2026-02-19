import ServiceHero from '@/components/ServiceHero';
import ServiceContent from '@/components/ServiceContent';

export default function ServicesPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <ServiceHero />
      <ServiceContent />
    </main>
  );
}
