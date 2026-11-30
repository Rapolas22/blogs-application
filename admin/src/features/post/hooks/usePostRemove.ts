import { deletePost } from "../api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const usePostRemove = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (postId: number) => deletePost(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
};
