"use client";

import { Box } from "lucide-react";
import { useLocale } from "@/components/i18n/locale-provider";
import { useScene3d } from "@/hooks/use-scene-3d";
import { cn } from "@/lib/utils";

/** `withLabel`: dạng hàng có chữ cho menu di động, mặc định chỉ có icon. */
export function SceneToggle({
  withLabel = false,
  className,
}: Readonly<{ withLabel?: boolean; className?: string }>) {
  const locale = useLocale();
  const { on, toggle } = useScene3d();
  const label = locale === "vi" ? "Chế độ 3D" : "3D mode";
  const hint =
    locale === "vi"
      ? `${on ? "Tắt" : "Bật"} chế độ 3D`
      : `Turn ${on ? "off" : "on"} 3D mode`;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={label}
      title={hint}
      className={cn(
        withLabel
          ? "ui-item min-h-[44px] w-full gap-2 px-3 text-sm"
          : "ui-icon-btn",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="relative inline-flex items-center justify-center text-accent [html.no-3d_&]:text-text-muted"
      >
        <Box className="size-[18px]" strokeWidth={1.75} />
        {/* Vạch chéo do class trên html quyết định nên đúng ngay lần vẽ đầu */}
        <span className="absolute hidden h-[1.75px] w-6 rotate-45 bg-current outline outline-[1.5px] outline-bg [html.no-3d_&]:block" />
      </span>
      {withLabel ? label : null}
    </button>
  );
}
