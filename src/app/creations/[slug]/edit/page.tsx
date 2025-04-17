"use server"

import { notFound } from "next/navigation"
import { CreationUploadForm } from "@/components/CreationUploadForm"
import { prisma } from "@/lib/prisma"
import { checkIfCreationOwner } from "@/actions/creations/[creationSlug]/checkIfCreationOwner"
import { getUserCookieData } from "@/actions/user/cookie/getUserCookieData"
import { redirect } from "next/navigation"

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

//wait function to simulate loading
async function wait(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export default async function EditCreationPage({ params }: EditCreationPageProps) {
  const { slug } = await params
  const creation = await getCreation(slug);

  if (!creation) {
    notFound()
  }

  //get cookie data and wait because it takes a while to load
  const userData = await getUserCookieData();
  await wait(1000); //wait 1 sec

  //check if the user is logged in and if the creation belongs to the user
  const isOwner = await checkIfCreationOwner(creation?.creationID, Number(userData?.userID));

  if (!(isOwner || userData?.isModerator)) {
    redirect(`/creations/${slug}`);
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
