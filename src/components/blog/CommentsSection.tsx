"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { CommentInput } from "./CommentInput";
import { CommentItem, CommentType } from "./CommentItem";
import { MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";

interface CommentsSectionProps {
  blogId: string;
}

// Helper to build the tree from flat comments list
const buildCommentTree = (flatComments: CommentType[]) => {
  const commentMap = new Map<string, CommentType>();
  const rootComments: CommentType[] = [];

  // First pass: map them all
  flatComments.forEach(comment => {
    commentMap.set(comment.id, { ...comment, replies: [] });
  });

  // Second pass: attach to parents
  flatComments.forEach(comment => {
    const node = commentMap.get(comment.id)!;
    if (comment.parentId) {
      const parent = commentMap.get(comment.parentId);
      if (parent) {
        // We append to the front to show oldest replies first inside a comment
        parent.replies!.unshift(node);
      } else {
        // Parent not found, just put at root
        rootComments.push(node);
      }
    } else {
      rootComments.push(node);
    }
  });

  return rootComments;
};

export function CommentsSection({ blogId }: CommentsSectionProps) {
  const t = useTranslations('Blogs');
  const { data: session } = useSession();
  const user = session?.user;
  const [comments, setComments] = useState<CommentType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchComments = useCallback(async () => {
    try {
      const res = await fetch(`/api/comments?blogId=${blogId}`);
      if (res.ok) {
        const data = await res.json();
        setComments(data.comments);
      }
    } catch (error) {
      console.error("Failed to fetch comments", error);
    } finally {
      setIsLoading(false);
    }
  }, [blogId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const tree = buildCommentTree(comments);

  return (
    <div className="w-full mt-16 mb-24 max-w-3xl mx-auto px-4">
      <div className="mb-10 flex items-center gap-4">
        <h3 className="text-2xl font-black tracking-tight text-slate-900">
          {t('discussions')}
        </h3>
        <span className="px-3 py-1 bg-cyan-600 text-white text-xs font-black rounded-full shadow-sm">
          {comments.length}
        </span>
        <div className="flex-1 h-px bg-gradient-to-r from-cyan-100 to-transparent" />
      </div>

      <div className="mb-12">
        <div className="bg-cyan-50/30 p-4 sm:p-6 rounded-[24px] sm:rounded-[32px] border border-cyan-100/50 shadow-sm">
          <CommentInput blogId={blogId} onCommentAdded={fetchComments} placeholder={t('shareThoughts')} />
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-4 border-cyan-100" />
            <div className="absolute inset-0 rounded-full border-4 border-cyan-600 border-t-transparent animate-spin" />
          </div>
          <p className="text-sm font-bold text-slate-400 animate-pulse">{t('loadingConversations')}</p>
        </div>
      ) : (
        <div className="space-y-10">
          {tree.length > 0 ? (
            tree.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                currentUserId={user?.id}
                onCommentAdded={fetchComments}
                onLikeToggled={fetchComments}
              />
            ))
          ) : (
            <div className="text-center py-16 bg-white rounded-3xl border-2 border-dashed border-cyan-100 group hover:border-cyan-200 transition-colors">
              <div className="w-16 h-16 bg-cyan-50 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-500">
                <MessageCircle className="w-8 h-8 text-cyan-500" />
              </div>
              <p className="text-slate-900 font-bold text-lg mb-1">
                {t('noComments')}
              </p>
              <p className="text-slate-400 text-sm max-w-xs mx-auto">
                {t('firstToShare')}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
