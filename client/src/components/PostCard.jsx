import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function PostCard({ post, onDelete }) {
  const navigate = useNavigate();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  async function handleDeleteAction() {
    await onDelete(post._id);
  }
  return (
    <>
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
              onClick={() => setIsDeleteOpen(true)}
            >
              Delete
            </Button>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Post</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this post.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDeleteAction}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}