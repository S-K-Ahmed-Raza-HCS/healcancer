import AuthLayout from "@/components/auth/AuthLayout";
import { PatientLoginForm } from "@/components/auth/PatientLoginForm";
import Link from "next/link";

export default function PatientLoginPage() {
  return (
    <AuthLayout 
      title="Patient Portal" 
      subtitle="Enter your human-readable Patient ID and password to access your health journey."
    >
      <div className="space-y-6">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Sign In</h2>
          <p className="text-sm text-gray-600">Access your personalized care dashboard</p>
        </div>
        
        <PatientLoginForm />

        <div className="text-center text-sm text-gray-600 mt-6">
          <p>Don&apos;t have an account or lost your ID?</p>
          <Link href="/contact" className="text-teal-600 font-semibold hover:underline">
            Contact your care team
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
