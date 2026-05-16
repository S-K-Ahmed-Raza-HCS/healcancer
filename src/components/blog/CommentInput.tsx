"use client";

import { useState, useRef, useEffect } from "react";
import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { Smile, Send } from "lucide-react";
import EmojiPicker from "emoji-picker-react";
import { useTranslations } from "next-intl";

interface CommentInputProps {
  blogId: string;
  parentId?: string;
  onCommentAdded: () => void;
  placeholder?: string;
}

export function CommentInput({ blogId, parentId, onCommentAdded, placeholder }: CommentInputProps) {
  const t = useTranslations('Blogs');
  const { data: session, status } = useSession();
  const isSignedIn = status === "authenticated";
  const isLoaded = status !== "loading";
  const router = useRouter();
  const pathname = usePathname();
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  // Default placeholder if not provided
  const displayPlaceholder = placeholder || t('addComment');

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputClick = () => {
    if (isLoaded && !isSignedIn) {
      router.push(`/sign-in?redirect_url=${encodeURIComponent(pathname)}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      handleInputClick();
      return;
    }

    if (!content.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blogId, content: content.trim(), parentId }),
      });

      if (res.ok) {
        setContent("");
        onCommentAdded();
      }
    } catch (error) {
      console.error("Failed to post comment", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onEmojiClick = (emojiObject: any) => {
    setContent((prev) => prev + emojiObject.emoji);
  };

  return (
    <div className="flex flex-col w-full relative group">
      <form onSubmit={handleSubmit} className="flex items-start gap-3 w-full">
        <div className="relative flex-1 bg-white border border-cyan-100 rounded-[24px] p-1.5 flex items-end shadow-sm hover:shadow-md hover:border-cyan-200 focus-within:ring-2 focus-within:ring-cyan-500/20 focus-within:border-cyan-500 transition-all duration-300">
          <textarea
            className="flex-1 bg-transparent border-none focus:ring-0 resize-none max-h-48 min-h-[44px] px-3 py-2 text-[15px] text-slate-800 placeholder-slate-400 outline-none leading-relaxed"
            placeholder={displayPlaceholder}
            rows={1}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              e.target.style.height = 'auto';
              e.target.style.height = `${e.target.scrollHeight}px`;
            }}
            onClick={handleInputClick}
            disabled={isSubmitting}
          />
          <div className="flex items-center gap-1.5 p-1">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                if (!isSignedIn) handleInputClick();
                else setShowEmojiPicker(!showEmojiPicker);
              }}
              className={`p-2 rounded-full transition-all duration-200 ${showEmojiPicker ? 'bg-cyan-50 text-cyan-600' : 'text-slate-400 hover:text-cyan-600 hover:bg-cyan-50'}`}
              title={t('addEmoji')}
            >
              <Smile className="w-5 h-5" />
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !content.trim()}
              className="p-2.5 bg-cyan-600 text-white rounded-full transition-all duration-200 shadow-sm shadow-cyan-200 hover:bg-cyan-700 hover:shadow-md disabled:opacity-30 disabled:shadow-none disabled:cursor-not-allowed group-active:scale-95"
            >
              <Send className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </form>
      
      {showEmojiPicker && (
        <div className="absolute right-0 bottom-full mb-3 z-40 animate-in fade-in slide-in-from-bottom-2 duration-200" ref={emojiPickerRef}>
          <div className="shadow-2xl rounded-2xl overflow-hidden border border-cyan-50">
            <EmojiPicker 
              onEmojiClick={onEmojiClick} 
              previewConfig={{ showPreview: false }} 
              skinTonesDisabled 
              searchDisabled
              height={350}
              width={300}
              lazyLoadEmojis={true}
            />
          </div>
        </div>
      )}
    </div>
  );
}
