import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileText, Search, Plus } from "lucide-react";
import { getPosts, deletePost } from "@/services/postService";
import PostCard from "@/components/PostCard";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ?? fallback;

const Posts = () => {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  async function fetchPosts() {
    try {
      const data = await getPosts();
      setPosts(data);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to load posts."));
      console.error(error);
    }
  }

  useEffect(() => {
    fetchPosts();
  }, []);

  async function handleDelete(postId) {
    try {
      await deletePost(postId);
      await fetchPosts();
      toast.success("Post deleted successfully.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to delete post."));
      console.error(error);
    }
  }

  const filteredPosts = posts.filter((post) => {
    const matchesSearch =
      (post.title ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (post.textContent ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (post.prompt ?? "").toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || post.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <FileText className="h-7 w-7 text-primary" />

          <h1 className="text-3xl font-bold tracking-tight">Posts</h1>
        </div>

        <p className="mt-2 text-sm text-muted-foreground">
          View, search and manage your scheduled and published posts.
        </p>
      </div>

      {/* Search + Filters + Button */}
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 md:flex-row md:items-center">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            placeholder="Search posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="Status" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">All Posts</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Posts */}
      <div className="space-y-5">
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post) => (
            <PostCard key={post._id} post={post} onDelete={handleDelete} />
          ))
        ) : (
          <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-dashed">
            <FileText className="mb-4 h-10 w-10 text-muted-foreground" />

            <h3 className="text-lg font-semibold">No posts found</h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Create your first AI-powered social media post.
            </p>

            <Link to="/create-post">
              <Button className="mt-6 gap-2">
                <Plus className="h-4 w-4" />
                Create Post
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Posts;
