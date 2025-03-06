import { Faq3 } from "@/components/Faq3";
import { generalFaqs } from "@/lib/data/faqs";

export default function HelpPage() {
  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-16">
        <Faq3
          {...generalFaqs}
          // Override the padding since we have our own container
          className="py-0"
        />
      </div>
    </div>
  );
}
