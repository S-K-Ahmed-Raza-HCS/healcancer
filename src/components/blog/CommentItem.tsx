"use client";

import { useState } from "react";
import { Heart, MessageCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { CommentInput } from "./CommentInput";
import { useTranslations } from "next-intl";

interface Author {
  id: string;
  firstName: string | null;
  lastName: string | null;
  imageUrl: string | null;
}

export interface CommentType {
  id: string;
  content: string;
  blogId: string;
  authorId: string;
  parentId: string | null;
  createdAt: string;
  author: Author;
  likes: { userId: string }[];
  replies?: CommentType[]; // We will construct this tree
}

interface CommentItemProps {
  comment: CommentType;
  currentUserId?: string | null;
  onCommentAdded: () => void;
  onLikeToggled: () => void;
}

export function CommentItem({ comment, currentUserId, onCommentAdded, onLikeToggled }: CommentItemProps) {
  const t = useTranslations('Blogs');
  const [isReplying, setIsReplying] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  const isLikedByMe = currentUserId ? comment.likes.some((like) => like.userId === currentUserId) : false;

  const handleLike = async () => {
    if (!currentUserId) {
       // Could trigger login redirect here, but typically we just ignore or show toast
       return;
    }
    
    setIsLiking(true);
    try {
      const res = await fetch("/api/comments/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commentId: comment.id }),
      });
      if (res.ok) {
        onLikeToggled();
      }
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <div className="flex gap-3 sm:gap-4 w-full relative">
      {/* Avatar Section */}
      <div className="flex flex-col items-center flex-shrink-0">
        <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden ring-2 ring-white shadow-sm flex-shrink-0 bg-cyan-50">
          {comment.author?.imageUrl ? (
            <img src={comment.author.imageUrl} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-cyan-600 font-bold text-sm">
              {comment.author?.firstName?.[0] || "?"}
            </div>
          )}
        </div>
        {comment.replies && comment.replies.length > 0 && (
          <div className="w-0.5 h-full bg-cyan-100/50 mt-2 rounded-full" />
        )}
      </div>

      {/* Content Section */}
      <div className="flex-1 min-w-0 pb-2">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span className="font-bold text-[15px] text-slate-900 hover:text-cyan-700 cursor-pointer transition-colors">
            {comment.author?.firstName || "Anonymous"} {comment.author?.lastName || ""}
          </span>
          <span className="text-[11px] font-medium text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">
            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
          </span>
        </div>

        <p className="text-[15px] text-slate-600 mt-2 whitespace-pre-wrap leading-relaxed">
          {comment.content}
        </p>

        {/* Actions */}
        <div className="flex items-center gap-2 mt-3">
          <button
            onClick={handleLike}
            disabled={isLiking}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
              isLikedByMe 
                ? "bg-rose-50 text-rose-500 shadow-sm shadow-rose-100" 
                : "text-slate-500 hover:bg-cyan-50 hover:text-cyan-600"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isLikedByMe ? "fill-current" : ""}`} />
            <span>{comment.likes?.length || 0}</span>
          </button>

          <button
            onClick={() => setIsReplying(!isReplying)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
              isReplying 
                ? "bg-cyan-50 text-cyan-700" 
                : "text-slate-500 hover:bg-cyan-50 hover:text-cyan-600"
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{t('reply')}</span>
          </button>
        </div>

        {/* Reply Input Area */}
        {isReplying && (
          <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
            <CommentInput
              blogId={comment.blogId}
              parentId={comment.id}
              onCommentAdded={() => {
                setIsReplying(false);
                onCommentAdded();
              }}
              placeholder={t('replyTo', { name: comment.author?.firstName || "user" })}
            />
          </div>
        )}

        {/* Nested Replies Section */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-4 sm:mt-6 space-y-4 sm:space-y-6 border-l-2 border-cyan-50 pl-3 sm:pl-6 ml-0.5 sm:ml-1">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                currentUserId={currentUserId}
                onCommentAdded={onCommentAdded}
                onLikeToggled={onLikeToggled}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
