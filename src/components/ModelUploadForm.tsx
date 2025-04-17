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
import { useState, useEffect } from "react"
import { toast } from "sonner"
import { TiptapEditor } from "@/components/ui/tiptap-editor"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { InfoIcon } from "lucide-react"

import { getAllLicenses } from "@/actions/licenses/getAllLicenses";
import { getUserCookieData } from "@/actions/user/cookie/getUserCookieData";
import { createModel } from "@/actions/models/createModel";
import { editModel } from "@/actions/models/[modelSlug]/editModel";

// Form schema based on Model
const modelFormSchema = z.object({
  title: z.string()
    .min(3, "Title must be at least 3 characters")
    .max(50, "Title must be less than 50 characters"),
  repoLink: z.string()
    .url("Please enter a valid URL")
    .min(1, "Repository link is required"),
  summary: z.string()
    .min(10, "Summary must be at least 10 characters")
    .max(400, "Summary must be less than 400 characters"),
  fullDescription: z.string()
    .min(10, "Description must be at least 10 characters"),
  ethicalUse: z.string()
    .min(10, "Ethical considerations must be at least 10 characters"),
  licenseId: z.string().min(1, "Please select a license"),
  modelType: z.string().min(1, "Please select a model type"),
  modelSize: z.string().min(1, "Please select a model size"),
  modelDifficulty: z.string().min(1, "Please select a difficulty level"),
})

type ModelFormValues = z.infer<typeof modelFormSchema>

interface ModelUploadFormProps {
  initialData?: {
    modelID: number;
    title: string;
    slug: string;
    repoLink: string;
    summary: string;
    fullDescription: string;
    ethicalUse: string;
    licenseId: number;
    modelType: string;
    modelSize: string;
    modelDifficulty: string;
  };
  isEditing?: boolean;
}

export function ModelUploadForm({ initialData, isEditing = false }: ModelUploadFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [licenses, setLicenses] = useState<{ id: number; name: string }[]>([])

  // Fetch licenses
  useEffect(() => {
    const fetchLicenses = async () => {
      try {
        const licenseData = await getAllLicenses();
        setLicenses(licenseData)
      } catch (error) {
        console.error("Failed to fetch licenses:", error)
        toast.error("Failed to load licenses. Please refresh the page.")
      }
    }

    fetchLicenses()
  }, [])

  const form = useForm<ModelFormValues>({
    resolver: zodResolver(modelFormSchema),
    defaultValues: {
      title: initialData?.title || "",
      repoLink: initialData?.repoLink || "",
      summary: initialData?.summary || "",
      fullDescription: initialData?.fullDescription || "",
      ethicalUse: initialData?.ethicalUse || "",
      licenseId: initialData?.licenseId?.toString() || "",
      modelType: initialData?.modelType || "",
      modelSize: initialData?.modelSize || "",
      modelDifficulty: initialData?.modelDifficulty || "",
    },
  })

  async function onSubmit(data: ModelFormValues) {

    const userData = await getUserCookieData();
    if (!userData) {
      window.location.href = "/login"
      return;
    }

    try {
      setIsSubmitting(true);

      let chosenFunction;
      if (isEditing && initialData) {
        chosenFunction = editModel(initialData.modelID, data);
      } else {
        chosenFunction = createModel();
      }
      

      const endpoint = isEditing && initialData
        ? `/api/models/${initialData.modelID}`
        : "/api/models"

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
        throw new Error(result.error || `Failed to ${isEditing ? 'update' : 'create'} model`)
      }

      // Show success message
      toast.success(`Model ${isEditing ? 'updated' : 'uploaded'} successfully!`)

      // Redirect to the new model page
      router.push(`/models/${result.slug}`)
    } catch (error) {
      console.error("Submission error:", error)
      toast.error(`Failed to ${isEditing ? 'update' : 'upload'} model. Please try again.`)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Model' : 'Upload Your Model'}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter model title" {...field} />
                    </FormControl>
                    <FormDescription>
                      The name of your model (max 50 characters)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="repoLink"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Repository Link</FormLabel>
                    <FormControl>
                      <Input placeholder="https://github.com/username/repo" {...field} />
                    </FormControl>
                    <FormDescription>
                      Link to the model repository (required)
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
                        placeholder="Brief summary of your model"
                        {...field}
                        className="resize-none h-20"
                      />
                    </FormControl>
                    <FormDescription>
                      A short description of your model (max 400 characters)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator className="my-6" />

              <FormField
                control={form.control}
                name="fullDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Instructions/Description</FormLabel>
                    <FormControl>
                      <TiptapEditor
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormDescription>
                      Detailed instructions and description of your model
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />


              <FormField
                control={form.control}
                name="ethicalUse"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ethical Considerations</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder=""
                        {...field}
                        className="resize-none h-20"
                      />
                    </FormControl>
                    <FormDescription>
                      Ethical guidelines and considerations for using this model
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator className="my-6" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="modelType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Model Type</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="text">Text</SelectItem>
                          <SelectItem value="image">Image</SelectItem>
                          <SelectItem value="audio">Audio</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="modelSize"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Model Size</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select size" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="small">Small</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="large">Large</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="modelDifficulty"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Difficulty Level</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select difficulty" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="easy">Easy</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="hard">Hard</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="licenseId"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center gap-2">
                        <FormLabel>License</FormLabel>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <InfoIcon className="h-4 w-4 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">Select the appropriate license for your model to clarify how others can use it</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select license" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {licenses.map((license) => (
                            <SelectItem key={license.id} value={license.id.toString()}>
                              {license.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (isEditing ? "Updating..." : "Uploading...") : (isEditing ? "Update Model" : "Upload Model")}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
