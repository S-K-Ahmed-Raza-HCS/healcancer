'use client';

import React from 'react';
import { UseFormRegister, FieldErrors } from 'react-hook-form';

export type PatientFormData = {
  patientName: string;
  age: number;
  gender: string;
  weight?: number;
  knownDiseases?: string;
  additionalNotes?: string;
  [key: string]: any; // Allow other fields for specific forms
};

interface CommonFieldsProps {
  register: UseFormRegister<any>;
  errors: FieldErrors<any>;
  disabled?: boolean;
}

export default function CommonFields({ register, errors, disabled }: CommonFieldsProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Patient Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Patient Name <span className="text-red-500">*</span>
          </label>
          <input
            {...register('patientName')}
            disabled={disabled}
            className={`w-full p-3 rounded-lg border ${
              errors.patientName ? 'border-red-500 focus:ring-red-200' : 'border-gray-200 focus:ring-blue-200'
            } focus:outline-none focus:ring-2 transition-shadow disabled:bg-gray-50 disabled:text-gray-500`}
            placeholder="John Doe"
          />
          {errors.patientName && (
            <p className="mt-1 text-sm text-red-500">{errors.patientName.message as string}</p>
          )}
        </div>

        {/* Age */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Age <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            {...register('age', { valueAsNumber: true })}
            disabled={disabled}
            className={`w-full p-3 rounded-lg border ${
              errors.age ? 'border-red-500 focus:ring-red-200' : 'border-gray-200 focus:ring-blue-200'
            } focus:outline-none focus:ring-2 transition-shadow disabled:bg-gray-50 disabled:text-gray-500`}
            placeholder="45"
          />
          {errors.age && (
            <p className="mt-1 text-sm text-red-500">{errors.age.message as string}</p>
          )}
        </div>

        {/* Gender */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Gender <span className="text-red-500">*</span>
          </label>
          <select
            {...register('gender')}
            disabled={disabled}
            className={`w-full p-3 rounded-lg border ${
              errors.gender ? 'border-red-500 focus:ring-red-200' : 'border-gray-200 focus:ring-blue-200'
            } focus:outline-none focus:ring-2 transition-shadow disabled:bg-gray-50 disabled:text-gray-500`}
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          {errors.gender && (
            <p className="mt-1 text-sm text-red-500">{errors.gender.message as string}</p>
          )}
        </div>

        {/* Weight */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Weight (kg)
          </label>
          <input
            type="number"
            step="0.1"
            {...register('weight', { valueAsNumber: true })}
            disabled={disabled}
            className="w-full p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-shadow disabled:bg-gray-50 disabled:text-gray-500"
            placeholder="70.5"
          />
        </div>
      </div>

      {/* Known Diseases */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Known Diseases / Medical History
        </label>
        <textarea
          {...register('knownDiseases')}
          disabled={disabled}
          rows={3}
          className="w-full p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-shadow disabled:bg-gray-50 disabled:text-gray-500"
          placeholder="Diabetes, Hypertension, etc."
        />
      </div>

      {/* Additional Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Additional Notes
        </label>
        <textarea
          {...register('additionalNotes')}
          disabled={disabled}
          rows={3}
          className="w-full p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-shadow disabled:bg-gray-50 disabled:text-gray-500"
          placeholder="Any specific concerns or details..."
        />
      </div>
    </div>
  );
}
