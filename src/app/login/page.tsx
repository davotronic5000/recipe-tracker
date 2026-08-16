import Mascot from "@/components/Mascot";
import LoginForm from "@/components/LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;

  return (
    <div className="max-w-sm mx-auto flex flex-col items-center gap-6 text-center">
      <Mascot className="h-16 w-16" />
      <div>
        <h1 className="font-display text-3xl font-extrabold">Only the summoner may enter</h1>
        <p className="mt-2 text-parchment/70 text-sm">
          Browsing the tome is open to all — but writing new pages requires the password.
        </p>
      </div>
      <LoginForm next={next ?? "/"} />
    </div>
  );
}
