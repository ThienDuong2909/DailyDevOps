"use client";

import { useEffect, useState, type ComponentType } from "react";

/**
 * Nút liên hệ nổi, nằm trong chunk riêng và chỉ nạp khi trang đã rảnh.
 * Không dùng next/dynamic: chunk tải hỏng sẽ ném lỗi ra cả trang, còn ở đây
 * chỉ thiếu cái nút.
 */
export function ContactFab() {
  const [Fab, setFab] = useState<ComponentType | null>(null);

  useEffect(() => {
    let isActive = true;
    const load = () => {
      import("./contact-fab").then(
        (module) => {
          if (isActive) setFab(() => module.ContactFab);
        },
        () => {},
      );
    };

    // Safari chưa có requestIdleCallback
    if (typeof window.requestIdleCallback !== "function") {
      const timer = window.setTimeout(load, 1200);
      return () => {
        isActive = false;
        window.clearTimeout(timer);
      };
    }

    const handle = window.requestIdleCallback(load, { timeout: 3000 });
    return () => {
      isActive = false;
      window.cancelIdleCallback(handle);
    };
  }, []);

  return Fab ? <Fab /> : null;
}
