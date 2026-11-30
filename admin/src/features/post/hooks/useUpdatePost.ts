import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { FormFields } from "@/pages/createPost";

export const useUpdatePost = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      postId,
      data,
    }: {
      postId: number;
      data: FormFields;
    }) => {
      const response = await fetch(`/api/patchPosts/${postId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to update post");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
};
