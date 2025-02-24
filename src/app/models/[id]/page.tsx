// app/models/stable-diffusion/page.tsx

export default function StableDiffusionPage() {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold">Stable Diffusion</h1>
      <p className="mt-2">
        State-of-the-art image generation model for creating stunning visuals from text descriptions.
      </p>

      <p className="mt-4">
        <strong>Hardware Requirements:</strong> NVIDIA GPU with 40000GB+ VRAM
      </p>

      <a
        href="/downloads/T7 Wired Gaming Mouse.zip"
        download
        className="mt-6 inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors duration-200"
        aria-label="Download Stable Diffusion executable"
      >
        Download Stable Diffusion
      </a>
    </div>
  );
}
