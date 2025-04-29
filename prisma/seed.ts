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
      isModerator: true,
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

  const user3 = await prisma.minimisUser.upsert({
    where: {
        userID: 3 // new user (handsup)
    },
    update: {},
    create: {
      email: 'aishani.sinha.23@ucl.ac.uk',
      username: 'aishanis',
      userRole: 'universityPartner',
      isBanned:   false,
      isModerator: false,
    }
  });

  const user4 = await prisma.minimisUser.upsert({
    where: {
        userID: 4 // new user Quantum proximity
    },
    update: {},
    create: {
      email: 'marwan.kamel.23@ucl.ac.uk',
      username: 'marwank',
      userRole: 'universityPartner',
      isBanned:   false,
      isModerator: false,
    }
  });

  const user5 = await prisma.minimisUser.upsert({
    where: {
        userID: 5 // new user
    },
    update: {},
    create: {
      email: 'kimi.usami.23@ucl.ac.uk',
      username: 'usamik',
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
        downloadFilePath: 'model-download-files/03_code.zip.zip',
        videoFilePath: '/models/StableDiffusion.mp4',
        modelType: 'image',
        modelSize: 'small',
        modelDifficulty: 'medium',
        summary: 'State-of-the-art image generation model for creating stunning visuals from text descriptions.',
        imageUrl: 'https://blog.marvik.ai/wp-content/uploads/2023/11/an_intro_to_diffusion_models_img_1-2.png',
        fullDescription: 'A pure C/C++ implementation of Stable Diffusion that generates high-quality images from text prompts.',
        userID: 1,
        licenseId: mitLicense.id
    }
  });

  const model2 = await prisma.model.upsert({
    where: {
        modelID: 2 // Whisper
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
        downloadFilePath: '', // Empty download path for testing
        videoFilePath: '/models/Whisper.mp4',
        modelType: 'audio',
        modelSize: 'small',
        modelDifficulty: 'medium',
        summary: 'A powerful AI that listens to your words and magically transforms them into accurate transcriptions, no matter the language!',
        imageUrl: 'https://nordicapis.com/wp-content/uploads/5-Best-Speech-to-Text-APIs-2-e1615383933700.png',
        fullDescription: "A C/C++ implementation of OpenAI's Whisper model for efficient speech recognition in low-resource environments. Perfect for transcribing lectures, creating real-time notes, and making content more accessible.",
        userID: 1,
        licenseId: mitLicense.id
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
      licenseId: mitLicense.id
    }
  });

  const model4 = await prisma.model.upsert({
    where: {
        modelID: 4 // NewModel
    },
    update: {},
    create: {
        title: 'JanAI',
        slug: 'jan-ai',
        repoLink: 'https://github.com/isaka/JanAI',
        tagline: 'Multiple options for Speech-to-Text',
        hardwareReqs: '✅ 8GB RAM | Windows/macOS/Linux',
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
        modelType: 'text', // Enum value should be capitalized
        modelSize: 'medium',    // Use number for modelSize
        modelDifficulty: 'medium', // Enum value should be capitalized
        summary: 'Open-source, privacy-focused, offline AI assistant that allows users to run local language models on their computers, offering huge customisation!',
        imageUrl: 'https://placehold.co/600x400.png',
        fullDescription: "Perfect for downloading a plethora of AI models locally in one place. The AI assistants can be customised to meet different demands!",
        userID: 1,
        licenseId: mitLicense.id
    }
  });
  // Add "Other" model for creations that don't match specific models
  const otherModel = await prisma.model.upsert({
    where: {
      modelID: 5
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
      downloadFilePath: 'model-download-files/03_code.zip.zip',
      videoFilePath: '/models/placeholder.mp4',
      modelType: 'text',
      modelSize: 'medium',
      modelDifficulty: 'medium',
      summary: 'This is a placeholder for creations that use models not specifically listed on the platform.',
      imageUrl: 'https://nordicapis.com/wp-content/uploads/5-Best-Speech-to-Text-APIs-2-e1615383933700.png',
      fullDescription: "This is a placeholder for creations that use AI models not specifically listed on the platform. You can select this option when sharing creations made with custom or third-party models.",
      userID: 1,
      licenseId: mitLicense.id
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
      licenseId: ccLicense.id,
      downloadFilePath: 'model-download-files/03_code.zip.zip'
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
      licenseId: mitLicense.id,
      downloadFilePath: '' // Empty string since schema doesn't allow null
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
      licenseId: apacheLicense.id,
      downloadFilePath: 'model-download-files/03_code.zip.zip'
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
      modelID: 5, // other model
      userID: 2,
      timePosted: new Date('2025-03-01T10:30:00Z'),
      promptsUsed: "Customized instructions for educational debugging",
      imageUrl: "https://www.perkins.org/wp-content/uploads/2023/11/13.png",
      licenseId: mitLicense.id,
      downloadFilePath: '/creations/python.exe'
    }
  });


  // Add the Science Experiments Assistant creation
  const scienceExperimentCreation = await prisma.modelCreation.upsert({
    where: {
      creationID: 5
    },
    update: {},
    create: {
      title: "Home Science: Exploring Acids and Bases with Red Cabbage & Jan AI",
      slug: "exploring-acids-bases-red-cabbage-janai",
      description: `<h2>Introduction</h2>
  <p class="my-2">This fun and interactive home science experiment teaches students about <strong>acids and bases</strong> using red cabbage as a natural pH indicator. Designed for students aged 8–16, the experiment uses safe, everyday materials found in most kitchens. It is supported by <strong>Jan AI</strong>, running the <strong>Mistral 7B Instruct Q4</strong> model, which helps guide learners through hypotheses, observations, and explanations of the science behind what they see.</p>
  
  <h3>Why Jan AI?</h3>
  <p class="my-2">Unlike traditional experiments that rely on worksheets or videos, Jan AI provides an <strong>interactive experience</strong> where students can ask questions, test their predictions, and get instant feedback. It is:</p>
  <ul class="ml-4 list-disc my-2 space-y-1">
    <li>✅ <strong>Offline & privacy-first</strong> – Ideal for classrooms or home learning</li>
    <li>✅ <strong>Hands-on + conversational</strong> – Supports critical thinking and curiosity</li>
    <li>✅ <strong>Customisable</strong> – Easily adapted for other experiments or age groups</li>
  </ul>
  
  <hr><h2>Quick Start Guide: Acids and Bases with Red Cabbage</h2>
  
  <h3>Materials Needed</h3>
  <ul class="ml-4 list-disc my-2 space-y-1">
    <li>½ head of red cabbage</li>
    <li>Hot water</li>
    <li>Clear glasses or containers</li>
    <li>Common household items: vinegar, lemon juice, baking soda, dish soap, tap water</li>
  </ul>
  
  <h3>Step-by-Step Instructions</h3>
  <ol class="ml-4 list-decimal my-2 space-y-1">
    <li><p class="my-2">Chop the cabbage and place it into a bowl. Carefully pour hot water over it until covered. Let it sit for 10–15 minutes.</p></li>
    <li><p class="my-2">Strain the purple liquid into a container—this is your pH indicator!</p></li>
    <li><p class="my-2">Pour the indicator into clear cups, one for each substance you’ll test.</p></li>
    <li><p class="my-2">Add a different test substance (e.g. vinegar, baking soda solution, soap, lemon juice) into each cup and observe the color change.</p></li>
  </ol>
  
  <h3>Hypothesis & Observation Prompts</h3>
  <p class="my-2">Use Jan AI to guide students through these questions:</p>
  <ul class="ml-4 list-disc my-2 space-y-1">
    <li>🧠 <strong>What do you think will happen when we add vinegar to the cabbage water?</strong></li>
    <li>👀 <strong>What color did it turn? What does that mean about its pH?</strong></li>
    <li>🔄 <strong>Did anything surprise you?</strong></li>
    <li>📊 <strong>Which items were acidic? Which were basic?</strong></li>
  </ul>
  
  <h3>Science Behind It</h3>
  <p class="my-2">Red cabbage contains a pigment called <strong>anthocyanin</strong>, which changes color depending on the pH level of a solution. Acids (like vinegar or lemon juice) turn it pink or red, while bases (like baking soda or soap) make it turn green or blue. Neutral substances will keep it purple.</p>
  
  <hr><h2>Using Jan AI for Learning</h2>
  <li>Open Jan AI and go to the <strong>Assistant Settings</strong> panel.</li>
  <li>Copy and paste into the available space this assistant prompt:</li>
  <pre class="rounded-md bg-muted p-4 font-mono my-4"><code>
  You are an AI science mentor for students aged 8–16. Suggest fun, interactive science experiments that require everyday materials. Explain scientific concepts behind each experiment in a way that young learners can understand. Provide safety precautions and encourage students to hypothesize before starting the experiment. Use step-by-step instructions and interactive questions.
  </code></pre>
  
  <h3>Safety Note</h3>
  <ul class="ml-4 list-disc my-2 space-y-1">
    <li>👩‍🔬 Always ask an adult for help with boiling water.</li>
    <li>🧼 Wash hands after handling test substances.</li>
    <li>🥼 Never drink the mixtures or use strong chemicals.</li>
  </ul>
  
  <hr><h2>Conclusion</h2>
  <p class="my-2">This experiment combines hands-on science with interactive AI guidance to help students understand acidity and basicity in a fun and memorable way. With Jan AI running Mistral 7B, students get a unique learning experience that feels like having a personal science tutor at home!</p>`,
      summary: "Explore pH levels with red cabbage in this hands-on science experiment. Guided by Jan AI and Mistral 7B, students learn about acids and bases through safe, everyday materials.",
      modelID: 4,
      userID: 2,
      timePosted: new Date('2025-03-01T10:30:00Z'),
      promptsUsed: "Red cabbage pH experiment with AI mentor instructions",
      imageUrl: "https://www.perkins.org/wp-content/uploads/2023/11/13.png",
      licenseId: mitLicense.id,
      downloadFilePath: '/creations/science.exe'
    }
  });

  const handsup = await prisma.modelCreation.upsert({
    where: {
      creationID: 6
    },
    update: {},
    create: {
      title: "HandsUp! Game",
      slug: "handsup-game",
      description: `<h2>Introduction</h2>
      <p class="my-2">
        <strong>HandsUp!</strong> is an offline, AI-powered application designed to foster a more interactive and inclusive classroom experience. Created with close support from <strong>Intel</strong> and the <strong>National Autistic Society</strong>, HandsUp! aims to give non-verbally communicating neurodivergent students a voice in the classroom.
      </p>
  
      <h3>What Does HandsUp! Do?</h3>
      <p class="my-2">
        HandsUp! replaces traditional quiz methods, allowing students to answer multiple choice questions on their teacher's screen by lifting coloured cards corresponding to different answers. The application uses cutting-edge computer vision algorithms to count the number of coloured cards held up in real time and provides teachers with the option to save results for future reference.
      </p>
  
      <h3>Key Features</h3>
      <ul class="ml-4 list-disc my-2 space-y-1">
        <li>✅ <strong>AI-Powered Computer Vision</strong> – Real-time detection and counting of coloured cards</li>
        <li>✅ <strong>Inclusive Learning</strong> – Empowers non-verbal and neurodivergent students to participate actively</li>
        <li>✅ <strong>Offline Application</strong> – No internet connection required after download</li>
        <li>✅ <strong>Optimised for Intel Devices</strong> – Built using OpenVINO for enhanced performance</li>
      </ul>
  
      <hr><h2>Quick Start Guide: How to Use HandsUp!</h2>
  
      <h3>Requirements</h3>
      <ul class="ml-4 list-disc my-2 space-y-1">
        <li>Windows device (laptop or desktop)</li>
        <li>Connected webcam (internal or external)</li>
      </ul>
  
      <h3>Installation and Setup</h3>
      <ol class="ml-4 list-decimal my-2 space-y-1">
        <li><p class="my-2">Download the executable file titled <strong>HandsUp!</strong> from the provided link.</p></li>
        <li><p class="my-2">Run the executable on your Windows device. If no webcam is detected, you will be prompted to connect one.</p></li>
        <li><p class="my-2">Follow the on-screen instructions to start your interactive classroom experience!</p></li>
      </ol>
  
      <h3>Why HandsUp! Matters</h3>
      <p class="my-2">
        Traditional classroom engagement methods often overlook the needs of non-verbal or neurodivergent students. HandsUp! offers an inclusive, technology-driven solution that allows every student to participate meaningfully and visibly in classroom activities.
      </p>
  
      <h3>Technical Optimisations</h3>
      <p class="my-2">
        HandsUp! has been developed with performance optimisations for Intel hardware by leveraging the OpenVINO toolkit, ensuring smooth real-time detection even on devices with limited resources.
      </p>
  
      <hr><h2>Safety and Usage Notes</h2>
      <ul class="ml-4 list-disc my-2 space-y-1">
        <li>📸 Ensure your webcam is functioning properly and positioned clearly towards the students.</li>
        <li>🧑‍🏫 For best results, use brightly coloured cards under good lighting conditions.</li>
        <li>🔒 HandsUp! runs completely offline, ensuring privacy and security for classroom environments.</li>
      </ul>`,
      summary: "HandsUp! is an offline, AI-powered application designed to foster a more interactive and inclusive classroom experience. Created by: Aishani Sinha, Krish Mahtani, Misha Kersh, Runfeng Lin.",
      modelID: 5, // Make sure modelID 2 exists
      userID: 3,  // Make sure userID 2 exists
      timePosted: new Date('2025-04-27T10:00:00Z'),
      promptsUsed: "Interactive party game, hand-raising mechanic",
      imageUrl: "https://www.perkins.org/wp-content/uploads/2023/11/13.png", // <-- Replace with actual image
      licenseId: mitLicense.id,
      downloadFilePath: "https://minimisblobstorage.blob.core.windows.net/creation-download-files/HandsUp!%20(1).exe"
    }
  });
  
  const graniteProximityCreation = await prisma.modelCreation.upsert({
    where: {
      creationID: 7
    },
    update: {},
    create: {
      title: "Granite Compiled Inference via llama.cpp",
      slug: "granite-inference-llamacpp",
      description: `
  <h2>Introduction</h2>
  <p class="my-2">
    <strong>Granite Compiled Inference via llama.cpp</strong> enables efficient, compiled inference of GGUF models using the powerful <strong>llama.cpp</strong> library.
  </p>
  
  <h3>Project Overview</h3>
  <p class="my-2">
    Developed as part of the <strong>Quantum Proximity Gateway (QPG)</strong> project at UCL, this solution integrates facial recognition, proximity detection, post-quantum encryption, and AI-powered device personalisation to deliver a secure, accessible, and intelligent user experience.
  </p>
  
  <h3>Prerequisites</h3>
  <ul class="ml-4 list-disc my-2 space-y-1">
    <li>CMake</li>
    <li>C++ Compiler (g++, clang)</li>
    <li>GGUF model file (e.g., <a class="text-primary underline hover:text-primary/80" href="https://huggingface.co/lmstudio-community/granite-3.2-8b-instruct-GGUF" target="_blank" rel="noopener noreferrer">Granite 3.2 8B Instruct</a>)</li>
  </ul>
  
  <h3>Installation and Setup</h3>
  <ol class="ml-4 list-decimal my-2 space-y-1">
    <li>Clone this repository.</li>
    <li>Clone <strong>llama.cpp</strong> into the same directory:
      <pre class="rounded-md bg-muted p-4 font-mono my-4"><code>git clone https://github.com/ggml-org/llama.cpp</code></pre>
    </li>
    <li>Build llama.cpp:
      <pre class="rounded-md bg-muted p-4 font-mono my-4"><code>cd llama.cpp
  cmake -B build
  cmake --build build --config Release</code></pre>
    </li>
    <li>Compile the inference program:
      <pre class="rounded-md bg-muted p-4 font-mono my-4"><code>clang++ -std=c++11 -I./llama.cpp/include -I./llama.cpp/ggml/include main.cpp ./llama.cpp/build/bin/libllama.dylib -o gguf_infer -pthread -Wl,-rpath,./llama.cpp/build/bin</code></pre>
    </li>
    <li>Run the program:
      <pre class="rounded-md bg-muted p-4 font-mono my-4"><code>./gguf_infer &lt;model-path.gguf&gt;</code></pre>
    </li>
  </ol>
  
  <h3>Why Quantum Proximity Gateway?</h3>
  <p class="my-2">
    QPG eliminates the need for manual logins, offering seamless, intelligent, and secure device access using facial recognition and proximity detection, underpinned by post-quantum encryption.
  </p>
      `,
      summary: "Granite GGUF model compiled inference using llama.cpp as part of the Quantum Proximity Gateway project. Created by Marwan Yassini Chairi El Kamel, Raghav Awasthi, Abdulhamid Abayomi, Abdul Muhaymin Abdul Hafiz.",
      modelID: 5, // You can link this to 'Other' model or create a new one if you want
      userID: 4, // Assuming User 2 is Malik or a UCL Partner
      timePosted: new Date('2025-04-27T12:00:00Z'), // Adjust time if you like
      promptsUsed: "Compiled GGUF inference for facial recognition and proximity agents",
      imageUrl: "https://placehold.co/600x400.png", // Temporary placeholder unless you have a real screenshot
      licenseId: mitLicense.id,
      downloadFilePath: "https://github.com/quantum-proximity-gateway/native-granite-compilation",
    }
  });

  const superHappySpace = await prisma.modelCreation.upsert({
    where: {
      creationID: 8
    },
    update: {},
    create: {
      title: "Super Happy Space",
      slug: "super-happy-space",
      description: `
  <h2>Introduction</h2>
  <p class="my-2">
  <strong>Super Happy Space</strong> is an innovative, AI-powered sensory experience designed specifically for autistic children. It transforms familiar spaces like classrooms or living rooms into immersive sensory rooms using GenAI-driven animations and Philips Hue lighting.
  </p>
  
  <h3>What Does Super Happy Space Do?</h3>
  <p class="my-2">
  Super Happy Space provides a cost-effective alternative to traditional sensory rooms, which can cost upwards of £80,000. By using AI-generated animations and smart lighting, it creates personalized, calming experiences that help children regulate their emotions in environments they already feel comfortable in.
  </p>
  
  <h3>Key Features</h3>
  <ul class="ml-4 list-disc my-2 space-y-1">
    <li>✅ <strong>GenAI-Powered Experiences</strong> – Tailored animations generated automatically for each session</li>
    <li>✅ <strong>Immersive Lighting</strong> – Integration with Philips Hue lighting systems for deeper emotional engagement</li>
    <li>✅ <strong>Affordable and Scalable</strong> – Bring the sensory room experience into any room without massive infrastructure costs</li>
    <li>✅ <strong>Tested by Experts</strong> – Successfully demoed at the Helen Allison School and National Autistic Society events</li>
  </ul>
  
  <hr><h2>Quick Start Guide: How to Use Super Happy Space</h2>
  
  <h3>Requirements</h3>
  <ul class="ml-4 list-disc my-2 space-y-1">
    <li>Computer (Windows)</li>
    <li>Philips Hue lighting system (optional, for full experience)</li>
  </ul>
  
  <h3>Installation and Setup</h3>
  <ol class="ml-4 list-decimal my-2 space-y-1">
    <li><p class="my-2">Download the project files from the GitHub repository.</p></li>
    <li><p class="my-2">Follow the instructions in the README to set up the environment.</p></li>
    <li><p class="my-2">Start generating sensory animations tailored to your environment!</p></li>
  </ol>
  
  <h3>Why Super Happy Space Matters</h3>
  <p class="my-2">
  Many sensory solutions are either inaccessible due to cost or uncomfortable for autistic individuals. Super Happy Space offers an inclusive, customizable, and affordable solution that fits into familiar environments without disruption, promoting well-being and emotional regulation.
  </p>
  
  <h3>Technical Highlights</h3>
  <ul class="ml-4 list-disc my-2 space-y-1">
    <li>🖥️ Built with GenAI techniques for dynamic content generation</li>
    <li>🎨 Integrated with Philips Hue SDK for immersive lighting control</li>
    <li>🧠 Focused on emotional and sensory accessibility</li>
  </ul>
  
  <hr><h2>Safety and Usage Notes</h2>
  <ul class="ml-4 list-disc my-2 space-y-1">
    <li>🧸 Ensure the room environment is safe and free of tripping hazards during use.</li>
    <li>🎚️ Adjust brightness and colors based on the comfort level of the child.</li>
    <li>🔒 All processing is local, ensuring data privacy and security.</li>
  </ul>
  `,
      summary: "Super Happy Space offers an affordable, GenAI-powered sensory experience for autistic children using immersive lighting and animations. Created by: Horesh Lopian, Hugo Marfani, Kiminao Usami, Runze Cheng.",
      modelID: 5,
      userID: 5,
      timePosted: new Date('2025-04-28T10:00:00Z'),
      promptsUsed: "Sensory room, AI-driven animations, immersive lighting",
      imageUrl: "https://placehold.co/600x400.png", // replace this for actual image
      licenseId: mitLicense.id,
      downloadFilePath: "https://github.com/NaokiRe/SuperHappySpace-AI-Files" // Github repo as download / source link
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
