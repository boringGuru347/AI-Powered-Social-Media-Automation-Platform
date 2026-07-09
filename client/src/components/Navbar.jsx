import { Button } from "@/components/ui/button";
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const { saveToken } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    saveToken(null);
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur">
      <div className="flex h-16 items-center px-8">
        {/* Left */}
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Dashboard
          </h1>

          <p className="text-sm text-muted-foreground">
            Manage your social media content
          </p>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Right */}
        <div className="flex items-center gap-4">
          <Separator
            orientation="vertical"
            className="h-8"
          />

          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarFallback>U</AvatarFallback>
            </Avatar>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">
                Welcome back
              </p>

              <p className="text-xs text-muted-foreground">
                AI Social Publisher
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={handleLogout}
          >
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}