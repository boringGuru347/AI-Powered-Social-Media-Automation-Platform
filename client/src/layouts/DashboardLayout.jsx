import { Outlet } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-muted/30">
      <Navbar />

      <div className="flex h-[calc(100vh-4rem)]">
        <Sidebar />

        <main className="flex-1 p-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
