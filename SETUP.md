# Numino Library UI - Complete Setup Guide

This guide provides detailed, step-by-step instructions for setting up the Numino Library UI application manually. For quick setup, see [QUICKSTART.md](QUICKSTART.md).

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation Steps](#installation-steps)
3. [Configuration](#configuration)
4. [Starting the Application](#starting-the-application)
5. [Verification](#verification)
6. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software

| Software | Version | Purpose            | Download Link                         |
| -------- | ------- | ------------------ | ------------------------------------- |
| Node.js  | 18.0+   | JavaScript runtime | [nodejs.org](https://nodejs.org/)     |
| npm      | 9.0+    | Package manager    | Included with Node.js                 |
| Docker   | 20.0+   | Container platform | [docker.com](https://www.docker.com/) |
| Git      | 2.0+    | Version control    | [git-scm.com](https://git-scm.com/)   |

### Backend Requirements

- Running **Numino Library gRPC backend** on port **50051**
- Backend must implement the proto service definitions
- Backend should support gRPC protocol (HTTP/2)

### Verify Prerequisites

```bash
# Check Node.js version (must be 18 or higher)
node --version
# Expected: v18.x.x or higher

# Check npm version
npm --version
# Expected: 9.x.x or higher

# Check Docker installation
docker --version
# Expected: Docker version 20.x.x or higher

# Verify Docker is running
docker ps
# Should list running containers (may be empty)

# Check Git
git --version
# Expected: git version 2.x.x or higher
```

## Installation Steps

### Step 1: Navigate to the Repository

```bash
# If cloning from Git
git clone https://github.com/yourusername/numino-library-ui.git
cd numino-library-ui

# Or navigate to existing directory
cd /path/to/numino-library-ui
```

### Step 2: Install Node.js Dependencies

```bash
npm install
```

This command installs all required dependencies, including:

**Core Dependencies:**

- **React 18** - UI framework
- **React DOM 18** - React rendering
- **React Router v6** - Client-side routing
- **TypeScript** - Type safety

**Development Dependencies:**

- **Vite** - Fast build tool and dev server
- **gRPC-Web** - gRPC client library
- **Google Protobuf** - Protocol buffer runtime
- **gRPC Tools** - Proto file compilation tools
- **@types packages** - TypeScript type definitions

**Expected output:**

```
added 412 packages, and audited 413 packages in 45s

123 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
```

### Step 3: Verify Proto Files

Configuration

### Step 5: Start Envoy Proxy

The Envoy proxy enables browser-to-gRPC communication:

```bash
npm run proxy:start
```

**What happens:**

- Docker downloads Envoy image (first time only)
- Creates container named `numino-envoy-proxy`
- Starts Envoy on port 8080
- Exposes admin interface on port 9901

**Expected output:**

```
[+] Running 1/1
 ✔ Container numino-envoy-proxy  Started
```

**Verify Envoy is running:**

```bash
# Check container status
docker ps | grep envoy

# Check health endpoint
curl http://localhost:9901/ready
# Expected: LIVE
```

### Step 6: Configure Backend Connection (Optional)

The default configuration connects to backend on `localhost:50051`. If your backend uses a different port or host, update [envoy.yaml](envoy.yaml):

```yaml
clusters:
  - name: backend_service
    type: LOGICAL_DNS
    lb_policy: ROUND_ROBIN
    load_assignment:
      cluster_name: backend_service
      endpoints:
        - lb_endpoints:
            - endpoint:
                address:
                  socket_address:
                    address: host.docker.internal # Change if backend is remote
                    port_value: 50051 # Change if different port
```

**After changing configuration:**

```bash
# Restart Envoy to apply changes
npm run proxy:stop
npm run proxy:start
```

### Environment Variables (Optional)

You can create a `.env` file for custom configuration:

```bash
# Create .env file
cat > .env << EOF
VITE_API_BASE_URL=http://localhost:8080
VITE_PAGE_SIZE=10
VITE_ENABLE_DEBUG=false
EOF
```

**Available variables:**

- `VITE_API_BASE_URL` - Envoy proxy URL (default: http://localhost:8080)
- `VITE_PAGE_SIZE` - Results per page (default: 10)
- `VITE_ENABLE_DEBUG` - Enable debug logging (default: false)
  \*\*IStarting the Application

### Step 7: Start Backend Server

Ensure your backend gRPC service is running:

````bash
# Navigate to your backend directory
cd /path/to/numino-library-backend

# Start the backend (command varies by language)
## Troubleshooting

### Port Conflicts

**Problem:** Port 5173, 8080, or 50051 already in use

**Solution:**
```bash
# Find process using a port
lsof -i :5173  # or :8080, :50051

# Kill the process
kill -9 <PID>

# Or change the port in configuration
````

**For Vite (5173):**

- Vite will auto-increment to next available port
- Check terminal output for actual port number

**For Envoy (8080):**

- Edit `envoy.yaml` and change the port
- Update service URLs in code to match

**For Backend (50051):**

- Configure backend to use different port
- Update `envoy.yaml` with new backend port

### Cannot Connect to Backend

**Symptoms:**

- "Failed to fetch" errors in console
- Network timeout errors
- Empty data displays

**Diagnostic steps:**

```bash
# 1. Verify backend is running
lsof -i :50051
# Should show backend process

# 2. Check if backend is responsive
# Install grpcurl: brew install grpcurl (Mac)
grpcurl -plaintext localhost:50051 list

# 3. Check Envoy logs
npm run proxy:logs

# 4. Verify Envoy configuration
curl http://localhost:9901/config_dump | grep 50051
```

**Solutions:**

1. Start backend if not running
2. Check backend logs for errors
3. Verify backend is listening on 0.0.0.0:50051 (not 127.0.0.1)
4. Check firewall settings
5. Restart Envoy proxy

### gRPC Client Generation Fails

**Symptoms:**

- `npm run proto:generate` errors
- Missing files in `src/generated/`
- TypeScript errors about missing modules

**Solutions:**

```bash
# 1. Verify proto files exist
ls -la proto/
# Should show book.proto, member.proto, borrow_return.proto

# 2. Verify protoc is installed
which protoc
# If not found, install: brew install protobuf (Mac)

# 3. Clean and regenerate
rm -rf src/generated
npm run proto:generate

# 4. Check Node.js version
node --version
# Must be 18+

# 5. Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
npm run proto:generate
```

### Docker/Envoy Issues

**Problem:** Envoy container won't start

**Solutions:**

```bash
# 1. Check Docker daemon is running
docker ps

# 2. View container logs
docker logs numino-envoy-proxy

# 3. Remove and recreate container
npm run proxy:stop
docker rm numino-envoy-proxy
npm run proxy:start

# 4. Check for port conflicts
lsof -i :8080
lsof -i :9901

# 5. Verify envoy.yaml syntax
docker run --rm -v $(pwd)/envoy.yaml:/envoy.yaml \
  envoyproxy/envoy:v1.28-latest \
  --mode validate -c /envoy.yaml
```

### TypeScript Compilation Errors

**Problem:** Type errors when running `npm run dev`

**Solutions:**

```bash
# 1. Regenerate proto types
npm run proto:generate

# 2. Clear TypeScript cache
rm -rf node_modules/.vite

# 3. Restart TS server (in VS Code)
# Cmd+Shift+P -> "TypeScript: Restart TS Server"

# 4. Check tsconfig.json includes src/generated
cat tsconfig.json | grep generated

# 5. Reinstall type definitions
npm install --save-dev @types/google-protobuf
```

### Browser Console Errors

**CORS errors:**

- Ensure Envoy proxy is running
- Check service URLs point to :8080 (not :50051)
- Clear browser cache and reload

**Module not found errors:**

- Run `npm install`
- Check import paths are correct
- Verify files exist in `src/generated/`

**Runtime errors:**

- Check browser console for stack traces
- Verify API responses in Network tab
- Check backend is returning valid data

### Application Not Loading

**Blank page:**

1. Open browser DevTools (F12)
2. Check Console tab for errors
3. Check Network tab for failed requests
4. Verify `index.html` and `main.tsx` exist
5. Try hard refresh (Cmd+Shift+R / Ctrl+Shift+R)

**Infinite loading:**

1. Check backend is responding
2. Verify gRPC calls in Network tab
3. Check for CORS errors
4. Verify Envoy is translating requests correctlyst:5173\*\*

You should see:

- ✅ Navigation bar with "Books" and "Members" links
- ✅ Books page displaying library inventory
- ✅ Search functionality
- ✅ Pagination controls
- ✅ Responsive layout

## Verification

### Verify Complete Setup

**1. Check all services are running:**

```bash
# Backend (port 50051)
lsof -i :50051

# Envoy (port 8080)
docker ps | grep envoy

# React app (port 5173)
lsof -i :5173
```

**2. Test frontend access:**

```bash
curl http://localhost:5173
# Should return HTML content
```

**3. Test Envoy proxy:**

```bash
curl http://localhost:9901/ready
# Should return: LIVE

curl http://localhost:9901/stats
# Should return Envoy statistics
```

**4. Test backend connectivity (optional):**

```bash
# If you have grpcurl installed
grpcurl -plaintext localhost:50051 list
# Should list available services
```

### Test Application Features

**Books Page:**

1. Navigate to http://localhost:5173
2. Verify books are displayed
3. Try searching for a book
4. Test pagination (if you have > 10 books)
5. Check book status badges

**Members Page:**

1. Click "Members" in navigation
2. Verify members are displayed
3. Click "Add New Member"
4. Fill out the form and submit
5. Verify new member appears in list

### Verify Development Workflow

**Test Hot Module Replacement:**

1. Open `src/App.tsx` in your editor
2. Make a small change (e.g., modify text)
3. Save the file
4. Browser should update automatically without full reload

**Test gRPC client calls:**

1. Open browser DevTools (F12)
2. Go to Network tab
3. Interact with the UI (search, pagination)
4. Should see POST requests to `http://localhost:8080`
5. Check request/response payloads
   npm run proto:generate

```

This script:
1. Reads proto files from `proto/` directory
2. Compiles them using `protoc` compiler
3. Generates TypeScript clients in `src/generated/`
4. Creates message type definitions

**Expected output:**
```

Generating gRPC-Web clients...
✓ Generated BookServiceClientPb.ts
✓ Generated MemberServiceClientPb.ts
✓ Generated Borrow_returnServiceClientPb.ts
✓ Generated message types
Done!

````

**Verify generated files:**
```bash
ls -la src/generated/
````

**Expected files:**

```
src/generated/
├── BookServiceClientPb.ts          # Book service client
├── MemberServiceClientPb.ts        # Member service client
├── Borrow_returnServiceClientPb.ts # Borrow/return service client
├── book_pb.js & book_pb.d.ts       # Book message types
├── member_pb.js & member_pb.d.ts   # Member message types
└── borrow_return_pb.js & .d.ts     # Transaction message types
```

## Troubleshooting

### Port Already in Use

If port 3000 is busy, Vite will automatically use the next available port. Check the terminal output.

### Cannot Connect to Backend

1. Verify backend is running: `curl http://localhost:50051`
2. Check backend logs for errors
3. Ensure CORS is configured if using gRPC-Web

### TypeScript Errors

Run `npm install` again to ensure all type definitions are installed.

## Next Steps

1. **Test the Features**:

   - Browse books on the Books page
   - Search for specific books
   - Navigate to Members page
   - Add a new member using the form

2. **Customize**:

   - Update colors in CSS files
   - Modify page sizes in components
   - Add additional features

3. **Backend Integration**:
   - Ensure your backend implements all required gRPC methods
   - Test pagination with large datasets
   - Implement search functionality in backend

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Generate proto TypeScript files
npm run proto:generate
```

## Project Structure

```
numino-library-ui/
├── src/
│   ├── components/       # React components
│   ├── services/         # API service layer
│   ├── types/            # TypeScript types
│   ├── App.tsx           # Main app
│   └── main.tsx          # Entry point
├── proto/                # Proto definitions
├── vite.config.ts        # Vite configuration
└── package.json          # Dependencies
```

## Need Help?

- Check the [README.md](README.md) for detailed documentation
- Review component files for implementation details
- Check browser console for error messages
- Verify backend logs for API issues

Happy coding! 🚀
