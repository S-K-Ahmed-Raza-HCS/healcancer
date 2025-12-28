'use client';

import { UploadCloud } from 'lucide-react';
import { useCallback, useState } from 'react';
import { cn } from '@/lib/utils'; // function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)) }

interface CoverImageUploadProps {
    value?: string;
    onChange: (url: string) => void;
}

export function CoverImageUpload({ value, onChange }: CoverImageUploadProps) {
    const [dragActive, setDragActive] = useState(false);
    const [uploading, setUploading] = useState(false);

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    }, []);

    const uploadToCloudinary = async (file: File) => {
        setUploading(true);
        // Server-side upload does not need client-side env vars check here
        
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('/api/upload/image', {
                method: 'POST',
                body: formData,
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || 'Image upload failed');
            }

            const data = await res.json();
            onChange(data.secure_url);
        } catch (error: any) {
            console.error('Upload Error:', error);
            alert(`Upload failed: ${error.message}`);
        } finally {
            setUploading(false);
        }
    };

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (!file.type.startsWith('image/')) {
                alert('Please upload an image file');
                return;
            }
            uploadToCloudinary(file);
        }
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            uploadToCloudinary(file);
        }
    };

    return (
        <div 
            className={cn(
                "border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-2 bg-gray-50 hover:bg-gray-100 relative",
                dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300",
                value ? "p-0 overflow-hidden relative h-64 border-none" : ""
            )}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
        >
            <input 
                type="file" 
                accept="image/*" 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                onChange={handleChange}
                disabled={uploading}
            />
            
            {uploading ? (
                <div className="flex flex-col items-center justify-center text-gray-500">
                     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-2"></div>
                     <p className="text-sm">Uploading...</p>
                </div>
            ) : value ? (
                <div className="relative w-full h-full group">
                    <img src={value} alt="Cover" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-medium z-20 pointer-events-none">
                        Click or Drop to Replace
                    </div>
                </div>
            ) : (
                <>
                    <div className="bg-white p-3 rounded-full shadow-sm mb-2">
                         <UploadCloud className="w-6 h-6 text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-500 font-medium">
                        Cover Image. Drag and drop or click to upload.
                    </p>
                </>
            )}
        </div>
    );
}
