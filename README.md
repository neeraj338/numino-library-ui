# Numino Library UI

A modern, production-ready React application for managing a library system using gRPC-Web services. This UI provides intuitive interfaces for browsing books, managing library members, and handling book transactions.

## 🚀 Quick Start

```bash
# Complete setup (installs dependencies, generates gRPC clients, starts proxy)
npm run setup

# Start development server
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

**Prerequisites**: Docker, Node.js 18+, and a running gRPC backend on port 50051.

For detailed setup instructions, see [QUICKSTART.md](QUICKSTART.md).

## ✨ Features

- 📚 **Book Management**: Browse, search, and manage library books with pagination
- 👥 **Member Management**: View, search, create, and manage library members
- 🔍 **Advanced Search**: Full-text search across books and members
- 📱 **Responsive Design**: Seamless experience on desktop, tablet, and mobile
- ⚡ **Modern Stack**: React 18, TypeScript, Vite, and gRPC-Web
- 🔄 **Real-time Data**: Direct gRPC communication with backend services
- 🎨 **Clean UI**: Modern, accessible interface with toast notifications

## 🧹 Code Quality & Error Handling

This project enforces high code quality and robust error handling by default:

### Formatting & Type Checking

- **Prettier**: Ensures consistent code formatting. Run `npm run format` to auto-format code.
- **TypeScript**: Use `npm run type-check` to run the TypeScript compiler checks.
- **VS Code Integration**: Recommended extensions and settings for auto-format on save are included in `.vscode/`.

### Error Boundaries

- The app is wrapped in a global **Error Boundary** (`src/components/ErrorBoundary.tsx`), so unexpected React errors show a user-friendly error page instead of crashing the app.
- The error page provides recovery options (Try Again, Reload, Go Home) and shows detailed error info in development mode.
- Ready for integration with error tracking tools (e.g., Sentry) via the `onError` callback.

### Type Safety

- 100% TypeScript coverage for all source files and gRPC client code.
- No usage of `any` type is allowed by lint rules.

### Accessibility

- Linting rules enforce accessible markup (ARIA, keyboard navigation, proper labels).
- Please address any accessibility errors reported by `npm run lint` before merging changes.

### How to Use

```bash
# Format all code
npm run format

# Type check
npm run type-check
```

For more details, see the comments in `.prettierrc`.

## 🛠️ Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite (fast HMR and optimized builds)
- **Routing**: React Router v6
- **API Communication**: gRPC-Web via Envoy proxy
- **Styling**: CSS Modules with responsive design
- **State Management**: React Context API
- **Type Safety**: TypeScript with generated proto types

## Project Structure

```
numino-library-ui/
├── proto/                      # Proto definition files
│   ├── book.proto
│   ├── borrow_return.proto
│   └── member.proto
├── scripts/
│   └── generate-protos.js      # Proto file generation script
├── src/
│   ├── App.css
│   ├── App.tsx                 # Main application component
│   ├── index.css
│   ├── main.tsx                # Application entry point
│   ├── vite-env.d.ts
│   ├── components/             # Shared and feature components
│   │   ├── ErrorBoundary.css
│   │   ├── ErrorBoundary.tsx
│   │   └── common/
│   │       ├── ConfirmDialog.css
│   │       ├── ConfirmDialog.tsx
│   │       ├── Toast.css
│   │       └── Toast.tsx
│   ├── config/
│   │   └── env.ts              # Centralized environment config
│   ├── contexts/
│   │   └── ToastContext.tsx    # React context providers
│   ├── generated/              # gRPC-Web generated clients & types
│   │   ├── BookServiceClientPb.ts
│   │   ├── Borrow_returnServiceClientPb.ts
│   │   ├── MemberServiceClientPb.ts
│   │   ├── book_pb.d.ts
│   │   ├── book_pb.js
│   │   ├── borrow_return_pb.d.ts
│   │   ├── borrow_return_pb.js
│   │   ├── member_pb.d.ts
│   │   └── member_pb.js
│   ├── pages/                  # Top-level route pages
│   │   ├── BooksPage/
│   │   │   ├── index.css
│   │   │   └── index.tsx
│   │   ├── BorrowsPage/
│   │   │   ├── index.css
│   │   │   └── index.tsx
│   │   └── MembersPage/
│   │       ├── index.css
│   │       ├── index.tsx
│   │       └── components/
│   │           ├── CreateMemberForm.css
│   │           └── CreateMemberForm.tsx
│   ├── routes/
│   │   └── index.tsx           # App routes
│   ├── services/               # API service layer
│   │   ├── bookService.ts
│   │   ├── borrowReturnService.ts
│   │   └── memberService.ts
│   ├── types/                  # TypeScript type definitions
│   │   ├── book.ts
│   │   └── member.ts
│   └── utils/
│       └── errors.ts           # Utility functions
├── package.json
├── docker-compose.yml
├── envoy.yaml
├── index.html
├── tsconfig.json
├── vite.config.ts
└── ... (see repo for full list)
```

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (version 18 or higher) and **npm**
- **Docker** (for running Envoy proxy)
- **Backend gRPC server** running on port 50051
  - Clone and start the [Numino Library backend](https://github.com/yourusername/numino-library)

## 📦 Installation

### Option 1: Automated Setup (Recommended)

```bash
# One command to rule them all
npm run setup
```

This command will:

1. Install all npm dependencies
2. Generate TypeScript gRPC clients from proto files
3. Start the Envoy proxy in Docker

### Option 2: Manual Setup

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env
# Edit .env if needed (defaults work for local development)

# 3. Generate gRPC-Web clients
npm run proto:generate

# 4. Start Envoy proxy
npm run proxy:start

# 4. Verify Envoy is running
curl http://localhost:9901/ready  # Should return "LIVE"
```

