import { useEffect, useState } from "react";
import {
  getIntegrations,
  connectDiscord,
  connectTelegram,
} from "@/services/integrationService";

import IntegrationCard from "@/components/IntegrationCard";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

import { Link2, Plus } from "lucide-react";
import { SiDiscord, SiTelegram } from "react-icons/si";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ?? fallback;

export default function Integrations() {
  const [integrations, setIntegrations] = useState([]);
  const [showDialog, setShowDialog] = useState(false);

  const [platform, setPlatform] = useState("");
  const [channelName, setChannelName] = useState("");
  const [botToken, setBotToken] = useState("");
  const [chatId, setChatId] = useState("");

  async function fetchIntegrations() {
    try {
      const data = await getIntegrations();
      setIntegrations(data);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to load integrations."));
      console.error(error);
    }
  }

  async function handleConnect() {
    try {
      if (!platform) {
        toast.warning("Please select a platform.");
        return;
      }

      if (platform === "discord") {
        toast.info("Opening Discord authorization.");
        await connectDiscord();
        return;
      }

      await connectTelegram({
        channelName,
        botToken,
        chatId,
      });

      await fetchIntegrations();

      toast.success("Integration connected successfully.");
      setShowDialog(false);

      setPlatform("");
      setChannelName("");
      setBotToken("");
      setChatId("");
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Failed to connect integration."),
      );
      console.error(error);
    }
  }

  useEffect(() => {
    fetchIntegrations();
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Link2 className="h-6 w-6 text-primary" />

            <h1 className="text-3xl font-bold tracking-tight">
              Integrations
            </h1>
          </div>

          <p className="mt-2 text-sm text-muted-foreground">
            Connect your publishing platforms to automate content publishing.
          </p>
        </div>

        <Button
          onClick={() => setShowDialog(true)}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Integration
        </Button>
      </div>

      {/* Integration List */}
      <div className="space-y-5">
        {integrations.length === 0 ? (
          <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-dashed">
            <Link2 className="mb-4 h-10 w-10 text-muted-foreground" />

            <h3 className="text-lg font-semibold">
              No integrations connected
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Connect Discord or Telegram to start publishing posts.
            </p>
          </div>
        ) : (
          integrations.map((integration) => (
            <IntegrationCard
              key={integration._id}
              integration={integration}
            />
          ))
        )}
      </div>

      {/* Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Connect Platform</DialogTitle>

            <DialogDescription>
              Choose a platform and provide the required credentials.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5">
            <Select value={platform} onValueChange={setPlatform}>
              <SelectTrigger>
                <SelectValue placeholder="Select Platform" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="discord">
                  <div className="flex items-center gap-2">
                    <SiDiscord className="text-[#5865F2]" />
                    Discord
                  </div>
                </SelectItem>

                <SelectItem value="telegram">
                  <div className="flex items-center gap-2">
                    <SiTelegram className="text-[#26A5E4]" />
                    Telegram
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>

            {platform === "telegram" && (
              <div className="space-y-4">
                <div>
                  <Label>Channel Name</Label>

                  <Input
                    placeholder="My Telegram Channel"
                    value={channelName}
                    onChange={(e) => setChannelName(e.target.value)}
                  />
                </div>

                <div>
                  <Label>Bot Token</Label>

                  <Input
                    placeholder="Enter bot token"
                    value={botToken}
                    onChange={(e) => setBotToken(e.target.value)}
                  />
                </div>

                <div>
                  <Label>Chat ID</Label>

                  <Input
                    placeholder="Enter chat ID"
                    value={chatId}
                    onChange={(e) => setChatId(e.target.value)}
                  />
                </div>
              </div>
            )}

            <Button
              onClick={handleConnect}
              className="w-full gap-2"
            >
              <Link2 className="h-4 w-4" />
              Connect Platform
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}