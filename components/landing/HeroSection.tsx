import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { HeroGlobe } from "@/components/hero/HeroGlobe";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative z-10 mx-auto flex min-h-[calc(100dvh-4rem)] max-w-6xl flex-col items-center justify-center gap-10 px-4 py-12 sm:px-6 lg:grid lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-16"
    >
      {/* Left: Brand & Value Proposition */}
      <div className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left">
        <div className="kaya-animate-enter inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium tracking-widest text-emerald-200 uppercase backdrop-blur-md">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"
          />
          KAYA AI Companion
        </div>

        <h1
          id="hero-heading"
          className="kaya-animate-enter-delay-1 mt-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]"
        >
          Intelligence with a{" "}
          <span className="bg-gradient-to-r from-emerald-300 via-cyan-200 to-violet-300 bg-clip-text text-transparent">
            little personality.
          </span>
        </h1>

        <p className="kaya-animate-enter-delay-2 mt-5 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
          Your curious, clever and occasionally sarcastic AI companion. Ready to
          think, create, explore and make things interesting.
        </p>

        <div className="kaya-animate-enter-delay-2 mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
          <Link
            href="/chat"
            className="group inline-flex min-h-12 items-center gap-2.5 rounded-full border border-emerald-400/45 bg-gradient-to-r from-emerald-500/25 via-emerald-500/20 to-cyan-500/25 px-7 py-3 text-sm font-semibold text-white shadow-[0_0_32px_rgba(16,185,129,0.28)] transition-all duration-200 hover:border-emerald-300/75 hover:shadow-[0_0_42px_rgba(34,211,238,0.38)]"
          >
            Start Chatting
            <ArrowRight
              className="h-4 w-4 text-emerald-300 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>

          <a
            href="#features"
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-medium text-zinc-200 backdrop-blur-md transition-all duration-200 hover:border-violet-400/40 hover:bg-white/[0.08] hover:text-white"
          >
            <Compass className="h-4 w-4 text-violet-300" aria-hidden="true" />
            Explore KAYA
          </a>
        </div>
      </div>

      {/* Right: Interactive 3D Energy Orb */}
      <div className="flex items-center justify-center lg:col-span-6">
        <HeroGlobe size="hero" />
      </div>
    </section>
  );
}
