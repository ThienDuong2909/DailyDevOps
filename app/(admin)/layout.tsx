import type { Metadata } from "next";
import { AdminRouteGuard } from "@/components/auth/admin-route-guard";
import { AdminShell } from "@/components/layout/admin-shell";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      {/* Legacy admin icons only — scoped out of public routes until admin icon migration */}
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
      />
      <AdminRouteGuard>
        <AdminShell>{children}</AdminShell>
      </AdminRouteGuard>
    </>
  );
}
