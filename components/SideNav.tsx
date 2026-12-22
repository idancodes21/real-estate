"use client";

import {
  LayoutGrid,
  Building2,
  UserCheck,
  Star,
  MessageSquare,
  User,
  LogOut,
  Loader2,
} from "lucide-react";
import { ComponentType, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { signOut } from "next-auth/react";

interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
}

const homeNav: NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutGrid },
  { label: "Property", href: "/property", icon: Building2 },
  { label: "Agent", href: "/agent", icon: UserCheck },
  { label: "Review", href: "/review", icon: Star },
  { label: "Message", href: "/message", icon: MessageSquare },
  { label: "My Profile", href: "/profile", icon: User },
];

const SideNav = () => {
  const pathname = usePathname();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);

    try {
      await signOut({ callbackUrl: "/auth/login" });
    } catch {
      setIsSigningOut(false); 
    }
  }

  return (
    <aside className="flex h-full w-full flex-col border-r border-sidebar-border bg-sidebar p-4">
      <nav className="mt-6 flex flex-col gap-2">
        {homeNav.map((item) => {
          const isActive = pathname === item.href;
          const IconComponent = item.icon;

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 font-medium transition-colors ${
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-md shadow-sidebar-primary/20"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-foreground"
              }`}
            >
              <IconComponent className="size-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* mt-auto pushes this block to the bottom of the sidebar */}
      <div className="mt-auto border-t border-sidebar-border pt-4">
        <button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 font-medium text-sidebar-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSigningOut ? (
            <Loader2 className="size-5 animate-spin" />
          ) : (
            <LogOut className="size-5" />
          )}
          <span>{isSigningOut ? "Signing out..." : "Log out"}</span>
        </button>
      </div>
    </aside>
  );
};

export default SideNav;