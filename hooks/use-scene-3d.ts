"use client";

import { useSyncExternalStore } from "react";

/** Class trên thẻ html; script đầu trang trong app/layout.tsx gắn trước khi vẽ. */
const OFF_CLASS = "no-3d";
const STORAGE_KEY = "scene3d";

export function isScene3dOn(): boolean {
  return !document.documentElement.classList.contains(OFF_CLASS);
}

/** Báo khi thẻ html đổi class: giao diện sáng/tối hoặc chế độ 3D. */
export function onDisplayChange(callback: () => void): () => void {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function toggle() {
  const next = !isScene3dOn();
  document.documentElement.classList.toggle(OFF_CLASS, !next);
  try {
    localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
  } catch {
    // Chế độ riêng tư: chỉ áp dụng cho lần xem này
  }
}

/** Chế độ 3D của trang chủ; class trên thẻ html là nguồn trạng thái duy nhất. */
export function useScene3d(): { on: boolean; toggle: () => void } {
  const on = useSyncExternalStore(onDisplayChange, isScene3dOn, () => true);
  return { on, toggle };
}
