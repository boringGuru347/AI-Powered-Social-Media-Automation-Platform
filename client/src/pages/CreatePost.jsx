import PublishCard from "@/components/create-post/PublishCard";
import { useState, useEffect, useRef } from "react";
import { getIntegrations } from "@/services/integrationService";
import { uploadMedia } from "@/services/uploadService.js";
import { createPost } from "@/services/postService.js";
import { generatePost } from "@/services/aiService.js";
import { useNavigate } from "react-router-dom";
import ContentCard from "@/components/create-post/ContentCard";
import ImageUploadCard from "@/components/create-post/ImageUploadCard";
import VideoUploadCard from "@/components/create-post/VideoUploadCard";
import { toast } from "sonner";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ?? fallback;


export default function CreatePost() {
  const [integrationId, setIntegrationId] = useState([]);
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
  const idempotencyKeyRef = useRef(crypto.randomUUID());
  useEffect(() => {
    async function fetchIntegrations() {
      setIsLoadingIntegrations(true);
      try {
        const data = await getIntegrations();
        setIntegrations(data);
      } catch (error) {
        toast.error(
          getErrorMessage(error, "Failed to load integrations."),
        );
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
if (integrationId.length === 0) {
  toast.warning("Please select at least one integration.");
  return;
}

    if (!prompt.trim()) {
      toast.warning("AI prompt is required.");
      return;
    }

    try {
      setIsGenerating(true);

      const selectedIntegration = integrations.find(
        (integration) => integration._id === integrationId[0],
      );

      if (!selectedIntegration) {
        toast.warning("Please select an integration.");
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
        getErrorMessage(error, "Failed to generate AI content."),
      );
    } finally {
      setIsGenerating(false);
    }
  }
  async function handleSubmit() {
    if (!integrationId) {
      toast.warning("Please select an integration.");
      return;
    }

    if (!title.trim()) {
      toast.warning("Title is required.");
      return;
    }

    if (!textContent.trim()) {
      toast.warning("Post content is required.");
      return;
    }

    if (scheduleTime && new Date(scheduleTime) <= new Date()) {
      toast.warning("Schedule time must be in the future.");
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

      const response = await createPost(payload, idempotencyKeyRef.current);
      idempotencyKeyRef.current = crypto.randomUUID();
      toast.success("Post created successfully.");
      setIntegrationId([]);
      setTitle("");
      setPrompt("");
      setTextContent("");
      setScheduleTime("");
      setImages([]);
      setVideos([]);
      navigate("/posts");
      console.log(response);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to create post."));
      console.error(error);
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="px-2">
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Integration */}
        <ContentCard
          title={title}
          setTitle={setTitle}
          prompt={prompt}
          setPrompt={setPrompt}
          textContent={textContent}
          setTextContent={setTextContent}
          handleGenerateAI={handleGenerateAI}
          isGenerating={isGenerating}
          isCreating={isCreating}
          integrations={integrations}
        />
        <PublishCard
          integrationId={integrationId}
          setIntegrationId={setIntegrationId}
          integrations={integrations}
          isLoadingIntegrations={isLoadingIntegrations}
          scheduleTime={scheduleTime}
          setScheduleTime={setScheduleTime}
          handleSubmit={handleSubmit}
          isCreating={isCreating}
        />
        <div className="lg:col-span-3 mt-2">
          <div className="grid gap-6 lg:grid-cols-2">
            <ImageUploadCard images={images} setImages={setImages} />

            <VideoUploadCard videos={videos} setVideos={setVideos} />
          </div>
        </div>

        {/* Buttons */}
      </div>
    </div>
  );
}
