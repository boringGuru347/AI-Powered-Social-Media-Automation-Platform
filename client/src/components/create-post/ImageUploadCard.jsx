import { useRef } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ImagePlus, Trash2 } from "lucide-react";

export default function ImageUploadCard({
  images,
  setImages,
}) {
  const inputRef = useRef(null);

  function handleSelect(e) {
    const files = Array.from(e.target.files);

    setImages((prev) => [...prev, ...files]);

    e.target.value = "";
  }

  function removeImage(index) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Images</CardTitle>

        <CardDescription>
          Upload images for your post.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <input
          ref={inputRef}
          hidden
          type="file"
          accept="image/*"
          multiple
          onChange={handleSelect}
        />

        <div
          onClick={() => inputRef.current?.click()}
          className="flex h-40 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/20 transition-colors hover:border-primary hover:bg-muted/40"
        >
          <ImagePlus className="mb-2 h-7 w-7 text-muted-foreground" />

          <p className="text-sm text-center text-muted-foreground">
            Click to browse or drag & drop images
          </p>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-4"
          >
            Browse Images
          </Button>
        </div>

        {images.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {images.map((image, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-xl border bg-card"
              >
                <img
                  src={URL.createObjectURL(image)}
                  alt={image.name}
                  className="h-40 w-full object-cover"
                />

                <div className="flex items-center justify-between p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {image.name}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {(image.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>

                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => removeImage(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}