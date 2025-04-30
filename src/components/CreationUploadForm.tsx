"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import Image from "next/image"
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
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { Upload, X, FileIcon, ImageIcon } from "lucide-react"

import { getUserCookieData } from "@/actions/user/cookie/getUserCookieData";
import { createCreation } from "@/actions/creations/createCreations";
import { createCreationNoFile } from "@/actions/creations/createCreationNoFile";
import { editCreation } from "@/actions/creations/[creationSlug]/editCreation";
import { getAllModelTitles } from "@/actions/models/getAllModelTitles";

import { useEffect } from "react";

// Form schema based on ModelCreation
const creationFormSchema = z.object({
  title: z.string()
    .min(3, "Title must be at least 3 characters")
    .max(150, "Title must be less than 150 characters"),
  summary: z.string()
    .min(10, "Summary must be at least 10 characters")
    .max(400, "Summary must be less than 400 characters"),
  fullDescription: z.string()
    .min(10, "Description must be at least 10 characters"),
  modelId: z.string().min(1, "Please select a model"),
  licenseId: z.string().min(1, "Please select a license"),
})

// File type
interface FileWithProgress {
  file: File;
  id: string;
  progress: number;
  uploaded: boolean;
  error?: string;
  url?: string;
}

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

interface ModelItem {
  modelID: number;
  title: string;
}

