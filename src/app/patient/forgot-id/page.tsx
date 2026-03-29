import AuthLayout from "@/components/auth/AuthLayout";
import { ForgotPatientIdForm } from "@/components/auth/ForgotPatientIdForm";

export default function ForgotPatientIdPage() {
  return (
    <AuthLayout 
      title="ID Recovery" 
      subtitle="Safely recover your unique Patient ID using your registered email or phone number."
    >
      <div className="space-y-6">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Forgot ID?</h2>
          <p className="text-sm text-gray-600">Enter your recovery details below</p>
        </div>
        
        <ForgotPatientIdForm />
      </div>
    </AuthLayout>
  );
}
