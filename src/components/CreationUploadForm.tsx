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

// Form schema based on ModelCreation
const creationFormSchema = z.object({
  title: z.string()
    .min(3, "Title must be at least 3 characters")
    .max(150, "Title must be less than 150 characters"),
  description: z.string()
    .min(10, "Description must be at least 10 characters")
    .max(1000, "Description must be less than 1000 characters"),
  modelId: z.string().min(1, "Please select a model"),
  licenseId: z.string().min(1, "Please select a license"),
  // We'll add file upload and tags later
})

type CreationFormValues = z.infer<typeof creationFormSchema>

export function CreationUploadForm() {
  const form = useForm<CreationFormValues>({
    resolver: zodResolver(creationFormSchema),
    defaultValues: {
      title: "",
      description: "",
      modelId: "",
      licenseId: "",
    },
  })

  function onSubmit(data: CreationFormValues) {
    console.log(data)
    // We'll implement this later
  }

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>Upload Your Creation</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Basic Info Section */}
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
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe your creation..."
                        className="min-h-[150px]"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Provide a detailed description of your creation. Markdown is supported.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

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
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Choose the AI model you used for your creation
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

            <Button type="submit">Upload Creation</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
