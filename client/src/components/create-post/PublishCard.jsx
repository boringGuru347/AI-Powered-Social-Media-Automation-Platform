
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export default function PublishCard({
  integrationId,
  setIntegrationId,
  integrations,
  isLoadingIntegrations,
  scheduleTime,
  setScheduleTime,
  handleSubmit,
  isCreating,
}) {
  const date = scheduleTime ? new Date(scheduleTime) : undefined;

  function handleDateChange(selectedDate) {
    if (!selectedDate) {
      setScheduleTime("");
      return;
    }

    const current = scheduleTime ? new Date(scheduleTime) : new Date();

    selectedDate.setHours(current.getHours());
    selectedDate.setMinutes(current.getMinutes());

    setScheduleTime(selectedDate.toISOString());
  }

  function handleTimeChange(e) {
    const value = e.target.value;

    if (!value) {
      setScheduleTime("");
      return;
    }

    const current = scheduleTime ? new Date(scheduleTime) : new Date();

    const [hours, minutes] = value.split(":");

    current.setHours(Number(hours));
    current.setMinutes(Number(minutes));

    setScheduleTime(current.toISOString());
  }

  function handleIntegrationChange(id, checked) {
    setIntegrationId((prev) =>
      checked
        ? [...prev, id]
        : prev.filter((item) => item !== id)
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Publish</CardTitle>

        <CardDescription>
          Choose where and when your post should be published.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Integration */}
        <div className="space-y-2">
          <Label>Integration</Label>

          {isLoadingIntegrations ? (
            <p className="text-sm text-muted-foreground">
              Loading integrations...
            </p>
          ) : integrations.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No integrations available.
            </p>
          ) : (
            <div className="space-y-3 rounded-md border p-3">
              {integrations.map((integration) => (
                <div
                  key={integration._id}
                  className="flex items-center gap-3"
                >
                  <Checkbox
                    id={integration._id}
                    checked={integrationId.includes(integration._id)}
                    onCheckedChange={(checked) =>
                      handleIntegrationChange(
                        integration._id,
                        checked
                      )
                    }
                  />

                  <Label
                    htmlFor={integration._id}
                    className="cursor-pointer font-normal"
                  >
                    {integration.name} ({integration.platform})
                  </Label>
                </div>
              ))}
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            {integrationId.length} integration(s) selected
          </p>
        </div>

        {/* Date */}
        <div className="space-y-2">
          <Label>Schedule Date</Label>

          <Popover>
            <PopoverTrigger className="w-full">
              <div className="flex w-full items-center justify-start rounded-md border px-3 py-2 text-sm font-normal hover:bg-accent">
                <CalendarIcon className="mr-2 h-4 w-4" />

                {date ? format(date, "PPP") : <span>Select a date</span>}
              </div>
            </PopoverTrigger>

            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={date}
                onSelect={handleDateChange}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Time */}
        <div className="space-y-2">
          <Label>Schedule Time</Label>

          <Input
            type="time"
            value={
              date
                ? `${String(date.getHours()).padStart(2, "0")}:${String(
                    date.getMinutes()
                  ).padStart(2, "0")}`
                : ""
            }
            onChange={handleTimeChange}
          />
        </div>

        <Button
          className="w-full"
          onClick={handleSubmit}
          disabled={isCreating || integrationId.length === 0}
        >
          {isCreating ? "Creating..." : "Create Post"}
        </Button>
      </CardContent>
    </Card>
  );
}
