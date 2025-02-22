import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  
  // Seeding Models
  const model1 = await prisma.model.upsert({
    where: { 
        modelID: 1 // StableDiffusion
    },
    update: {},
    create: {
        title: 'Stable Diffusion',
        downloadFilePath: '/models/StableDiffusion.exe', 
        videoFilePath: '/models/StableDiffusion.mp4', 
        modelType: 'image', // Enum value should be capitalized
        modelSize: 'small',     // Use number for modelSize
        modelDifficulty: 'easy', // Enum value should be capitalized
        summary: 'State-of-the-art image generation model for creating stunning visuals from text descriptions.',
        url: '/models/stable-diffusion',
        imageUrl: '/gallery-placeholder.svg',
        fullDescription: 'blablabla'
    }
  });

  const model2 = await prisma.model.upsert({
    where: { 
        modelID: 2 // NewModel
    },
    update: {},
    create: {
        title: 'Whisper',
        downloadFilePath: '/models/Whisper.exe', 
        videoFilePath: '/models/Whisper.mp4', 
        modelType: 'audio', // Enum value should be capitalized
        modelSize: 'small',    // Use number for modelSize
        modelDifficulty: 'medium', // Enum value should be capitalized
        summary: 'A powerful AI that listens to your words and magically transforms them into accurate transcriptions, no matter the language!',
        url: '/models/whisper',
        imageUrl: '/gallery-placeholder.svg',
        fullDescription: 'blablabla'
    }
  });

  const model3 = await prisma.model.upsert({
    where: { 
        modelID: 3 // NewModel
    },
    update: {},
    create: {
        title: 'GPT-2',
        downloadFilePath: '/models/gpt.exe', 
        videoFilePath: '/models/gpt.mp4', 
        modelType: 'text', // Enum value should be capitalized
        modelSize: 'small',    // Use number for modelSize
        modelDifficulty: 'easy', // Enum value should be capitalized
        summary: "Natural language processing model capable of generating human-like text across various topics.",
        url: '/models/gpt2',
        imageUrl: '/gallery-placeholder.svg',
        fullDescription: 'blablabla'
    }
  });


  console.log('Database seeded!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
