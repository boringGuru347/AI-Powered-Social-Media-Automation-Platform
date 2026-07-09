import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getDashboardStats } from "@/services/dashboardService";
import {
  FileText,
  CalendarClock,
  CheckCircle2,
  CircleX,
  FilePen,
  Plug,
} from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error(error);
      }
    }

    fetchStats();
  }, []);

  if (!stats) {
    return <div>Loading...</div>;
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
      {/* Hero */}
      <div className="flex flex-col gap-3">
        <Badge className="w-fit" variant="secondary">
          Dashboard
        </Badge>

        <div>
          <h1 className="text-4xl font-bold tracking-tight">
            Welcome back
          </h1>

          <p className="mt-2 text-muted-foreground">
            Monitor your publishing activity, track scheduled posts,
            and manage your connected social platforms.
          </p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <Card
              key={card.title}
              className="transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div>
                  <CardTitle className="text-base">
                    {card.title}
                  </CardTitle>

                  <CardDescription className="mt-1">
                    {card.description}
                  </CardDescription>
                </div>

                <div className="rounded-xl border bg-muted p-2">
                  <Icon className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardHeader>

              <CardContent>
                <p className="text-4xl font-bold tracking-tight">
                  {card.value}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
