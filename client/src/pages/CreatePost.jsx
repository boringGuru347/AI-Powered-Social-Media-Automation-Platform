import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { useEffect } from "react";
import { getIntegrations } from "@/services/integrationService";
import { uploadMedia } from "@/services/uploadService.js";
import { createPost } from "@/services/postService.js";
import { generatePost } from "@/services/aiService.js";
import { useNavigate } from "react-router-dom";

export default function CreatePost() {
  const [integrationId, setIntegrationId] = useState(undefined);
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [textContent, setTextContent] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [images, setImages] = useState([]);
  const [videos, setVideos] = useState([]);
  const [integrations, setIntegrations] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isLoadingIntegrations, setIsLoadingIntegrations] = useState(true);
  const navigate = useNavigate();
  useEffect(() => {
    async function fetchIntegrations() {
      setIsLoadingIntegrations(true);
      try {
        const data = await getIntegrations();
        setIntegrations(data);
      } catch (error) {
        alert("Failed to load integrations.");
        console.error(error);
      } finally {
        setIsLoadingIntegrations(false);
      }
    }

    fetchIntegrations();
  }, []);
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
  async function handleGenerateAI() {
    if (!integrationId) {
      alert("Please select an integration first.");
      return;
    }

    if (!prompt.trim()) {
      return;
    }

    try {
      setIsGenerating(true);

      const selectedIntegration = integrations.find(
        (integration) => integration._id === integrationId,
      );

      const data = await generatePost({
        prompt,
        platform: selectedIntegration.platform,
      });

      setTitle(data.title);
      setTextContent(data.textContent);
    } catch (error) {
      console.error(error);
      alert("Failed to generate AI content.");
    } finally {
      setIsGenerating(false);
    }
  }
  async function handleSubmit() {
    if (!integrationId) {
      alert("Please select an integration.");
      return;
    }

    if (!title.trim()) {
      alert("Title is required.");
      return;
    }

    if (!textContent.trim()) {
      alert("Post content is required.");
      return;
    }

    if (scheduleTime && new Date(scheduleTime) <= new Date()) {
      alert("Schedule time must be in the future.");
      return;
    }
    setIsCreating(true);
    try {
      const [uploadedImages, uploadedVideos] = await Promise.all([
        uploadImages(),
        uploadVideos(),
      ]);

      const payload = {
        integrationId,
        title,
        prompt,
        textContent,
        scheduleTime: scheduleTime || new Date().toISOString(),
        image: uploadedImages,
        video: uploadedVideos,
      };

      const response = await createPost(payload);
      alert("Post created successfully.");
      setIntegrationId(undefined);
      setTitle("");
      setPrompt("");
      setTextContent("");
      setScheduleTime("");
      setImages([]);
      setVideos([]);
      navigate("/posts");
      console.log(response);
    } catch (error) {
      alert("Failed to create post.");
      console.error(error);
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="mb-8 text-3xl font-bold">Create Post</h1>

      <div className="space-y-6">
        {/* Integration */}
        <div className="space-y-2">
          <Label>Integration</Label>

          <Select
            value={integrationId}
            onValueChange={setIntegrationId}
            placeholder={
              isLoadingIntegrations
                ? "Loading integrations..."
                : "Select an integration"
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select an integration" />
            </SelectTrigger>

            <SelectContent>
              {integrations.map((integration) => (
                <SelectItem key={integration._id} value={integration._id}>
                  {integration.name} ({integration.platform})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
        </div>

        {/* Buttons */}
        <div className="flex gap-4">
          <Button
            variant="outline"
            onClick={handleGenerateAI}
            disabled={isGenerating || isCreating || integrations.length === 0}
          >
            {isGenerating ? "Generating..." : "Generate with AI"}
          </Button>

          <Button onClick={handleSubmit} disabled={isCreating}>
            {isCreating ? "Creating..." : "Create Post"}
          </Button>
        </div>
      </div>
    </div>
  );
}
