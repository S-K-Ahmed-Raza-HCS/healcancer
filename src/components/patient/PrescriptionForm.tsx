'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Upload, Loader2, AlertCircle, FileText, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import CommonFields, { PatientFormData } from './CommonFields';

const schema = z.object({
  patientName: z.string().min(1, "Patient name is required"),
  age: z.coerce.number().min(0, "Age must be positive"),
  gender: z.string().min(1, "Gender is required"),
  weight: z.number().optional(),
  knownDiseases: z.string().optional(),
  additionalNotes: z.string().optional(),
});

export default function PrescriptionForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PatientFormData>({
    resolver: zodResolver(schema) as any,
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setGeneralError('');
    }
  };

  const onSubmit = async (data: PatientFormData) => {
    if (!file) {
      setGeneralError('Please upload a prescription image.');
      return;
    }

    setUploading(true);
    setGeneralError('');

    try {
      // 1. Upload to Cloudinary
      const formData = new FormData();
      formData.append('file', file);

      const uploadRes = await fetch('/api/patient/upload', {
        method: 'POST',
        body: formData,
      });

      if (!uploadRes.ok) throw new Error('Failed to upload image');
      
      const uploadData = await uploadRes.json();
      const imageUrl = uploadData.secure_url;

      if (!imageUrl) throw new Error('Image upload failed');

      // 2. Submit Form Data + Image URL
      const submitRes = await fetch('/api/patient/upload-prescription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          prescriptionImageUrl: imageUrl,
        }),
      });

      if (!submitRes.ok) {
        const errorData = await submitRes.json();
        throw new Error(errorData.error || 'Submission failed');
      }

      // 3. Redirect
      router.push('/analyzed');

    } catch (err: any) {
      console.error(err);
      setGeneralError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 mb-8">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-blue-900">Upload Prescription</h3>
            <p className="text-blue-700 mt-1">
              Upload a clear image of your medical prescription. Our AI system will automatically extract and analyze the details.
            </p>
          </div>
        </div>
      </div>

      <CommonFields register={register} errors={errors} disabled={uploading} />

      <div className="space-y-4">
        <label className="block text-sm font-medium text-gray-700">
          Prescription Image <span className="text-red-500">*</span>
        </label>
        
        <div className="relative">
          <input
            type="file"
            onChange={handleFileChange}
            accept="image/*,application/pdf"
            className="hidden"
            id="prescription-upload"
            disabled={uploading}
          />
          <label
            htmlFor="prescription-upload"
            className={`flex flex-col items-center justify-center gap-2 w-full p-8 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 ${
              file
                ? 'border-green-500 bg-green-50'
                : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50'
            }`}
          >
            {file ? (
              <>
                <CheckCircle2 className="w-8 h-8 text-green-600" />
                <span className="text-green-700 font-medium">{file.name}</span>
                <span className="text-xs text-green-600">Click to change</span>
              </>
            ) : (
              <>
                <Upload className="w-8 h-8 text-gray-400" />
                <span className="text-gray-600 font-medium">Click to upload or drag and drop</span>
                <span className="text-xs text-gray-500">JPG, PNG or PDF (Max 5MB)</span>
              </>
            )}
          </label>
        </div>
      </div>

      {generalError && (
        <div className="flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-lg border border-red-100">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{generalError}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={uploading}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
      >
        {uploading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Processing Application...</span>
          </>
        ) : (
          <>
            <span>Submit Prescription</span>
            <CheckCircle2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </>
        )}
      </button>
    </form>
  );
}
