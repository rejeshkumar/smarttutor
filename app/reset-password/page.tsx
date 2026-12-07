import { ResetPasswordForm } from "./ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-6 py-16">
      <h1 className="text-2xl font-bold">Choose a new password</h1>
      <p className="text-sm text-slate-600">Use at least 8 characters. You&apos;ll stay signed in on this device.</p>
      <ResetPasswordForm />
    </main>
  );
}
