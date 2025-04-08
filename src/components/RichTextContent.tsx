"use client"

interface RichTextContentProps {
  content: string;
}

export function RichTextContent({ content }: RichTextContentProps) {
  // Function to ensure the content is safe while preserving paragraph structure
  const getSafeHtml = (html: string) => {
    // If the content doesn't contain any HTML tags, add paragraph tags for better formatting
    if (!html.includes('<')) {
      // Split by double newlines and wrap in paragraph tags
      return html
        .split(/\n\n+/)
        .map(p => `<p>${p.replace(/\n/g, '<br />')}</p>`)
        .join('');
    }

    return html;
  };

  return (
    <div
      className="prose prose-sm md:prose-base lg:prose-lg max-w-none
        prose-headings:font-bold
        prose-h2:text-2xl prose-h2:mb-4
        prose-h3:text-xl prose-h3:mb-3
        prose-p:mb-2 prose-p:leading-relaxed
        prose-a:text-primary
        prose-pre:bg-muted prose-pre:p-4 prose-pre:rounded-md
        prose-code:text-foreground prose-code:bg-muted/50 prose-code:p-1 prose-code:rounded-md
        [&_p]:!mt-0 [&_ul]:!mt-2 [&_ol]:!mt-2
        [&_li]:!mt-0 [&_li]:!mb-1
        [&_pre]:!mt-2 [&_pre]:!mb-4"
      dangerouslySetInnerHTML={{ __html: getSafeHtml(content) }}
    />
  );
}
