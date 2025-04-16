import { notFound } from "next/navigation"
import { ModelUploadForm } from "@/components/ModelUploadForm"
import { prisma } from "@/lib/prisma"

interface EditModelPageProps {
  params: Promise<{
    slug: string
  }>;
}

async function getModel(slug: string) {
  const model = await prisma.model.findUnique({
    where: { slug },
    include: {
      license: true,
      tags: true,
    },
  })

  if (!model) {
    return null
  }

  return model
}

export default async function EditModelPage({ params }: EditModelPageProps) {
  const { slug } = await params
  const model = await getModel(slug)

  if (!model) {
    notFound()
  }

  return (
    <div className="container py-10">
      <ModelUploadForm
        initialData={{
          modelID: model.modelID,
          title: model.title,
          slug: model.slug,
          repoLink: model.repoLink || "",
          summary: model.summary,
          fullDescription: model.fullDescription,
          ethicalUse: model.ethicalUse,
          licenseId: model.licenseId || 0,
          modelType: model.modelType,
          modelSize: model.modelSize,
          modelDifficulty: model.modelDifficulty,
        }}
        isEditing={true}
      />
    </div>
  )
}
