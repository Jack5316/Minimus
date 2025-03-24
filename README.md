# MINIMIS - AI Model and Creation Sharing Platform

MINIMIS is a Next.js application designed for sharing and exploring AI models and creations. This platform allows users to discover AI models, view community creations, and share their own work.

## Features

### Authentication
- **Magic Link Authentication**: Secure, passwordless login via email
- **Google reCAPTCHA v3**: Protection against bots and spam
- **JWT Sessions**: Secure session management
- **User Roles**: Support for students, teachers, and university partners

### User Profiles
- **Customizable Avatar System**: Create personalized avatars with emoji and color backgrounds
- **Creation Gallery**: View your own creations and liked content
- **Profile Management**: Update personal information and preferences

### Content Management
- **Model Discovery**: Browse and explore various AI models with detailed information
- **User Creations**: Share creations made with AI models
- **Content Engagement**: Like, comment, and download creations
- **Media Support**: Image and file uploads for creations

### UI/UX Features
- **Responsive Design**: Fully responsive across devices
- **Interactive Components**: Dynamic UI elements with shadcn/ui
- **Animations**: Engaging animations and transitions (including celebration effects)
- **Dark/Light Mode**: Theme support

## Technology Stack

- **Frontend**:
  - Next.js 15 with App Router
  - React 18
  - TypeScript
  - Tailwind CSS
  - shadcn/ui components

- **Backend**:
  - Next.js API Routes
  - Prisma ORM
  - PostgreSQL Database
  - JWT Authentication

- **External Services**:
  - Google reCAPTCHA v3
  - Mailtrap (email delivery)
  - Vercel (deployment)

## Getting Started

### Prerequisites
- Node.js 18 or higher
- PostgreSQL database
- Mailtrap account (or alternative email service)
- Google reCAPTCHA v3 keys

### Environment Setup

Create a `.env` file in the root directory with the following variables:

```env
# Database
DATABASE_URL="postgresql://<username>:<password>@<host>:<port>/<database>?schema=public"

# Authentication
JWT_SECRET="your-jwt-secret-key"

# Email (Mailtrap)
MAILTRAP_USER="your-mailtrap-user"
MAILTRAP_PASSWORD="your-mailtrap-password"

# reCAPTCHA
NEXT_PUBLIC_RECAPTCHA_SITE_KEY="your-recaptcha-site-key"
RECAPTCHA_SECRET_KEY="your-recaptcha-secret-key"
```

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/yourusername/minimis.git
   cd minimis
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Set up the database
   ```bash
   npx prisma db push
   npx prisma db seed
   ```

4. Start the development server
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) with your browser to see the application

## Testing

MINIMIS includes a comprehensive testing suite with multiple testing strategies:

### Test Types

- **Unit Tests**: Testing individual functions and components in isolation
- **Integration Tests**: Testing interactions between components and API endpoints
- **End-to-End Tests**: Testing complete user flows with Cypress
- **Stress Tests**: Testing API endpoints under load

### Running Tests

```bash
# Run all tests
npm run test:all

# Run unit and integration tests with Jest
npm run test

# Run unit tests only
npm run test:unit

# Run integration tests only
npm run test:integration

# Run end-to-end tests with Cypress
npm run test:e2e

# Open Cypress interactive test runner
npm run test:e2e:open

# Run Cypress tests with cloud recording
npx cypress run --record --key YOUR_RECORD_KEY

# Run stress tests
npm run test:stress

# Run tests with coverage report
npm run test:coverage

# Run all tests and generate a comprehensive report
./run-tests.sh
```

### Test Structure

- Unit and integration tests are in `src/__tests__/` directory
- E2E tests are in the `cypress/e2e/` directory
- Test mocks are in the `__mocks__/` directory
- Test configuration is in `jest.config.js` and `cypress.config.ts`

### Test Coverage

Test coverage reports are generated in the `coverage/` directory when running tests with the coverage option.

### Cypress Cloud Integration

The project is configured to record test runs in Cypress Cloud, providing:
- Test recording and playback
- Screenshot and video captures
- Cross-browser testing
- Test analytics and reporting

## Database Schema

The application uses a PostgreSQL database with the following main entities:

- **MinimisUser**: User accounts with profiles and authentication data
- **Model**: AI model information and metadata
- **ModelCreation**: User creations made with AI models
- **ModelCreationUpvote**: Likes on creations
- **ModelCreationComments**: Comments on creations
- **MagicLink**: Temporary tokens for passwordless login

## API Endpoints

### Authentication
- `POST /api/send-magic-link`: Send a magic link for passwordless login
- `GET /api/verify-magic-link`: Verify magic link and create session
- `POST /api/logout`: End user session

### User Management
- `GET /api/user`: Get current user data
- `PUT /api/user/update`: Update user profile
- `POST /api/user/update-avatar`: Update user avatar
- `GET /api/user/creations`: Get user's creations
- `GET /api/user/liked`: Get user's liked creations

### Creations
- `GET /api/creations`: List all creations
- `GET /api/creations/[creationId]`: Get specific creation details
- `POST /api/creations`: Create new creation
- `POST /api/creations/[creationId]/main-likes`: Like/unlike a creation
- `POST /api/creations/[creationId]/comments`: Add comment to a creation

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgements

- UCL Computer Science Department
- All contributors and team members of COMP0067 2024/2025
- Next.js and Vercel for the amazing development framework