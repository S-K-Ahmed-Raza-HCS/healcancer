"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Mic, Square, Play, Trash2, CheckCircle2, Loader2, Volume2 } from "lucide-react";

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob) => void;
  onClear: () => void;
}

export function AudioRecorder({ onRecordingComplete, onClear }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        onRecordingComplete(blob);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Failed to start recording:", err);
      alert("Please allow microphone access to record audio instructions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  const handleClear = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    onClear();
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center gap-4">
      <div className="text-center space-y-1">
        <h4 className="font-bold text-slate-900 flex items-center justify-center gap-2">
           <Volume2 className="h-4 w-4 text-blue-500" />
           Doctor Voice Instructions
        </h4>
        <p className="text-xs text-slate-500">Record a short explanation for the patient (Max 1 min)</p>
      </div>

      {!audioUrl && !isRecording && (
        <Button 
          onClick={startRecording} 
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full w-14 h-14 shadow-lg shadow-blue-100 flex items-center justify-center animate-in zoom-in"
        >
          <Mic className="h-6 w-6" />
        </Button>
      )}

      {isRecording && (
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping"></div>
            <span className="text-xs font-bold text-red-500 uppercase tracking-widest">Recording...</span>
          </div>
          <Button 
            onClick={stopRecording} 
            variant="destructive"
            className="rounded-full w-14 h-14 shadow-lg shadow-red-100 flex items-center justify-center pulse"
          >
            <Square className="h-5 w-5 fill-white" />
          </Button>
        </div>
      )}

      {audioUrl && !isRecording && (
        <div className="flex flex-col items-center gap-4 w-full animate-in slide-in-from-bottom-2">
           <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-center gap-3 w-full">
             <audio src={audioUrl} controls className="h-8 flex-1" />
             <Button 
               variant="ghost" 
               size="icon" 
               onClick={handleClear}
               className="text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
             >
               <Trash2 className="h-4 w-4" />
             </Button>
           </div>
           <div className="flex items-center gap-2 text-xs text-emerald-600 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
             <CheckCircle2 className="h-3.5 w-3.5" />
             Recording Captured Successfully
           </div>
        </div>
      )}
    </div>
  );
}
