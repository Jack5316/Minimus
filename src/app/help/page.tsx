import { Faq1 } from "@/components/Faq1";

export default function HelpPage() {
  const faqItems = [
    {
      question: "What is Minimis?",
      answer: "Minimis is a free, open-sourced platform where you can download precompiled AI models, explore creative projects from our community, and even contribute your own work. It's designed to make AI education accessible to everyone!"
    },
    {
      question: "Who built Minimis?",
      answer: "Minimis was built by a group of passionate UCL students who wanted to break down barriers in AI education, making powerful tools accessible for students and teachers alike."
    },
    {
      question: "Is Minimis really free?",
      answer: "Absolutely! All the AI models, community projects, and resources on Minimis are available at no cost. We believe that learning AI should be open to all and not pay to win."
    },
    {
      question: "How do I use the AI models?",
      answer: "Using our precompiled models is easy. Just download the model you're interested in, follow the simple installation instructions, and start experimenting – no complex setups required!"
    },
    {
      question: "What types of AI models are available?",
      answer: "Our library includes a wide range of models, from those that power creative image generation (like Stable Diffusion) to models for various AI experiments. They're all precompiled and ready to run on everyday computers (Windows, Linux etc.)"
    },
    {
      question: "Who can use Minimis?",
      answer: "Minimis is for everyone! Whether you're a primary or secondary school teacher, a student keen to explore AI, or even a researcher or hobbyist, our platform is designed to be simple, accessible, and open for all."
    },
    {
      question: "Can I contribute my own models or creations?",
      answer: "Yes! We love community involvement. You can share your creative projects or contribute your own AI models through our open-source contribution hub. It's a great way to help others and get inspired!"
    },
    {
      question: "I'm not very tech-savvy. Is Minimis still for me?",
      answer: "Definitely! We've designed the platform to be as user-friendly as possible. With precompiled models and simple installation guides, you don't need a background in computer science to get started."
    },
    {
      question: "What if I run into technical issues or have questions?",
      answer: "We're here to help! Check out our Help & FAQs page for guidance, or feel free to reach out through our Contact page. We're committed to making your experience smooth and enjoyable."
    },
  ];

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold mb-8">Help & FAQs</h1>
        <p className="text-lg text-muted-foreground mb-12">
          Welcome to our Help Center! Here you'll find answers to common questions about using Minimis.
          Can't find what you're looking for? Feel free to reach out through our Contact page.
        </p>

        <Faq1
          heading="Frequently Asked Questions"
          items={faqItems}
        />
      </div>
    </div>
  );
}
