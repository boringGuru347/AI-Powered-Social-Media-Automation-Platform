import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useEffect } from "react";
import { uploadMedia } from "@/services/uploadService.js";
import { getPostById, updatePost } from "@/services/postService.js";
import { generatePost } from "@/services/aiService.js";
import { useParams } from "react-router-dom";
import { toast } from "sonner";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ?? fallback;

export default function EditPost() {
  const [platform, setPlatform] = useState("");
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
        const postData = await getPostById(postId);
        setExistingImages(postData.image || []);
        setExistingVideos(postData.video || []);
        setTitle(postData.title || "");
        setPrompt(postData.prompt || "");
        setTextContent(postData.textContent || "");

        setPlatform(postData.integrationId.platform);

        setScheduleTime(
          postData.scheduleTime
            ? formatDateTimeLocal(postData.scheduleTime)
            : "",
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
  async function handleGenerateAI() {
    if (!prompt.trim()) {
      toast.warning("AI prompt is required.");
      return;
    }

    try {
      setIsGenerating(true);

      const data = await generatePost({
        prompt,
        platform,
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
  function removeImage(imageId) {
    setDeleteImages((prev) => [...prev, imageId]);

    setExistingImages((prev) => prev.filter((image) => image._id !== imageId));
  }

  function removeVideo(videoId) {
    setDeleteVideos((prev) => [...prev, videoId]);

    setExistingVideos((prev) => prev.filter((video) => video._id !== videoId));
  }
  async function handleSubmit() {
    try {
      const [uploadedImages, uploadedVideos] = await Promise.all([
        uploadImages(),
        uploadVideos(),
      ]);

      const fields = {
        title,
        prompt,
        textContent,
        scheduleTime: scheduleTime || new Date().toISOString(),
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

          <Button onClick={handleSubmit}>Update Post</Button>
        </div>
      </div>
    </div>
  );
}
