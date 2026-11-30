import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { Editor } from "@tinymce/tinymce-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export type FormFields = {
  title: string;
  content: string;
  thumbnailUrl: string;
  description?: string | null;
  seoName?: string | null;
};

export default function CreatePost() {
  const navigate = useNavigate();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormFields>();

  const onSubmit: SubmitHandler<FormFields> = async (data) => {
    try {
      const res = await fetch("/api/postCreation", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError("root", {
          type: "server",
          message: body?.message ?? "Failed to create the post.",
        });
        return;
      }

      navigate("/");
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="min-h-screen dark:bg-background flex items-center justify-center">
      <div className="w-full max-w-2xl space-y-4 p-4 flex flex-col">
        <form className="w-full" onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field>
              <Label htmlFor="title">Title</Label>
              <Input className="" id="title" {...register("title")} />
            </Field>
            <Field>
              <Label htmlFor="thumbnailUrl">Thumbnail URL</Label>
              <Input id="thumbnailUrl" {...register("thumbnailUrl")} />
            </Field>
            <Field>
              <Label htmlFor="description">Description</Label>
              <Input id="description" {...register("description")} />
            </Field>
            <Field>
              <Label htmlFor="seoName">SEO Name</Label>
              <Input id="seoName" {...register("seoName")} />
            </Field>
            <Field>
              <Controller
                name="content"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <Editor
                    apiKey={import.meta.env.VITE_TINYMCE_API_KEY}
                    value={field.value ?? ""}
                    onEditorChange={(html) => field.onChange(html)}
                    init={{
                      height: 400,
                      menubar: false,
                      skin: "oxide-dark",
                      content_css: "dark",
                      plugins:
                        "lists link image table code codesample charmap wordcount",
                      toolbar:
                        "undo redo | blocks | bold italic underline | bullist numlist | link image table codesample | code",
                    }}
                  />
                )}
              />
            </Field>
          </FieldGroup>
          {errors.root && (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {errors.root.message}
            </p>
          )}
          <Button
            variant="default"
            className="bg-[#D9532C] hover:bg-[#C74B2A] px-4 py-4 mt-4"
            type="submit"
          >
            Save post
          </Button>
        </form>
      </div>
    </div>
  );
}
