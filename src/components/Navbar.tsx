import Link from "next/link";
import Mascot from "./Mascot";
import { isAuthenticated } from "@/lib/auth-server";
import { logoutAction } from "@/app/login/actions";

export default async function Navbar() {
  const authed = await isAuthenticated();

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
          <Link href="/search" className="text-parchment/80 hover:text-tentacle-light transition-colors">
            Search
          </Link>
          {authed ? (
            <>
              <Link
                href="/recipes/new"
                className="rounded-full bg-tentacle px-4 py-2 text-void-deep hover:bg-tentacle-light transition-colors"
              >
                + New recipe
              </Link>
              <form action={logoutAction}>
                <button type="submit" className="text-parchment/50 hover:text-parchment/80 transition-colors">
                  Log out
                </button>
              </form>
            </>
          ) : (
            <Link href="/login" className="text-parchment/50 hover:text-parchment/80 transition-colors">
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