## 🏃 Running the Application

1. **Ensure your backend is running**:
   📜 Available Scripts

| Command                  | Description                                          |
| ------------------------ | ---------------------------------------------------- |
| `npm run dev`            | Start development server with hot module replacement |
| `npm run build`          | Build optimized production bundle                    |
| `npm run preview`        | Preview production build locally                     |
| `npm run proto:generate` | Generate TypeScript gRPC clients from proto files    |
| `npm run proxy:start`    | Start Envoy proxy in Docker                          |
| `npm run proxy:stop`     | Stop and remove Envoy proxy container                |
| `npm run proxy:logs`     | View live Envoy proxy logs                           |
| `npm run setup`          | Complete setup: install + generate + start proxy     |

```bash
npm run dev
```

3. **Open in browser**:
   Navigate to [http://localhost:5173](http://localhost:5173)

The application will automatically reload when you make changes to the code.

## Available Scripts

## ⚙️ Configuration

The application uses environment variables for configuration in different environments.

### Environment Files

- **`.env`** - Local development (git-ignored)
- **`.env.example`** - Template showing all options (committed)
- **`.env.production`** - Production config (set in deployment platform)

### Quick Setup

```bash
# Copy example file
cp .env.example .env

# That's it! Defaults work for local development
npm run dev
```

### Available Environment Variables

```bash
# Backend Endpoint (REQUIRED)
VITE_GRPC_ENDPOINT=http://localhost:8080

# Pagination Configuration
VITE_PAGE_SIZE_MIN=1
VITE_PAGE_SIZE_MAX=100
VITE_DEFAULT_PAGE_SIZE_BOOKS=6
VITE_DEFAULT_PAGE_SIZE_MEMBERS=10
VITE_DEFAULT_PAGE_SIZE_BORROWS=10

# Validation Rules
VITE_MIN_PAGES=1
VITE_MIN_PRICE=0

# Dev Server
VITE_DEV_SERVER_PORT=5173
```

### Configuration by Environment

#### Local Development (Default)

```bash
VITE_GRPC_ENDPOINT=http://localhost:8080
```

#### Custom Local Backend Port

```bash
# If backend runs on port 9090
VITE_GRPC_ENDPOINT=http://localhost:9090
```

#### Staging Environment

```bash
VITE_GRPC_ENDPOINT=https://staging-api.example.com
```

#### Production

```bash
VITE_GRPC_ENDPOINT=https://api.example.com
```

### Production Deployment

#### Vercel

```bash
# Set environment variables in Vercel dashboard or CLI
vercel env add VITE_GRPC_ENDPOINT production
# Enter: https://api.yourdomain.com
```

#### Netlify

```bash
# Set in Netlify dashboard: Site Settings > Build & Deploy > Environment
# Or use netlify.toml:
[build.environment]
  VITE_GRPC_ENDPOINT = "https://api.yourdomain.com"
```

#### Docker

```bash
# Create .env.production with production values
docker build --build-arg NODE_ENV=production -t library-ui .
docker run -p 80:80 --env-file .env.production library-ui
```

### Using Configuration in Code

The configuration is centralized in `src/config/env.ts`:

```typescript
import { config } from "@/config/env";

// Use typed, validated configuration
const client = new ServiceClient(config.grpcEndpoint, null, null);

// Pagination validation
if (
  pageSize < config.pagination.minPageSize ||
  pageSize > config.pagination.maxPageSize
) {
  throw new Error("Invalid page size");
}
```

### Important Rules

1. **Always prefix with `VITE_`** - Required for client-side access
2. **No quotes in .env** - Just write the value directly
3. **Restart dev server** - After changing .env
4. **Never commit .env** - Already in .gitignore

### Configuration Verification

Check console on app start:

```
✓ Configuration loaded successfully
  gRPC Endpoint: http://localhost:8080
  Page Size Range: 1-100
```

### Security Best Practices

1. **Never commit `.env`** - It's in `.gitignore`
2. **Use `.env.example`** - Template for required variables
3. **Prefix with `VITE_`** - Required for Vite to expose to client
4. **No secrets in client** - Client-side code is public; use backend for secrets
5. **Different endpoints per environment** - Dev, staging, and production should use separate backends

### Configuration Troubleshooting

#### Config not loading?

- Ensure variable starts with `VITE_`
- Restart dev server
- Check .env file syntax (no quotes, no spaces around =)

#### Wrong endpoint?

- Check .env file exists
- Verify VITE_GRPC_ENDPOINT value
- Check console for loaded config

#### Build-time vs Runtime

- Vite inlines env vars at build time
- Rebuild after changing .env
- For runtime config, use a config service

### gRPC-Web Architecture

The application uses a three-tier architecture:

```
┌─────────────────┐
│   React App     │  Port 5173 (Vite dev server)
│  (Browser)      │  Makes gRPC-Web calls
└────────┬────────┘
         │ HTTP/1.1 gRPC-Web
         ↓
┌─────────────────┐
│  Envoy Proxy    │  Port 8080 (Docker container)
│   (Gateway)     │  Translates gRPC-Web ↔ gRPC
└────────┬────────┘
         │ HTTP/2 gRPC
         ↓
┌─────────────────┐
│  gRPC Backend   │  Port 50051 (Your backend server)
│    (Server)     │  Pure gRPC service
└─────────────────┘
```

### Envoy Configuration

The Envoy proxy is configured in [envoy.yaml](envoy.yaml) to:

- Listen on port 8080 for gRPC-Web requests
- Forward to backend on `host.docker.internal:50051`
- Enable CORS for browser requests
- Provide admin interface on port 9901

### Backend Connection

If your backend runs on a different port, update [envoy.yaml](envoy.yaml):

```yaml
clusters:
  - name: backend_service
    endpoints:
      - lb_endpoints:
          - endpoint:
              address:
                socket_address:
                  address: host.docker.internal
                  port_value: YOUR_PORT # Change this
```

Then restart the proxy:

```bash
npm run proxy:stop
npm run proxy:start
```

    },

},
}

