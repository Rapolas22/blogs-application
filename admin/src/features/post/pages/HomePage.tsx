import Header from "@/components/header";
import Card from "../../card/pages/Card";
import { usePosts } from "../hooks/usePosts";
import { usePostRemove } from "../hooks/usePostRemove";

export default function HomePage() {
  const { data: posts, isPending, error, isError } = usePosts();

  const mutation = usePostRemove();

  return (
    <main className="min-h-screen max-w-screen dark:bg-background dark:text-foreground">
      <Header />
      <div className="mr-4 flex flex-col items-center gap-4 p-6">
        {isPending && <p>Loading posts...</p>}
        {isError && <p>{error.message}</p>}
        {posts &&
          posts.map((post) => (
            <Card
              key={post.id}
              post={post}
              onDelete={() => mutation.mutate(post.id)}
            />
          ))}
      </div>
    </main>
  );
}
