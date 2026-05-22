import React from 'react';
import prisma from '@/lib/prisma';
import { Mail, Phone, Calendar } from 'lucide-react';

export const dynamic = "force-dynamic";

export default async function ContactInquiriesPage() {
  // @ts-ignore - Prisma types might not be generated locally yet
  const inquiries = await prisma.contactInquiry.findMany({
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Contact Inquiries</h1>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {inquiries.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <Mail className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">No inquiries found.</p>
            <p className="text-sm">When someone contacts you via the website, it will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-sm uppercase tracking-wider text-gray-500">
                  <th className="p-4 font-semibold">Name & Contact</th>
                  <th className="p-4 font-semibold">Who For</th>
                  <th className="p-4 font-semibold">Message</th>
                  <th className="p-4 font-semibold">Date</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {inquiries.map((inquiry: any) => (
                  <tr key={inquiry.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-4 align-top">
                      <div className="font-bold text-gray-900">{inquiry.fullName}</div>
                      <div className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                        <Mail size={14} /> {inquiry.email}
                      </div>
                      {inquiry.phone && (
                        <div className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                          <Phone size={14} /> {inquiry.phone}
                        </div>
                      )}
                    </td>
                    <td className="p-4 align-top text-gray-700">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {inquiry.whoFor}
                      </span>
                    </td>
                    <td className="p-4 align-top text-gray-700 max-w-md">
                      <p className="whitespace-pre-wrap text-sm">{inquiry.message}</p>
                    </td>
                    <td className="p-4 align-top text-gray-500 text-sm whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        {new Date(inquiry.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="p-4 align-top text-right">
                      <a 
                        href={`mailto:${inquiry.email}?subject=Reply to your inquiry regarding Heal Cancer`}
                        className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg font-medium text-sm hover:bg-blue-700 transition-colors shadow-sm"
                      >
                        <Mail className="w-4 h-4 mr-2" />
                        Reply
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
