import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
export default function PostCard({ post, onDelete }) {
  const navigate = useNavigate();
  return (
    <Card>
      <CardHeader>
        <CardTitle>{post.title || "Untitled"}</CardTitle>
      </CardHeader>

      <CardContent>
        <p>{post.textContent}</p>

        {post.image.length > 0 && (
          <img
            src={post.image[0].url}
            alt={post.title}
            className="mt-4 h-56 w-full rounded-lg object-cover"
          />
        )}

        <p className="mt-4 text-sm text-gray-500">
          Status: {post.status}
        </p>

        <div className="mt-4 flex gap-3">
          {post.status !== "published" && (
            <Button
              variant="outline"
              onClick={() => navigate(`/edit-post/${post._id}`)}
            >
              Edit
            </Button>
          )}

          <Button
            variant="destructive"
            onClick={() => onDelete(post._id)}
          >
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}