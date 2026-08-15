import Link from "next/link";
import Mascot from "./Mascot";

export default function Navbar() {
  return (
    <header className="w-full border-b border-white/10 bg-void-deep/60 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <Mascot className="h-10 w-10 transition-transform group-hover:rotate-6" />
          <span className="font-display text-2xl font-bold text-parchment tracking-wide">
            Omnomnomicon
          </span>
        </Link>
        <nav className="flex items-center gap-5 text-sm font-semibold">
          <Link href="/" className="text-parchment/80 hover:text-tentacle-light transition-colors">
            Recipes
          </Link>
          <Link
            href="/recipes/new"
            className="rounded-full bg-tentacle px-4 py-2 text-void-deep hover:bg-tentacle-light transition-colors"
          >
            + New recipe
          </Link>
        </nav>
      </div>
    </header>
  );
}