```
🔌 gRPC-Web Integration

This application communicates with the backend using gRPC-Web protocol. Proto definitions in the `proto/` directory define the service contracts:

- **book.proto** - Book service with list, create, update, delete operations
- **member.proto** - Library member service with CRUD operations
- **borrow_return.proto** - Book borrowing and return transaction operations

### Generated gRPC Clients

When you run `npm run proto:generate`, the following files are generated in `src/generated/`:

```

src/generated/
├── BookServiceClientPb.ts # Book service client
├── MemberServiceClientPb.ts # Member service client
├── Borrow_returnServiceClientPb.ts # Borrow/return service client
├── book_pb.js & book_pb.d.ts # Book message types
├── member_pb.js & member_pb.d.ts # Member message types
└── borrow_return_pb.js & .d.ts # Transaction message types

````

### Using the gRPC Clients

Example service implementation:

```typescript
import { BookServiceClient } from '../generated/BookServiceClientPb';
import { ListBooksRequest } from '../generated/book_pb';

const client = new BookServiceClient('http://localhost:8080', null, null);

export const listBooks = async (page: number, pageSize: number, searchQuery?: string) => {
  const request = new ListBooksRequest();
  request.setPage(page);
  request.setPageSize(pageSize);
  if (searchQuery) {
    request.setSearchQuery(searchQuery);
  }

  return new Promise((resolve, reject) => {
    client.listBooks(request, {}, (err, response) => {
      if (err) {
        reject(err);
      } else {
        resolve(response.toObject());
      }
    });
  });
};
````

### bookService

🐛 Troubleshooting

### Connection Issues

**Problem**: "Failed to fetch" or connection refused errors

**Solutions**:

```bash
# 1. Check if backend is running
lsof -i :50051

