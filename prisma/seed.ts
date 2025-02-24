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
        slug: 'stable-diffusion',
        repoLink: 'https://github.com/leejet/stable-diffusion.cpp',
        tagline: 'AI Image Generation Made Simple',
        hardwareReqs: '✅ 4GB RAM | Windows/macOS/Linux',
        instructions: [
          'Download the model',
          'Run the executable',
          'Input a creative prompt to generate images'
        ],
        exampleUsage: "Try: 'A futuristic city at night'",
        ethicalUse: 'Avoid generating harmful or explicit content.',
        downloadSteps: [
          "1. Download the correct version (Windows, Linux, or MacOS).",
          "2. Find the downloaded .zip file in your Downloads folder. Right-click it, choose 'Extract All,' and pick where you want to save it.",
          "3. Open the extracted folder and double-click 'stable-diffusionCpp-Gui' to start the program.",
          "4. Don't worry if you see lots of settings! We'll keep things simple.",
          "5. At the top of the program, look for the dropdown menu and select 'txt2img.'",
          "6. Set the 'Path to Model' by opening your file explorer, finding the model file, copying its path, and pasting it into the program.",
          "7. Add your 'prompt'—what you want the AI to create. Be creative!",
          "8. If you want to explore advanced settings, check the 'Resources' tab for more tips."
        ],
        
        additionalResources: [
          'Installation guide',
          'Prompt tips!',
          'Community discussions'
        ],
        demoMediaUrl: '/models/stable-diffusion-demo.gif',
        useCases: [
          'Art',
          'Creative storytelling',
          'Classroom projects'
        ],
        downloadFilePath: '/models/StableDiffusion.exe',
        videoFilePath: '/models/StableDiffusion.mp4',
        modelType: 'image',
        modelSize: 'small',
        modelDifficulty: 'medium',
        summary: 'State-of-the-art image generation model for creating stunning visuals from text descriptions.',
        imageUrl: '/gallery-placeholder.svg',
        fullDescription: 'A pure C/C++ implementation of Stable Diffusion that generates high-quality images from text prompts.'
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
        repoLink: 'https://github.com/ggerganov/whisper.cpp',
        tagline: 'Lightweight Speech-to-Text',
        hardwareReqs: '✅ 4GB RAM | Windows/macOS/Linux',
        instructions: [
          'Download the executable',
          'Run from your terminal',
          'Provide an audio file or use your mic'
        ],
        exampleUsage: "Try: 'What's the weather like today?'",
        ethicalUse: 'Ensure privacy when transcribing personal conversations.',
        additionalResources: [
          'Documentation',
          'GitHub issues',
          'Community forum'
        ],
        demoMediaUrl: '/models/whisper-demo.gif',
        useCases: [
          'Transcribing lectures',
          'Real-time note taking',
          'Accessibility'
        ],
        downloadFilePath: '/models/Whisper.exe',
        videoFilePath: '/models/Whisper.mp4',
        modelType: 'audio', // Enum value should be capitalized
        modelSize: 'small',    // Use number for modelSize
        modelDifficulty: 'medium', // Enum value should be capitalized
        summary: 'A powerful AI that listens to your words and magically transforms them into accurate transcriptions, no matter the language!',
        imageUrl: '/gallery-placeholder.svg',
        fullDescription: "A C/C++ implementation of OpenAI's Whisper model for efficient speech recognition in low-resource environments. Perfect for transcribing lectures, creating real-time notes, and making content more accessible."
    }
  });

  const model3 = await prisma.model.upsert({
    where: {
      modelID: 3
    },
    update: {},
    create: {
      title: 'GPT-2',
      slug: 'gpt-2',
      repoLink: 'https://github.com/ggerganov/llama.cpp',
      tagline: 'Efficient Language Model Inference',
      hardwareReqs: '✅ 8GB RAM recommended | Windows/macOS/Linux',
      instructions: [
        'Download and compile the code',
        'Run with a text prompt',
        'Interact with the output'
      ],
      exampleUsage: "Try: 'Write a short story about a dragon and a princess'",
      ethicalUse: 'Monitor for biases and use for educational purposes.',
      additionalResources: [
        'User guide',
        'Prompt engineering tips',
        'Community forum'
      ],
      demoMediaUrl: '/models/llama-cpp-demo.gif',
      useCases: [
        'Essay writing',
        'Creative storytelling',
        'Code generation'
      ],
      downloadFilePath: '/models/gpt.exe',
      videoFilePath: '/models/gpt.mp4',
      modelType: 'text',
      modelSize: 'small',
      modelDifficulty: 'easy',
      summary: "Natural language processing model capable of generating human-like text across various topics.",
      imageUrl: '/gallery-placeholder.svg',
      fullDescription: 'An optimized C/C++ implementation of GPT-2 for local text generation and natural language processing, designed for efficient inference on consumer hardware.'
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
