"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  UserCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import { useLocale } from "@/components/i18n/locale-provider";
import { buttonVariants } from "@/components/ui/button";
import { Divider } from "@/components/ui/divider";
import { useAuthStore } from "@/hooks/use-auth";
import { cn, getImageUrl } from "@/lib/utils";

function getDisplayName(
  firstName?: string,
  lastName?: string,
  fallback = "Account",
) {
  const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();
  return fullName || fallback;
}

interface HeaderAuthButtonProps {
  fullWidth?: boolean;
  onNavigate?: () => void;
}

export function HeaderAuthButton({
  fullWidth = false,
  onNavigate,
}: Readonly<HeaderAuthButtonProps> = {}) {
  const router = useRouter();
  const locale = useLocale();
  const isVi = locale === "vi";
  const menuRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated, isInitialized, logout, user } = useAuthStore();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const canManageSite = useMemo(
    () => ["ADMIN", "MODERATOR", "EDITOR"].includes(user?.role || ""),
    [user?.role],
  );

  // Reserve exact width of guest button before hydration to avoid header CLS
  if (!isInitialized) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "h-10 shrink-0 rounded border border-border bg-surface-muted",
          fullWidth ? "w-full" : "w-[100px]",
        )}
      />
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <Link
        href="/login"
        onClick={onNavigate}
        className={cn(
          buttonVariants({ variant: "outline", size: "default" }),
          "shrink-0 px-3.5 text-sm font-medium",
          fullWidth ? "w-full" : "min-w-[100px]",
        )}
      >
        {isVi ? "Đăng nhập" : "Sign in"}
      </Link>
    );
  }

  const workspaceHref = "/account";
  const displayName = getDisplayName(
    user.firstName,
    user.lastName,
    isVi ? "Tài khoản" : "My Account",
  );

  const handleLogout = async () => {
    try {
      await logout();
      toast.success(
        isVi ? "Đã đăng xuất thành công" : "Signed out successfully",
      );
      setIsOpen(false);
      onNavigate?.();
      router.push("/");
    } catch {
      toast.error(isVi ? "Đăng xuất thất bại" : "Sign out failed");
    }
  };

  if (fullWidth) {
    return (
      <div className="flex flex-col gap-1 rounded-md border border-border bg-bg p-2">
        <div className="px-2 py-1.5">
          <p className="truncate text-sm font-semibold text-text">
            {displayName}
          </p>
          <p className="truncate text-xs text-text-muted">{user.email}</p>
        </div>
        <Divider className="my-1" />
        <Link
          href={workspaceHref}
          onClick={onNavigate}
          className="flex min-h-[40px] items-center gap-2.5 rounded px-2.5 py-2 text-sm font-medium text-text transition-colors duration-150 hover:bg-surface-muted hover:text-accent"
        >
          <UserCircle2
            className="size-4 shrink-0 text-text-muted"
            aria-hidden="true"
          />
          <span>{isVi ? "Hồ sơ của tôi" : "My Profile"}</span>
        </Link>
        <Link
          href={canManageSite ? "/admin/account" : "/account"}
          onClick={onNavigate}
          className="flex min-h-[40px] items-center gap-2.5 rounded px-2.5 py-2 text-sm font-medium text-text transition-colors duration-150 hover:bg-surface-muted hover:text-accent"
        >
          <ShieldCheck
            className="size-4 shrink-0 text-text-muted"
            aria-hidden="true"
          />
          <span>{isVi ? "Bảo mật & MFA" : "Security & MFA"}</span>
        </Link>
        {canManageSite ? (
          <Link
            href="/admin"
            onClick={onNavigate}
            className="flex min-h-[40px] items-center gap-2.5 rounded px-2.5 py-2 text-sm font-medium text-text transition-colors duration-150 hover:bg-surface-muted hover:text-accent"
          >
            <LayoutDashboard
              className="size-4 shrink-0 text-text-muted"
              aria-hidden="true"
            />
            <span>{isVi ? "Giao diện quản lý" : "Admin Console"}</span>
          </Link>
        ) : null}
        <button
          className="flex min-h-[40px] w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-sm font-medium text-danger transition-colors duration-150 hover:bg-surface-muted"
          onClick={() => void handleLogout()}
          type="button"
        >
          <LogOut className="size-4 shrink-0" aria-hidden="true" />
          <span>{isVi ? "Đăng xuất" : "Sign out"}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        ref={triggerRef}
        className="inline-flex h-10 max-w-[190px] items-center gap-2 rounded border border-border bg-surface px-2.5 text-sm font-medium text-text transition-colors duration-150 hover:border-border-strong hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        onClick={() => setIsOpen((value) => !value)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={isVi ? "Menu tài khoản" : "Account menu"}
        type="button"
      >
        {user.avatar ? (
          <span
            aria-hidden="true"
            className="size-6 shrink-0 rounded-full border border-border bg-cover bg-center"
            style={{ backgroundImage: `url("${getImageUrl(user.avatar)}")` }}
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-text-muted"
          >
            <UserCircle2 className="size-4" />
          </span>
        )}
        <span className="hidden max-w-[120px] truncate lg:inline">
          {displayName}
        </span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-text-muted transition-transform duration-150",
            isOpen && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <div
          role="menu"
          className="absolute right-0 top-12 z-50 min-w-[224px] overflow-hidden rounded-md border border-border bg-surface shadow-sm"
        >
          <div className="border-b border-border px-3.5 py-2.5">
            <p className="truncate text-sm font-semibold text-text">
              {displayName}
            </p>
            <p className="truncate text-xs text-text-muted">{user.email}</p>
          </div>

          <div className="p-1.5">
            <Link
              role="menuitem"
              href={workspaceHref}
              className="flex min-h-[38px] items-center gap-2.5 rounded px-2.5 py-2 text-sm text-text transition-colors duration-150 hover:bg-surface-muted hover:text-accent focus-visible:bg-surface-muted focus-visible:outline-none"
              onClick={() => setIsOpen(false)}
            >
              <UserCircle2
                className="size-4 shrink-0 text-text-muted"
                aria-hidden="true"
              />
              <span>{isVi ? "Hồ sơ của tôi" : "My Profile"}</span>
            </Link>

            <Link
              role="menuitem"
              href={canManageSite ? "/admin/account" : "/account"}
              className="flex min-h-[38px] items-center gap-2.5 rounded px-2.5 py-2 text-sm text-text transition-colors duration-150 hover:bg-surface-muted hover:text-accent focus-visible:bg-surface-muted focus-visible:outline-none"
              onClick={() => setIsOpen(false)}
            >
              <ShieldCheck
                className="size-4 shrink-0 text-text-muted"
                aria-hidden="true"
              />
              <span>{isVi ? "Bảo mật & MFA" : "Security & MFA"}</span>
            </Link>

            {canManageSite ? (
              <Link
                role="menuitem"
                href="/admin"
                className="flex min-h-[38px] items-center gap-2.5 rounded px-2.5 py-2 text-sm text-text transition-colors duration-150 hover:bg-surface-muted hover:text-accent focus-visible:bg-surface-muted focus-visible:outline-none"
                onClick={() => setIsOpen(false)}
              >
                <LayoutDashboard
                  className="size-4 shrink-0 text-text-muted"
                  aria-hidden="true"
                />
                <span>{isVi ? "Giao diện quản lý" : "Admin Console"}</span>
              </Link>
            ) : null}

            <Divider className="my-1" />

            <button
              role="menuitem"
              className="flex min-h-[38px] w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-sm text-danger transition-colors duration-150 hover:bg-surface-muted focus-visible:bg-surface-muted focus-visible:outline-none"
              onClick={() => void handleLogout()}
              type="button"
            >
              <LogOut className="size-4 shrink-0" aria-hidden="true" />
              <span>{isVi ? "Đăng xuất" : "Sign out"}</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
