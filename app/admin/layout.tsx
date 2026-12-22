import { type ReactNode, Suspense } from "react";
import { AdminTabs, Tabs } from "@/components/admin/AdminTabs";
import { AppHeader } from "@/components/layout/AppHeader";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AppHeader />
      <main className="dense-text mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10">
        <Suspense fallback={<Tabs />}>
          <AdminTabs />
        </Suspense>
        {children}
      </main>
    </>
  );
}
