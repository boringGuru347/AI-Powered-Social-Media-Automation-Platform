import { useEffect, useState } from "react";
import { getIntegrations } from "@/services/integrationService";
import IntegrationCard from "@/components/IntegrationCard";
import {
  Dialog,
  DialogContent,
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
import { connectDiscord, connectTelegram } from "@/services/integrationService";

export default function Integrations() {
  const [integrations, setIntegrations] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [platform, setPlatform] = useState("");
  const [channelName, setChannelName] = useState("");
  const [botToken, setBotToken] = useState("");
  const [chatId, setChatId] = useState("");
  async function handleConnect() {
    try {
      if (platform === "discord") {
        await connectDiscord();
        return;
      }

      await connectTelegram({
        channelName,
        botToken,
        chatId,
      });

      const data = await getIntegrations();
      setIntegrations(data);

      setShowDialog(false);

      setPlatform("");
      setChannelName("");
      setBotToken("");
      setChatId("");
    } catch (error) {
      console.error(error);
    }
  }
  useEffect(() => {
    async function fetchIntegrations() {
      try {
        const data = await getIntegrations();
        setIntegrations(data);
      } catch (error) {
        console.error(error);
      }
    }

    fetchIntegrations();
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Integrations</h1>
      <div className="mb-6 flex items-center justify-between">
        <Button onClick={() => setShowDialog(true)}>Add Integration</Button>
      </div>
      <div className="grid gap-4">
        {integrations.map((integration) => (
          <IntegrationCard key={integration._id} integration={integration} />
        ))}
      </div>
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Integration</DialogTitle>
          </DialogHeader>

          <Select value={platform} onValueChange={setPlatform}>
            <SelectTrigger>
              <SelectValue placeholder="Select Platform" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="discord">Discord</SelectItem>
              <SelectItem value="telegram">Telegram</SelectItem>
            </SelectContent>
          </Select>
          {platform === "telegram" && (
            <div className="space-y-4">
              <div>
                <Label>Channel Name</Label>
                <Input
                  value={channelName}
                  onChange={(e) => setChannelName(e.target.value)}
                />
              </div>

              <div>
                <Label>Bot Token</Label>
                <Input
                  value={botToken}
                  onChange={(e) => setBotToken(e.target.value)}
                />
              </div>

              <div>
                <Label>Chat ID</Label>
                <Input
                  value={chatId}
                  onChange={(e) => setChatId(e.target.value)}
                />
              </div>
            </div>
          )}
          <Button onClick={handleConnect} className="w-full">
            Connect
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
