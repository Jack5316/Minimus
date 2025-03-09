import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // First create licenses (move this to the top before model creations)
  const mitLicense = await prisma.license.upsert({
    where: { name: "MIT License" },
    update: {},
    create: {
      name: "MIT License",
      description: "A permissive license that allows for reuse with few restrictions",
      url: "https://opensource.org/licenses/MIT"
    }
  });

  const ccLicense = await prisma.license.upsert({
    where: { name: "Creative Commons BY-SA 4.0" },
    update: {},
    create: {
      name: "Creative Commons BY-SA 4.0",
      description: "Share and adapt with attribution and share-alike terms",
      url: "https://creativecommons.org/licenses/by-sa/4.0/"
    }
  });

  const apacheLicense = await prisma.license.upsert({
    where: { name: "Apache 2.0" },
    update: {},
    create: {
      name: "Apache 2.0",
      description: "A permissive license with patent rights and trademark requirements",
      url: "https://www.apache.org/licenses/LICENSE-2.0"
    }
  });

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
        additionalResources: [
          'Installation guide',
          'Prompt tips',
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
        imageUrl: 'https://blog.marvik.ai/wp-content/uploads/2023/11/an_intro_to_diffusion_models_img_1-2.png',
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
        imageUrl: 'https://nordicapis.com/wp-content/uploads/5-Best-Speech-to-Text-APIs-2-e1615383933700.png',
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
      imageUrl: 'https://www.cos.net.au/c/wp-content/uploads/2023/05/64063dbcad97bd421b437096_chatgpt.jpg',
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
      username: 'Bobby',
      userRole: 'student',
      isBanned:   false,
      isModerator: false,
    }
  });

  const modelCreation1 = await prisma.modelCreation.upsert({
    where: {
      creationID: 1
    },
    update: {},
    create: {
      title: "AI Art Gallery",
      slug: "ai-art-gallery",
      description: "A comprehensive collection of AI-generated artwork showcasing the capabilities of modern image generation models. This gallery features a diverse range of styles, from photorealistic landscapes to abstract compositions. Each piece demonstrates different aspects of the AI's capabilities, including color theory, composition, and artistic techniques. The collection also includes detailed information about the prompts and parameters used to generate each piece, making it an excellent resource for both artists and developers interested in AI art generation.",
      summary: "Curated showcase of AI-generated artwork demonstrating various styles and techniques, with detailed prompt information.",
      numberOfUpvote: 95,
      numberOfDownvote: 5,
      modelID: 1,
      userID: 1,
      timePosted: new Date('2025-02-20T19:45:00Z'),
      promptsUsed: "A futuristic cityscape at night",
      imageUrl: "https://artificialpaintings.com/wp-content/uploads/2024/06/619_interactive_AI_art_galleries.webp",
      licenseId: ccLicense.id
    }
  });

  const modelCreation2 = await prisma.modelCreation.upsert({
    where: {
      creationID: 2
    },
    update: {},
    create: {
      title: "Text Adventure Game",
      slug: "text-adventure-game",
      description: "An immersive Lord of The Rings inspired text adventure game that leverages advanced language models for dynamic storytelling. Players embark on an epic journey through Middle-earth, making choices that affect the narrative outcome. The game features a complex branching narrative system, character development, and environmental storytelling. Each playthrough is unique, as the AI adapts the story based on player choices and generates new content on the fly. The game includes multiple endings, side quests, and interactive dialogue with memorable characters from Tolkien's universe.",
      summary: "Interactive fantasy game using AI for dynamic storytelling in a Middle-earth setting.",
      numberOfUpvote: 1,
      numberOfDownvote: 0,
      modelID: 3,
      userID: 1,
      timePosted: new Date('2025-02-21T19:45:00Z'),
      promptsUsed: "I'm a hobbit in a fantasy world, build me a game!",
      imageUrl: "https://steemitimages.com/DQmT6ffNwStqRHuahM9wXFoLFNa71tm5euBafrN3cm3mwpr/guilde-100006853-orig.png",
      licenseId: mitLicense.id
    }
  });

  const modelCreation3 = await prisma.modelCreation.upsert({
    where: {
      creationID: 3
    },
    update: {},
    create: {
      title: "Transformers 3: Dark of The Moon Subtitles",
      slug: "transformers-3-subtitles",
      description: "High-quality, AI-generated subtitles for Transformers 3: Dark of The Moon, created using advanced speech recognition technology. This project includes manually verified timestamps, proper formatting for both dialogue and sound effects, and multi-language support. The subtitles have been carefully synchronized with the film's audio and include special annotations for robot voices and mechanical sounds. Additional features include HDR metadata for optimal display on various devices, closed captioning for the hearing impaired, and detailed documentation of the transcription process.",
      summary: "Accurate, multi-language subtitles for Transformers 3 with special formatting for robot voices and sound effects.",
      numberOfUpvote: 1000,
      numberOfDownvote: 0,
      modelID: 2,
      userID: 1,
      timePosted: new Date('2025-02-22T19:45:00Z'),
      promptsUsed: "NA - I just uploaded a 16 bit .wav file!",
      imageUrl: "https://images3.alphacoders.com/127/thumb-1920-1271286.jpg",
      licenseId: apacheLicense.id
    }
  });

  // Create some tags
  const tags = await Promise.all([
    "Image Generation",
    "Text Generation",
    "Audio Processing",
    "Computer Vision",
    "NLP",
    "Beginner Friendly",
    "Advanced"
  ].map(tagName =>
    prisma.creationTag.upsert({
      where: { name: tagName },
      update: {},
      create: { name: tagName }
    })
  ));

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
