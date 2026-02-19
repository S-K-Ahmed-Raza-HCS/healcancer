import Link from 'next/link';
import { CheckCircle2, Home, User } from 'lucide-react';

export default function AnalyzedPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-xl w-full bg-white rounded-2xl shadow-xl p-8 text-center animate-in fade-in zoom-in duration-500">
        <div className="mb-6 flex justify-center">
          <div className="p-4 bg-green-100 rounded-full animate-bounce">
            <CheckCircle2 className="w-16 h-16 text-green-600" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-4">Submission Successful!</h1>
        <p className="text-lg text-gray-600 mb-8">
          Thank you for submitting your details. Our medical team will analyze your case and contact you as soon as possible.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link 
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-gray-700 font-medium"
          >
            <Home className="w-5 h-5" />
            Back to Home
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors text-white font-medium shadow-lg hover:shadow-xl"
          >
            <User className="w-5 h-5" />
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
