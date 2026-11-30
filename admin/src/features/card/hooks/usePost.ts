import { useMutation, useQueryClient } from "@tanstack/react-query";

export const usePost = (postId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (published: boolean) => {
      return await fetch(`/api/posts/${postId}/publish`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published }),
      }).then((response) => {
        if (!response.ok) {
          throw new Error("Failed to update post status");
        }
        return response.json();
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
};