# 2. Check if Envoy proxy is running
docker ps | grep envoy

# 3. Verify Envoy health
curl http://localhost:9901/ready  # Should return "LIVE"

# 4. Check Envoy logs for errors
npm run proxy:logs

# 5. Restart Envoy proxy
npm run proxy:stop && npm run proxy:start
```

### CORS Errors

**Problem**: Browser blocks requests with CORS policy errors

**Solutions**:

- Ensure Envoy proxy is running (it handles CORS headers)
- Verify service code points to `http://localhost:8080` (not 50051)
- Check browser console for specific CORS error details
- Clear browser cache and reload

### Proto Generation Failures

**Problem**: `npm run proto:generate` fails

**Solutions**:

```bash
# 1. Verify proto files exist
ls -la proto/

# 2. Reinstall dev dependencies
rm -rf node_modules package-lock.json
npm install

# 3. Check Node.js version (must be 18+)
node --version
```

### Port Already in Use

**Problem**: Vite or Envoy ports are busy

**Solutions**:

```bash
# Find process using port 5173 (Vite)
lsof -i :5173

# Kill process (replace PID with actual process ID)
kill -9 PID

# Restart dev server
npm run dev
```

## 🗺️ Roadmap

### Implemented ✅

- [x] Book listing with pagination and search
- [x] Member management (list, search, create)
- [x] gRPC-Web integration with Envoy proxy
- [x] Responsive UI with toast notifications
- [x] TypeScript type safety
- [x] Docker-based proxy setup

### In Progress 🚧

- [ ] Book borrowing/return functionality
- [ ] Member editing and deletion
- [ ] Book creation and editing forms

### Planned 📅

- [ ] Borrow history and transaction timeline
- [ ] Due date tracking and late fee calculation
- [ ] User authentication and authorization
- [ ] Real-time updates with gRPC streaming
- [ ] Data visualization dashboards
- [ ] Dark mode theme
- [ ] Export to CSV/PDF
- [ ] Email notifications for due dates

## 📚 Documentation

- **[QUICKSTART.md](QUICKSTART.md)** - Get up and running in minutes
- **[SETUP.md](SETUP.md)** - Detailed manual setup instructions
- **[GRPC_SETUP.md](GRPC_SETUP.md)** - gRPC-Web and Envoy configuration guide
- **[DEVELOPMENT.md](DEVELOPMENT.md)** - Architecture, patterns, and development guide

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write meaningful commit messages
- Add comments for complex logic
- Test your changes thoroughly
- Update documentation as needed

See [DEVELOPMENT.md](DEVELOPMENT.md) for detailed coding guidelines.

## 📄 License

MIT License - feel free to use this project for learning and development.

## 💬 Support

Need help? Here's how to get support:

- 📖 Check the [documentation](#-documentation) first
- 🐛 [Search existing issues](https://github.com/yourusername/numino-library-ui/issues)
- 💡 [Create a new issue](https://github.com/yourusername/numino-library-ui/issues/new) with:
  - Clear description of the problem
  - Steps to reproduce
  - Error messages and screenshots
  - Your environment (OS, Node.js version, browser)

## 🙏 Acknowledgments

Built with modern web technologies:

- [React](https://react.dev) - UI framework
- [TypeScript](https://www.typescriptlang.org) - Type safety
- [Vite](https://vitejs.dev) - Build tool
- [gRPC-Web](https://github.com/grpc/grpc-web) - RPC framework
- [Envoy](https://www.envoyproxy.io) - Service proxy

---

**Built with ❤️ using React and gRPC**

_Last updated: January 2026_
