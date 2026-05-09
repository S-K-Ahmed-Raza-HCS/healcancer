import React from 'react';
import Link from 'next/link';
import { 
  CalendarDays, 
  Droplet, 
  Activity, 
  HeartPulse, 
  TestTube, 
  Baby, 
  Scan, 
  Clock, 
  FlaskConical, 
  TrendingUp,
  ChevronRight
} from 'lucide-react';
import { Card } from "@/components/ui/card";

const calculators = [
  {
    title: "Menstrual Cycle",
    route: "/patient/dashboard/calculators/menstrual-cycle",
    color: "bg-pink-500",
    icon: CalendarDays,
    description: "Track your monthly cycle and patterns."
  },
  {
    title: "Period Calculator",
    route: "/patient/dashboard/calculators/period",
    color: "bg-rose-500",
    icon: Droplet,
    description: "Predict your next period and flow days."
  },
  {
    title: "Ovulation Calculator",
    route: "/patient/dashboard/calculators/ovulation",
    color: "bg-purple-500",
    icon: Activity,
    description: "Identify your most fertile days."
  },
  {
    title: "Implantation Calculator",
    route: "/patient/dashboard/calculators/implantation",
    color: "bg-indigo-500",
    icon: HeartPulse,
    description: "Estimate when implantation might occur."
  },
  {
    title: "Pregnancy Test",
    route: "/patient/dashboard/calculators/pregnancy-test",
    color: "bg-blue-500",
    icon: TestTube,
    description: "When is the best time to take a test?"
  },
  {
    title: "Due Date",
    route: "/patient/dashboard/calculators/due-date",
    color: "bg-green-500",
    icon: Baby,
    description: "Calculate your estimated delivery date."
  },
  {
    title: "Ultrasound Due Date",
    route: "/patient/dashboard/calculators/ultrasound-due-date",
    color: "bg-emerald-500",
    icon: Scan,
    description: "Sync your due date with scan results."
  },
  {
    title: "Weeks to Months",
    route: "/patient/dashboard/calculators/weeks-to-months",
    color: "bg-yellow-500",
    icon: Clock,
    description: "Convert pregnancy weeks to months."
  },
  {
    title: "IVF / FET Due Date",
    route: "/patient/dashboard/calculators/ivf-due-date",
    color: "bg-orange-500",
    icon: FlaskConical,
    description: "Calculate dates for IVF or FET transfers."
  },
  {
    title: "hCG Calculator",
    route: "/patient/dashboard/calculators/hcg",
    color: "bg-red-500",
    icon: TrendingUp,
    description: "Track your hCG level doubling time."
  }
];

export default function CalculatorsPage() {
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Health Calculators</h1>
        <p className="text-gray-500 mt-2">Select a calculator to help track your health metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {calculators.map((calc) => (
          <Link key={calc.route} href={calc.route}>
            <Card className="group relative p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 border-none overflow-hidden cursor-pointer h-full">
              {/* Background Glow */}
              <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full ${calc.color} opacity-10 group-hover:opacity-20 transition-opacity`} />
              
              <div className="flex flex-col h-full">
                <div className={`${calc.color} w-12 h-12 rounded-xl flex items-center justify-center text-white mb-4 shadow-lg`}>
                  <calc.icon size={24} />
                </div>
                
                <h3 className="text-xl font-bold text-gray-900 mb-2">{calc.title}</h3>
                <p className="text-sm text-gray-500 mb-6 flex-1">{calc.description}</p>
                
                <div className="flex items-center text-sm font-bold text-gray-900 group-hover:text-teal-600 transition-colors">
                  View Calculator
                  <ChevronRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
