
import { NavLink } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  LayoutDashboard,
  FileText,
  SquarePen,
  Plug,
  LogOut,
  Sparkles,
} from "lucide-react";

const links = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Posts",
    path: "/posts",
    icon: FileText,
  },
  {
    name: "Create Post",
    path: "/create-post",
    icon: SquarePen,
  },
  {
    name: "Integrations",
    path: "/integrations",
    icon: Plug,
  },
];

export default function Sidebar() {
  return (
    <aside className="flex h-full w-72 flex-col border-r bg-background">
      {/* Brand */}
      <div className="px-6 py-8">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border bg-primary text-primary-foreground shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>

          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Social Publisher
            </h2>

            <p className="text-sm text-muted-foreground">
              AI Automation Platform
            </p>
          </div>
        </div>
      </div>

      <Separator />

      {/* Navigation */}
      <div className="flex-1 px-4 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Navigation
        </p>

        <nav className="space-y-2">
          {links.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink key={link.path} to={link.path}>
                {({ isActive }) => (
                  <Button
                    variant="ghost"
                    className={`h-11 w-full justify-start gap-3 rounded-xl transition-all duration-200 ${
                      isActive
                        ? "bg-muted font-medium text-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />

                    <span>{link.name}</span>
                  </Button>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <Separator />

      {/* Footer */}
      <div className="p-4">
        <div className="mb-4 rounded-xl border bg-muted/40 p-4">
          <p className="text-sm font-medium">
            AI Social Publisher
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            Manage, schedule and automate all your social media posts from one dashboard.
          </p>
        </div>

        <Button
          variant="ghost"
          className="h-11 w-full justify-start gap-3 rounded-xl text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </aside>
  );
}

