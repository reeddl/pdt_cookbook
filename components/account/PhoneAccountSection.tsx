import Link from "next/link";
import type { UserRole } from "@prisma/client";
import { signOut } from "@/auth";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { SubmitButton } from "@/components/ui/submit-button";
import { isStaff } from "@/lib/authz";

/**
 * On phones the header menu is gone (the bottom tab bar replaces it), so the
 * account items that lived there — staff dashboard, theme and sign out — sit
 * at the bottom of your own profile, under the Me tab. Hidden from `sm` up,
 * where the header still shows them.
 */
export function PhoneAccountSection({ role }: { role: UserRole | undefined }) {
  return (
    <section className="mt-10 border-t border-separator-border pt-6 sm:hidden" aria-labelledby="account-heading">
      <h2 id="account-heading" className="mb-2 text-title-3-semibold text-text-primary">
        Account
      </h2>
      <div className="divide-y divide-separator-border">
        {isStaff(role) && (
          <Link
            href="/admin"
            className="flex min-h-11 items-center text-body-regular text-text-primary"
          >
            {role === "ADMIN" ? "Admin" : "Moderation"}
          </Link>
        )}
        <div className="flex min-h-11 items-center justify-between gap-3 py-1">
          <span className="text-body-regular text-text-primary">Theme</span>
          <ThemeToggle appearance="segmented" size="small" />
        </div>
        <form
          className="pt-3"
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/login" });
          }}
        >
          <SubmitButton variant="secondary" className="h-11 w-full" pendingLabel="Signing out…">
            Sign out
          </SubmitButton>
        </form>
      </div>
    </section>
  );
}
