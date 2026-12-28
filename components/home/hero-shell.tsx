import Link from "next/link";
import { ArrowRight, BarChart3, LockKeyhole, Terminal } from "lucide-react";

const stackBadges = [
  "Next.js 14",
  "Express API",
  "Prisma",
  "MySQL",
  "Tailwind CSS",
];

const focusAreas = [
  {
    title: "Delivery Pipelines",
    description: "CI/CD guides, reusable workflows and release automation.",
    icon: Terminal,
  },
  {
    title: "Platform Reliability",
    description: "Monitoring, observability and feedback loops for production.",
    icon: BarChart3,
  },
  {
    title: "Security by Default",
    description: "Container hardening, access control and operational hygiene.",
    icon: LockKeyhole,
  },
];

export function HeroShell() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center px-6 py-16">
      <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <section className="space-y-8">
          <div className="ui-badge gap-2 border-cyan-500/20 bg-cyan-500/10 uppercase text-cyan-400">
            <Terminal className="size-4" />
            DevOps Blog
          </div>
          <div className="space-y-4">
            <h1 className="max-w-4xl text-4xl font-black leading-tight tracking-[-0.05em] text-white md:text-6xl">
              Editorial blog for delivery, reliability and cloud operations.
            </h1>
            <p className="max-w-2xl text-base leading-8 text-slate-400 md:text-lg">
              A production-minded knowledge base for DevOps engineers, SREs and
              cloud teams building with automation, observability and secure
              delivery.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link href="/category" className="ui-btn ui-btn-primary">
              Open Blog
              <ArrowRight className="size-4" />
            </Link>
            <Link href="/admin" className="ui-btn ui-btn-secondary">
              Admin Workspace
            </Link>
          </div>
          <div className="flex flex-wrap gap-3 pt-4">
            {stackBadges.map((badge) => (
              <span
                key={badge}
                className="ui-badge border-slate-800 bg-slate-900/70 text-slate-700 dark:text-slate-300"
              >
                {badge}
              </span>
            ))}
          </div>
        </section>
        <section className="border border-slate-800 bg-slate-950/70 p-6">
          <div className="mb-6 flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-slate-500">
            <span className="size-2 bg-emerald-400" />
            Live Focus Areas
          </div>
          <div className="space-y-4">
            {focusAreas.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="border border-slate-800 bg-slate-900/80 p-4"
                >
                  <div className="mb-3 inline-flex size-10 items-center justify-center bg-cyan-500/10 text-cyan-400">
                    <Icon className="size-5" />
                  </div>
                  <h2 className="text-base font-semibold text-white">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
