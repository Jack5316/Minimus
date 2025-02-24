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
        modelDifficulty: 'easy', // Enum value should be capitalized
        summary: 'State-of-the-art image generation model for creating stunning visuals from text descriptions.',
        url: '/models/stable-diffusion',
        imageUrl: '/gallery-placeholder.svg',
        fullDescription: 'blablabla',
        slug: 'stable-diffusion'
    }
  });

  const model2 = await prisma.model.upsert({
    where: {
        modelID: 2 // NewModel
    },
    update: {},
    create: {
        title: 'Whisper',
        slug: 'whisper',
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
        slug: 'gpt-2',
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

  const user1 = await prisma.minimisUser.upsert({
    where: {
        userID: 1 // new user
    },
    update: {},
    create: {
      email: 'abc@gmail.com',
      userRole: 'student',
      isBanned:   false,
      isModerator: false,
    }
  });

  const modelCreation1 = await prisma.modelCreation.upsert({
    where: {
        creationID: 1 // new creation
    },
    update: {},
    create: {
      title: "AI Art Gallery",
      description: "A collection of community-created artwork using our AI models.",
      summary: "A collection of community-created artwork using our AI models.",
      numberOfUpvote: 95,
      numberOfDownvote: 5,
      modelID: 1,
      userID: 1,
      timePosted: new Date('2025-02-20T19:45:00Z'),
      promptsUsed: "A futuristic cityscape at night",

      url: "/projects/ai-art",
      imageUrl: "/gallery-placeholder.svg",
    }
  });


  const modelCreation2 = await prisma.modelCreation.upsert({
    where: {
        creationID: 2 // new creation
    },
    update: {},
    create: {
      title: "Text Adventure Game",
      description: "Lord of The Rings inspired game!",
      summary: "An interactive story generator powered by AI language models.",
      numberOfUpvote: 1,
      numberOfDownvote: 0,
      modelID: 3,
      userID: 1,
      timePosted: new Date('2025-02-21T19:45:00Z'),
      promptsUsed: "I'm a hobbit in a fantasy world, build me a game!",

      url: "/projects/text-adventure",
      imageUrl: "/gallery-placeholder.svg",
    }
  });

  const modelCreation3 = await prisma.modelCreation.upsert({
    where: {
        creationID: 3 // new creation
    },
    update: {},
    create: {
      title: "Transformers 3: Dark of The Moon Subtitles",
      description: "The best movie's subtitles",
      summary: "Subtitles for the movie Transformers 3: Dark of The Moon",
      numberOfUpvote: 1000,
      numberOfDownvote: 0,
      modelID: 2,
      userID: 1,
      timePosted: new Date('2025-02-22T19:45:00Z'),
      promptsUsed: "NA - I just uploaded a 16 bit .wav file!",

      url: "/projects/transformers-subtitles",
      imageUrl: "/gallery-placeholder.svg",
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
