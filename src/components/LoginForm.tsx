"use client";

import { useState, useTransition } from "react";
import { loginAction } from "@/app/login/actions";

export default function LoginForm({ next }: { next: string }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await loginAction(password, next);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="parchment-card p-6 flex flex-col gap-4 w-full">
      <label className="flex flex-col gap-1.5 text-left">
        <span className="text-sm font-semibold text-ink/70">Admin password</span>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
          className="bg-white/60 border border-ink/15 rounded-md p-2 outline-none focus:border-tentacle"
        />
      </label>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <button
        type="submit"
        disabled={pending || !password}
        className="rounded-full bg-tentacle px-6 py-2.5 font-display font-bold text-void-deep hover:bg-tentacle-light transition-colors disabled:opacity-50"
      >
        {pending ? "Entering the void…" : "Enter"}
      </button>
    </form>
  );
}
