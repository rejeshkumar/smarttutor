import Link from "next/link";
import { ProfileMenu, type ClassPreview } from "./ProfileMenu";

export function AppHeader({
  studentName,
  showAdmin,
  showParent = true,
  wide = false,
  classPreview,
}: {
  studentName?: string;
  showAdmin?: boolean;
  /** False for a child's own login, which has no Parent view. */
  showParent?: boolean;
  /** Match the wider lesson reading layout. */
  wide?: boolean;
  /** Admin only: which class the dashboard shows, to switch it from the menu. */
  classPreview?: ClassPreview;
}) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div
        className={`mx-auto flex items-center justify-between gap-4 px-4 py-3 sm:px-6 ${wide ? "max-w-7xl" : "max-w-5xl"}`}
      >
        <Link href="/dashboard" className="font-bold text-brand-700">
          SmartTutor
        </Link>
        <ProfileMenu
          studentName={studentName}
          showParent={showParent}
          showAdmin={Boolean(showAdmin)}
          classPreview={classPreview}
        />
      </div>
    </header>
  );
}
