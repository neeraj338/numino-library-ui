# Numino Library UI - Quick Start Guide

Get up and running in under 5 minutes! 🚀

## 🎯 Prerequisites Checklist

Before starting, make sure you have:

- ✅ **Docker** installed and running ([Download](https://www.docker.com/products/docker-desktop))
- ✅ **Node.js 18+** and npm ([Download](https://nodejs.org/))
- ✅ **Backend gRPC server** running on port 50051

### Verify Prerequisites

```bash
# Check Docker
docker --version
docker ps

# Check Node.js (must be 18 or higher)
node --version

# Check if backend is running
lsof -i :50051
# or
curl http://localhost:50051
```

## ⚡ Quick Setup

### One-Command Installation

```bash
npm run setup
```

This single command will:

1. ✅ Install all npm dependencies
2. ✅ Generate TypeScript gRPC clients from proto files
3. ✅ Start the Envoy proxy in Docker
4. ✅ Verify everything is configured correctly

**Expected output:**

```
✓ Dependencies installed
✓ gRPC clients generated in src/generated/
✓ Envoy proxy started on port 8080
✓ Setup complete!
```

### Verify Setup

```bash
# Check Envoy proxy is running
curl http://localhost:9901/ready
# Expected: "LIVE"

# View Envoy logs
npm run proxy:logs

# Check Docker containers
docker ps | grep envoy
```

## 🔧 Essential Commands

| Command                  | Description              | When to Use                 |
| ------------------------ | ------------------------ | --------------------------- |
| `npm run dev`            | Start development server | Every time you code         |
| `npm run build`          | Create production build  | Before deployment           |
| `npm run preview`        | Test production build    | After building              |
| `npm run proto:generate` | Regenerate gRPC clients  | After proto changes         |
| `npm run proxy:start`    | Start Envoy container    | If proxy stops              |
| `npm run proxy:stop`     | Stop Envoy container     | When done developing        |
| `npm run proxy:logs`     | View Envoy logs          | Debugging connection issues |
| `npm run setup`          | Complete fresh setup     | First time or after clean   |

### Common Workflows

**Starting a coding session:**

```bash
# Ensure backend is running, then:
npm run dev
```

**After modifying proto files:**

```bash
npm run proto:generate
# Restart dev server (Ctrl+C, then npm run dev)
```

**When experiencing connection issues:**

```bash
npm run proxy:logs          # Check for errors
npm run proxy:stop          # Stop proxy
npm run proxy:start         # Restart proxy
curl http://localhost:9901/ready  # Verify it's running
```

**End of day cleanup:**

```bash
# Stop dev server with Ctrl+C
npm run proxy:stop          # Stop Envoy to free resources
```

## ▶️ Start Development

### Launch the Application

```bash
npm run dev
```

**What happens:**

- Vite development server starts on [http://localhost:5173](http://localhost:5173)
- Hot Module Replacement (HMR) is enabled
- TypeScript type checking is active
- Application opens automatically in your browser

### Access Points

| Service         | URL                   | Purpose                |
| --------------- | --------------------- | ---------------------- |
| 🌐 React App    | http://localhost:5173 | Main UI interface      |
| 🔌 Envoy Proxy  | http://localhost:8080 | gRPC-Web gateway       |
| ⚙️ Envoy Admin  | http://localhost:9901 | Health checks & config |
| 🔧 Backend gRPC | localhost:50051       | Your backend service   |

## 🏗️ Architecture Overview

```
┌───────────────────────────┐
│      React Frontend       │  Port 5173
│    (Vite Dev Server)      │
│  • TypeScript + React     │
│  • gRPC-Web client calls  │
└─────────────┬─────────────┘
              │ HTTP/1.1 (gRPC-Web)
              │ POST /BookService/ListBooks
              ↓
┌───────────────────────────┐
│      Envoy Proxy          │  Port 8080
│     (Docker Container)    │
│  • Protocol translation   │
│  • CORS handling          │
│  • Load balancing         │
└─────────────┬─────────────┘
              │ HTTP/2 (gRPC)
              │ Unary & Streaming RPCs
              ↓
┌───────────────────────────┐
│   Backend gRPC Server     │  Port 50051
│  (Python/Go/Java/etc)     │
│  • Business logic         │
│  • Database access        │
│  • Service implementation │
└───────────────────────────┘
```

### Why Envoy Proxy?

Browsers cannot directly call gRPC services because:

- gRPC uses HTTP/2 with trailers (not fully supported in browsers)
- Cross-origin restrictions prevent direct connections

**Envoy solves this by:**

1. Accepting gRPC-Web calls from the browser (HTTP/1.1)
2. Translating them to standard gRPC (HTTP/2)
3. Forwarding to the backend
4. Handling CORS headers automatically

## 🐛 Troubleshooting

### Error: "Failed to fetch" or Connection Refused

**Symptoms:**

- Network errors in browser console
- gRPC calls timing out
- "Connection refused" messages

**Diagnostics:**

```bash
# 1. Check if backend is running
lsof -i :50051
# Should show your backend process

# 2. Check if Envoy is running
docker ps | grep envoy
# Should show numino-envoy-proxy container

# 3. Verify Envoy health
curl http://localhost:9901/ready
# Should return: LIVE

# 4. Check Envoy logs for errors
npm run proxy:logs
```

**Solutions:**

```bash
# Solution 1: Restart backend
cd /path/to/backend
python main.py  # or your start command

# Solution 2: Restart Envoy
npm run proxy:stop
npm run proxy:start

# Solution 3: Complete reset
npm run proxy:stop
docker system prune -f  # Clean up Docker
npm run setup
```

### Error: Port Already in Use

**Port 5173 (Vite) in use:**

```bash
# Find and kill the process
lsof -i :5173
kill -9 <PID>

# Or let Vite use next available port
# Vite will auto-increment to 5174, 5175, etc.
```

**Port 8080 (Envoy) in use:**

```bash
# Stop existing Envoy container
npm run proxy:stop

# Or force remove
docker rm -f numino-envoy-proxy
```

### Proto Changes Not Reflected

**After modifying `.proto` files:**

```bash
# 1. Regenerate clients
npm run proto:generate

# 2. Restart dev server
# Press Ctrl+C in terminal
npm run dev

# 3. Hard refresh browser
# Mac: Cmd+Shift+R
# Windows: Ctrl+Shift+R
```

### CORS Errors in Browser Console

**Symptoms:**

```
Access to fetch at 'http://localhost:8080/...' from origin 'http://localhost:5173'
has been blocked by CORS policy
```

**Causes & Solutions:**

1. **Envoy not running**

   ```bash
   npm run proxy:start
   ```

2. **Service pointing to wrong URL**

   - Services should call `http://localhost:8080` (Envoy)
   - NOT `http://localhost:50051` (backend directly)

3. **Browser cache issue**
   - Clear browser cache and hard reload
   - Try incognito/private window

### Backend Connection Issues

**Verify backend is reachable:**

```bash
# For Python backends
python --version
python main.py

# For Go backends
go version
go run main.go

# Generic check
netstat -an | grep 50051
```

**Common backend issues:**

- Backend crashed or not started
- Backend listening on wrong port
- Firewall blocking connections
- Backend not configured for gRPC-Web

### TypeScript Errors After Proto Generation

**If you see TypeScript errors:**

```bash
# 1. Clean and regenerate
rm -rf src/generated
npm run proto:generate

# 2. Restart TypeScript server (in VS Code)
# Press Cmd+Shift+P (Mac) or Ctrl+Shift+P (Windows)
# Type: "TypeScript: Restart TS Server"

# 3. Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## 📚 Next Steps

### Explore the Application

1. **Browse Books**

   - Navigate to Books page
   - Try the search functionality
   - Test pagination with large datasets

2. **Manage Members**

   - Go to Members page
   - Click "Add New Member"
   - Fill out the form and submit

3. **Test Features**
   - Search for specific books by title, author, or ISBN
   - Search members by name, email, or phone
   - Check responsive design on different screen sizes

### Learn More

- **[README.md](./README.md)** - Comprehensive project overview
- **[SETUP.md](./SETUP.md)** - Detailed manual setup guide
- **[GRPC_SETUP.md](./GRPC_SETUP.md)** - Deep dive into gRPC-Web configuration
- **[DEVELOPMENT.md](./DEVELOPMENT.md)** - Architecture and coding guidelines

### Start Developing

Ready to add features? Check out:

1. **Component structure** in `src/components/`
2. **Service layer** in `src/services/`
3. **Type definitions** in `src/types/`
4. **Generated gRPC clients** in `src/generated/`

### Common Development Tasks

**Add a new feature:**

```bash
# 1. Create component
touch src/components/MyFeature.tsx
touch src/components/MyFeature.css

# 2. Add to routing in App.tsx

# 3. Create service if needed
touch src/services/myFeatureService.ts

# 4. Test with hot reload
npm run dev
```

**Update proto definitions:**

```bash
# 1. Edit proto files in proto/
vim proto/book.proto

# 2. Regenerate clients
npm run proto:generate

# 3. Update services to use new types
# 4. Update TypeScript types if needed
```

## 🎉 Success!

You should now have:

- ✅ React app running on http://localhost:5173
- ✅ Envoy proxy running on http://localhost:8080
- ✅ Backend gRPC server on localhost:50051
- ✅ All dependencies installed
- ✅ gRPC clients generated

**Happy coding! 🚀**

---

**Need help?** Check [GRPC_SETUP.md](./GRPC_SETUP.md) for advanced configuration or [DEVELOPMENT.md](./DEVELOPMENT.md) for architectural details.
