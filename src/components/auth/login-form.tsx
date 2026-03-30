"use client";

import { useState } from "react";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Ticket } from "lucide-react";
import { signIn, signUp, signInWithOAuth } from "@/server/actions/auth";

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const requireInviteCode =
    process.env.NEXT_PUBLIC_REQUIRE_INVITE_CODE === "true";

  async function handleSubmit(formData: FormData) {
    setError(null);
    setLoading(true);

    try {
      const result = isSignUp
        ? await signUp(formData)
        : await signIn(formData);

      if (result?.error) {
        setError(result.error);
      }
    } catch {
      // redirect throws — this is expected on success
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex w-full min-h-screen">
      {/* Left: Editorial panel */}
      <div className="hidden lg:flex lg:w-[55%] relative bg-surface-low overflow-hidden grain">
        <div className="absolute inset-0 bg-gradient-to-br from-sage/5 via-transparent to-warm/5" />
        <div className="relative z-10 flex flex-col justify-between p-14 xl:p-20 w-full">
          <div>
            <span className="heading-serif text-lg font-medium tracking-tight">
              Case Buddy
            </span>
          </div>
          <div className="max-w-lg">
            <h1 className="heading-serif text-[clamp(2.5rem,5vw,4rem)] font-light leading-[1.08] tracking-tight">
              Precision in
              <br />
              <span className="italic text-sage">every brief.</span>
            </h1>
            <p className="mt-8 text-[15px] leading-relaxed text-muted-foreground max-w-sm">
              Consulting interview preparation, refined. Practice with AI that
              thinks like an MBB partner.
            </p>
          </div>
          <div className="flex items-center gap-6 text-[11px] text-muted-foreground/60 tracking-wider uppercase">
            <span>McKinsey</span>
            <span className="h-px w-4 bg-muted-foreground/20" />
            <span>BCG</span>
            <span className="h-px w-4 bg-muted-foreground/20" />
            <span>Bain</span>
            <span className="h-px w-4 bg-muted-foreground/20" />
            <span>Deloitte</span>
          </div>
        </div>
        <div className="absolute right-0 top-[15%] bottom-[15%] w-px bg-gradient-to-b from-transparent via-sage/20 to-transparent" />
      </div>

      {/* Right: Login form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[340px] animate-in-up">
          <div className="lg:hidden mb-12 text-center">
            <span className="heading-serif text-xl font-medium tracking-tight">
              Case Buddy
            </span>
          </div>

          <div className="space-y-1">
            <h2 className="heading-serif text-[28px] font-light tracking-tight">
              {isSignUp ? "Create account" : "Welcome back"}
            </h2>
            <p className="text-[13px] text-muted-foreground">
              {isSignUp
                ? "Sign up to start practicing."
                : "Sign in to continue your preparation."}
            </p>
          </div>

          {error && (
            <div className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-[12px] text-destructive">
              {error}
            </div>
          )}

          <form action={handleSubmit} className="mt-10 space-y-5">
            {/* Email */}
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[14px] w-[14px] text-muted-foreground/50" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@firm.com"
                  className="w-full rounded-lg bg-surface-high/60 pl-10 pr-4 py-3 text-[14px] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-sage/40 transition-all duration-200"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground"
                >
                  Password
                </label>
                {!isSignUp && (
                  <button
                    type="button"
                    className="text-[11px] text-sage hover:underline"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[14px] w-[14px] text-muted-foreground/50" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder={
                    isSignUp ? "Create a password" : "Enter your password"
                  }
                  className="w-full rounded-lg bg-surface-high/60 pl-10 pr-10 py-3 text-[14px] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-sage/40 transition-all duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/40 hover:text-muted-foreground transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-[14px] w-[14px]" />
                  ) : (
                    <Eye className="h-[14px] w-[14px]" />
                  )}
                </button>
              </div>
            </div>

            {/* Invite Code (sign up only, when required) */}
            {isSignUp && requireInviteCode && (
              <div className="space-y-2">
                <label
                  htmlFor="inviteCode"
                  className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground"
                >
                  Invite Code
                </label>
                <div className="relative">
                  <Ticket className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[14px] w-[14px] text-muted-foreground/50" />
                  <input
                    id="inviteCode"
                    name="inviteCode"
                    type="text"
                    required
                    placeholder="Enter your invite code"
                    className="w-full rounded-lg bg-surface-high/60 pl-10 pr-4 py-3 text-[14px] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-sage/40 transition-all duration-200"
                  />
                </div>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="group w-full flex items-center justify-center gap-2 gradient-primary text-white rounded-lg py-3 text-[14px] font-medium hover:opacity-90 transition-all duration-200 mt-2 disabled:opacity-50"
            >
              {loading
                ? "Loading..."
                : isSignUp
                ? "Create Account"
                : "Enter Dashboard"}
              {!loading && (
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              )}
            </button>
          </form>

          {/* OAuth */}
          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-border/50" />
              <span className="text-[10px] text-muted-foreground/40 uppercase tracking-wider">
                or
              </span>
              <div className="h-px flex-1 bg-border/50" />
            </div>
            <form action={async () => { await signInWithOAuth("google"); }}>
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-surface-high/60 py-3 text-[13px] font-medium text-foreground hover:bg-surface-high transition-colors duration-200"
              >
                Continue with Google
              </button>
            </form>
          </div>

          <p className="mt-8 text-center text-[12px] text-muted-foreground/60">
            {isSignUp ? "Already have an account? " : "Don't have an account? "}
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError(null);
              }}
              className="text-sage hover:underline font-medium"
            >
              {isSignUp ? "Sign in" : "Sign up"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
