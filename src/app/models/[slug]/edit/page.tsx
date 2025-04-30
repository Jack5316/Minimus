import { notFound } from "next/navigation"
import { ModelUploadForm } from "@/components/ModelUploadForm"
import { prisma } from "@/lib/prisma"
import { getUserCookieData } from "@/actions/user/cookie/getUserCookieData"
import { redirect } from "next/navigation"
import { checkIfModelOwner } from "@/actions/models/[modelSlug]/checkIfModelOwner"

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

//wait function to simulate loading
async function wait(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export default async function EditModelPage({ params }: EditModelPageProps) {
  const { slug } = await params
  const model = await getModel(slug)

  if (!model) {
    notFound()
  }

  //get cookie data and wait because it takes a while to load
  const userData = await getUserCookieData();
  await wait(1000); //wait 1 sec

  //check if the user is logged in and if the model belongs to the user
  const isOwner = await checkIfModelOwner(model?.modelID, Number(userData?.userID));

  if (!(isOwner || userData?.isModerator)) {
    redirect(`/models/${slug}`);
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
          modelDifficulty: model.modelDifficulty,
          ramRequiredGB: model.ramRequiredGB.toString(),
          spaceRequiredMB: model.spaceRequiredMB.toString(),
          operatingSystem: model.operatingSystem,
          downloadFilePath: model.downloadFilePath,
          imageUrl: model.imageUrl,
        }}
        isEditing={true}
      />
    </div>
  )
}
