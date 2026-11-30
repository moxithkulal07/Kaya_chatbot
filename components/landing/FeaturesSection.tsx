import {
  BookOpen,
  Code2,
  Cpu,
  FileCode,
  History,
  PenTool,
  Smile,
} from "lucide-react";

const FEATURES = [
  {
    title: "Multi-Model Intelligence",
    description:
      "Switch seamlessly between Google Gemini, Groq, OpenAI, Mistral, and Anthropic Claude without losing your flow.",
    icon: Cpu,
    accent: "text-emerald-300",
  },
  {
    title: "Conversational Memory",
    description:
      "KAYA keeps full context within your active chat so follow-up questions, refinements, and tangents stay coherent.",
    icon: History,
    accent: "text-cyan-300",
  },
  {
    title: "Coding Assistance",
    description:
      "Debug tricky stack traces, architect clean modules, and reason through algorithms with clear, practical explanations.",
    icon: Code2,
    accent: "text-violet-300",
  },
  {
    title: "Creative Writing",
    description:
      "Brainstorm stories, refine essays, draft scripts, or explore bold angles with a collaborator that has actual taste.",
    icon: PenTool,
    accent: "text-emerald-300",
  },
  {
    title: "Research & Learning",
    description:
      "Break down dense topics into intuitive mental models—without sacrificing factual accuracy or nuance.",
    icon: BookOpen,
    accent: "text-cyan-300",
  },
  {
    title: "Humorous AI Personality",
    description:
      "Witty, curious, and occasionally sarcastic when the moment fits—and genuinely supportive when things get serious.",
    icon: Smile,
    accent: "text-violet-300",
  },
  {
    title: "Markdown & Code Formatting",
    description:
      "Clean typography, structured tables, syntax-highlighted code blocks, and one-click copy built right into every reply.",
    icon: FileCode,
    accent: "text-emerald-300",
  },
] as const;

export function FeaturesSection() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="relative z-10 mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.2em] text-emerald-300 uppercase">
          Capabilities
        </p>
        <h2
          id="features-heading"
          className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl"
        >
          Built to think fast and sound human.
        </h2>
        <p className="mt-3 text-base text-zinc-300">
          Everything you need from a modern AI workspace, wrapped in a calm,
          responsive interface.
        </p>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <article
              key={feature.title}
              className="kaya-glass group rounded-2xl p-6 transition-all duration-300 hover:border-emerald-400/30 hover:bg-white/[0.05]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                <Icon
                  className={`h-5 w-5 ${feature.accent}`}
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-4 text-base font-semibold text-white">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                {feature.description}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
