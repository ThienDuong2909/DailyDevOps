"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLocale } from "@/components/i18n/locale-provider";
import { cn } from "@/lib/utils";
import ink from "./ink.json";
import "./contact-fab.css";

const CHANNELS = [
  {
    id: "facebook",
    name: "Facebook",
    handle: "duong.thien.241059",
    href: "https://www.facebook.com/duong.thien.241059",
  },
  {
    id: "zalo",
    name: "Zalo",
    handle: "0342 143 475",
    href: "https://zalo.me/0342143475",
  },
  {
    id: "email",
    name: "Email",
    handle: "dhthien.work@gmail.com",
    href: "mailto:dhthien.work@gmail.com",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    handle: "dhthien2909",
    href: "https://www.linkedin.com/in/dhthien2909",
  },
  {
    id: "telegram",
    name: "Telegram",
    handle: "@Thienne2909",
    href: "https://t.me/Thienne2909",
  },
] as const;

/** Chỗ của vòng lặp và ba giọt mực trong bong bóng. */
const LOOP_PLACE = "translate(78 78) scale(.72)";

/** Nghỉ 3 giây giữa hai lượt; BEAT_MS phải khớp --beat trong contact-fab.css. */
const REST_MS = 3000;
const BEAT_MS = 5600;

/** Đang trong một lượt chuyển động hay không. Lặp mãi, chỉ nghỉ khi `isPaused`. */
function useBeat(isPaused: boolean): boolean {
  const [isBeating, setIsBeating] = useState(false);

  useEffect(() => {
    if (isPaused || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let timer = 0;
    const rest = () => {
      setIsBeating(false);
      timer = window.setTimeout(play, REST_MS);
    };
    const play = () => {
      if (document.hidden) {
        rest();
        return;
      }
      setIsBeating(true);
      timer = window.setTimeout(rest, BEAT_MS);
    };
    rest();
    return () => {
      window.clearTimeout(timer);
      setIsBeating(false);
    };
  }, [isPaused]);

  return isBeating;
}

export function ContactFab() {
  const isVi = useLocale() === "vi";
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const isBeating = useBeat(isOpen);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      if (rootRef.current?.contains(document.activeElement)) {
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const label = isVi ? "Liên hệ" : "Contact";

  return (
    <div
      ref={rootRef}
      className="contact-fab print:hidden"
      data-open={isOpen}
      onBlur={(event) => {
        // Safari không focus nút khi bấm chuột nên relatedTarget có thể rỗng
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) setIsOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls={`${id}-list`}
        aria-label={label}
        title={label}
        className="contact-fab-button"
      >
        {/* Mỗi phần chuyển động là một <svg> riêng: trình duyệt dời cả lớp bằng
            GPU, không phải vẽ lại hình ở từng khung */}
        <span
          aria-hidden="true"
          className={cn("contact-fab-art", isBeating && "contact-fab-beat")}
        >
          <svg viewBox="0 0 480 400" className="contact-fab-shadow">
            <path d={ink.bubble} />
          </svg>
          <span className="contact-fab-float">
            <span className="contact-fab-tides">
              <svg viewBox="0 0 480 400" className="contact-fab-tide">
                <path d={ink.bubble} />
              </svg>
              <svg viewBox="0 0 480 400" className="contact-fab-tide">
                <path d={ink.bubble} />
              </svg>
            </span>
            <span className="contact-fab-bubble">
              <span className="contact-fab-shake">
                <svg viewBox="0 0 480 400" className="contact-fab-body">
                  <path d={ink.bubble} />
                </svg>
                <span className="contact-fab-loop">
                  <svg viewBox="0 0 480 400">
                    <g transform={LOOP_PLACE}>
                      <mask
                        id={`${id}-loop`}
                        maskUnits="userSpaceOnUse"
                        x={0}
                        y={0}
                        width={400}
                        height={240}
                      >
                        <path d={ink.loop} fill="#fff" />
                      </mask>
                      <path className="contact-fab-dry" d={ink.loop} />
                      <g mask={`url(#${id}-loop)`}>
                        <path
                          className="contact-fab-ink"
                          d={ink.loopSpine}
                          pathLength={1}
                        />
                      </g>
                    </g>
                  </svg>
                  {ink.dots.map((dot) => (
                    <span key={dot} className="contact-fab-dot">
                      <svg viewBox="0 0 480 400">
                        <path d={dot} transform={LOOP_PLACE} />
                      </svg>
                    </span>
                  ))}
                </span>
                <svg viewBox="0 0 480 400" className="contact-fab-close">
                  <path d={ink.close} transform="translate(98 28) scale(.68)" />
                </svg>
              </span>
            </span>
          </span>
        </span>
      </button>

      <div
        id={`${id}-list`}
        className="contact-fab-list ui-popover"
        hidden={!isOpen}
      >
        <svg
          viewBox="0 0 160 1600"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="contact-fab-trail"
        >
          <path d={ink.trail} />
        </svg>
        <ul>
          {CHANNELS.map((channel) => {
            const art = ink.channels[channel.id];
            const isWeb = channel.href.startsWith("https:");
            return (
              <li key={channel.id}>
                <a
                  href={channel.href}
                  className="ui-item"
                  {...(isWeb
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                >
                  <span className="contact-fab-text">
                    <span className="font-semibold">{channel.name}</span>
                    <span className="text-xs text-text-muted">
                      {channel.handle}
                    </span>
                  </span>
                  {isWeb ? (
                    <span className="sr-only">
                      {isVi ? " (mở tab mới)" : " (opens in a new tab)"}
                    </span>
                  ) : null}
                  <svg viewBox="0 0 480 400" aria-hidden="true">
                    <path d={art.drop} fill={art.color} />
                    <g transform="translate(52 28) scale(.86)">
                      <path d={art.mark} fill="#fff" />
                    </g>
                  </svg>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
