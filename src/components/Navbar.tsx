"use client";

import { ArrowRight, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import React, { useState, useTransition } from "react";
import Link from "next/link";
import BrandLogo from "./BrandLogo";
import { ModeToggle } from "./ModeToggle";
import { signOutAction } from "@/app/actions/auth";
import { authClient } from "@/lib/auth-client";

type NavbarProps = {
  isAuthenticated?: boolean;
  dashboardHref?: string;
};

function Navbar({
  isAuthenticated: isAuthenticatedProp,
  dashboardHref = "/teacher/dashboard",
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { data: session, isPending: isSessionLoading } =
    authClient.useSession();

  const isAuthenticated = isAuthenticatedProp ?? Boolean(session?.user);

  const handleLogout = () => {
    setMobileMenuOpen(false);
    startTransition(async () => {
      await signOutAction();
    });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <BrandLogo />

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <Link
            href="#features"
            className="hover:text-foreground transition-colors"
          >
            Features
          </Link>
          <Link
            href="#how-it-works"
            className="hover:text-foreground transition-colors"
          >
            How It Works
          </Link>
          <Link
            href="#curriculum"
            className="hover:text-foreground transition-colors"
          >
            Eswatini Grading
          </Link>
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-3">
          <ModeToggle />

          {!isSessionLoading && isAuthenticated ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-95 transition-opacity"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isPending}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                {isPending ? "Logging out..." : "Log out"}
              </button>
            </>
          ) : !isSessionLoading ? (
            <>
              <Link
                href="/login"
                className="px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-95 transition-opacity"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          ) : null}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <ModeToggle />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-foreground"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-card px-4 py-4 space-y-3 shadow-lg">
          <Link
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-foreground"
          >
            Features
          </Link>
          <Link
            href="#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-foreground"
          >
            How It Works
          </Link>
          <Link
            href="#curriculum"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-foreground"
          >
            Eswatini Grading
          </Link>

          <div className="pt-2 border-t border-border flex flex-col gap-2">
            {!isSessionLoading && isAuthenticated ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-primary py-2 text-sm font-semibold text-primary-foreground"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isPending}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-background py-2 text-sm font-medium text-destructive hover:bg-muted transition-colors disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" />
                  {isPending ? "Logging out..." : "Log out"}
                </button>
              </>
            ) : !isSessionLoading ? (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center rounded-md border border-border bg-background py-2 text-sm font-medium"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center rounded-md bg-primary py-2 text-sm font-semibold text-primary-foreground"
                >
                  Get Started
                </Link>
              </>
            ) : null}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
