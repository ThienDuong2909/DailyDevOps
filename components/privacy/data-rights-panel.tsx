"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiClient } from "@/lib/api";
import { useAuthStore } from "@/hooks/use-auth";
import { useLocale } from "@/components/i18n/locale-provider";

function downloadJsonFile(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export function DataRightsPanel() {
  const locale = useLocale();
  const isEn = locale === "en";
  const { isAuthenticated, user, initializeAuth, isInitialized } =
    useAuthStore();
  const [isExporting, setIsExporting] = useState(false);
  const [isSubmittingDeleteRequest, setIsSubmittingDeleteRequest] =
    useState(false);

  const copy = isEn
    ? {
        eyebrow: "Data rights",
        title: "Export your data or request account deletion",
        body: "Signed-in account holders can download a JSON export of profile, article, comment, and newsletter data. You can also submit an account deletion request for manual review.",
        checking: "Checking account session...",
        signInPrompt: "Sign in to access self-service privacy controls.",
        exportBtn: "Download my data",
        exporting: "Exporting...",
        deleteBtn: "Request account deletion",
        deleting: "Submitting...",
        deletePrompt: "Enter a reason if you would like to delete your account",
        exportSuccess: "Your data export has been downloaded.",
        exportError: "Unable to export your data right now.",
        deleteSuccess: "Account deletion request submitted.",
        deleteError: "Unable to submit account deletion request right now.",
      }
    : {
        eyebrow: "Quyền dữ liệu",
        title: "Xuất dữ liệu cá nhân hoặc yêu cầu xóa tài khoản",
        body: "Người dùng đã đăng nhập có thể tải bản sao JSON gồm thông tin hồ sơ, bài viết, bình luận và đăng ký bản tin, hoặc gửi yêu cầu xóa tài khoản để đội ngũ xử lý.",
        checking: "Đang kiểm tra phiên đăng nhập...",
        signInPrompt:
          "Đăng nhập để sử dụng các công cụ tự xuất dữ liệu hoặc yêu cầu xóa tài khoản.",
        exportBtn: "Tải dữ liệu của tôi",
        exporting: "Đang xuất dữ liệu...",
        deleteBtn: "Yêu cầu xóa tài khoản",
        deleting: "Đang gửi...",
        deletePrompt: "Nhập lý do nếu bạn muốn xóa tài khoản",
        exportSuccess: "Đã tải xuống bản sao dữ liệu của bạn.",
        exportError: "Không thể xuất dữ liệu lúc này.",
        deleteSuccess: "Đã gửi yêu cầu xóa tài khoản.",
        deleteError: "Không thể gửi yêu cầu xóa tài khoản lúc này.",
      };

  useEffect(() => {
    void initializeAuth();
  }, [initializeAuth]);

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const response = await fetch("/api/v1/users/me/export", {
        method: "GET",
        credentials: "include",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
        },
      });

      if (!response.ok) {
        throw new Error(copy.exportError);
      }

      const blob = await response.blob();
      downloadJsonFile(blob, `devops-daily-export-${user?.id || "me"}.json`);
      toast.success(copy.exportSuccess);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : copy.exportError);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDeleteRequest = async () => {
    const reason = window.prompt(copy.deletePrompt) || "";

    try {
      setIsSubmittingDeleteRequest(true);
      const result = await apiClient.post<{ message?: string }>(
        "/api/v1/users/me/delete-request",
        { reason },
      );
      toast.success(result?.message || copy.deleteSuccess);
    } catch (error: unknown) {
      const apiErr =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as { response?: { data?: { error?: unknown } } }).response
          ?.data?.error === "string"
          ? (error as { response: { data: { error: string } } }).response.data
              .error
          : "";
      toast.error(apiErr || copy.deleteError);
    } finally {
      setIsSubmittingDeleteRequest(false);
    }
  };

  return (
    <section className="rounded-md border border-border bg-surface p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
        {copy.eyebrow}
      </p>
      <h2 className="mt-2 text-lg font-semibold tracking-tight text-text">
        {copy.title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-text-muted">
        {copy.body}
      </p>

      {!isInitialized ? (
        <p className="mt-4 text-sm text-text-faint">{copy.checking}</p>
      ) : !isAuthenticated ? (
        <p className="mt-4 text-sm text-text-faint">{copy.signInPrompt}</p>
      ) : (
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void handleExport()}
            disabled={isExporting}
            className="inline-flex min-h-[40px] items-center rounded-sm bg-accent px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:opacity-60"
          >
            {isExporting ? copy.exporting : copy.exportBtn}
          </button>
          <button
            type="button"
            onClick={() => void handleDeleteRequest()}
            disabled={isSubmittingDeleteRequest}
            className="inline-flex min-h-[40px] items-center rounded-sm border border-danger/40 bg-surface px-4 text-sm font-medium text-danger transition-colors duration-150 hover:bg-danger/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger disabled:opacity-60"
          >
            {isSubmittingDeleteRequest ? copy.deleting : copy.deleteBtn}
          </button>
        </div>
      )}
    </section>
  );
}
