"use client"

interface RichTextContentProps {
  content: string;
}

export function RichTextContent({ content }: RichTextContentProps) {
  return (
    <div
      className="prose prose-sm md:prose-base lg:prose-lg max-w-none prose-headings:font-bold prose-h2:text-2xl prose-h3:text-xl prose-a:text-primary prose-code:bg-muted prose-code:p-1 prose-code:rounded-md prose-pre:bg-muted prose-pre:p-4 prose-pre:rounded-md"
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}
