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

        <div className="text-center text-sm text-gray-600 flex flex-col items-center pt-2">
          <span className="mb-2 font-medium">Don't have an account?</span>
          <Link href="/patient/register" className="text-pink-600 font-extrabold hover:text-pink-700 hover:underline px-6 py-2 rounded-lg bg-pink-50 border border-pink-100 w-full transition-colors inline-block">
            Create new account
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
