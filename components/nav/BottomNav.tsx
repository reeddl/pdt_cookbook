"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  RiAddCircleFill,
  RiAddCircleLine,
  RiBookOpenFill,
  RiBookOpenLine,
  RiHeartFill,
  RiHeartLine,
  RiUser3Fill,
  RiUser3Line,
} from "@remixicon/react";
import { cn } from "@/lib/cn";

const SUBMIT_PATH = "/recipes/submit";

interface Tab {
  href: string;
  label: string;
  Icon: typeof RiBookOpenLine;
  ActiveIcon: typeof RiBookOpenLine;
  isActive: (pathname: string) => boolean;
}

const TABS: Tab[] = [
  {
    href: "/recipes",
    label: "Recipes",
    Icon: RiBookOpenLine,
    ActiveIcon: RiBookOpenFill,
    // A recipe page counts as Recipes; the submit page has its own tab.
    isActive: (p) => (p === "/recipes" || p.startsWith("/recipes/")) && !p.startsWith(SUBMIT_PATH),
  },
  {
    href: SUBMIT_PATH,
    label: "Add",
    Icon: RiAddCircleLine,
    ActiveIcon: RiAddCircleFill,
    isActive: (p) => p.startsWith(SUBMIT_PATH),
  },
  {
    href: "/likes",
    label: "Liked",
    Icon: RiHeartLine,
    ActiveIcon: RiHeartFill,
    isActive: (p) => p === "/likes",
  },
  {
    href: "/profile",
    label: "Me",
    Icon: RiUser3Line,
    ActiveIcon: RiUser3Fill,
    // Only your own profile; another member's profile lights up no tab.
    isActive: (p) => p === "/profile",
  },
];

/**
 * Phone-only tab bar pinned to the bottom of the screen, where a thumb can
 * reach it. It replaces the two header menus on phones; from `sm` up the
 * sidebar and header links are shown instead and this bar is hidden.
 */
export function BottomNav() {
  const pathname = usePathname() ?? "";

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-separator-border bg-background-primary-default pb-[env(safe-area-inset-bottom)] sm:hidden"
    >
      <ul className="grid grid-cols-4">
        {TABS.map(({ href, label, Icon, ActiveIcon, isActive }) => {
          const active = isActive(pathname);
          const TabIcon = active ? ActiveIcon : Icon;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-0.5 text-caption-1-semibold transition-colors",
                  active ? "text-button-ghost-foreground" : "text-text-secondary hover:text-text-primary"
                )}
              >
                <TabIcon className="size-6" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
