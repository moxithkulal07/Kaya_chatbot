import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative z-10 mx-auto max-w-6xl scroll-mt-20 px-4 pb-24 pt-8 sm:px-6 lg:px-8"
    >
      <div className="kaya-glass-strong rounded-3xl p-8 sm:p-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <p className="text-xs font-semibold tracking-[0.2em] text-violet-300 uppercase">
              About KAYA
            </p>
            <h2
              id="about-heading"
              className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl"
            >
              Intelligence, creativity, and personality—without the robotic
              small talk.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-300">
              KAYA is an independent multi-provider AI assistant designed to
              pair sharp reasoning with a distinctive conversational voice.
              Instead of locking you into a single model, KAYA routes your
              conversations securely through server-side adapters for Google
              Gemini, Groq, OpenAI, Mistral, and Anthropic Claude—letting you
              choose the right brain for every task.
            </p>
          </div>

          <div className="flex lg:col-span-4 lg:justify-end">
            <Link
              href="/chat"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-violet-400/40 bg-violet-500/15 px-6 py-3 text-sm font-semibold text-violet-100 transition-all duration-200 hover:border-violet-300/70 hover:bg-violet-500/25 hover:text-white"
            >
              Open KAYA Chat
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
