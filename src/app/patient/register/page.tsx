import AuthLayout from "@/components/auth/AuthLayout";
import { PatientRegisterForm } from "@/components/auth/PatientRegisterForm";

export default function PatientRegisterPage() {
  return (
    <AuthLayout 
      title="Create Account" 
      subtitle="Register below to automatically generate your unique Patient ID and unlock personalized care features."
    >
      <div className="space-y-6">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Sign Up</h2>
          <p className="text-sm text-gray-600">Enter your details to generate your ID</p>
        </div>
        
        <PatientRegisterForm />
      </div>
    </AuthLayout>
  );
}
