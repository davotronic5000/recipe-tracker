"use client";

import { useRef, useState } from "react";
import Image from "next/image";

export default function ImageUploader({
  value,
  onChange,
  folder,
  label,
  className = "h-40 w-full",
}: {
  value?: string;
  onChange: (url: string | undefined) => void;
  folder: string;
  label: string;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setBusy(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      onChange(data.url);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`relative ${className} rounded-xl border-2 border-dashed border-void-light/40 bg-void-light/10 overflow-hidden flex items-center justify-center`}>
      {value ? (
        <>
          <Image src={value} alt={label} fill className="object-cover" sizes="400px" />
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="absolute top-2 right-2 rounded-full bg-void-deep/80 px-2 py-1 text-xs text-parchment hover:bg-red-900"
          >
            Remove
          </button>
        </>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="flex flex-col items-center gap-1 text-parchment/60 text-sm p-4"
        >
          <span className="text-2xl">🖼️</span>
          {busy ? "Uploading…" : label}
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
      {error && <p className="absolute bottom-1 left-1 right-1 text-center text-xs text-red-300">{error}</p>}
    </div>
  );
}
