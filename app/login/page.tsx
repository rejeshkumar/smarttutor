import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
import Link from "next/link";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-6 py-16">
      <h1 className="text-2xl font-bold">Welcome to SmartTutor</h1>
      <p className="text-sm text-slate-600">
        Parents and guardians create the account, then add a profile for each child.
      </p>
      <Suspense fallback={<LoginForm />}>
        <LoginFormWithNext searchParams={searchParams} />
      </Suspense>
      <p className="text-xs text-slate-500">
        By creating an account you agree to our{" "}
        <Link href="/terms" className="underline">Terms of Use</Link> and{" "}
        <Link href="/privacy" className="underline">Privacy Policy</Link>.
      </p>
    </main>
  );
}

async function LoginFormWithNext({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { next, error } = await searchParams;
  return (
    <>
      {error === "confirm" && (
        <p role="alert" className="text-sm text-red-700">
          We couldn&apos;t finish signing you in from that link. If you were confirming your email, it is
          most likely confirmed already, so sign in below with your email and password.
        </p>
      )}
      {error === "reset" && (
        <p role="alert" className="text-sm text-red-700">
          That password reset link didn&apos;t work or has expired. Choose &quot;Forgot your password?&quot; to get a
          new one, and open it on the same device and browser.
        </p>
      )}
      <LoginForm next={typeof next === "string" ? next : undefined} />
    </>
  );
}
