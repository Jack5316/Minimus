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
        title: 'StableDiffusion',
        downloadFilePath: '/models/StableDiffusion.exe', 
        videoFilePath: '/models/StableDiffusion.mp4', 
        modelType: 'image', // Enum value should be capitalized
        modelSize: 'small',     // Use number for modelSize
        modelDifficulty: 'easy' // Enum value should be capitalized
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
        modelDifficulty: 'medium' // Enum value should be capitalized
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
