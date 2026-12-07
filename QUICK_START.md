# Quick Start Guide - DreamScape

## Prerequisites

- **Node.js 18+** and **npm 9+** installed
- **Git** for version control
- **Supabase Account** (free tier available at https://supabase.com)
- **Vercel Account** (for deployment, optional for development)

## Installation Steps

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/dreamscape.git
cd dreamscape
```

### 2. One-Command Setup

Run the comprehensive setup script:

```bash
npm run setup
```

This command automatically:
- Installs all npm dependencies
- Sets up the Supabase database schema
- Runs database migrations
- Seeds initial data
- Generates TypeScript types from schema

### Alternative: Manual Setup

If you prefer step-by-step setup:

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Edit .env.local with your Supabase credentials
nano .env.local

# Setup database
npm run db:setup
npm run db:migrate
npm run db:seed

# Generate types
npm run type:generate
```

## Environment Configuration

### 1. Create Supabase Project

1. Go to https://supabase.com
2. Create a new project
3. Go to Project Settings → API
4. Copy your credentials:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - Anonymous Key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Service Role Key → `SUPABASE_SERVICE_ROLE_KEY`

### 2. Set Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your values:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
DATABASE_URL=postgresql://postgres:password@localhost:5432/dreamscape

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1

# Secrets (Generate secure random strings)
JWT_SECRET=generate-a-random-string-at-least-32-characters
ENCRYPTION_KEY=generate-another-random-string-at-least-32-characters

# Optional: Error Tracking (Sentry)
NEXT_PUBLIC_SENTRY_DSN=https://...

# Optional: Google OAuth
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
```

## Running the Development Server

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Hot Reload

Changes to files are automatically detected and reflected in the browser.

## Development Workflow

### Useful Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server

# Testing
npm run test             # Run unit tests
npm run test:watch      # Run tests in watch mode
npm run test:coverage   # Generate coverage report

# Quality
npm run lint             # Run ESLint
npm run format           # Format code with Prettier
npm run type-check       # Check TypeScript types
npm run verify           # Run lint + type-check + build

# Database
npm run db:setup         # Initialize database schema
npm run db:migrate       # Run migrations
npm run db:seed          # Populate seed data
npm run db:push          # Push schema to database
npm run db:generate      # Generate types from schema

# Environment
npm run generate:env     # Generate .env file
```

### Pre-commit Checks

Before committing, the following checks run automatically:
- ESLint validation
- Prettier formatting
- TypeScript type checking
- Unit tests

To manually run pre-commit checks:

```bash
npm run verify
```

## Project Structure

```
dreamscape/
├── app/                  # Next.js pages & layouts
│   ├── (auth)/          # Authentication routes
│   ├── (island)/        # Island routes
│   ├── (explore)/       # Exploration routes
│   ├── (profile)/       # Profile routes
│   └── api/             # API endpoints
├── features/            # Feature modules
│   ├── auth/           # Authentication feature
│   ├── islands/        # Island management
│   ├── creatures/      # Creature system
│   ├── memories/       # Memory garden
│   └── ...
├── components/          # Reusable components
├── lib/                # Utility functions & services
├── types/              # TypeScript type definitions
├── styles/             # Global styles & CSS variables
├── public/             # Static assets
└── tests/              # Test files
```

## First Steps

### 1. Access the Application

Navigate to `http://localhost:3000` in your browser.

### 2. Create an Account

1. Click "Create Account" on the landing page
2. Fill in your email and password
3. Verify your email (check inbox or spam)
4. Create your user profile

### 3. Create Your Island

1. Sign in to your account
2. Click "Create Island"
3. Choose a name, biome, and theme
4. Your island will be created!

### 4. Create Your Creature

1. Go to your island
2. Click "Create Creature"
3. Give your companion a name
4. Start bonding with your creature!

### 5. Record Memories

1. Go to Memory Garden
2. Click "Create Memory"
3. Add photos, thoughts, and emotions
4. Share publicly or keep private

## Troubleshooting

### Port 3000 Already in Use

```bash
# Kill process on port 3000 (macOS/Linux)
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Database Connection Issues

1. Check environment variables in `.env.local`
2. Verify Supabase project is active
3. Check network connectivity
4. Restart the development server

### TypeScript Errors

```bash
# Clear cache and rebuild
rm -rf .next
npm run type-check
npm run build
```

### Missing Modules

```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to https://vercel.com/new
3. Import your repository
4. Set environment variables
5. Deploy

See [docs/DEPLOYMENT.md](../docs/DEPLOYMENT.md) for detailed deployment guide.

## Testing

### Run Tests

```bash
# Run all tests
npm run test

# Watch mode (re-run on changes)
npm run test:watch

# Coverage report
npm run test:coverage
```

### Test Files Location

- Unit tests: `tests/lib/`
- Service tests: `tests/services/`
- Component tests: `tests/components/`
- E2E tests: `tests/e2e/`

## Documentation

- [README.md](../README.md) - Project overview
- [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md) - System design
- [docs/DATABASE.md](../docs/DATABASE.md) - Database schema
- [docs/CODE_STYLE.md](../docs/CODE_STYLE.md) - Coding standards
- [docs/DEVELOPMENT.md](../docs/DEVELOPMENT.md) - Development guide
- [docs/TESTING.md](../docs/TESTING.md) - Testing guide
- [docs/API.md](../docs/API.md) - API documentation

## Support & Help

### Getting Help

1. Check [docs/TROUBLESHOOTING.md](../docs/TROUBLESHOOTING.md)
2. Search existing GitHub issues
3. Create a new issue with details
4. Join community discussions

### Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Supabase Documentation](https://supabase.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

## Contributing

Before contributing, read [CONTRIBUTING.md](../CONTRIBUTING.md) for guidelines.

## Next Steps

1. ✅ Setup complete!
2. 📖 Read [docs/DEVELOPMENT.md](../docs/DEVELOPMENT.md)
3. 🧪 Write tests for your features
4. 📝 Update documentation
5. 🚀 Submit pull request

---

**Happy coding! 🌙✨**
