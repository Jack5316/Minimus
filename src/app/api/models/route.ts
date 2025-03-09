import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { NextResponse } from "next/server"
import * as z from "zod"

const modelSchema = z.object({
  title: z.string().min(3).max(50),
  slug: z.string().min(3).max(50).regex(/^[a-z0-9-]+$/),
  repoLink: z.string().url().min(1),
  summary: z.string().min(10).max(400),
  fullDescription: z.string().min(10),
  ethicalUse: z.string().min(10),
  licenseId: z.string().min(1),
  modelType: z.string().min(1),
  modelSize: z.string().min(1),
  modelDifficulty: z.string().min(1),
})

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()

    // Validate the request body
    const validationResult = modelSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { error: "Invalid data", details: validationResult.error.format() },
        { status: 400 }
      )
    }

    const data = validationResult.data

    // Check if slug is already taken
    const existingModel = await prisma.model.findUnique({
      where: { slug: data.slug },
    })

    if (existingModel) {
      return NextResponse.json(
        { error: "Slug already exists. Please choose a different one." },
        { status: 400 }
      )
    }

    // Create the model
    const model = await prisma.model.create({
      data: {
        title: data.title,
        slug: data.slug,
        repoLink: data.repoLink,
        summary: data.summary,
        fullDescription: data.fullDescription,
        ethicalUse: data.ethicalUse,
        modelType: data.modelType as any, // Cast to the enum type
        modelSize: data.modelSize as any, // Cast to the enum type
        modelDifficulty: data.modelDifficulty as any, // Cast to the enum type

        // Set default values for other required fields
        tagline: data.title,
        hardwareReqs: "Standard",
        instructions: [],
        exampleUsage: "",
        additionalResources: [],
        demoMediaUrl: "",
        useCases: [],
        downloadFilePath: "",
        videoFilePath: "",
        imageUrl: "/placeholder-model.png",
      },
    })

    return NextResponse.json({
      success: true,
      slug: model.slug
    })

  } catch (error) {
    console.error("Error creating model:", error)
    return NextResponse.json(
      { error: "Failed to create model" },
      { status: 500 }
    )
  }
}
