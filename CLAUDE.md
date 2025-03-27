# CLAUDE.md - Guidelines for Agentic Coding

## Build Commands
- `npm run dev` - Start development server with Turbopack
- `npm run build` - Generate Prisma client and build Next.js application
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npx prisma db seed` - Seed database with test data
- `npx prisma studio` - View/edit database with Prisma Studio

## Code Style Guidelines

### Imports & Structure
- Use "use client" directive at top of client components
- Group imports by type (React, Next.js, UI components, utils)
- Use absolute imports with @/ prefix (e.g., `import { Button } from "@/components/ui/button"`)

### TypeScript
- Use strict mode
- Define interfaces/types for all props and data structures
- Mark optional properties with ? (e.g., `imageUrl?: string`)
- Use appropriate return types for functions

### Component Patterns
- Destructure props with default values (e.g., `function Component({ prop = defaultValue }: Props)`)
- Prefer functional components with hooks
- Keep components focused and composable
- Handle loading/error states appropriately

### Error Handling
- Use try/catch blocks for async operations
- Log errors with console.error
- Show user-friendly error messages

### Formatting
- Use TailwindCSS for styling
- Follow mobile-first responsive design patterns
- Follow Next.js 15 App Router conventions