import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ContentCard({
  title,
  setTitle,
  prompt,
  setPrompt,
  textContent,
  setTextContent,
  handleGenerateAI,
  isGenerating,
  isCreating,
  integrations,
}) {
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Content</CardTitle>

        <CardDescription>
          Create your post manually or generate it using AI.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-7">
        <div className="space-y-2">
          <Label>Title</Label>

          <Input
            placeholder="Enter title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>AI Prompt</Label>

          <Textarea
            className="min-h-32 resize-y"
            placeholder="Describe the post you want AI to generate..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
        </div>

        <Button
          variant="outline"
          className="w-full sm:w-fit"
          onClick={handleGenerateAI}
          disabled={isGenerating || isCreating || integrations.length === 0}
        >
          {isGenerating ? "Generating..." : "Generate with AI"}
        </Button>

        <div className="space-y-2">
          <Label>Post Content</Label>

          <Textarea
            className="min-h-60 resize-y"
            placeholder="Write your post here..."
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
          />
        </div>
      </CardContent>
    </Card>
  );
}