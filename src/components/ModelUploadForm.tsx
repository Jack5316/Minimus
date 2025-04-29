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
import { useState, useEffect } from "react"
import { toast } from "sonner"
import { TiptapEditor } from "@/components/ui/tiptap-editor"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { InfoIcon, Upload, X, FileIcon, ImageIcon } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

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
  operatingSystem: z.string().min(1, "Please select an operating system"),
  ramRequiredGB: z.string().min(1, "RAM requirement is required"),
  spaceRequiredMB: z.string().min(1, "Storage space requirement is required"),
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
    operatingSystem: string;
    ramRequiredGB: string;
    spaceRequiredMB: string;
  };
  isEditing?: boolean;
}

export function ModelUploadForm({ initialData, isEditing = false }: ModelUploadFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [licenses, setLicenses] = useState<{ id: number; name: string }[]>([])
  const [files, setFiles] = useState<FileWithProgress[]>([])
  const [photos, setPhotos] = useState<FileWithProgress[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [isDraggingPhotos, setIsDraggingPhotos] = useState(false)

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
      operatingSystem: initialData?.operatingSystem || "",
      ramRequiredGB: initialData?.ramRequiredGB?.toString() || "",
      spaceRequiredMB: initialData?.spaceRequiredMB?.toString() || "",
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
      setIsDragging(true);
    } else {
      setIsDraggingPhotos(true);
    }
  };

  const handleDragLeave = (type: 'files' | 'photos') => {
    if (type === 'files') {
      setIsDragging(false);
    } else {
      setIsDraggingPhotos(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, type: 'files' | 'photos') => {
    e.preventDefault();

    if (type === 'files') {
      setIsDragging(false);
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
    const MAX_FILES = type === 'files' ? 1 : 1; // 1 file max, 1 photo max

    // Check if adding these files would exceed the limit
    const currentCount = type === 'files' ? files.length : photos.length;
    if (currentCount >= MAX_FILES) {
      toast.error(`You can only upload ${MAX_FILES} ${type === 'files' ? 'file' : 'image'} maximum.`);
      return;
    }

    // Calculate how many more files can be added
    const remainingSlots = MAX_FILES - currentCount;
    if (newFiles.length > remainingSlots) {
      toast.warning(`Only the first ${remainingSlots} ${type === 'files' ? 'file' : 'image'} will be added. Maximum allowed is ${MAX_FILES}.`);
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

  async function onSubmit(data: ModelFormValues) {
    const userData = await getUserCookieData();
    if (!userData) {
      window.location.href = "/login"
      return;
    }

    // Validate minimum required files
    if (files.length === 0) {
      toast.error("You must upload at least 1 download file");
      return;
    }

    if (photos.length === 0) {
      toast.error("You must upload at least 1 image file");
      return;
    }

    try {
      setIsSubmitting(true);

      let chosenFunction;
      if (isEditing && initialData) {
        chosenFunction = await editModel(initialData.modelID, data);
      } else {
        chosenFunction = await createModel(data, Number(userData.userID), files[0], photos[0]);
      }

      // Redirect to the new model page
      router.push(`/models/${chosenFunction}`)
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
            {/* File upload section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Model Files</h3>
              <div
                className={cn(
                  "border-2 border-dashed rounded-lg p-6 transition-colors flex flex-col items-center justify-center gap-4",
                  isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25"
                )}
                onDragOver={(e) => handleDragOver(e, 'files')}
                onDragLeave={() => handleDragLeave('files')}
                onDrop={(e) => handleDrop(e, 'files')}
              >
                <div className="flex flex-col items-center justify-center text-center">
                  <Upload className="h-10 w-10 text-muted-foreground mb-2" />
                  <h3 className="font-medium text-lg">Drag and drop your files</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    or click to browse from your computer (maximum 1 file)
                  </p>
                  <Input
                    type="file"
                    className="hidden"
                    id="file-upload"
                    onChange={(e) => handleFileChange(e, 'files')}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById("file-upload")?.click()}
                    type="button"
                  >
                    Select Files
                  </Button>
                </div>
              </div>

              {/* List of files */}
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

            <Separator className="my-6" />

            {/* Photo Upload Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Model Images</h3>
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
                  <h3 className="font-medium text-lg">Drag and drop screenshots</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Upload image showcasing your model (maximum 1 image)
                  </p>
                  <Input
                    type="file"
                    className="hidden"
                    id="model-photo-upload"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'photos')}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById("model-photo-upload")?.click()}
                    type="button"
                  >
                    Select Images
                  </Button>
                </div>
              </div>

              {/* Photo preview grid */}
              {photos.length > 0 && (
                <div className="space-y-2 mt-4">
                  <h4 className="text-sm font-medium">Screenshots</h4>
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

            <Separator className="my-6" />

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Model Information</h3>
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

              <h3 className="text-lg font-medium">Model Details</h3>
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
                  name="operatingSystem"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Operating System
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <InfoIcon className="h-4 w-4 text-muted-foreground inline-block align-text-bottom ml-2" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">Select the operating system(s) your model is compatible with</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select operating system" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Windows">Windows</SelectItem>
                          <SelectItem value="macOS">macOS</SelectItem>
                          <SelectItem value="Linux">Linux</SelectItem>
                          <SelectItem value="Cross-platform">Cross-platform</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="ramRequiredGB"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        RAM Required (GB)
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <InfoIcon className="h-4 w-4 text-muted-foreground inline-block align-text-bottom ml-2" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">Enter the minimum RAM required to run the model in gigabytes</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          placeholder="e.g. 8"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="spaceRequiredMB"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Storage Space Required (MB)
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <InfoIcon className="h-4 w-4 text-muted-foreground inline-block align-text-bottom ml-2" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">Enter the storage space required for the model in megabytes</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          placeholder="e.g. 5000"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="licenseId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        License
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <InfoIcon className="h-4 w-4 text-muted-foreground inline-block align-text-bottom ml-2" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">Select the appropriate license for your model to clarify how others can use it</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </FormLabel>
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
