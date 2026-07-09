import { useRef } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Film, Trash2 } from "lucide-react";

export default function VideoUploadCard({
  videos,
  setVideos,
}) {
  const inputRef = useRef(null);

  function handleSelect(e) {
    const files = Array.from(e.target.files);

    setVideos((prev) => [...prev, ...files]);

    e.target.value = "";
  }

  function removeVideo(index) {
    setVideos((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Videos</CardTitle>

        <CardDescription>
          Upload videos for your post.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <input
          ref={inputRef}
          hidden
          type="file"
          accept="video/*"
          multiple
          onChange={handleSelect}
        />

        <div
          onClick={() => inputRef.current?.click()}
          className="flex h-40 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/20 transition-colors hover:border-primary hover:bg-muted/40"
        >
          <Film className="mb-3 h-8 w-8 text-muted-foreground" />

          <p className="text-center text-sm text-muted-foreground">
            Click to browse or drag & drop videos
          </p>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-4"
          >
            Browse Videos
          </Button>
        </div>

        {videos.length > 0 && (
          <div className="space-y-3">
            {videos.map((video, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-xl border bg-card p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Film className="h-5 w-5 shrink-0 text-primary" />

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {video.name}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {(video.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeVideo(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}