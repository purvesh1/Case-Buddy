"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Bell, Sun, Moon, LogOut, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "@/server/actions/auth";
import type { User } from "@/types";

const navLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/library", label: "Library" },
  { href: "/settings", label: "Settings" },
];

export function Header({ user }: { user: User | null }) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "??";

  return (
    <header className="glass sticky top-0 z-50 border-b border-border/50">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center px-6 lg:px-10">
        {/* Left: Wordmark + Nav */}
        <div className="flex items-center gap-10">
          <Link href="/library" className="flex items-baseline gap-1.5">
            <span className="heading-serif text-[17px] font-medium tracking-tight">
              Case Buddy
            </span>
            <span className="text-[9px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
              beta
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3 py-1.5 text-[13px] font-medium rounded-lg transition-all duration-200",
                  pathname?.startsWith(link.href)
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {link.label}
                {pathname?.startsWith(link.href) && (
                  <span className="block h-[1.5px] mt-0.5 rounded-full gradient-primary" />
                )}
              </Link>
            ))}
          </nav>
        </div>

        {/* Spacer — search coming in a future release */}
        <div className="flex-1" />

        {/* Right: Actions */}
        <div className="flex items-center gap-0.5 ml-auto">
          <button
            className="relative p-2 rounded-lg text-muted-foreground hover:text-foreground transition-colors duration-200 hidden sm:block"
            aria-label="Notifications"
            title="Coming soon"
          >
            <Bell className="h-[15px] w-[15px]" />
          </button>

          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground transition-colors duration-200"
            aria-label="Toggle theme"
          >
            <Sun className="h-[15px] w-[15px] hidden dark:block" />
            <Moon className="h-[15px] w-[15px] block dark:hidden" />
          </button>

          <form action={signOut} className="hidden sm:block">
            <button
              type="submit"
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground transition-colors duration-200"
              aria-label="Sign out"
            >
              <LogOut className="h-[15px] w-[15px]" />
            </button>
          </form>

          <div className="ml-3 hidden sm:flex h-7 w-7 items-center justify-center rounded-full bg-sage/10 text-sage text-[11px] font-semibold">
            {initials}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground transition-colors duration-200 md:hidden"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile nav dropdown */}
      {mobileMenuOpen && (
        <nav className="md:hidden border-t border-border/30 bg-background px-6 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "block px-3 py-2 text-[13px] font-medium rounded-lg transition-colors",
                pathname?.startsWith(link.href)
                  ? "text-foreground bg-surface-high/50"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
          <form action={signOut}>
            <button
              type="submit"
              className="w-full text-left px-3 py-2 text-[13px] font-medium text-muted-foreground hover:text-foreground rounded-lg transition-colors"
            >
              Sign out
            </button>
          </form>
        </nav>
      )}
    </header>
  );
}
