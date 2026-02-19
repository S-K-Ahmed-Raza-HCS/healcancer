'use client';

import { useState } from 'react';
import { FileText, Stethoscope, Phone } from 'lucide-react';
import PrescriptionForm from './PrescriptionForm';
import DiagnosedForm from './DiagnosedForm';
import ContactForm from './ContactForm';

type Tab = 'prescription' | 'diagnosed' | 'contact';

export default function PatientRegistration() {
  const [activeTab, setActiveTab] = useState<Tab>('prescription');

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
      {/* Header */}
      <div className="bg-slate-900 p-8 text-center">
        <h1 className="text-3xl font-bold text-white mb-2">Patient Registration</h1>
        <p className="text-slate-300">
          Please select the option that best describes your current situation
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-col md:flex-row border-b border-gray-100">
        <button
          onClick={() => setActiveTab('prescription')}
          className={`flex-1 p-6 flex items-center justify-center gap-3 transition-all duration-200 border-b-4 ${
            activeTab === 'prescription'
              ? 'border-blue-600 bg-blue-50/50 text-blue-700'
              : 'border-transparent hover:bg-gray-50 text-gray-600 hover:text-gray-900'
          }`}
        >
          <FileText className={`w-5 h-5 ${activeTab === 'prescription' ? 'text-blue-600' : 'text-gray-400'}`} />
          <span className="font-medium">Upload Prescription</span>
        </button>

        <button
          onClick={() => setActiveTab('diagnosed')}
          className={`flex-1 p-6 flex items-center justify-center gap-3 transition-all duration-200 border-b-4 ${
            activeTab === 'diagnosed'
              ? 'border-purple-600 bg-purple-50/50 text-purple-700'
              : 'border-transparent hover:bg-gray-50 text-gray-600 hover:text-gray-900'
          }`}
        >
          <Stethoscope className={`w-5 h-5 ${activeTab === 'diagnosed' ? 'text-purple-600' : 'text-gray-400'}`} />
          <span className="font-medium">Already Diagnosed</span>
        </button>

        <button
          onClick={() => setActiveTab('contact')}
          className={`flex-1 p-6 flex items-center justify-center gap-3 transition-all duration-200 border-b-4 ${
            activeTab === 'contact'
              ? 'border-green-600 bg-green-50/50 text-green-700'
              : 'border-transparent hover:bg-gray-50 text-gray-600 hover:text-gray-900'
          }`}
        >
          <Phone className={`w-5 h-5 ${activeTab === 'contact' ? 'text-green-600' : 'text-gray-400'}`} />
          <span className="font-medium">Contact Our Team</span>
        </button>
      </div>

      {/* Content Area */}
      <div className="p-8 bg-white min-h-[600px]">
        {activeTab === 'prescription' && <PrescriptionForm />}
        {activeTab === 'diagnosed' && <DiagnosedForm />}
        {activeTab === 'contact' && <ContactForm />}
      </div>
    </div>
  );
}
