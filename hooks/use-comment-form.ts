"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useLocale } from "@/components/i18n/locale-provider";
import { apiClient } from "@/lib/api";
import { trackCommentSubmit } from "@/lib/analytics";
import { unwrap } from "@/lib/utils";
import type { PostWithComments } from "@/types";

/**
 * Manages the comment submission form state and API call.
 */
export function useCommentForm(
  post: PostWithComments | null,
  setPost: React.Dispatch<React.SetStateAction<PostWithComments | null>>,
  isAuthenticated: boolean,
) {
  const locale = useLocale();
  const isEn = locale === "en";
  const [form, setForm] = useState({
    authorName: "",
    authorEmail: "",
    content: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleCommentSubmit = async () => {
    if (!post) return;
    if (!form.content.trim()) {
      return toast.error(
        isEn
          ? "Comment content cannot be empty."
          : "Nội dung bình luận không được để trống.",
      );
    }
    if (
      !isAuthenticated &&
      (!form.authorName.trim() || !form.authorEmail.trim())
    ) {
      return toast.error(
        isEn
          ? "Please enter your name and email to submit a comment."
          : "Vui lòng nhập tên và email để gửi bình luận.",
      );
    }
    try {
      setSubmitting(true);
      await apiClient.post("/api/v1/comments", {
        postId: post.id,
        content: form.content.trim(),
        authorName: isAuthenticated ? undefined : form.authorName.trim(),
        authorEmail: isAuthenticated ? undefined : form.authorEmail.trim(),
      });
      const commentsRes = await apiClient.get(
        `/api/v1/comments/post/${post.id}`,
      );
      setPost((prev) =>
        prev ? { ...prev, comments: unwrap<any[]>(commentsRes, []) } : prev,
      );
      setForm({ authorName: "", authorEmail: "", content: "" });
      trackCommentSubmit(post.slug);
      toast.success(
        isEn
          ? "Comment submitted and awaiting moderation."
          : "Bình luận đã được gửi và đang chờ duyệt.",
      );
    } catch {
      toast.error(
        isEn
          ? "Unable to submit comment right now."
          : "Không thể gửi bình luận lúc này.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return { form, setForm, submitting, handleCommentSubmit };
}
