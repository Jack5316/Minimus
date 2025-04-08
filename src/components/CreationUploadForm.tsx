"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { TiptapEditor } from "@/components/ui/tiptap-editor"

// Form schema based on ModelCreation
const creationFormSchema = z.object({
  title: z.string()
    .min(3, "Title must be at least 3 characters")
    .max(150, "Title must be less than 150 characters"),
  summary: z.string()
    .min(10, "Summary must be at least 10 characters")
    .max(400, "Summary must be less than 400 characters"),
  description: z.string()
    .min(10, "Description must be at least 10 characters"),
  modelId: z.string().min(1, "Please select a model"),
  licenseId: z.string().min(1, "Please select a license"),
  // We'll add file upload and tags later
})

type CreationFormValues = z.infer<typeof creationFormSchema>

interface CreationUploadFormProps {
  initialData?: {
    creationID: number;
    title: string;
    slug: string;
    summary: string;
    fullDescription: string;
    modelId?: number;
    licenseId?: number;
  };
  isEditing?: boolean;
}

export function CreationUploadForm({ initialData, isEditing = false }: CreationUploadFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<CreationFormValues>({
    resolver: zodResolver(creationFormSchema),
    defaultValues: {
      title: initialData?.title || "",
      summary: initialData?.summary || "",
      description: initialData?.fullDescription || "",
      modelId: initialData?.modelId?.toString() || "",
      licenseId: initialData?.licenseId?.toString() || "",
    },
  })

  async function onSubmit(data: CreationFormValues) {
    try {
      setIsSubmitting(true)

      const endpoint = isEditing && initialData
        ? `/api/creations/${initialData.creationID}`
        : "/api/creations"

      const method = isEditing ? "PUT" : "POST"

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || `Failed to ${isEditing ? 'update' : 'create'} creation`)
      }

      // Show success message
      toast.success(`Creation ${isEditing ? 'updated' : 'uploaded'} successfully!`)

      // Redirect to the new creation page
      router.push(`/creations/${result.slug}`)
    } catch (error) {
      console.error("Submission error:", error)
      toast.error(`Failed to ${isEditing ? 'update' : 'upload'} creation. Please try again.`)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Creation' : 'Upload Your Creation'}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

             {/* Model Selection Section */}
             <div className="space-y-4">
              <h3 className="text-lg font-medium">Model Selection</h3>
              <FormField
                control={form.control}
                name="modelId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>AI Model</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a model" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="1">Stable Diffusion</SelectItem>
                        <SelectItem value="2">Whisper</SelectItem>
                        <SelectItem value="3">GPT-2</SelectItem>
                        <SelectItem value="4">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Choose the AI model used for your creation
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            {/* Creation Info Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Basic Information</h3>
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your creation title" {...field} />
                    </FormControl>
                    <FormDescription>
                      Give your creation a clear, descriptive title
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="summary"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Summary</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="A brief summary of your creation..."
                        className="min-h-[80px]"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      A short summary that will appear in the gallery view (max 400 characters)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <TiptapEditor
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Describe your creation in detail..."
                      />
                    </FormControl>
                    <FormDescription>
                      Provide a detailed description of your creation. Rich text formatting is supported.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />



            {/* License Selection Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">License</h3>
              <FormField
                control={form.control}
                name="licenseId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>License</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a license" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="1">MIT License</SelectItem>
                        <SelectItem value="2">Creative Commons BY-SA 4.0</SelectItem>
                        <SelectItem value="3">Apache 2.0</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Choose how others can use your creation
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (isEditing ? "Updating..." : "Uploading...") : (isEditing ? "Update Creation" : "Upload Creation")}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
