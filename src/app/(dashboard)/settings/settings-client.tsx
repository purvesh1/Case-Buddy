"use client";

import { useState } from "react";
import { Camera, Shield, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { updateProfile } from "@/server/actions/profile";
import type { User } from "@/types";

const tabs = ["Account", "Hardware", "Privacy", "Billing"] as const;
type Tab = (typeof tabs)[number];

export function SettingsClient({ user }: { user: User }) {
  const [activeTab, setActiveTab] = useState<Tab>("Account");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  async function handleSave(formData: FormData) {
    setSaving(true);
    setMessage(null);
    const result = await updateProfile(formData);
    if (result?.error) {
      setMessage(result.error);
    } else {
      setMessage("Settings saved");
    }
    setSaving(false);
  }

  return (
    <div className="mx-auto max-w-2xl px-6 lg:px-10 py-10 space-y-8">
      {/* Header */}
      <div className="space-y-1 animate-in-up">
        <h1 className="heading-serif text-[28px] font-light tracking-tight">
          Settings
        </h1>
        <p className="text-[13px] text-muted-foreground/50">
          Manage your account and preferences.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 animate-in-up delay-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-3 py-1.5 text-[12px] font-medium rounded-md transition-all duration-200",
              activeTab === tab
                ? "text-foreground bg-surface-high"
                : "text-muted-foreground/50 hover:text-muted-foreground"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <form action={handleSave} className="space-y-6 animate-in-up delay-2">
        {activeTab === "Account" && (
          <>
            <div className="flex items-center gap-4 rounded-xl bg-surface-low/50 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sage/10 text-sage text-[14px] font-semibold">
                {initials}
              </div>
              <div className="flex-1">
                <h3 className="text-[14px] font-medium">{user.name}</h3>
                <p className="text-[11px] text-muted-foreground/50">
                  {user.email}
                </p>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-sage bg-sage-muted rounded-md px-2 py-0.5">
                {user.plan === "pro" ? "Pro" : "Free"}
              </span>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground/50">
                  Display Name
                </label>
                <input
                  name="displayName"
                  defaultValue={user.name}
                  className="w-full rounded-lg bg-surface-high/40 px-3.5 py-2.5 text-[13px] focus:outline-none focus:ring-1 focus:ring-sage/30 transition-all duration-200"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground/50">
                  Work Email
                </label>
                <input
                  defaultValue={user.email}
                  disabled
                  className="w-full rounded-lg bg-surface-high/40 px-3.5 py-2.5 text-[13px] text-muted-foreground/50 cursor-not-allowed"
                />
              </div>
            </div>
          </>
        )}

        {activeTab === "Hardware" && (
          <div className="rounded-xl bg-surface-low/50 p-6 text-center space-y-2">
            <Camera className="h-5 w-5 text-muted-foreground/30 mx-auto" />
            <p className="text-[13px] text-muted-foreground/50">
              Hardware configuration will be available with voice interviews in a future update.
            </p>
          </div>
        )}

        {activeTab === "Privacy" && (
          <div className="rounded-xl bg-surface-low/50 p-6 text-center space-y-2">
            <Shield className="h-5 w-5 text-muted-foreground/30 mx-auto" />
            <p className="text-[13px] text-muted-foreground/50">
              Privacy controls will be available in a future update.
            </p>
          </div>
        )}

        {activeTab === "Billing" && (
          <div className="rounded-xl bg-surface-low/50 p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-[14px] font-medium">
                  {user.plan === "pro" ? "Pro Plan" : "Free Plan"}
                </h3>
                <p className="text-[11px] text-muted-foreground/50 mt-0.5">
                  {user.plan === "pro"
                    ? "Unlimited sessions, priority synthesis, full analytics"
                    : "Limited sessions per month"}
                </p>
              </div>
              {user.plan === "pro" && (
                <div className="text-right">
                  <p className="heading-serif text-[24px] font-light">$29</p>
                  <p className="text-[10px] text-muted-foreground/40">/month</p>
                </div>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground/40">
              Payment management coming soon.
            </p>
          </div>
        )}

        {/* Save */}
        <div className="flex items-center justify-end gap-3 pt-4">
          {message && (
            <span
              className={cn(
                "text-[12px]",
                message === "Settings saved"
                  ? "text-sage"
                  : "text-destructive"
              )}
            >
              {message}
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="group flex items-center gap-1.5 gradient-primary text-white rounded-lg px-4 py-2 text-[12px] font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Changes"}
            {!saving && (
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
