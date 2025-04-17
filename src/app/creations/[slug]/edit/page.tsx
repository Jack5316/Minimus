"use server"

import { notFound } from "next/navigation"
import { CreationUploadForm } from "@/components/CreationUploadForm"
import { prisma } from "@/lib/prisma"



interface EditCreationPageProps {
  params: Promise<{
    slug: string
  }>;
}

async function getCreation(slug: string) {
  const creation = await prisma.modelCreation.findUnique({
    where: { slug },
    include: {
      model: true,
      license: true,
    },
  })

  if (!creation) {
    return null
  }

  return creation
}

export default async function EditCreationPage({ params }: EditCreationPageProps) {
  const { slug } = await params
  const creation = await getCreation(slug)

  if (!creation) {
    notFound()
  }

  return (
    <div className="container py-10">
      <CreationUploadForm
        initialData={{
          creationID: creation.creationID,
          title: creation.title,
          slug: creation.slug,
          summary: creation.summary,
          fullDescription: creation.description,
          modelId: creation.modelID,
          licenseId: creation.licenseId,
        }}
        isEditing={true}
      />
    </div>
  )
}
