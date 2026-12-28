"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { withLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";
import { isScene3dOn, onDisplayChange } from "@/hooks/use-scene-3d";
import { PIPELINE, PIPELINE_FRAME, TOOL_LABEL } from "./scene/models";
import type { PipelineStage } from "./scene/stage";
import { PipelineArt, ToolArt } from "./scene/tool-art";
import {
  afterIdle,
  afterInteraction,
  canAutoEnhance,
  loadStage,
  prefersReducedMotion,
} from "./scene/use-stage";

// Mỗi chặng một vệt khác dáng, khác dài, cùng màu với công cụ của nó
const MARKS = [
  { ink: "#f05033", shape: "under", width: "64%", height: 14 },
  { ink: "#1488dc", shape: "under2", width: "88%", height: 19 },
  { ink: "#17a567", shape: "under2", width: "46%", height: 13 },
  { ink: "#f27a42", shape: "under3", width: "74%", height: 17 },
  { ink: "#326ce5", shape: "under", width: "96%", height: 20 },
  { ink: "#f46800", shape: "dab2", width: "52%", height: 15 },
];

/** Cảnh 3D và sáu chặng của nó; là hai ô liền nhau trong lưới của hero. */
export function PipelineScene({
  categories,
}: Readonly<{ categories: readonly Category[] }>) {
  const locale = useLocale();
  const copy = useDictionary().home;
  const panelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<PipelineStage | null>(null);
  const loadingRef = useRef<Promise<PipelineStage | null> | null>(null);
  const aliveRef = useRef(true);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(-1);

  const load = useCallback(() => {
    loadingRef.current ??= loadStage()
      .then(({ createPipeline }) => {
        const canvas = canvasRef.current;
        if (!aliveRef.current || !canvas || !isScene3dOn()) {
          loadingRef.current = null;
          return null;
        }
        sceneRef.current = createPipeline(canvas, setActive);
        setReady(true);
        return sceneRef.current;
      })
      // Không có WebGL hoặc mạng lỗi: giữ hình SVG
      .catch(() => null);
    return loadingRef.current;
  }, []);

  const run = useCallback(() => {
    if (prefersReducedMotion()) return;
    void load().then((scene) => scene?.run());
  }, [load]);

  useEffect(() => {
    aliveRef.current = true;
    const panel = panelRef.current;
    let cancelIdle = () => {};
    let seen = false;
    const disposeScene = () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
      loadingRef.current = null;
    };

    // Tắt 3D thì trả lại GPU, bật lại thì dựng và chạy một lượt
    let on = isScene3dOn();
    const stopWatching = onDisplayChange(() => {
      const next = isScene3dOn();
      if (next === on) return;
      on = next;
      cancelIdle();
      if (!on) {
        disposeScene();
        setReady(false);
      } else if (seen && canAutoEnhance()) {
        run();
      }
    });

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      seen = true;
      if (canAutoEnhance()) cancelIdle = afterIdle(run);
    });
    // Chưa ai dùng trang thì hình SVG là đủ, khỏi dựng 3D tranh việc với lúc tải
    const stopWaiting = afterInteraction(() => {
      if (panel) observer.observe(panel);
    });

    return () => {
      aliveRef.current = false;
      stopWaiting();
      observer.disconnect();
      cancelIdle();
      stopWatching();
      disposeScene();
    };
  }, [run]);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || prefersReducedMotion()) return;
    const rect = event.currentTarget.getBoundingClientRect();
    sceneRef.current?.tilt(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      ((event.clientY - rect.top) / rect.height) * 2 - 1,
    );
  };

  const running = active >= 0;

  return (
    <>
      <div className="relative min-w-0 [html.no-3d_&]:hidden">
        <div
          ref={panelRef}
          aria-hidden="true"
          onPointerMove={handlePointerMove}
          onPointerLeave={() => sceneRef.current?.tilt(0, 0)}
          className="relative w-full"
          style={{ aspectRatio: `${PIPELINE_FRAME.w} / ${PIPELINE_FRAME.h}` }}
        >
          <PipelineArt
            className={cn("absolute inset-0", ready && "invisible")}
          />
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        </div>
        <button
          type="button"
          onClick={run}
          disabled={running}
          className="ui-btn ui-btn-ghost ui-btn-sm motion-reduce:hidden"
        >
          <Play className="size-3.5" aria-hidden="true" />
          {running ? copy.runningPipeline : copy.runPipeline}
        </button>
      </div>

      <ol
        aria-label={copy.pipelineLabel}
        className="grid grid-cols-2 gap-x-6 gap-y-5 min-[480px]:grid-cols-3 md:grid-cols-6 lg:col-span-2"
      >
        {PIPELINE.map(({ name, tool, topic }, index) => {
          const category = categories.find(({ slug }) => slug === topic);
          const mark = MARKS[index];
          const body = (
            <>
              <ToolArt
                tool={tool}
                flat
                className="mb-2 hidden !w-24 [html.no-3d_&]:block"
              />
              <span className="block text-[0.8125rem] leading-5 text-text-muted">
                {name}, {TOOL_LABEL[tool]}
              </span>
              <span className="block font-semibold text-text">
                {category?.name ?? TOOL_LABEL[tool]}
              </span>
              <span
                aria-hidden="true"
                className="brush-line mt-1.5 group-hover:!w-full"
                style={
                  {
                    "--ink": mark.ink,
                    "--shape": `var(--stroke-${mark.shape})`,
                    width: active === index ? "100%" : mark.width,
                    height: mark.height,
                  } as React.CSSProperties
                }
              />
            </>
          );

          return (
            <li key={name} className="min-w-0">
              {category ? (
                <Link
                  href={withLocale(`/category/${category.slug}`, locale)}
                  onPointerEnter={() => sceneRef.current?.focus(index)}
                  onPointerLeave={() => sceneRef.current?.focus(-1)}
                  onFocus={() => sceneRef.current?.focus(index)}
                  onBlur={() => sceneRef.current?.focus(-1)}
                  className="group block"
                >
                  {body}
                </Link>
              ) : (
                body
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
