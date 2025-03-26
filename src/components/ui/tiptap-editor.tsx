"use client"

import { useEditor, EditorContent } from '@tiptap/react'
import { Editor } from "@tiptap/react";
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import CodeBlock from '@tiptap/extension-code-block'
import Placeholder from '@tiptap/extension-placeholder';
import {
  Bold,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Code2,
  Link as LinkIcon,
  MinusSquare
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Separate the MenuBar into its own component outside the form context
function MenuBar({ editor }: { editor: Editor | null }) {
  if (!editor) {
    return null
  }

  // Create an array of toolbar items to make the code more maintainable
  const toolbarItems = [
    {
      icon: <Heading2 className="h-4 w-4" />,
      isActive: () => editor.isActive('heading', { level: 2 }),
      onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      icon: <Heading3 className="h-4 w-4" />,
      isActive: () => editor.isActive('heading', { level: 3 }),
      onClick: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      icon: <Bold className="h-4 w-4" />,
      isActive: () => editor.isActive('bold'),
      onClick: () => editor.chain().focus().toggleBold().run(),
    },
    {
      icon: <List className="h-4 w-4" />,
      isActive: () => editor.isActive('bulletList'),
      onClick: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      icon: <ListOrdered className="h-4 w-4" />,
      isActive: () => editor.isActive('orderedList'),
      onClick: () => editor.chain().focus().toggleOrderedList().run(),
    },
    {
      icon: <Code2 className="h-4 w-4" />,
      isActive: () => editor.isActive('codeBlock'),
      onClick: () => editor.chain().focus().toggleCodeBlock().run(),
    },
    {
      icon: <LinkIcon className="h-4 w-4" />,
      isActive: () => editor.isActive('link'),
      onClick: () => {
        const url = window.prompt('Enter URL')
        if (url) {
          editor.chain().focus().setLink({ href: url }).run()
        }
      },
    },
    {
      icon: <MinusSquare className="h-4 w-4" />,
      isActive: () => false,
      onClick: () => editor.chain().focus().setHorizontalRule().run(),
    },
  ]

  return (
    <div className="flex flex-wrap gap-2 p-2 border-b" onClick={(e) => e.preventDefault()}>
      {toolbarItems.map((item, index) => (
        <button
          key={index}
          type="button"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            item.onClick()
          }}
          className={cn(
            "inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-9 w-9 p-2",
            item.isActive() ? "bg-muted" : "hover:bg-muted/50"
          )}
        >
          {item.icon}
        </button>
      ))}
    </div>
  )
}

interface TiptapEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function TiptapEditor({ value, onChange, placeholder}: TiptapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        paragraph: {
          HTMLAttributes: {
            class: 'my-2'
          }
        },
        codeBlock: {
          HTMLAttributes: {
            class: 'rounded-md bg-muted p-4 font-mono my-4'
          }
        },
        bulletList: {
          HTMLAttributes: {
            class: 'ml-4 list-disc my-2 space-y-1'
          }
        },
        orderedList: {
          HTMLAttributes: {
            class: 'ml-4 list-decimal my-2 space-y-1'
          }
        },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-primary underline hover:text-primary/80',
          target: '_blank',
          rel: 'noopener noreferrer',
        }
      }),
      CodeBlock.configure({
        HTMLAttributes: {
          class: 'rounded-md bg-muted p-4 font-mono my-4'
        }
      }),
      Placeholder.configure({
        placeholder: placeholder || 'Start typing...',
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: 'min-h-[150px] w-full rounded-md border-0 bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 prose prose-sm max-w-none',
      },
      handleDOMEvents: {
        keydown: (view, event) => {
          // Prevent form submission on Enter key
          if (event.key === 'Enter' && !event.shiftKey) {
            return false
          }
          return false
        },
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    }
  })

  return (
    <div
      className="flex flex-col gap-0 rounded-md border"
      onClick={(e) => e.stopPropagation()}
    >
      <MenuBar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  )
}
