import { NavLink } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LayoutDashboard, FileText, SquarePen, Plug, Sparkles, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { logout } from "@/services/authService";
import { toast } from "sonner";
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
    name: "Brand Thread",
    path: "/brand-thread",
    icon: Sparkles,
  },
  {
    name: "Integrations",
    path: "/integrations",
    icon: Plug,
  },
];

export default function Sidebar() {
  const { user, saveAuth } = useAuth();
  const navigate = useNavigate();
  async function handleLogout() {
    let sessionExpired = false;

    try {
      await logout();
    } catch (error) {
      if (error.response && error.response.status === 401) {
        sessionExpired = true;
      }
      console.error(error);
    }

    saveAuth(null, null);
    navigate("/");

    if (sessionExpired) {
      toast.error("Please log in again.");
    } else {
      toast.success("Logged out successfully.");
    }
  }
  return (
    <aside className="sticky top-0 flex h-screen w-64 flex-col bg-background">
      {/* Profile */}
      {/* User Profile */}
      <div className="p-4">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-xl border bg-muted/40 p-3 text-left transition-colors hover:bg-muted">
            <Avatar className="h-11 w-11">
              <AvatarImage src={user?.avatar} alt={user?.name} />

              <AvatarFallback>
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {user?.name || "User"}
              </p>

              <p className="truncate text-xs text-muted-foreground">
                {user?.email || ""}
              </p>
            </div>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-4 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Workspace
        </p>

        <nav className="space-y-2">
          {links.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink key={link.path} to={link.path}>
                {({ isActive }) => (
                  <Button
                    variant="ghost"
                    className={`group h-12 w-full justify-start gap-3 rounded-xl px-3 text-sm transition-all duration-200 ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-md hover:bg-primary"
                        : "text-foreground/85 hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 transition-transform duration-200 ${
                        isActive ? "" : "group-hover:scale-110"
                      }`}
                    />

                    <span className="font-medium">{link.name}</span>
                  </Button>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Logout Button */}
      <div className="p-4">
        <Button
          variant="ghost"
          onClick={handleLogout}
          className="h-12 w-full justify-start gap-3 rounded-xl px-3 text-sm text-foreground/85 hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-5 w-5" />
          <span className="font-medium">Logout</span>
        </Button>
      </div>
    </aside>
  );
}
