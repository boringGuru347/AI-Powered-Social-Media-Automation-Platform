import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Sparkles,
  Copy,
  Check,
  RotateCcw,
  FileText,
  Layers,
  Hash,
  Clock,
  Send,
  Upload,
  Trash2,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { generateBrandThread } from "@/services/aiService";
import {
  uploadGuideline,
  getGuidelines,
  deleteGuideline,
} from "@/services/guidelineService";

const PLATFORMS = [
  { value: "discord", label: "Discord", limit: "200-1500 chars" },
  { value: "telegram", label: "Telegram", limit: "100-300 words" },
];

export default function BrandThreadGenerator() {
  const navigate = useNavigate();

  // Input states
  const [articleContent, setArticleContent] = useState("");
  const [platform, setPlatform] = useState("discord");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState("");

  // Result states
  const [threadData, setThreadData] = useState(null);
  const [retrievedGuidelines, setRetrievedGuidelines] = useState([]);
  const [metadata, setMetadata] = useState(null);

  // Guideline document states
  const [documents, setDocuments] = useState([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const fileInputRef = useRef(null);

  // Copy state tracker
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [copiedAll, setCopiedAll] = useState(false);

  // Calculate words and characters of article input
  const articleChars = articleContent.length;
  const articleWords = articleContent.trim() ? articleContent.trim().split(/\s+/).length : 0;

  async function fetchDocuments() {
    setIsLoadingDocs(true);
    try {
      const data = await getGuidelines();
      setDocuments(data.documents || []);
    } catch (error) {
      console.error("[Guidelines UI] Load error:", error);
      toast.error(error?.response?.data?.message || "Failed to load brand guidelines.");
    } finally {
      setIsLoadingDocs(false);
    }
  }

  useEffect(() => {
    fetchDocuments();
  }, []);

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setIsUploadingDoc(true);
    try {
      const data = await uploadGuideline(file);
      toast.success(
        `Uploaded "${data.document.documentName}" (${data.document.chunkCount} chunks).`
      );
      await fetchDocuments();
    } catch (error) {
      console.error("[Guidelines UI] Upload error:", error);
      toast.error(error?.response?.data?.message || "Failed to upload guideline document.");
    } finally {
      setIsUploadingDoc(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleDeleteDocument(documentId, documentName) {
    try {
      await deleteGuideline(documentId);
      toast.success(`Deleted "${documentName}".`);
      await fetchDocuments();
    } catch (error) {
      console.error("[Guidelines UI] Delete error:", error);
      toast.error(error?.response?.data?.message || "Failed to delete guideline document.");
    }
  }

  async function handleGenerate() {
    if (!articleContent.trim()) {
      toast.error("Please enter or paste your article content.");
      return;
    }

    if (articleContent.trim().length < 50) {
      toast.warning("Article is too short. Please provide at least 50 characters.");
      return;
    }

    try {
      setIsGenerating(true);
      setGenerationStep("Retrieving matching guideline chunks...");

      const timer1 = setTimeout(() => {
        setGenerationStep("Generating thread with Gemini Flash...");
      }, 1200);

      const data = await generateBrandThread({
        articleContent: articleContent.trim(),
        platform,
        topK: 5,
      });

      clearTimeout(timer1);

      if (data.success) {
        setThreadData(data.thread);
        setRetrievedGuidelines(data.retrievedGuidelines || []);
        setMetadata(data.metadata || null);
        toast.success("Thread generated successfully!");
      } else {
        toast.error(data.error || "Failed to generate brand thread.");
      }
    } catch (error) {
      console.error("[BrandThread UI] Generation error:", error);
      const msg = error?.response?.data?.error || error?.message || "Failed to generate brand thread.";
      toast.error(msg);
    } finally {
      setIsGenerating(false);
      setGenerationStep("");
    }
  }

  function handleReset() {
    setThreadData(null);
    setRetrievedGuidelines([]);
    setMetadata(null);
    setCopiedIndex(null);
    setCopiedAll(false);
  }

  function handleCopyPost(content, hashtags, index) {
    const fullPostText = `${content}\n\n${(hashtags || []).join(" ")}`;
    navigator.clipboard.writeText(fullPostText);
    setCopiedIndex(index);
    toast.success(`Post ${index + 1} copied to clipboard!`);
    setTimeout(() => setCopiedIndex(null), 2000);
  }

  function handleCopyAll() {
    if (!threadData?.posts) return;

    const formattedThread = threadData.posts
      .map((post, idx) => {
        const tags = (post.hashtags || []).join(" ");
        return `[Post ${idx + 1}/${threadData.posts.length}]\n${post.content}\n${tags}`.trim();
      })
      .join("\n\n---\n\n");

    navigator.clipboard.writeText(formattedThread);
    setCopiedAll(true);
    toast.success("Entire thread copied to clipboard!");
    setTimeout(() => setCopiedAll(false), 2000);
  }

  function handleSchedulePost() {
    navigate("/create-post");
    toast.info("Navigated to Create Post. You can paste your thread content to schedule.");
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold tracking-tight">Brand Thread Generator</h1>
            <Badge variant="secondary" className="gap-1 px-2.5 py-1 text-xs">
              <Sparkles className="h-3 w-3 text-primary" />
              RAG-Powered
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            Convert long-form articles into platform-optimized, brand-compliant social media threads using Gemini embeddings & RAG retrieval.
          </p>
        </div>

        {threadData && (
          <Button variant="outline" size="sm" onClick={handleReset} className="gap-2 self-start">
            <RotateCcw className="h-4 w-4" />
            Start Over
          </Button>
        )}
      </div>

      {/* Main Grid: Left is Input, Right is Results */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* INPUT SECTION */}
        <div className={threadData ? "space-y-6 lg:col-span-5" : "space-y-6 lg:col-span-8 lg:col-start-3"}>
          {/* Brand Guidelines Upload & Management Card */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Layers className="h-5 w-5 text-primary" />
                    Brand Guidelines (PDF / TXT)
                  </CardTitle>
                  <CardDescription className="text-xs mt-1">
                    Upload your own guideline documents (max 5 MB). Generation still works if none are uploaded.
                  </CardDescription>
                </div>
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.txt,application/pdf,text/plain"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isUploadingDoc}
                    onClick={() => fileInputRef.current?.click()}
                    className="gap-1.5"
                  >
                    <Upload className="h-4 w-4" />
                    {isUploadingDoc ? "Uploading..." : "Upload File"}
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-0">
              {isLoadingDocs ? (
                <p className="text-xs text-muted-foreground">Loading guidelines...</p>
              ) : documents.length === 0 ? (
                <p className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
                  No guideline documents uploaded yet. Upload a PDF or TXT to personalize generated threads.
                </p>
              ) : (
                <div className="space-y-2">
                  {documents.map((doc) => (
                    <div
                      key={doc.documentId}
                      className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{doc.documentName}</p>
                        <p className="text-xs text-muted-foreground">
                          {doc.chunkCount} {doc.chunkCount === 1 ? "chunk" : "chunks"}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                        onClick={() => handleDeleteDocument(doc.documentId, doc.documentName)}
                        title="Delete guideline"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="sticky top-6 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="h-5 w-5 text-primary" />
                Source Article
              </CardTitle>
              <CardDescription>
                Paste a blog post, whitepaper, or announcement to convert.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              {/* Platform Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="platform-select">Target Platform</Label>
                  <span className="text-xs text-muted-foreground">
                    Constraint: {PLATFORMS.find((p) => p.value === platform)?.limit}
                  </span>
                </div>
                <Select value={platform} onValueChange={setPlatform} disabled={isGenerating}>
                  <SelectTrigger id="platform-select" className="w-full">
                    <SelectValue placeholder="Select platform" />
                  </SelectTrigger>
                  <SelectContent>
                    {PLATFORMS.map((p) => (
                      <SelectItem key={p.value} value={p.value}>
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Textarea */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="article-input">Article Content</Label>
                  <span className="text-xs text-muted-foreground">
                    {articleWords} words • {articleChars} characters
                  </span>
                </div>
                <Textarea
                  id="article-input"
                  placeholder="Paste your long-form article, company news, product release, or case study here..."
                  rows={threadData ? 10 : 14}
                  value={articleContent}
                  onChange={(e) => setArticleContent(e.target.value)}
                  disabled={isGenerating}
                  className="resize-none font-sans text-sm leading-relaxed"
                />
              </div>

              {/* Sample loader helper */}
              {!articleContent && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Quick test:</span>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto p-0 text-xs"
                    onClick={() =>
                      setArticleContent(
                        "In modern digital marketing, companies must focus on value delivery rather than merely listing product features. The most successful brands understand their audience's acute pain points and communicate in an authentic, human-centric voice. By pairing real-time customer data with empathetic storytelling, teams can boost user retention by 45% and drive sustained revenue growth without resorting to vanity metrics. True differentiation comes from solving real customer problems, not criticizing competitors."
                      )
                    }
                  >
                    Load sample marketing article
                  </Button>
                </div>
              )}

              {/* Generate Button */}
              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !articleContent.trim()}
                className="w-full gap-2 shadow-sm"
              >
                {isGenerating ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Generate Brand Thread</span>
                  </>
                )}
              </Button>

              {/* Dynamic status progress indicator */}
              {isGenerating && (
                <div className="rounded-lg border bg-muted/40 p-3 text-center">
                  <p className="text-xs font-medium text-primary animate-pulse">
                    {generationStep || "Orchestrating pipeline..."}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* RESULTS SECTION */}
        {threadData && (
          <div className="space-y-6 lg:col-span-7">
            {/* Top Stats Banner */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="capitalize px-3 py-1 font-semibold">
                  {platform}
                </Badge>
                <span className="text-sm font-medium text-muted-foreground">
                  {threadData.posts?.length || 0} Posts Generated
                </span>
                {metadata?.generationTimeMs && (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    {(metadata.generationTimeMs / 1000).toFixed(2)}s
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleCopyAll} className="gap-1.5 text-xs">
                  {copiedAll ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedAll ? "Copied All" : "Copy Full Thread"}
                </Button>
              </div>
            </div>

            {/* Retrieved Guideline Chunks Panel */}
            <Card className="border-primary/20 bg-primary/5 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="h-5 w-5 text-primary" />
                    <CardTitle className="text-base font-semibold">
                      Retrieved Brand Guidelines (Semantic RAG)
                    </CardTitle>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    Top {retrievedGuidelines.length} Matched
                  </Badge>
                </div>
                <CardDescription className="text-xs">
                  Chunks retrieved from your uploaded documents via Gemini embeddings & cosine similarity.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-2.5 pt-0">
                {retrievedGuidelines.length === 0 ? (
                  <p className="rounded-lg border bg-background/80 p-3 text-xs text-muted-foreground">
                    No brand guideline documents were uploaded. This thread was generated using the article and platform instructions.
                  </p>
                ) : (
                  retrievedGuidelines.map((chunk) => {
                    const scorePct = Math.round((chunk.similarityScore || 0) * 100);
                    return (
                      <div
                        key={chunk._id || `${chunk.documentId}-${chunk.chunkIndex}`}
                        className="rounded-lg border bg-background/80 p-3 transition-colors hover:bg-background"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="truncate font-semibold text-sm">{chunk.documentName}</span>
                            <Badge variant="outline" className="text-[10px] shrink-0">
                              Chunk #{chunk.chunkIndex + 1}
                            </Badge>
                          </div>
                          <span className="text-xs font-mono font-medium text-primary shrink-0">
                            {scorePct}% match
                          </span>
                        </div>
                        <p className="mt-1.5 whitespace-pre-wrap text-xs text-muted-foreground leading-normal">
                          {chunk.content}
                        </p>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>

            {/* Thread Summary */}
            {threadData.threadSummary && (
              <div className="rounded-xl border bg-muted/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Thread Narrative Arc
                </p>
                <p className="mt-1 text-sm font-medium">{threadData.threadSummary}</p>
              </div>
            )}

            {/* Step 4: Generated Thread Posts */}
            <div className="space-y-4">
              <h3 className="text-base font-semibold">Generated Posts ({threadData.posts?.length})</h3>

              {threadData.posts?.map((post, idx) => {
                const isFirst = idx === 0;
                const isLast = idx === threadData.posts.length - 1;
                const words = post.content ? post.content.trim().split(/\s+/).length : 0;
                const chars = post.content ? post.content.length : 0;

                return (
                  <Card key={idx} className="relative overflow-hidden shadow-sm transition-all hover:border-primary/40">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                            {post.order || idx + 1}
                          </span>
                          <span className="text-xs font-medium text-muted-foreground">
                            {isFirst ? "Hook / Opener" : isLast ? "Closing & CTA" : "Body / Expansion"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground font-mono">
                            {chars} chars • {words} words
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => handleCopyPost(post.content, post.hashtags, idx)}
                            title="Copy Post"
                          >
                            {copiedIndex === idx ? (
                              <Check className="h-3.5 w-3.5 text-green-500" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-3">
                      {/* Post Content */}
                      <p className="whitespace-pre-wrap text-sm leading-relaxed">
                        {post.content}
                      </p>

                      {/* Hashtags */}
                      {post.hashtags && post.hashtags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {post.hashtags.map((tag, tIdx) => (
                            <Badge
                              key={tIdx}
                              variant="secondary"
                              className="text-[11px] font-normal text-primary/80"
                            >
                              <Hash className="mr-0.5 h-2.5 w-2.5 inline" />
                              {tag.replace(/^#/, "")}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {/* Card Footer Actions */}
                      <div className="flex items-center justify-end pt-2 border-t text-xs">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 gap-1.5 text-xs text-primary hover:text-primary"
                          onClick={() => handleSchedulePost()}
                        >
                          <Send className="h-3.5 w-3.5" />
                          Send to Post Creator
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
