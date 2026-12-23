"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GALLERY_ENABLED } from "@/lib/features";
import { createBrowserClient } from "@supabase/ssr";

const tabs = [
  { label: "Blog", href: "/admin/blog" },
  { label: "Vereinsdaten", href: "/admin/vereinsdaten" },
  ...(GALLERY_ENABLED ? [{ label: "Gallerie", href: "/admin/gallerie" }] : []),
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const handleLogout = async () => {
    await fetch("/api/auth/signout", { method: "POST" });
    window.location.href = "/login";
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12">
      {/* Header */}
      <div className="mb-6 sm:mb-8 space-y-4 sm:space-y-0 sm:flex sm:items-center sm:justify-between">
        <h1 className="text-2xl sm:text-3xl font-bold">Blog Admin</h1>
        <button
          onClick={handleLogout}
          className="bg-gray-200 text-gray-700 px-4 py-2.5 rounded-md hover:bg-gray-300 transition-colors text-sm"
        >
          Abmelden
        </button>
      </div>

      {/* Tabs */}
      <nav className="flex gap-1 border-b border-gray-200 mb-8 overflow-x-auto">
        {tabs.map((tab) => {
          const active = pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
                active
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      {children}
    </div>
  );
}
