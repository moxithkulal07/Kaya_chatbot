import Link from "next/link";
import { KayaLogo } from "./Navbar";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/[0.07] bg-[#030406]/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <Link href="/" aria-label="KAYA Home">
          <KayaLogo />
        </Link>
        <p className="text-center text-xs text-zinc-400 sm:text-right">
          &copy; {new Date().getFullYear()} KAYA AI. Built as an independent
          multi-provider AI assistant.
        </p>
      </div>
    </footer>
  );
}
