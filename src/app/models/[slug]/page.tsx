import { notFound } from 'next/navigation';
import { getModelBySlug } from "@/lib/services/modelServices";
import { Prisma } from '@prisma/client';

type Props = {
  params: {
    slug: string
  }
}

export default async function ModelPage({ params }: Props) {
  const model = await getModelBySlug(params.slug);

  if (!model) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-4">{model.title}</h1>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <p className="text-lg mb-4">{model.fullDescription}</p>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <h3 className="font-semibold">Model Type</h3>
              <p>{model.modelType}</p>
            </div>
            <div>
              <h3 className="font-semibold">Size</h3>
              <p>{model.modelSize}</p>
            </div>
            <div>
              <h3 className="font-semibold">Difficulty</h3>
              <p>{model.modelDifficulty}</p>
            </div>
          </div>

          <div className="flex gap-4">
            <a
              href={model.downloadFilePath}
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
            >
              Download Model
            </a>
            <a
              href={model.videoFilePath}
              className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600"
            >
              Watch Tutorial
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
