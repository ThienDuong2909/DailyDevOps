"use client";

import { isScene3dOn } from "@/hooks/use-scene-3d";

/** three.js nằm trong chunk riêng, chỉ tải khi một trong các hàm dưới gọi tới. */
export const loadStage = () => import("./stage");

const REDUCED = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion(): boolean {
  return window.matchMedia(REDUCED).matches;
}

/**
 * Máy đủ điều kiện tự tải 3D: chế độ 3D đang bật, màn hình rộng có chuột, không bật giảm chuyển
 * động, không tiết kiệm dữ liệu. Các máy khác giữ hình SVG.
 */
export function canAutoEnhance(): boolean {
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;

  return (
    isScene3dOn() &&
    window.matchMedia("(min-width: 1024px) and (hover: hover)").matches &&
    !prefersReducedMotion() &&
    !connection?.saveData &&
    !/2g|3g/.test(connection?.effectiveType ?? "") &&
    (navigator.hardwareConcurrency ?? 4) >= 4
  );
}

const INTERACTIONS = ["pointermove", "scroll", "keydown"] as const;

/** Gọi lại một lần khi người dùng bắt đầu dùng trang. */
export function afterInteraction(callback: () => void): () => void {
  const stop = () => {
    for (const type of INTERACTIONS) window.removeEventListener(type, start);
  };
  const start = () => {
    stop();
    callback();
  };
  for (const type of INTERACTIONS) {
    window.addEventListener(type, start, { passive: true });
  }
  return stop;
}

/** Gọi lại sau khi trang tải xong và luồng chính rảnh. */
export function afterIdle(callback: () => void): () => void {
  let cancelled = false;
  const run = () => {
    if (!cancelled) callback();
  };
  const schedule = () => {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(run, { timeout: 3000 });
    } else {
      setTimeout(run, 600);
    }
  };

  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });

  return () => {
    cancelled = true;
    window.removeEventListener("load", schedule);
  };
}
