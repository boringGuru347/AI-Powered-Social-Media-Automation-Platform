import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDashboardStats } from "@/services/dashboardService";
import {
  FileText,
  CalendarClock,
  CheckCircle2,
  CircleX,
  FilePen,
  Plug,
} from "lucide-react";
import { toast } from "sonner";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ?? fallback;

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (error) {
        toast.error(getErrorMessage(error, "Failed to load dashboard."));
        console.error(error);
      }
    }

    fetchStats();
  }, []);

  if (!stats) {
    return (
      <div className="flex h-40 items-center justify-center text-muted-foreground">
        Loading dashboard...
      </div>
    );
  }

  const cards = [
    {
      title: "Total Posts",
      value: stats.totalPosts,
      description: "All created posts",
      icon: FileText,
    },
    {
      title: "Scheduled",
      value: stats.scheduled,
      description: "Waiting to publish",
      icon: CalendarClock,
    },
    {
      title: "Published",
      value: stats.published,
      description: "Successfully published",
      icon: CheckCircle2,
    },
    {
      title: "Failed",
      value: stats.failed,
      description: "Publishing failures",
      icon: CircleX,
    },
    {
      title: "Drafts",
      value: stats.draft,
      description: "Saved drafts",
      icon: FilePen,
    },
    {
      title: "Integrations",
      value: stats.connectedIntegrations,
      description: "Connected platforms",
      icon: Plug,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Dashboard
        </h1>

        <p className="mt-2 text-muted-foreground">
          Monitor your content pipeline, publishing status and connected
          integrations.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <Card
              key={card.title}
              className="transition-all duration-200 hover:-translate-y-1 hover:border-primary/40"
            >
              <CardHeader className="flex flex-row items-start justify-between pb-4">
                <div>
                  <CardTitle className="text-base">
                    {card.title}
                  </CardTitle>

                  <CardDescription className="mt-1">
                    {card.description}
                  </CardDescription>
                </div>

                <div className="rounded-xl bg-primary/10 p-3">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
              </CardHeader>

              <CardContent>
                <div className="flex items-end justify-between">
                  <p className="text-4xl font-bold tracking-tight">
                    {card.value}
                  </p>

                  <span className="text-xs text-muted-foreground">
                    Overview
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}