"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { SectionTransition } from "@/components/layout/route-transition";

export default function AuthLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="bg-background relative isolate min-h-screen overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-100/55 via-sky-100/8 to-violet-200/45 dark:from-slate-950/85 dark:via-indigo-950/40 dark:to-violet-900/65" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.24),_transparent_60%)] [background-size:min(120vw,_1400px)_min(120vh,_1400px)] dark:bg-[radial-gradient(circle_at_top,_rgba(129,140,248,0.28),_transparent_55%)] dark:[background-size:min(110vw,_1200px)_min(110vh,_1200px)]" />
        <div className="absolute inset-0 bg-[linear-gradient(transparent,_rgba(15,23,42,0.06)_8%,_transparent_12%),linear-gradient(90deg,transparent,_rgba(15,23,42,0.08)_6%,_transparent_12%)] [mask-image:radial-gradient(circle_at_center,black,transparent_85%)] opacity-[0.05] mix-blend-soft-light dark:opacity-[0.07]" />
      </div>
      <div className="relative flex h-screen items-center justify-center px-4 sm:px-6 lg:px-8">
        <SectionTransition
          className="group relative w-full max-w-xl"
          key={pathname}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-[40px] bg-gradient-to-br from-indigo-200/30 via-sky-200/10 to-violet-300/25 opacity-70 blur-3xl transition-opacity duration-500 group-hover:opacity-90 dark:from-indigo-500/25 dark:via-sky-500/10 dark:to-violet-600/30"
          />
          <div className="auth-motion-card relative w-full max-w-[540px] overflow-hidden rounded-[32px] border border-white/50 bg-white/70 shadow-[0_40px_120px_-50px_rgba(99,102,241,0.65)] ring-1 ring-white/60 backdrop-blur-2xl transition-colors dark:border-white/10 dark:bg-slate-950/45 dark:ring-white/10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/70 via-white/20 to-transparent opacity-80 dark:from-white/10 dark:via-white/5 dark:to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-white/90 via-white/40 to-white/90 opacity-80 dark:from-white/40 dark:via-white/20 dark:to-white/40"
            />
            <div className="relative w-full p-6 sm:p-8">{children}</div>
          </div>
        </SectionTransition>
      </div>
    </div>
  );
}
