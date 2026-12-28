"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { SectionHeading } from "@/components/shared/section-heading";
import { withLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";
import { isScene3dOn, onDisplayChange } from "@/hooks/use-scene-3d";
import { TOOL_LABEL, topicTool } from "./scene/models";
import type { ToolStage } from "./scene/stage";
import { ToolArt } from "./scene/tool-art";
import { canAutoEnhance, loadStage } from "./scene/use-stage";

export function TopicGrid({
  categories,
}: Readonly<{ categories: readonly Category[] }>) {
  const copy = useDictionary().home;

  return (
    <section className="space-y-8">
      <SectionHeading title={copy.topicsTitle} />
      <ul className="grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-3 lg:grid-cols-4">
        {categories.map((category) => (
          <li key={category.id}>
            <TopicTile category={category} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function TopicTile({ category }: Readonly<{ category: Category }>) {
  const locale = useLocale();
  const dictionary = useDictionary();
  const tool = topicTool(category.slug);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<ToolStage | null>(null);
  const requestedRef = useRef(false);
  const aliveRef = useRef(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    aliveRef.current = true;
    const disposeStage = () => {
      stageRef.current?.dispose();
      stageRef.current = null;
      requestedRef.current = false;
    };
    const stopWatching = onDisplayChange(() => {
      if (isScene3dOn()) return;
      disposeStage();
      setReady(false);
    });
    return () => {
      aliveRef.current = false;
      stopWatching();
      disposeStage();
    };
  }, []);

  // Chỉ dựng 3D cho ô đang được trỏ tới
  const spin = () => {
    if (stageRef.current) {
      stageRef.current.spin();
      return;
    }
    if (requestedRef.current || !canAutoEnhance()) return;
    requestedRef.current = true;
    loadStage()
      .then(({ createTool }) => {
        const canvas = canvasRef.current;
        if (!aliveRef.current || !canvas || !isScene3dOn()) {
          requestedRef.current = false;
          return;
        }
        stageRef.current = createTool(canvas, tool);
        setReady(true);
        stageRef.current.spin();
      })
      .catch(() => {});
  };

  return (
    <Link
      href={withLocale(`/category/${category.slug}`, locale)}
      onPointerEnter={spin}
      onFocus={spin}
      className="group block"
    >
      <span
        aria-hidden="true"
        className="relative -ml-3 mb-2 block w-[154px] max-w-full"
      >
        <span className="[html.no-3d_&]:hidden">
          <ToolArt tool={tool} className={cn(ready && "invisible")} />
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        </span>
        <ToolArt
          tool={tool}
          flat
          className="ml-3 hidden !w-[112px] [html.no-3d_&]:block"
        />
      </span>
      <span className="ui-link-title text-lg font-semibold text-text">
        {category.name}
      </span>
      <span className="mt-1 block text-sm text-text-muted">
        {dictionary.blog.postCount.replace(
          "{count}",
          String(category._count?.posts ?? 0),
        )}
        {/* Nói rõ biểu tượng là công cụ nào khi tên khác chuyên mục */}
        {TOOL_LABEL[tool] !== category.name ? `, ${TOOL_LABEL[tool]}` : null}
      </span>
    </Link>
  );
}
