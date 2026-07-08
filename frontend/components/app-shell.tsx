"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LibraryBig,
  LogOut,
  Menu,
  PieChart,
  School,
  ShieldCheck,
  Sparkles,
  TableProperties,
  Users
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/students", label: "Students", icon: Users },
  { href: "/courses", label: "Courses", icon: LibraryBig },
  { href: "/seat-matrix", label: "Seat Matrix", icon: TableProperties },
  { href: "/applications", label: "Applications", icon: ClipboardList },
  { href: "/allocation", label: "Allocation", icon: ShieldCheck },
  { href: "/reports", label: "Reports", icon: PieChart },
  { href: "/ai-assistant", label: "AI Assistant", icon: Bot }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r bg-white lg:block">
        <div className="flex h-full flex-col">
          <div className="flex h-20 items-center gap-3 border-b px-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <School className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase text-primary">Northbridge</p>
              <h1 className="text-base font-bold">Admissions Office</h1>
            </div>
          </div>
          <nav className="flex-1 space-y-1 px-4 py-5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                    active ? "bg-primary text-primary-foreground" : "text-slate-600 hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="border-t p-4">
            <div className="rounded-lg bg-muted p-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Sparkles className="h-4 w-4 text-amber-600" />
                GPT-4.1 Reporting
              </div>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Admission insights are generated from sanitized allocation summaries.
              </p>
            </div>
          </div>
        </div>
      </aside>
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b bg-background/90 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open navigation">
              <Menu className="h-5 w-5" />
            </Button>
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">2026 Admission Cycle</p>
              <h2 className="text-lg font-bold md:text-xl">Course Allocation Command Center</h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right md:block">
              <p className="text-sm font-semibold">Dr. Kavya Menon</p>
              <p className="text-xs text-muted-foreground">Admission Officer</p>
            </div>
            <Button variant="outline" size="icon" aria-label="Sign out">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>
        <main className="px-4 py-6 md:px-8">{children}</main>
      </div>
    </div>
  );
}
