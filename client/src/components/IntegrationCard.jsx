import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock3, MessageCircle, MoreVertical, Send } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function IntegrationCard({ integration }) {
  const isDiscord = integration.platform === "discord";

  return (
    <Card className="transition-all hover:border-primary/30 hover:shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div>
          <CardTitle className="text-lg">{integration.name}</CardTitle>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-muted">
            <MoreVertical className="h-4 w-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            <DropdownMenuItem disabled>Edit</DropdownMenuItem>
            <DropdownMenuItem disabled>Disconnect</DropdownMenuItem>
            <DropdownMenuItem disabled>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <Badge variant="secondary" className="gap-2 capitalize">
            {isDiscord ? (
              <MessageCircle className="h-3.5 w-3.5 text-indigo-500" />
            ) : (
              <Send className="h-3.5 w-3.5 text-sky-500" />
            )}

            {integration.platform}
          </Badge>

          <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/10">
            Connected
          </Badge>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock3 className="h-4 w-4" />
          <span>
            Created {new Date(integration.createdAt).toLocaleString()}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
