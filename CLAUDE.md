# COMP0067 Project Guidelines

## Commands
- Build: `npm run build` (generates Prisma client first)
- Dev: `npm run dev` (uses turbopack)
- Lint: `npm run lint`
- Tests:
  - Unit tests: `npm test -- src/__tests__/unit/filename.test.ts`
  - All unit tests: `npm run test:unit`
  - Integration: `npm run test:integration`
  - E2E tests: `npm run test:e2e` or `npm run test:e2e:open`
  - Coverage: `npm run test:coverage`

## Code Standards
- TypeScript with strict type checking
- Next.js file-based routing with App Router
- Import Paths: Use `@/` alias for src directory imports
- Naming: PascalCase for components, camelCase for variables/functions
- State management: React hooks with proper typing
- Components: Use functional components with explicit prop types
- UI: Use Radix UI components from `@/components/ui/`
- CSS: Use Tailwind with class-variance-authority
- Error handling: Use try/catch with descriptive error messages
- Form validation: Use zod schemas with react-hook-form
- Testing: Jest for unit/integration, Cypress for E2E