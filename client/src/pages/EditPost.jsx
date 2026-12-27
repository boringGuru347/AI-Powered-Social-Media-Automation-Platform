
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useState, useEffect } from "react";
import { uploadMedia } from "@/services/uploadService.js";
import { getPostById, updatePost } from "@/services/postService.js";
import { getIntegrations } from "@/services/integrationService.js";
import { generatePost } from "@/services/aiService.js";
import { useParams } from "react-router-dom";
import { toast } from "sonner";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ?? fallback;

export default function EditPost() {
  const [integrationId, setIntegrationId] = useState([]);
  const [integrations, setIntegrations] = useState([]);
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [textContent, setTextContent] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [images, setImages] = useState([]);
  const [videos, setVideos] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const { postId } = useParams();
  const [existingImages, setExistingImages] = useState([]);
  const [existingVideos, setExistingVideos] = useState([]);
  const [deleteImages, setDeleteImages] = useState([]);
  const [deleteVideos, setDeleteVideos] = useState([]);

  function formatDateTimeLocal(date) {
    const d = new Date(date);

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  useEffect(() => {
    async function loadData() {
      try {
        const [postData, integrationData] = await Promise.all([
          getPostById(postId),
          getIntegrations(),
        ]);

        setIntegrations(integrationData);

        setIntegrationId(
          Array.isArray(postData.integrationId)
            ? postData.integrationId.map((integration) =>
                typeof integration === "string"
                  ? integration
                  : integration._id
              )
            : postData.integrationId
              ? [postData.integrationId._id]
              : []
        );

        setExistingImages(postData.image || []);
        setExistingVideos(postData.video || []);
        setTitle(postData.title || "");
        setPrompt(postData.prompt || "");
        setTextContent(postData.textContent || "");

        setScheduleTime(
          postData.scheduleTime
            ? formatDateTimeLocal(postData.scheduleTime)
            : ""
        );
      } catch (error) {
        toast.error(getErrorMessage(error, "Failed to load post."));
        console.error(error);
      }
    }

    loadData();
  }, [postId]);

  async function uploadImages() {
    const uploadedImages = [];

    for (const image of images) {
      const data = await uploadMedia(image);

      uploadedImages.push({
        url: data.url,
        publicId: data.publicId,
      });
    }

    return uploadedImages;
  }

  async function uploadVideos() {
    const uploadedVideos = [];

    for (const video of videos) {
      const data = await uploadMedia(video);

      uploadedVideos.push({
        url: data.url,
        publicId: data.publicId,
      });
    }

    return uploadedVideos;
  }

  function handleIntegrationChange(id, checked) {
    setIntegrationId((prev) =>
      checked
        ? [...prev, id]
        : prev.filter((item) => item !== id)
    );
  }

  async function handleGenerateAI() {
    if (!prompt.trim()) {
      toast.warning("AI prompt is required.");
      return;
    }

    if (integrationId.length === 0) {
      toast.warning("Please select an integration first.");
      return;
    }

    try {
      setIsGenerating(true);

      const selectedIntegration = integrations.find(
        (integration) => integration._id === integrationId[0]
      );

      if (!selectedIntegration) {
        toast.warning("Please select a valid integration.");
        return;
      }

      const data = await generatePost({
        prompt,
        platform: selectedIntegration.platform,
      });

      setTitle(data.title);
      setTextContent(data.textContent);
      toast.success("AI content generated successfully.");
    } catch (error) {
      console.error(error);
      toast.error(
        getErrorMessage(error, "Failed to generate AI content.")
      );
    } finally {
      setIsGenerating(false);
    }
  }

  function removeImage(imageId) {
    setDeleteImages((prev) => [...prev, imageId]);

    setExistingImages((prev) =>
      prev.filter((image) => image._id !== imageId)
    );
  }

  function removeVideo(videoId) {
    setDeleteVideos((prev) => [...prev, videoId]);

    setExistingVideos((prev) =>
      prev.filter((video) => video._id !== videoId)
    );
  }

  async function handleSubmit() {
    if (integrationId.length === 0) {
      toast.warning("Please select at least one integration.");
      return;
    }

    try {
      const [uploadedImages, uploadedVideos] = await Promise.all([
        uploadImages(),
        uploadVideos(),
      ]);

      const fields = {
        integrationId,
        title,
        prompt,
        textContent,
        scheduleTime: scheduleTime
          ? new Date(scheduleTime).toISOString()
          : new Date().toISOString(),
        image: [...existingImages, ...uploadedImages],
        video: [...existingVideos, ...uploadedVideos],
      };

      const response = await updatePost({
        postId,
        fields,
        deleteImages,
        deleteVideos,
      });

      toast.success("Post updated successfully.");
      console.log(response);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to update post."));
      console.error(error);
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="mb-8 text-3xl font-bold">Edit Post</h1>

      <div className="space-y-6">
        {/* Integrations */}
        <div className="space-y-2">
          <Label>Integration</Label>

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
        </div>

        {/* Title */}
        <div className="space-y-2">
          <Label>Title</Label>

          <Input
            placeholder="Enter title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* AI Prompt */}
        <div className="space-y-2">
          <Label>AI Prompt</Label>

          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
        </div>

        {/* Post Content */}
        <div className="space-y-2">
          <Label>Post Content</Label>

          <Textarea
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
          />
        </div>

        {/* Schedule */}
        <div className="space-y-2">
          <Label>Schedule Time</Label>

          <Input
            type="datetime-local"
            value={scheduleTime}
            onChange={(e) => setScheduleTime(e.target.value)}
          />
        </div>

        {/* Images */}
        <div className="space-y-2">
          <Label>Images</Label>

          <Input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => setImages([...e.target.files])}
          />

          {existingImages.length > 0 && (
            <div className="mt-4">
              <Label>Current Images</Label>

              <div className="mt-2 grid grid-cols-2 gap-4">
                {existingImages.map((image) => (
                  <div key={image._id} className="space-y-2">
                    <img
                      src={image.url}
                      alt=""
                      className="h-40 w-full rounded-lg object-cover"
                    />

                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => removeImage(image._id)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Videos */}
        <div className="space-y-2">
          <Label>Videos</Label>

          <Input
            type="file"
            accept="video/*"
            multiple
            onChange={(e) => setVideos([...e.target.files])}
          />

          {existingVideos.length > 0 && (
            <div className="mt-4">
              <Label>Current Videos</Label>

              <div className="mt-2 space-y-4">
                {existingVideos.map((video) => (
                  <div key={video._id} className="space-y-2">
                    <video controls className="w-full rounded-lg">
                      <source src={video.url} />
                    </video>

                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => removeVideo(video._id)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-4">
          <Button
            variant="outline"
            onClick={handleGenerateAI}
            disabled={isGenerating}
          >
            {isGenerating ? "Generating..." : "Generate with AI"}
          </Button>

          <Button
            onClick={handleSubmit}
            disabled={integrationId.length === 0}
          >
            Update Post
          </Button>
        </div>
      </div>
    </div>
  );
}
