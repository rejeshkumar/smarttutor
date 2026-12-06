import type { ReactNode } from "react";
import { AppHeader } from "@/components/layout/AppHeader";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AppHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10">{children}</main>
    </>
  );
}
