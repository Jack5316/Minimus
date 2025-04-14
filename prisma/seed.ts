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

  // Seeding Users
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

  const user2 = await prisma.minimisUser.upsert({
    where: {
        userID: 2 // new user
    },
    update: {},
    create: {
      email: 'malik@bouaoudia.com',
      username: 'malikb',
      userRole: 'universityPartner',
      isBanned:   false,
      isModerator: false,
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
        fullDescription: 'A pure C/C++ implementation of Stable Diffusion that generates high-quality images from text prompts.',
        userID: 1,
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
        fullDescription: "A C/C++ implementation of OpenAI's Whisper model for efficient speech recognition in low-resource environments. Perfect for transcribing lectures, creating real-time notes, and making content more accessible.",
        userID: 1,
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
      fullDescription: 'An optimized C/C++ implementation of GPT-2 for local text generation and natural language processing, designed for efficient inference on consumer hardware.',
      userID: 1,
    }
  });

  // Add "Other" model for creations that don't match specific models
  const otherModel = await prisma.model.upsert({
    where: {
      modelID: 4
    },
    update: {},
    create: {
      title: 'Other',
      slug: 'other',
      repoLink: 'https://github.com/minimis/other-models',
      tagline: 'Other AI Models',
      hardwareReqs: 'Varies by model',
      instructions: [
        'Follow the specific model instructions'
      ],
      exampleUsage: "Usage varies by model",
      ethicalUse: 'Follow responsible AI usage guidelines for your specific model.',
      additionalResources: [
        'Varies by model'
      ],
      demoMediaUrl: '/models/placeholder.jpg',
      useCases: [
        'Various applications'
      ],
      downloadFilePath: '/models/example.zip',
      videoFilePath: '/models/placeholder.mp4',
      modelType: 'text',
      modelSize: 'medium',
      modelDifficulty: 'medium',
      summary: 'This is a placeholder for creations that use models not specifically listed on the platform.',
      imageUrl: 'https://placehold.co/600x400',
      fullDescription: "This is a placeholder for creations that use AI models not specifically listed on the platform. You can select this option when sharing creations made with custom or third-party models.",
      userID: 1,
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
      description: "A collection of community-created artwork using our AI models.",
      summary: "A collection of community-created artwork using our AI models.",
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
      description: "Lord of The Rings inspired game!",
      summary: "An interactive story generator powered by AI language models.",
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
      description: "The best movie's subtitles",
      summary: "Subtitles for the movie Transformers 3: Dark of The Moon",
      modelID: 2,
      userID: 1,
      timePosted: new Date('2025-02-22T19:45:00Z'),
      promptsUsed: "NA - I just uploaded a 16 bit .wav file!",
      imageUrl: "https://images3.alphacoders.com/127/thumb-1920-1271286.jpg",
      licenseId: apacheLicense.id
    }
  });

  // Add the Python Debugging Assistant creation
  const pythonDebuggerCreation = await prisma.modelCreation.upsert({
    where: {
      creationID: 4
    },
    update: {},
    create: {
      title: "AI-Powered Python Debugging Assistant with Jan AI & Mistral 7B",
      slug: "python-debugging-assistant-janai",
      description: `<h2>Introduction</h2><p class="my-2">This Python Debugging Assistant is designed to help CS students (ages 7-18) debug their code efficiently. It provides guided step-by-step explanations, encourages critical thinking, and helps students understand Python error messages without simply giving them the answer.</p><p class="my-2">Built using <strong>Jan AI</strong> and the <strong>Mistral 7B Instruct Q4</strong> model, this assistant runs on low-end hardware and can be easily integrated into classrooms or personal study sessions.</p><h3>Why Jan AI?</h3><p class="my-2">Many AI-powered debugging tools rely on <strong>cloud-based LLMs</strong> that <strong>store and analyze user input</strong>, which may raise <strong>privacy concerns in classrooms</strong>. <strong>Jan AI</strong> is:</p><p class="my-2">✅ <strong>Fully open-source</strong> – No proprietary lock-in, fully transparent.</p><p class="my-2">✅ <strong>Privacy-first</strong> – Runs <strong>locally</strong>, ensuring <strong>no student data is sent to external servers</strong>.</p><p class="my-2">✅ <strong>Highly customizable</strong> – Allows <strong>full control</strong> over assistant behavior.</p><p class="my-2">✅ <strong>Works offline</strong> – Unlike ChatGPT or Claude, <strong>no internet required once set up</strong>.</p><hr><h2>Quick Start Guide (Manual Setup)</h2><h3>Download and Install Jan AI</h3><ol class="ml-4 list-decimal my-2 space-y-1"><li><p class="my-2">Download the current version of <a target="_blank" rel="noopener noreferrer" class="text-primary underline hover:text-primary/80" href="https://jan.ai/download">Jan AI</a> for your machine</p></li><li><p class="my-2">Follow any on-screen installation instructions.</p></li><li><p class="my-2">Launch Jan AI once the installation is complete.</p></li></ol><h3>Import the Model</h3><p class="my-2"><strong>Option 1: Jan AI's Hugging Face Integration (Recommended)</strong></p><ol class="ml-4 list-decimal my-2 space-y-1"><li><p class="my-2">Open Jan AI and go to <strong>Model Hub</strong></p><p class="my-2"></p></li><li><p class="my-2">Search for <strong>Mistral 7B Instruct Q4</strong> and click <strong>Download &amp; Import</strong>.</p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Alternative Models (if Mistral does not work)</strong></p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Deepseek Coder 1.3B Instruct Q8</strong> – Powerful lightweight coding model</p></li><li><p class="my-2"><strong>TinyLlama Chat 1.1B Q4</strong> – Lightweight option, ideal for low-end PCs.</p></li></ul></li><li><p class="my-2"><strong>Don't know if the model will run on your desktop?</strong> Check out these VRAM calculators:</p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><a target="_blank" rel="noopener noreferrer" class="text-primary underline hover:text-primary/80" href="https://huggingface.co/spaces/Vokturz/can-it-run-llm">https://huggingface.co/spaces/Vokturz/can-it-run-llm</a></p></li><li><p class="my-2"><a target="_blank" rel="noopener noreferrer" class="text-primary underline hover:text-primary/80" href="https://huggingface.co/spaces/NyxKrage/LLM-Model-VRAM-Calculator">https://huggingface.co/spaces/NyxKrage/LLM-Model-VRAM-Calculator</a></p></li></ul></li></ul></li><li><p class="my-2">Wait for the model to be downloaded locally on your machine.</p></li></ol><p class="my-2"><strong>Option 2: Manually Add a Custom GGUF Model</strong></p><ol class="ml-4 list-decimal my-2 space-y-1"><li><p class="my-2">Alternative download a custom GGUF model from <a target="_blank" rel="noopener noreferrer" class="text-primary underline hover:text-primary/80" href="https://huggingface.co/">Hugging Face</a>.</p></li><li><p class="my-2">Save the <code>.gguf</code> file in a known directory.</p></li><li><p class="my-2">Open Jan AI, navigate to <strong>Model Hub</strong> and click <strong>Import Model</strong>.</p><p class="my-2"></p></li><li><p class="my-2">Select the <code>.gguf</code> file and confirm the import.</p></li></ol><h3>Setup Instructions and Prompt Template</h3><ol class="ml-4 list-decimal my-2 space-y-1"><li><p class="my-2">Open Jan AI and go to the <strong>Assistant Settings</strong> panel.</p><p class="my-2"></p></li><li><p class="my-2">Copy and paste the following instructions for the assistant:</p><pre class="rounded-md bg-muted p-4 font-mono my-4"><code>You are a friendly Python debugging mentor for students aged 7–18. Use simple language, guide students step by step, and encourage them to analyze error messages. Provide hints first before giving a full solution. Use markdown for code formatting. Reference Python documentation when relevant.
</code></pre></li></ol><hr><h2>How to Use (Testing the Assistant)</h2><h3>Try These Prompts</h3><p class="my-2">Once set up, enter the following debugging prompts into Jan AI:</p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Example 1: Syntax Error</strong></p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2">Expected response: The assistant should identify the missing closing parenthesis and suggest adding it.</p></li></ul></li></ul><pre class="rounded-md bg-muted p-4 font-mono my-4"><code class="language-python">print("Hello World"
</code></pre><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Example 2: NameError</strong></p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2">Expected response: The assistant should explain that <code>y</code> is undefined and suggest defining it before printing.</p></li></ul></li></ul><pre class="rounded-md bg-muted p-4 font-mono my-4"><code class="language-python">x = 10
print(y)
</code></pre><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Example 3: Logical Error</strong></p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2">Expected response: The assistant should recognize the incorrect operator and suggest replacing <code>+</code> with <code>*</code>.</p></li></ul></li></ul><pre class="rounded-md bg-muted p-4 font-mono my-4"><code class="language-python">def multiply(a, b):
    return a + b

print(multiply(2, 3))
</code></pre><h3>Alternative Debugging Scenarios</h3><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2">Try debugging JavaScript or C++ by modifying the instructions and prompt template accordingly.</p></li><li><p class="my-2">Experiment with different ways to phrase error descriptions to see how the assistant adapts.</p></li></ul><hr><h2>Troubleshooting &amp; FAQ</h2><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Q: Jan AI doesn't recognize my model. What should I do?</strong></p><p class="my-2">A: Ensure the model is in the correct directory and that Jan AI has access to it. Try restarting Jan AI and re-importing the model.</p></li><li><p class="my-2"><strong>Q: The assistant isn't responding as expected.</strong></p><p class="my-2">A: Check that the <strong>instructions and prompt template</strong> are correctly configured. If needed, fine-tune responses by adjusting temperature and max token settings.</p></li><li><p class="my-2"><strong>Q: Can this be used for other languages?</strong></p><p class="my-2">A: Yes. You can modify the instructions and prompt template to work with JavaScript, C++, or other languages.</p></li></ul><hr><h2>Conclusion</h2><p class="my-2">The Python Debugging Assistant helps students debug their code while <strong>developing problem-solving skills</strong>. It provides <strong>structured guidance</strong>, avoids over-reliance by encouraging critical thinking, and is <strong>easily customizable</strong> for different use cases.</p><p class="my-2">For improvements, feedback, or additional debugging templates, feel free to comment on this this creation!</p>`,
      summary: "This Python Debugging Assistant is designed to help CS students (ages 7-18) debug their code efficiently. It provides guided step-by-step explanations, encourages critical thinking, and helps students understand Python error messages without simply giving them the answer.",
      modelID: 4, // other model
      userID: 2,
      timePosted: new Date('2025-03-01T10:30:00Z'),
      promptsUsed: "Customized instructions for educational debugging",
      imageUrl: "https://www.perkins.org/wp-content/uploads/2023/11/13.png",
      licenseId: mitLicense.id
    }
  });

    // Add the Python Debugging Assistant creation
    const python2 = await prisma.modelCreation.upsert({
      where: {
        creationID: 5
      },
      update: {},
      create: {
        title: "AI-Powered Python Debugging Assistant with Jan AI & Mistral 7B",
        slug: "python-debugging-assistant-janai-2",
        description: `<h2>Introduction</h2><p class="my-2">This Python Debugging Assistant is designed to help CS students (ages 7-18) debug their code efficiently. It provides guided step-by-step explanations, encourages critical thinking, and helps students understand Python error messages without simply giving them the answer.</p><p class="my-2">Built using <strong>Jan AI</strong> and the <strong>Mistral 7B Instruct Q4</strong> model, this assistant runs on low-end hardware and can be easily integrated into classrooms or personal study sessions.</p><h3>Why Jan AI?</h3><p class="my-2">Many AI-powered debugging tools rely on <strong>cloud-based LLMs</strong> that <strong>store and analyze user input</strong>, which may raise <strong>privacy concerns in classrooms</strong>. <strong>Jan AI</strong> is:</p><p class="my-2">✅ <strong>Fully open-source</strong> – No proprietary lock-in, fully transparent.</p><p class="my-2">✅ <strong>Privacy-first</strong> – Runs <strong>locally</strong>, ensuring <strong>no student data is sent to external servers</strong>.</p><p class="my-2">✅ <strong>Highly customizable</strong> – Allows <strong>full control</strong> over assistant behavior.</p><p class="my-2">✅ <strong>Works offline</strong> – Unlike ChatGPT or Claude, <strong>no internet required once set up</strong>.</p><hr><h2>Quick Start Guide (Manual Setup)</h2><h3>Download and Install Jan AI</h3><ol class="ml-4 list-decimal my-2 space-y-1"><li><p class="my-2">Download the current version of <a target="_blank" rel="noopener noreferrer" class="text-primary underline hover:text-primary/80" href="https://jan.ai/download">Jan AI</a> for your machine</p></li><li><p class="my-2">Follow any on-screen installation instructions.</p></li><li><p class="my-2">Launch Jan AI once the installation is complete.</p></li></ol><h3>Import the Model</h3><p class="my-2"><strong>Option 1: Jan AI's Hugging Face Integration (Recommended)</strong></p><ol class="ml-4 list-decimal my-2 space-y-1"><li><p class="my-2">Open Jan AI and go to <strong>Model Hub</strong></p><p class="my-2"></p></li><li><p class="my-2">Search for <strong>Mistral 7B Instruct Q4</strong> and click <strong>Download &amp; Import</strong>.</p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Alternative Models (if Mistral does not work)</strong></p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Deepseek Coder 1.3B Instruct Q8</strong> – Powerful lightweight coding model</p></li><li><p class="my-2"><strong>TinyLlama Chat 1.1B Q4</strong> – Lightweight option, ideal for low-end PCs.</p></li></ul></li><li><p class="my-2"><strong>Don't know if the model will run on your desktop?</strong> Check out these VRAM calculators:</p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><a target="_blank" rel="noopener noreferrer" class="text-primary underline hover:text-primary/80" href="https://huggingface.co/spaces/Vokturz/can-it-run-llm">https://huggingface.co/spaces/Vokturz/can-it-run-llm</a></p></li><li><p class="my-2"><a target="_blank" rel="noopener noreferrer" class="text-primary underline hover:text-primary/80" href="https://huggingface.co/spaces/NyxKrage/LLM-Model-VRAM-Calculator">https://huggingface.co/spaces/NyxKrage/LLM-Model-VRAM-Calculator</a></p></li></ul></li></ul></li><li><p class="my-2">Wait for the model to be downloaded locally on your machine.</p></li></ol><p class="my-2"><strong>Option 2: Manually Add a Custom GGUF Model</strong></p><ol class="ml-4 list-decimal my-2 space-y-1"><li><p class="my-2">Alternative download a custom GGUF model from <a target="_blank" rel="noopener noreferrer" class="text-primary underline hover:text-primary/80" href="https://huggingface.co/">Hugging Face</a>.</p></li><li><p class="my-2">Save the <code>.gguf</code> file in a known directory.</p></li><li><p class="my-2">Open Jan AI, navigate to <strong>Model Hub</strong> and click <strong>Import Model</strong>.</p><p class="my-2"></p></li><li><p class="my-2">Select the <code>.gguf</code> file and confirm the import.</p></li></ol><h3>Setup Instructions and Prompt Template</h3><ol class="ml-4 list-decimal my-2 space-y-1"><li><p class="my-2">Open Jan AI and go to the <strong>Assistant Settings</strong> panel.</p><p class="my-2"></p></li><li><p class="my-2">Copy and paste the following instructions for the assistant:</p><pre class="rounded-md bg-muted p-4 font-mono my-4"><code>You are a friendly Python debugging mentor for students aged 7–18. Use simple language, guide students step by step, and encourage them to analyze error messages. Provide hints first before giving a full solution. Use markdown for code formatting. Reference Python documentation when relevant.
  </code></pre></li></ol><hr><h2>How to Use (Testing the Assistant)</h2><h3>Try These Prompts</h3><p class="my-2">Once set up, enter the following debugging prompts into Jan AI:</p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Example 1: Syntax Error</strong></p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2">Expected response: The assistant should identify the missing closing parenthesis and suggest adding it.</p></li></ul></li></ul><pre class="rounded-md bg-muted p-4 font-mono my-4"><code class="language-python">print("Hello World"
  </code></pre><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Example 2: NameError</strong></p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2">Expected response: The assistant should explain that <code>y</code> is undefined and suggest defining it before printing.</p></li></ul></li></ul><pre class="rounded-md bg-muted p-4 font-mono my-4"><code class="language-python">x = 10
  print(y)
  </code></pre><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Example 3: Logical Error</strong></p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2">Expected response: The assistant should recognize the incorrect operator and suggest replacing <code>+</code> with <code>*</code>.</p></li></ul></li></ul><pre class="rounded-md bg-muted p-4 font-mono my-4"><code class="language-python">def multiply(a, b):
      return a + b

  print(multiply(2, 3))
  </code></pre><h3>Alternative Debugging Scenarios</h3><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2">Try debugging JavaScript or C++ by modifying the instructions and prompt template accordingly.</p></li><li><p class="my-2">Experiment with different ways to phrase error descriptions to see how the assistant adapts.</p></li></ul><hr><h2>Troubleshooting &amp; FAQ</h2><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Q: Jan AI doesn't recognize my model. What should I do?</strong></p><p class="my-2">A: Ensure the model is in the correct directory and that Jan AI has access to it. Try restarting Jan AI and re-importing the model.</p></li><li><p class="my-2"><strong>Q: The assistant isn't responding as expected.</strong></p><p class="my-2">A: Check that the <strong>instructions and prompt template</strong> are correctly configured. If needed, fine-tune responses by adjusting temperature and max token settings.</p></li><li><p class="my-2"><strong>Q: Can this be used for other languages?</strong></p><p class="my-2">A: Yes. You can modify the instructions and prompt template to work with JavaScript, C++, or other languages.</p></li></ul><hr><h2>Conclusion</h2><p class="my-2">The Python Debugging Assistant helps students debug their code while <strong>developing problem-solving skills</strong>. It provides <strong>structured guidance</strong>, avoids over-reliance by encouraging critical thinking, and is <strong>easily customizable</strong> for different use cases.</p><p class="my-2">For improvements, feedback, or additional debugging templates, feel free to comment on this this creation!</p>`,
        summary: "This Python Debugging Assistant is designed to help CS students (ages 7-18) debug their code efficiently. It provides guided step-by-step explanations, encourages critical thinking, and helps students understand Python error messages without simply giving them the answer.",
        modelID: 4, // other model
        userID: 2,
        timePosted: new Date('2025-03-01T10:30:00Z'),
        promptsUsed: "Customized instructions for educational debugging",
        imageUrl: "https://www.perkins.org/wp-content/uploads/2023/11/13.png",
        licenseId: mitLicense.id
      }
    });

      // Add the Python Debugging Assistant creation
  const python3 = await prisma.modelCreation.upsert({
    where: {
      creationID: 6
    },
    update: {},
    create: {
      title: "AI-Powered Python Debugging Assistant with Jan AI & Mistral 7B",
      slug: "python-debugging-assistant-janai-3",
      description: `<h2>Introduction</h2><p class="my-2">This Python Debugging Assistant is designed to help CS students (ages 7-18) debug their code efficiently. It provides guided step-by-step explanations, encourages critical thinking, and helps students understand Python error messages without simply giving them the answer.</p><p class="my-2">Built using <strong>Jan AI</strong> and the <strong>Mistral 7B Instruct Q4</strong> model, this assistant runs on low-end hardware and can be easily integrated into classrooms or personal study sessions.</p><h3>Why Jan AI?</h3><p class="my-2">Many AI-powered debugging tools rely on <strong>cloud-based LLMs</strong> that <strong>store and analyze user input</strong>, which may raise <strong>privacy concerns in classrooms</strong>. <strong>Jan AI</strong> is:</p><p class="my-2">✅ <strong>Fully open-source</strong> – No proprietary lock-in, fully transparent.</p><p class="my-2">✅ <strong>Privacy-first</strong> – Runs <strong>locally</strong>, ensuring <strong>no student data is sent to external servers</strong>.</p><p class="my-2">✅ <strong>Highly customizable</strong> – Allows <strong>full control</strong> over assistant behavior.</p><p class="my-2">✅ <strong>Works offline</strong> – Unlike ChatGPT or Claude, <strong>no internet required once set up</strong>.</p><hr><h2>Quick Start Guide (Manual Setup)</h2><h3>Download and Install Jan AI</h3><ol class="ml-4 list-decimal my-2 space-y-1"><li><p class="my-2">Download the current version of <a target="_blank" rel="noopener noreferrer" class="text-primary underline hover:text-primary/80" href="https://jan.ai/download">Jan AI</a> for your machine</p></li><li><p class="my-2">Follow any on-screen installation instructions.</p></li><li><p class="my-2">Launch Jan AI once the installation is complete.</p></li></ol><h3>Import the Model</h3><p class="my-2"><strong>Option 1: Jan AI's Hugging Face Integration (Recommended)</strong></p><ol class="ml-4 list-decimal my-2 space-y-1"><li><p class="my-2">Open Jan AI and go to <strong>Model Hub</strong></p><p class="my-2"></p></li><li><p class="my-2">Search for <strong>Mistral 7B Instruct Q4</strong> and click <strong>Download &amp; Import</strong>.</p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Alternative Models (if Mistral does not work)</strong></p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Deepseek Coder 1.3B Instruct Q8</strong> – Powerful lightweight coding model</p></li><li><p class="my-2"><strong>TinyLlama Chat 1.1B Q4</strong> – Lightweight option, ideal for low-end PCs.</p></li></ul></li><li><p class="my-2"><strong>Don't know if the model will run on your desktop?</strong> Check out these VRAM calculators:</p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><a target="_blank" rel="noopener noreferrer" class="text-primary underline hover:text-primary/80" href="https://huggingface.co/spaces/Vokturz/can-it-run-llm">https://huggingface.co/spaces/Vokturz/can-it-run-llm</a></p></li><li><p class="my-2"><a target="_blank" rel="noopener noreferrer" class="text-primary underline hover:text-primary/80" href="https://huggingface.co/spaces/NyxKrage/LLM-Model-VRAM-Calculator">https://huggingface.co/spaces/NyxKrage/LLM-Model-VRAM-Calculator</a></p></li></ul></li></ul></li><li><p class="my-2">Wait for the model to be downloaded locally on your machine.</p></li></ol><p class="my-2"><strong>Option 2: Manually Add a Custom GGUF Model</strong></p><ol class="ml-4 list-decimal my-2 space-y-1"><li><p class="my-2">Alternative download a custom GGUF model from <a target="_blank" rel="noopener noreferrer" class="text-primary underline hover:text-primary/80" href="https://huggingface.co/">Hugging Face</a>.</p></li><li><p class="my-2">Save the <code>.gguf</code> file in a known directory.</p></li><li><p class="my-2">Open Jan AI, navigate to <strong>Model Hub</strong> and click <strong>Import Model</strong>.</p><p class="my-2"></p></li><li><p class="my-2">Select the <code>.gguf</code> file and confirm the import.</p></li></ol><h3>Setup Instructions and Prompt Template</h3><ol class="ml-4 list-decimal my-2 space-y-1"><li><p class="my-2">Open Jan AI and go to the <strong>Assistant Settings</strong> panel.</p><p class="my-2"></p></li><li><p class="my-2">Copy and paste the following instructions for the assistant:</p><pre class="rounded-md bg-muted p-4 font-mono my-4"><code>You are a friendly Python debugging mentor for students aged 7–18. Use simple language, guide students step by step, and encourage them to analyze error messages. Provide hints first before giving a full solution. Use markdown for code formatting. Reference Python documentation when relevant.
</code></pre></li></ol><hr><h2>How to Use (Testing the Assistant)</h2><h3>Try These Prompts</h3><p class="my-2">Once set up, enter the following debugging prompts into Jan AI:</p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Example 1: Syntax Error</strong></p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2">Expected response: The assistant should identify the missing closing parenthesis and suggest adding it.</p></li></ul></li></ul><pre class="rounded-md bg-muted p-4 font-mono my-4"><code class="language-python">print("Hello World"
</code></pre><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Example 2: NameError</strong></p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2">Expected response: The assistant should explain that <code>y</code> is undefined and suggest defining it before printing.</p></li></ul></li></ul><pre class="rounded-md bg-muted p-4 font-mono my-4"><code class="language-python">x = 10
print(y)
</code></pre><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Example 3: Logical Error</strong></p><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2">Expected response: The assistant should recognize the incorrect operator and suggest replacing <code>+</code> with <code>*</code>.</p></li></ul></li></ul><pre class="rounded-md bg-muted p-4 font-mono my-4"><code class="language-python">def multiply(a, b):
    return a + b

print(multiply(2, 3))
</code></pre><h3>Alternative Debugging Scenarios</h3><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2">Try debugging JavaScript or C++ by modifying the instructions and prompt template accordingly.</p></li><li><p class="my-2">Experiment with different ways to phrase error descriptions to see how the assistant adapts.</p></li></ul><hr><h2>Troubleshooting &amp; FAQ</h2><ul class="ml-4 list-disc my-2 space-y-1"><li><p class="my-2"><strong>Q: Jan AI doesn't recognize my model. What should I do?</strong></p><p class="my-2">A: Ensure the model is in the correct directory and that Jan AI has access to it. Try restarting Jan AI and re-importing the model.</p></li><li><p class="my-2"><strong>Q: The assistant isn't responding as expected.</strong></p><p class="my-2">A: Check that the <strong>instructions and prompt template</strong> are correctly configured. If needed, fine-tune responses by adjusting temperature and max token settings.</p></li><li><p class="my-2"><strong>Q: Can this be used for other languages?</strong></p><p class="my-2">A: Yes. You can modify the instructions and prompt template to work with JavaScript, C++, or other languages.</p></li></ul><hr><h2>Conclusion</h2><p class="my-2">The Python Debugging Assistant helps students debug their code while <strong>developing problem-solving skills</strong>. It provides <strong>structured guidance</strong>, avoids over-reliance by encouraging critical thinking, and is <strong>easily customizable</strong> for different use cases.</p><p class="my-2">For improvements, feedback, or additional debugging templates, feel free to comment on this this creation!</p>`,
      summary: "This Python Debugging Assistant is designed to help CS students (ages 7-18) debug their code efficiently. It provides guided step-by-step explanations, encourages critical thinking, and helps students understand Python error messages without simply giving them the answer.",
      modelID: 4, // other model
      userID: 2,
      timePosted: new Date('2025-03-01T10:30:00Z'),
      promptsUsed: "Customized instructions for educational debugging",
      imageUrl: "https://www.perkins.org/wp-content/uploads/2023/11/13.png",
      licenseId: mitLicense.id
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

}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