export function CreationUploadForm({ initialData, isEditing = false }: CreationUploadFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [files, setFiles] = useState<FileWithProgress[]>([])
  const [photos, setPhotos] = useState<FileWithProgress[]>([])
  const [isDraggingFiles, setIsDraggingFiles] = useState(false)
  const [isDraggingPhotos, setIsDraggingPhotos] = useState(false)

  const [models, setModels] = useState<ModelItem[]>([]);

  useEffect(() => {
    const loadModels = async () => {
      try {
        const modelData = await getAllModelTitles();
        setModels(modelData || []);
      } catch (error) {
        console.error("Failed to load models:", error);
      }
    };

    loadModels();
  }, []);


  const form = useForm<CreationFormValues>({
    resolver: zodResolver(creationFormSchema),
    defaultValues: {
      title: initialData?.title || "",
      summary: initialData?.summary || "",
      fullDescription: initialData?.fullDescription || "",
      modelId: initialData?.modelId?.toString() || "",
      licenseId: initialData?.licenseId?.toString() || "",
    },
  })

  // Handle file upload
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, type: 'files' | 'photos') => {
    const selectedFiles = event.target.files;
    if (selectedFiles) {
      if (type === 'files') {
        addFiles(Array.from(selectedFiles), type);
      } else {
        // Filter for image files
        const imageFiles = Array.from(selectedFiles).filter(file =>
          file.type.startsWith('image/')
        );

        if (imageFiles.length !== selectedFiles.length) {
          toast.error("Some files were skipped because they are not images");
        }

        addFiles(imageFiles, type);
      }
    }
    // Reset the input
    event.target.value = '';
  };

  // Handle drag and drop
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, type: 'files' | 'photos') => {
    e.preventDefault();
    if (type === 'files') {
      setIsDraggingFiles(true);
    } else {
      setIsDraggingPhotos(true);
    }
  };

  const handleDragLeave = (type: 'files' | 'photos') => {
    if (type === 'files') {
      setIsDraggingFiles(false);
    } else {
      setIsDraggingPhotos(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, type: 'files' | 'photos') => {
    e.preventDefault();

    if (type === 'files') {
      setIsDraggingFiles(false);
    } else {
      setIsDraggingPhotos(false);
    }

    if (e.dataTransfer.files) {
      if (type === 'files') {
        addFiles(Array.from(e.dataTransfer.files), type);
      } else {
        // Filter for image files
        const imageFiles = Array.from(e.dataTransfer.files).filter(file =>
          file.type.startsWith('image/')
        );

        if (imageFiles.length !== e.dataTransfer.files.length) {
          toast.error("Some files were skipped because they are not images");
        }

        addFiles(imageFiles, type);
      }
    }
  };

  // Add files to state and simulate upload
  const addFiles = (newFiles: File[], type: 'files' | 'photos') => {
    // Check file size limits
    const MAX_FILE_SIZE = type === 'files' ? 1024 * 1024 * 1024 : 5 * 1024 * 1024; // 1GB for files, 5MB for images
    const sizeLimit = type === 'files' ? '1GB' : '5MB';
    
    // Check file count limits
    const MAX_FILES = type === 'files' ? 1 : 3; // 1 file max, 3 photos max
    
    // Check if adding these files would exceed the limit
    const currentCount = type === 'files' ? files.length : photos.length;
    if (currentCount >= MAX_FILES) {
      toast.error(`You can only upload ${MAX_FILES} ${type === 'files' ? 'file' : 'images'} maximum.`);
      return;
    }
    
    // Calculate how many more files can be added
    const remainingSlots = MAX_FILES - currentCount;
    if (newFiles.length > remainingSlots) {
      toast.warning(`Only the first ${remainingSlots} ${type === 'files' ? 'file' : 'images'} will be added. Maximum allowed is ${MAX_FILES}.`);
      newFiles = newFiles.slice(0, remainingSlots);
    }

    const validFiles = [];
    const oversizedFiles = [];

    for (const file of newFiles) {
      if (file.size > MAX_FILE_SIZE) {
        oversizedFiles.push(file.name);
      } else {
        validFiles.push(file);
      }
    }

    // Show error for oversized files
    if (oversizedFiles.length > 0) {
      toast.error(
        `${oversizedFiles.length} ${type === 'files' ? 'file(s)' : 'image(s)'} exceeded the ${sizeLimit} limit: ${oversizedFiles.join(', ')}`
      );
    }

    // Continue with valid files
    const filesToAdd = validFiles.map(file => ({
      file,
      id: crypto.randomUUID(),
      progress: 0,
      uploaded: false,
      url: type === 'photos' ? URL.createObjectURL(file) : undefined
    }));

    if (type === 'files') {
      setFiles(prev => [...prev, ...filesToAdd]);
    } else {
      setPhotos(prev => [...prev, ...filesToAdd]);
    }

    // Simulate file upload progress for each file
    filesToAdd.forEach(fileWithProgress => {
      simulateFileUpload(fileWithProgress.id, type);
    });
  };

  // Simulate file upload with progress
  const simulateFileUpload = (fileId: string, type: 'files' | 'photos') => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 10) + 5;

      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);

        if (type === 'files') {
          setFiles(prev =>
            prev.map(f =>
              f.id === fileId ? { ...f, progress: 100, uploaded: true } : f
            )
          );
        } else {
          setPhotos(prev =>
            prev.map(f =>
              f.id === fileId ? { ...f, progress: 100, uploaded: true } : f
            )
          );
        }

        toast.success(`${type === 'files' ? 'File' : 'Photo'} uploaded successfully`);
      } else {
        if (type === 'files') {
          setFiles(prev =>
            prev.map(f =>
              f.id === fileId ? { ...f, progress } : f
            )
          );
        } else {
          setPhotos(prev =>
            prev.map(f =>
              f.id === fileId ? { ...f, progress } : f
            )
          );
        }
      }
    }, 500);
  };

  // Remove a file
  const removeFile = (fileId: string, type: 'files' | 'photos') => {
    if (type === 'files') {
      setFiles(prev => prev.filter(f => f.id !== fileId));
    } else {
      const fileToRemove = photos.find(f => f.id === fileId);
      if (fileToRemove?.url) {
        URL.revokeObjectURL(fileToRemove.url);
      }
      setPhotos(prev => prev.filter(f => f.id !== fileId));
    }
  };

  async function onSubmit(data: CreationFormValues) {

    const userData = await getUserCookieData();
    if (!userData) {
      window.location.href = "/login"
      return;
    }

    // // Validate minimum required files
    // if (files.length === 0) {
    //   toast.error("You must upload at least 1 download file");
    //   return;
    // }

    if (photos.length === 0) {
      toast.error("You must upload at least 1 image file");
      return;
    }

    try {
      setIsSubmitting(true);

      let chosenFunction;
      if (isEditing && initialData) {
        if (files.length > 0 && photos.length > 0) {
          chosenFunction = await editCreation(data, initialData.creationID, files[0], photos);
        } else if (files.length > 0 && photos.length === 0) {
          chosenFunction = await editCreation(data, initialData.creationID, files[0], undefined);
        } else if (files.length === 0 && photos.length > 0) {
          chosenFunction = await editCreation(data, initialData.creationID, undefined, photos);
        } else {
          chosenFunction = await editCreation(data, initialData.creationID, undefined, undefined);
        }
      } else {
        if (files.length === 0) {
          chosenFunction = await createCreationNoFile(data, Number(userData.userID), photos);
        } else {
          chosenFunction = await createCreation(data, Number(userData.userID), files[0], photos);
        }
      }

       // Redirect to the new creations page
       router.push(`/creations/${chosenFunction}`)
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

            {/* File Upload Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Files</h3>
              <div
                className={cn(
                  "border-2 border-dashed rounded-lg p-6 transition-colors flex flex-col items-center justify-center gap-4",
                  isDraggingFiles ? "border-primary bg-primary/5" : "border-muted-foreground/25"
                )}
                onDragOver={(e) => handleDragOver(e, 'files')}
                onDragLeave={() => handleDragLeave('files')}
                onDrop={(e) => handleDrop(e, 'files')}
              >
                <div className="flex flex-col items-center justify-center text-center">
                  <Upload className="h-10 w-10 text-muted-foreground mb-2" />
                  <h3 className="font-medium text-lg">Drag and drop your files</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Upload any related files for your creation (maximum 1 file)
                  </p>
                  <Input
                    type="file"
                    className="hidden"
                    id="creation-file-upload"
                    onChange={(e) => handleFileChange(e, 'files')}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById("creation-file-upload")?.click()}
                    type="button"
                  >
                    Select Files
                  </Button>
                </div>
              </div>

              {/* List of uploaded files */}
              {files.length > 0 && (
                <div className="space-y-2 mt-4">
                  <h4 className="text-sm font-medium">Files</h4>
                  <div className="space-y-2">
                    {files.map((file) => (
                      <div key={file.id} className="border rounded-md p-3">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <FileIcon className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium truncate max-w-[200px]">
                              {file.file.name}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              ({(file.file.size / 1024 / 1024).toFixed(2)} MB)
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => removeFile(file.id, 'files')}
                            type="button"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <Progress value={file.progress} className="h-1 w-full" />
                        <div className="flex justify-end mt-1">
                          <span className="text-xs text-muted-foreground">
                            {file.uploaded ? "Completed" : `${file.progress}%`}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Separator />

            {/* Photo Upload Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Photos</h3>
              <div
                className={cn(
                  "border-2 border-dashed rounded-lg p-6 transition-colors flex flex-col items-center justify-center gap-4",
                  isDraggingPhotos ? "border-primary bg-primary/5" : "border-muted-foreground/25"
                )}
                onDragOver={(e) => handleDragOver(e, 'photos')}
                onDragLeave={() => handleDragLeave('photos')}
                onDrop={(e) => handleDrop(e, 'photos')}
              >
                <div className="flex flex-col items-center justify-center text-center">
                  <ImageIcon className="h-10 w-10 text-muted-foreground mb-2" />
                  <h3 className="font-medium text-lg">Drag and drop your photos</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Upload up to 3 images showcasing your creation
                  </p>
                  <Input
                    type="file"
                    className="hidden"
                    id="creation-photo-upload"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'photos')}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById("creation-photo-upload")?.click()}
                    type="button"
                  >
                    Select Photos
                  </Button>
                </div>
              </div>

              {/* Photo preview grid */}
              {photos.length > 0 && (
                <div className="space-y-2 mt-4">
                  <h4 className="text-sm font-medium">Photos</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {photos.map((photo) => (
                      <div key={photo.id} className="relative group">
                        <div className="aspect-square rounded-md overflow-hidden border">
                          {photo.url && (
                            <Image
                              src={photo.url}
                              alt={photo.file.name}

                              width={300}
                              height={300}

                              className="w-full h-full object-cover"
                            />
                          )}
                          {/* Progress overlay */}
                          {photo.progress < 100 && (
                            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center">
                              <Progress value={photo.progress} className="h-1 w-3/4 mb-2" />
                              <span className="text-xs font-medium">{photo.progress}%</span>
                            </div>
                          )}
                        </div>
                        {/* Delete button */}
                        <Button
                          variant="destructive"
                          size="icon"
                          className="h-6 w-6 absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeFile(photo.id, 'photos')}
                          type="button"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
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
                      {models.map((model) => (
                        <SelectItem key={model.modelID} value={model.modelID.toString()}>
                          {model.title}
                        </SelectItem>
                      ))}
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
                name="fullDescription"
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