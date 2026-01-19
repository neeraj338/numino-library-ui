# gRPC-Web Setup Guide

Complete guide to understanding and configuring gRPC-Web communication in the Numino Library UI application.

## 📚 Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Prerequisites](#prerequisites)
4. [Setup Instructions](#setup-instructions)
5. [Configuration](#configuration)
6. [Generated Code](#generated-code)
7. [Troubleshooting](#troubleshooting)
8. [Advanced Topics](#advanced-topics)

## Overview

### What is gRPC-Web?

**gRPC-Web** is a JavaScript implementation of gRPC that enables web browsers to communicate with gRPC services. It provides:

- 🚀 **High Performance** - Binary protocol with efficient serialization
- 🔒 **Type Safety** - Generated clients with TypeScript support
- 📡 **Streaming Support** - Server and client streaming capabilities
- 🌐 **Browser Compatible** - Works in all modern browsers
- 🔄 **Auto-generated Clients** - No manual API code writing

### Why Not Direct gRPC?

Browsers cannot directly call gRPC services because:

1. **HTTP/2 Limitations** - Browsers don't support HTTP/2 trailers (required by gRPC)
2. **No HTTP/2 Request Control** - Browsers abstract HTTP/2 implementation
3. **CORS Restrictions** - Cross-origin policies block direct connections

**Solution:** Use Envoy proxy as a translator between gRPC-Web (browser) and gRPC (server).

## Architecture

### Communication Flow

```
┌────────────────────────────────────────────────────────────┐
│                      Browser                               │
│                                                            │
│  ┌─────────────────────────────────────────────┐          │
│  │         React Application                   │          │
│  │                                             │          │
│  │  ┌────────────────────────────────┐        │          │
│  │  │  BookServiceClient             │        │          │
│  │  │  (Generated gRPC-Web Client)   │        │          │
│  │  └────────────┬───────────────────┘        │          │
│  │               │ JavaScript API             │          │
│  │               ↓                            │          │
│  │  ┌────────────────────────────────┐        │          │
│  │  │  gRPC-Web Runtime              │        │          │
│  │  │  • Serialization               │        │          │
│  │  │  • HTTP/1.1 transport          │        │          │
│  │  └────────────┬───────────────────┘        │          │
│  └───────────────┼──────────────────────────┘          │
│                  │                                         │
│                  │ HTTP/1.1 POST                          │
│                  │ Content-Type: application/grpc-web     │
│                  │ Body: Protobuf binary                  │
└──────────────────┼─────────────────────────────────────────┘
                   │
                   ↓
┌────────────────────────────────────────────────────────────┐
│              Docker Container (Envoy Proxy)                │
│                                                            │
│  Port 8080: gRPC-Web listener                             │
│  Port 9901: Admin interface                                │
│                                                            │
│  ┌─────────────────────────────────────────────┐          │
│  │  HTTP Filter Chain                          │          │
│  │  1. CORS handling                           │          │
│  │  2. gRPC-Web → gRPC translation            │          │
│  │  3. Load balancing                          │          │
│  │  4. Health checking                         │          │
│  └─────────────────┬───────────────────────────┘          │
│                    │                                        │
│                    │ HTTP/2 gRPC                           │
│                    │ Binary protobuf frames                │
└────────────────────┼────────────────────────────────────────┘
                     │
                     ↓
┌────────────────────────────────────────────────────────────┐
│           Backend gRPC Server (Python/Go/Java)             │
│                                                            │
│  Port 50051: gRPC service                                  │
│                                                            │
│  ┌─────────────────────────────────────────────┐          │
│  │  BookService Implementation                 │          │
│  │  • ListBooks(request) → response            │          │
│  │  • CreateBook(request) → response           │          │
│  │  • UpdateBook(request) → response           │          │
│  └─────────────────────────────────────────────┘          │
│                                                            │
│  ┌─────────────────────────────────────────────┐          │
│  │  LibraryMemberService Implementation        │          │
│  │  • ListLibraryMembers(req) → response       │          │
│  │  • CreateLibraryMember(req) → response      │          │
│  └─────────────────────────────────────────────┘          │
└────────────────────────────────────────────────────────────┘
```

### Port Reference

| Service          | Port  | Protocol | Purpose              |
| ---------------- | ----- | -------- | -------------------- |
| React App (Vite) | 5173  | HTTP/1.1 | Development server   |
| Envoy gRPC-Web   | 8080  | HTTP/1.1 | gRPC-Web gateway     |
| Envoy Admin      | 9901  | HTTP/1.1 | Health & diagnostics |
| Backend gRPC     | 50051 | HTTP/2   | gRPC service         |

## Prerequisites

### Required Software

- ✅ **Docker** (version 20+) - For running Envoy proxy
- ✅ **Node.js** (version 18+) - For build tools
- ✅ **npm** (version 9+) - Package manager
- ✅ **Protocol Buffer Compiler** (protoc) - Optional, bundled with npm packages

### Backend Requirements

Your gRPC backend must:

- Run on **port 50051** (or configure different port in `envoy.yaml`)
- Implement services defined in `proto/` directory
- Support standard gRPC protocol (HTTP/2)
- Be accessible from Docker containers (use `host.docker.internal` on Mac/Windows)

### Verify Prerequisites

```bash
# Check Docker
docker --version
# Expected: Docker version 20.x.x or higher

# Verify Docker is running
docker ps
# Should list containers (may be empty)

# Check Node.js
node --version
# Expected: v18.x.x or higher

# Check backend is running
lsof -i :50051
# Should show your backend process

# Or test with netstat
netstat -an | grep 50051
# Should show LISTEN state
```

## Setup Instructions

### Quick Setup

The fastest way to set up gRPC-Web communication:

```bash
# One command setup (recommended)
npm run setup
```

This command will:

1. Install npm dependencies (including gRPC-Web tools)
2. Generate TypeScript gRPC clients from proto files
3. Start Envoy proxy in Docker container

### Manual Setup

If you prefer step-by-step setup:

#### Step 1: Install Dependencies

```bash
npm install
```

**What gets installed:**

- `grpc-web` - gRPC-Web runtime library
- `google-protobuf` - Protocol buffer runtime
- `grpc-tools` - Protocol buffer compiler
- `grpc_tools_node_protoc_ts` - TypeScript plugin for protoc
- `ts-protoc-gen` - TypeScript code generator

#### Step 2: Generate gRPC-Web Clients

```bash
npm run proto:generate
```

\*\*WConfiguration

### Envoy Configuration File

The [envoy.yaml](envoy.yaml) file configures the proxy behavior. Here's an annotated breakdown:

```yaml
admin:
  address:
    socket_address:
      address: 0.0.0.0
      port_value: 9901
# Admin interface for health checks and diagnostics
# Access via http://localhost:9901

static_resources:
  listeners:
    - name: listener_0
      address:
        socket_address:
          address: 0.0.0.0
          port_value: 8080
      # Main gRPC-Web listener on port 8080

      filter_chains:
        - filters:
            - name: envoy.filters.network.http_connection_manager
              typed_config:
                "@type": type.googleapis.com/envoy.extensions.filters.network.http_connection_manager.v3.HttpConnectionManager
                codec_type: AUTO
                stat_prefix: ingress_http

                route_config:
                  name: local_route
                  virtual_hosts:
                    - name: local_service
                      domains: ["*"]
                      cors:
                        allow_origin_string_match:
                          - prefix: "*"
                        allow_methods: GET, PUT, DELETE, POST, OPTIONS
                        allow_headers: keep-alive,user-agent,cache-control,content-type,content-transfer-encoding,x-accept-content-transfer-encoding,x-accept-response-streaming,x-user-agent,x-grpc-web,grpc-timeout
                        max_age: "1728000"
                        expose_headers: grpc-status,grpc-message
                      # CORS configuration for browser requests

                      routes:
                        - match:
                            prefix: "/"
                          route:
                            cluster: backend_service
                            timeout: 0s
                            max_stream_duration:
                              grpc_timeout_header_max: 0s
                      # Route all requests to backend_service cluster

                http_filters:
                  - name: envoy.filters.http.grpc_web
                    typed_config:
                      "@type": type.googleapis.com/envoy.extensions.filters.http.grpc_web.v3.GrpcWeb
                  # gRPC-Web protocol translation filter

                  - name: envoy.filters.http.cors
                    typed_config:
                      "@type": type.googleapis.com/envoy.extensions.filters.http.cors.v3.Cors
                  # CORS handling filter

                  - name: envoy.filters.http.router
                    typed_config:
                      "@type": type.googleapis.com/envoy.extensions.filters.http.router.v3.Router
                  # Routing filter

  clusters:
    - name: backend_service
      type: LOGICAL_DNS
      lb_policy: ROUND_ROBIN
      dns_lookup_family: V4_ONLY
      typed_extension_protocol_options:
        envoy.extensions.upstreams.http.v3.HttpProtocolOptions:
          "@type": type.googleapis.com/envoy.extensions.upstreams.http.v3.HttpProtocolOptions
          explicit_http_config:
            http2_protocol_options: {}
      # Configure HTTP/2 for gRPC communication

      load_assignment:
        cluster_name: backend_service
        endpoints:
          - lb_endpoints:
              - endpoint:
                  address:
                    socket_address:
                      address: host.docker.internal
                      # Special DNS name that resolves to host machine from Docker
                      # Use 'localhost' on Linux
                      # Use 'host.docker.internal' on Mac/Windows

                      port_value: 50051
                      # Backend gRPC server port
```

### Customizing Configuration

#### Change Backend Port

If your backend runs on a different port:

```yaml
# In envoy.yaml, under clusters → backend_service → load_assignment → endpoints
socket_address:
  address: host.docker.internal
  port_value: 50052 # Change this
```

#### Change Envoy Port

If port 8080 is already in use:

```yaml
# In envoy.yaml, under listeners → listener_0 → address
socket_address:
  address: 0.0.0.0
  port_value: 8081 # Change this
```

Then update service files to use new port:

```typescript
// In src/services/*.ts
const client = new BookServiceClient("http://localhost:8081");
```

#### Remote Backend Server

If backend is on a remote server:

```yaml
# In envoy.yaml
socket_address:
  address: backend.example.com # Or IP address
  port_value: 50051
```

#### Add Request Timeout

To prevent hanging requests:

```yaml
# In envoy.yaml, under routes → route
route:
  cluster: backend_service
  timeout: 30s # Add timeout
```

#### Enable Access Logging

For debugging requests:

```yaml
# In http_connection_manager
http_connection_manager:
  access_log:
    - name: envoy.access_loggers.file
      typed_config:
        "@type": type.googleapis.com/envoy.extensions.access_loggers.file.v3.FileAccessLog
        path: /dev/stdout
        format: "[%START_TIME%] \"%REQ(:METHOD)% %REQ(X-ENVOY-ORIGINAL-PATH?:PATH)% %PROTOCOL%\" %RESPONSE_CODE% %RESPONSE_FLAGS% %BYTES_RECEIVED% %BYTES_SENT% %DURATION%\n"
```

### Docker Compose Configuration

The [docker-compose.yml](docker-compose.yml) orchestrates the Envoy container:

```yaml
version: "3.8"

services:
  envoy:
    image: envoyproxy/envoy:v1.28-latest
    container_name: numino-envoy-proxy
    ports:
      - "8080:8080" # gRPC-Web gateway
      - "9901:9901" # Admin interface
    volumes:
      - ./envoy.yaml:/etc/envoy/envoy.yaml
      # Mount local config into container
    command: /usr/local/bin/envoy -c /etc/envoy/envoy.yaml
    networks:
      - numino-network
    restart: unless-stopped
    # Auto-restart on failure

networks:
  numino-network:
    driver: bridge
```

### Environment-Specific Configuration

Create different configs for dev/prod:

**Development** (use existing `envoy.yaml`):

```yaml
address: host.docker.internal # Local backend
```

**Production** (`envoy.prod.yaml`):

```yaml
address: backend-service  # Kubernetes service name
# or
address: 10.0.1.100  # Internal IP
```

**Switch configs:**

```bash
# Development
docker-compose up -d

# Production
docker-compose -f docker-compose.prod.yml up -d
```

- Mounts `envoy.yaml` configuration
- Starts Envoy on ports 8080 (gRPC-Web) and 9901 (admin)

**Verify Envoy started:**

```bash
# Check container is running
docker ps | grep envoy

# Test health endpoint
curl http://localhost:9901/ready
# Expected response: LIVE

# Test stats endpoint
curl http://localhost:9901/stats/prometheus
# Returns Envoy metrics
```

#### Step 4: Start Backend Server

Ensure your gRPC backend is running:

```bash
# Navigate to backend directory
cd /path/to/your/backend

# Start backend (command varies)
python main.py      # Python
go run main.go      # Go
./gradlew run       # Java/Kotlin
npm start           # Node.js

# Verify it's listening
lsof -i :50051
```

#### Step 5: Start React Application

```bash
npm run dev
```

Application will be available at http://localhost:5173

## Generated Code

gRPC-Web client code is generated from proto files:

```bash
npm run proto:generate
```

This creates TypeScript clients in `src/generated/`:

- `BookServiceClientPb.ts` - Book service client
- `MemberServiceClientPb.ts` - Member service client
- `book_pb.js` & `book_pb.d.ts` - Book message types
- `member_pb.js` & `member_pb.d.ts` - Member message types

## Configuration Files

### envoy.yaml

Configures the Envoy proxy to:

- Listen on port 8080 for gRPC-Web requests
- Forward to backend on port 50051
- Enable CORS for browser requests
- Translate between gRPC-Web and gRPC protocols

### docker-compose.yml

Runs Envoy proxy container with the configuration.

## Generated Code

### Code Generation Process

The `npm run proto:generate` command transforms `.proto` files into TypeScript code:

```bash
# Run the generation script
npm run proto:generate
```

**What it does:**

1. Scans `proto/` directory for `.proto` files
2. Uses `protoc` (Protocol Buffer compiler) to generate JavaScript
3. Uses `grpc_tools_node_protoc_plugin` to generate gRPC clients
4. Uses `ts-protoc-gen` to generate TypeScript definitions
5. Outputs to `src/generated/` directory

### Generated Files Structure

```
src/generated/
├── BookServiceClientPb.ts              # Book service gRPC-Web client
│   └── BookServiceClient class
│       ├── listBooks(request, metadata, callback)
│       ├── createBook(request, metadata, callback)
│       ├── updateBook(request, metadata, callback)
│       └── deleteBook(request, metadata, callback)
│
├── book_pb.js                          # JavaScript message classes
│   ├── Book                           # Book message
│   ├── ListBooksRequest               # Request message
│   └── ListBooksResponse              # Response message
│
├── book_pb.d.ts                        # TypeScript type definitions
│   ├── export class Book
│   ├── export class ListBooksRequest
│   └── export class ListBooksResponse
│
├── MemberServiceClientPb.ts            # Member service client
├── member_pb.js & member_pb.d.ts       # Member types
│
└── Borrow_returnServiceClientPb.ts     # Transaction service client
    └── borrow_return_pb.js & .d.ts     # Transaction types
```

### Using Generated Clients

**Import the client:**

```typescript
import { BookServiceClient } from "../generated/BookServiceClientPb";
import { ListBooksRequest, ListBooksResponse } from "../generated/book_pb";
```

**Create client instance:**

```typescript
const client = new BookServiceClient(
  "http://localhost:8080", // Envoy proxy URL
  null, // Credentials (null for no auth)
  null // Options
);
```

**Make unary RPC call:**

```typescript
export const listBooks = async (
  page: number,
  pageSize: number,
  searchQuery?: string
): Promise<ListBooksResponse.AsObject> => {
  return new Promise((resolve, reject) => {
    const request = new ListBooksRequest();
    request.setPage(page);
    request.setPageSize(pageSize);

    if (searchQuery) {
      request.setSearchQuery(searchQuery);
    }

    client.listBooks(request, {}, (err, response) => {
      if (err) {
        console.error("gRPC error:", err);
        reject(err);
      } else {
        resolve(response.toObject());
      }
    });
  });
};
```

**Handle streaming responses:**

```typescript
export const streamBooks = (callback: (book: Book.AsObject) => void) => {
  const request = new StreamBooksRequest();
  const stream = client.streamBooks(request, {});

  stream.on("data", (response) => {
    callback(response.toObject());
  });

  stream.on("error", (err) => {
    console.error("Stream error:", err);
  });

  stream.on("end", () => {
    console.log("Stream ended");
  });

  return stream; // Return to allow cancellation
};
```

### Message Types and Methods

Generated message classes provide:

**Getters:**

```typescript
const book = response.getBook();
const title = book.getTitle();
const author = book.getAuthor();
```

**Setters:**

```typescript
const request = new CreateBookRequest();
request.setTitle("1984");
request.setAuthor("George Orwell");
request.setIsbn("978-0451524935");
```

**Conversion:**

```typescript
// To plain JavaScript object
const bookObj = book.toObject();
// Returns: { title: '1984', author: 'George Orwell', ... }

// From plain object (not directly supported, use setters)
const book = new Book();
book.setTitle(bookObj.title);
book.setAuthor(bookObj.author);
```

**Serialization:**

```typescript
// To binary (for debugging)
const bytes = request.serializeBinary();

// From binary
const request = CreateBookRequest.deserializeBinary(bytes);
```

### Proto File Example

Here's what a proto file looks like:

```protobuf
// proto/book.proto
syntax = "proto3";

package library;

service BookService {
  rpc ListBooks(ListBooksRequest) returns (ListBooksResponse);
  rpc GetBook(GetBookRequest) returns (Book);
  rpc CreateBook(CreateBookRequest) returns (Book);
  rpc UpdateBook(UpdateBookRequest) returns (Book);
  rpc DeleteBook(DeleteBookRequest) returns (Empty);
}

message Book {
  string id = 1;
  string title = 2;
  string author = 3;
  string isbn = 4;
  bool is_available = 5;
  int32 publication_year = 6;
}

message ListBooksRequest {
  int32 page = 1;
  int32 page_size = 2;
  string search_query = 3;
}

message ListBooksResponse {
  repeated Book books = 1;
  int32 total_count = 2;
  int32 page = 3;
  int32 page_size = 4;
}

// ... more messages
```

**Generated TypeScript interface:**

```typescript
export namespace ListBooksResponse {
  export type AsObject = {
    booksList: Array<Book.AsObject>;
    totalCount: number;
    page: number;
    pageSize: number;
  };
}
```

## Troubleshooting

### Connection Issues

#### "Failed to fetch" errors

**Symptom:** Network requests fail with "Failed to fetch" or "TypeError: Failed to fetch"

**Diagnostic steps:**

```bash
# 1. Check backend is running
lsof -i :50051
# Should show your backend process

# 2. Check Envoy is running
docker ps | grep envoy
# Should show numino-envoy-proxy container

# 3. Test Envoy health
curl http://localhost:9901/ready
# Should return: LIVE

# 4. Check Envoy logs
npm run proxy:logs
# Look for connection errors or backend unreachable messages

# 5. Test backend directly (if you have grpcurl)
grpcurl -plaintext localhost:50051 list
# Should list available services
```

**Solutions:**

```bash
# Solution 1: Restart backend
cd /path/to/backend
python main.py  # or your start command

# Solution 2: Restart Envoy
npm run proxy:stop
npm run proxy:start

# Solution 3: Check firewall
# Ensure ports 50051, 8080, 9901 are not blocked

# Solution 4: Verify backend is listening on all interfaces
# Backend should bind to 0.0.0.0:50051, not 127.0.0.1:50051
```

### CORS Errors

#### "Access-Control-Allow-Origin" errors

**Symptom:** Browser console shows CORS policy errors

**Causes:**

1. Envoy proxy not running
2. Incorrect service URL (pointing to 50051 instead of 8080)
3. CORS headers not configured in Envoy

**Solutions:**

```bash
# 1. Verify Envoy is running on port 8080
curl -I http://localhost:8080
# Should return headers with CORS headers

# 2. Check service files point to correct URL
grep -r "localhost:50051" src/services/
# Should be empty (must use :8080)

# 3. Verify CORS config in envoy.yaml
cat envoy.yaml | grep -A 5 "cors:"
# Should show CORS configuration

# 4. Clear browser cache and reload
# Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
```

### Proto Generation Issues

#### "protoc: command not found"

**Symptom:** Proto generation fails with missing protoc error

**Solution:**

```bash
# On macOS
brew install protobuf

# On Ubuntu/Debian
sudo apt-get install protobuf-compiler

# On Windows
# Download from https://github.com/protocolbuffers/protobuf/releases
# Add to PATH

# Verify installation
protoc --version
# Should show: libprotoc 3.x.x or higher
```

#### "Module not found" errors after generation

**Symptom:** TypeScript can't find generated modules

**Solutions:**

```bash
# 1. Verify files were generated
ls -la src/generated/
# Should show *_pb.js, *_pb.d.ts, *ServiceClientPb.ts files

# 2. Restart TypeScript server (VS Code)
# Cmd+Shift+P -> "TypeScript: Restart TS Server"

# 3. Clean and regenerate
rm -rf src/generated
npm run proto:generate

# 4. Check tsconfig.json includes generated files
cat tsconfig.json | grep include
# Should include "src/**/*"
```

### Envoy Issues

#### Container won't start

**Symptom:** `docker-compose up` fails or container exits immediately

**Diagnostic:**

```bash
# Check Docker logs
docker logs numino-envoy-proxy

# Validate Envoy configuration
docker run --rm -v $(pwd)/envoy.yaml:/envoy.yaml \
  envoyproxy/envoy:v1.28-latest \
  --mode validate -c /envoy.yaml

# Check for port conflicts
lsof -i :8080
lsof -i :9901
```

**Common errors:**

1. **"address already in use"** - Another service is using port 8080 or 9901

   ```bash
   # Find and kill conflicting process
   lsof -i :8080
   kill -9 <PID>
   ```

2. **"invalid configuration"** - Syntax error in envoy.yaml

   ```bash
   # Validate YAML syntax
   yamllint envoy.yaml

   # Check indentation (must be spaces, not tabs)
   ```

3. **"cannot resolve host.docker.internal"** - On Linux, use different address
   ```yaml
   # In envoy.yaml, change to:
   address: 172.17.0.1  # Docker bridge gateway on Linux
   # or
   address: localhost
   ```

#### Envoy responds with 503 "upstream connect error"

**Symptom:** Requests reach Envoy but fail with "503 Service Unavailable"

**Cause:** Envoy can't reach backend server

**Solutions:**

```bash
# 1. Verify backend is accessible from Docker
docker exec numino-envoy-proxy ping host.docker.internal
# Should successfully ping host machine

# 2. Test backend port from Docker
docker exec numino-envoy-proxy nc -zv host.docker.internal 50051
# Should show "succeeded"

# 3. Check backend is listening on all interfaces
netstat -an | grep 50051
# Should show 0.0.0.0:50051 or :::50051, not 127.0.0.1:50051

# 4. If on Linux, update envoy.yaml
# Use 172.17.0.1 or host network mode
```

### gRPC-Specific Errors

#### "Unimplemented" (code 12)

**Symptom:** gRPC calls fail with "UNIMPLEMENTED" error

**Cause:** Backend doesn't implement the requested RPC method

**Solutions:**

1. Verify backend implements all proto services
2. Check method names match exactly (case-sensitive)
3. Ensure backend proto definitions match frontend
4. Regenerate both backend and frontend code from same proto files

#### "Invalid argument" (code 3)

**Symptom:** Requests fail with "INVALID_ARGUMENT" error

**Cause:** Request message doesn't match proto definition

**Solutions:**

```typescript
// 1. Check required fields are set
const request = new CreateBookRequest();
request.setTitle("..."); // Don't forget required fields
request.setAuthor("...");
request.setIsbn("...");

// 2. Verify field names match proto (case matters)
// Proto: string isbn = 1;
// Code: request.setIsbn('...')  ✓
// Code: request.setISBN('...')  ✗

// 3. Check data types match
request.setPage(1); // ✓ int32
request.setPage("1"); // ✗ string
```

#### "Deadline exceeded" (code 4)

**Symptom:** Requests timeout

**Cause:** Backend takes too long to respond

**Solutions:**

```typescript
// 1. Increase timeout in client call
const metadata = { deadline: Date.now() + 30000 }; // 30 seconds
client.listBooks(request, metadata, callback);

// 2. Add timeout in envoy.yaml
// See Configuration section above

// 3. Optimize backend query performance
// Add indexes, pagination, caching
```

### Browser DevTools Debugging

**Network Tab:**

```
1. Open DevTools (F12)
2. Go to Network tab
3. Filter: XHR or Fetch
4. Look for requests to localhost:8080
5. Check:
   - Status code (should be 200)
   - Request headers (should have content-type: application/grpc-web+proto)
   - Response headers (should have grpc-status: 0 for success)
   - Request payload (binary data)
   - Response payload (binary data)
```

**Console Tab:**

```javascript
// Enable verbose logging
localStorage.setItem("debug", "grpc-web:*");

// Then reload page and check console for detailed gRPC logs
```

**Sources Tab:**

```
1. Set breakpoints in service files
2. Step through gRPC client calls
3. Inspect request/response objects
4. Check error objects for details
```

## Advanced Topics

### Authentication and Authorization

#### Add JWT Token to Requests

**Client-side:**

```typescript
import { Metadata } from "grpc-web";

const token = "your-jwt-token";
const metadata = { authorization: `Bearer ${token}` };

client.listBooks(request, metadata, (err, response) => {
  // ...
});
```

**Envoy configuration:**

```yaml
# In envoy.yaml, add JWT authentication filter
http_filters:
  - name: envoy.filters.http.jwt_authn
    typed_config:
      "@type": type.googleapis.com/envoy.extensions.filters.http.jwt_authn.v3.JwtAuthentication
      providers:
        jwt_provider:
          issuer: https://your-auth-server.com
          audiences:
            - your-api
          remote_jwks:
            http_uri:
              uri: https://your-auth-server.com/.well-known/jwks.json
              cluster: auth_server
              timeout: 5s
      rules:
        - match:
            prefix: /
          requires:
            provider_name: jwt_provider

  # Keep existing filters below
  - name: envoy.filters.http.grpc_web
  # ...
```

### Load Balancing

#### Multiple Backend Instances

**Envoy configuration:**

```yaml
clusters:
  - name: backend_service
    type: STRICT_DNS
    lb_policy: ROUND_ROBIN
    # or LEAST_REQUEST, RANDOM, RING_HASH

    load_assignment:
      cluster_name: backend_service
      endpoints:
        - lb_endpoints:
            - endpoint:
                address:
                  socket_address:
                    address: backend-1.example.com
                    port_value: 50051
            - endpoint:
                address:
                  socket_address:
                    address: backend-2.example.com
                    port_value: 50051
            - endpoint:
                address:
                  socket_address:
                    address: backend-3.example.com
                    port_value: 50051

    health_checks:
      - timeout: 1s
        interval: 10s
        unhealthy_threshold: 2
        healthy_threshold: 2
        grpc_health_check: {}
```

### Server-Side Streaming

**Proto definition:**

```protobuf
service BookService {
  rpc StreamBooks(StreamBooksRequest) returns (stream Book);
}
```

**Client usage:**

```typescript
export const streamBooks = (
  onBook: (book: Book.AsObject) => void,
  onError: (error: Error) => void,
  onEnd: () => void
) => {
  const request = new StreamBooksRequest();
  const stream = client.streamBooks(request, {});

  stream.on("data", (response) => {
    onBook(response.toObject());
  });

  stream.on("error", (err) => {
    onError(err);
  });

  stream.on("end", () => {
    onEnd();
  });

  // Return cancel function
  return () => stream.cancel();
};
```

**React component:**

```typescript
const BookStream: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);

  useEffect(() => {
    const cancel = streamBooks(
      (book) => setBooks((prev) => [...prev, book]),
      (error) => console.error("Stream error:", error),
      () => console.log("Stream ended")
    );

    return cancel; // Cleanup on unmount
  }, []);

  return (
    <div>
      {books.map((book) => (
        <div key={book.id}>{book.title}</div>
      ))}
    </div>
  );
};
```

### Client-Side Streaming

**Proto definition:**

```protobuf
service BookService {
  rpc CreateBulkBooks(stream CreateBookRequest) returns (BulkCreateResponse);
}
```

**Client usage:**

```typescript
export const createBulkBooks = (
  books: Array<{ title: string; author: string; isbn: string }>
): Promise<BulkCreateResponse.AsObject> => {
  return new Promise((resolve, reject) => {
    const stream = client.createBulkBooks((err, response) => {
      if (err) {
        reject(err);
      } else {
        resolve(response.toObject());
      }
    });

    books.forEach((book) => {
      const request = new CreateBookRequest();
      request.setTitle(book.title);
      request.setAuthor(book.author);
      request.setIsbn(book.isbn);
      stream.write(request);
    });

    stream.end();
  });
};
```

### Bidirectional Streaming

**Proto definition:**

```protobuf
service ChatService {
  rpc Chat(stream ChatMessage) returns (stream ChatMessage);
}
```

**Client usage:**

```typescript
export const startChat = (onMessage: (msg: ChatMessage.AsObject) => void) => {
  const stream = client.chat();

  stream.on("data", (response) => {
    onMessage(response.toObject());
  });

  stream.on("error", (err) => {
    console.error("Chat error:", err);
  });

  stream.on("end", () => {
    console.log("Chat ended");
  });

  return {
    send: (text: string) => {
      const msg = new ChatMessage();
      msg.setText(text);
      msg.setTimestamp(Date.now());
      stream.write(msg);
    },
    close: () => stream.end(),
  };
};
```

### Interceptors

#### Add Request/Response Interceptors

```typescript
import { UnaryInterceptor, StreamInterceptor } from "grpc-web";

const loggingInterceptor: UnaryInterceptor<any, any> = (request, invoker) => {
  console.log("Request:", request);

  return invoker(request)
    .then((response) => {
      console.log("Response:", response);
      return response;
    })
    .catch((error) => {
      console.error("Error:", error);
      throw error;
    });
};

const client = new BookServiceClient("http://localhost:8080", null, {
  unaryInterceptors: [loggingInterceptor],
});
```

#### Add Retry Logic

```typescript
const retryInterceptor: UnaryInterceptor<any, any> = (request, invoker) => {
  const maxRetries = 3;
  let retries = 0;

  const attempt = (): Promise<any> => {
    return invoker(request).catch((error) => {
      if (retries < maxRetries && isRetryableError(error)) {
        retries++;
        console.log(`Retry attempt ${retries}/${maxRetries}`);
        return new Promise((resolve) => {
          setTimeout(() => resolve(attempt()), 1000 * retries);
        });
      }
      throw error;
    });
  };

  return attempt();
};

function isRetryableError(error: any): boolean {
  return (
    error.code === 14 || // UNAVAILABLE
    error.code === 4
  ); // DEADLINE_EXCEEDED
}
```

### Performance Optimization

#### Enable Compression

**Envoy configuration:**

```yaml
http_filters:
  - name: envoy.filters.http.compressor
    typed_config:
      "@type": type.googleapis.com/envoy.extensions.filters.http.compressor.v3.Compressor
      response_direction_config:
        common_config:
          enabled:
            default_value: true
          min_content_length: 100
        disable_on_etag_header: true
      compressor_library:
        name: gzip
        typed_config:
          "@type": type.googleapis.com/envoy.extensions.compression.gzip.compressor.v3.Gzip
          memory_level: 9
          window_bits: 15
          compression_level: BEST_COMPRESSION

  - name: envoy.filters.http.grpc_web
  # ...
```

#### Connection Pooling

**Client-side:**

```typescript
// Reuse single client instance across app
const clientInstance = new BookServiceClient("http://localhost:8080");

export const getBookServiceClient = () => clientInstance;

// In components
const client = getBookServiceClient();
```

#### Request Caching

```typescript
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 60000; // 1 minute

export const listBooksWithCache = async (
  page: number,
  pageSize: number
): Promise<ListBooksResponse.AsObject> => {
  const cacheKey = `${page}-${pageSize}`;
  const cached = cache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  const data = await listBooks(page, pageSize);
  cache.set(cacheKey, { data, timestamp: Date.now() });
  return data;
};
```

### Production Deployment

#### Use TLS/HTTPS

**Envoy TLS configuration:**

```yaml
listeners:
  - name: listener_0
    address:
      socket_address:
        address: 0.0.0.0
        port_value: 443
    filter_chains:
      - filters:
          # ... existing filters
        transport_socket:
          name: envoy.transport_sockets.tls
          typed_config:
            "@type": type.googleapis.com/envoy.extensions.transport_sockets.tls.v3.DownstreamTlsContext
            common_tls_context:
              tls_certificates:
                - certificate_chain:
                    filename: /etc/envoy/certs/server.crt
                  private_key:
                    filename: /etc/envoy/certs/server.key
```

**Update client URL:**

```typescript
const client = new BookServiceClient("https://api.example.com");
```

#### Kubernetes Deployment

```yaml
# k8s/envoy-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: envoy-proxy
spec:
  replicas: 3
  selector:
    matchLabels:
      app: envoy-proxy
  template:
    metadata:
      labels:
        app: envoy-proxy
    spec:
      containers:
        - name: envoy
          image: envoyproxy/envoy:v1.28-latest
          ports:
            - containerPort: 8080
            - containerPort: 9901
          volumeMounts:
            - name: envoy-config
              mountPath: /etc/envoy
      volumes:
        - name: envoy-config
          configMap:
            name: envoy-config
---
apiVersion: v1
kind: Service
metadata:
  name: envoy-service
spec:
  selector:
    app: envoy-proxy
  ports:
    - name: grpc-web
      port: 8080
      targetPort: 8080
    - name: admin
      port: 9901
      targetPort: 9901
  type: LoadBalancer
```

## Additional Resources

- **[gRPC-Web Documentation](https://github.com/grpc/grpc-web)** - Official gRPC-Web docs
- **[Envoy Documentation](https://www.envoyproxy.io/docs/envoy/latest/)** - Envoy proxy docs
- **[Protocol Buffers Guide](https://protobuf.dev/)** - Proto3 language guide
- **[gRPC Core Concepts](https://grpc.io/docs/what-is-grpc/core-concepts/)** - gRPC fundamentals
- **[Envoy gRPC-Web Filter](https://www.envoyproxy.io/docs/envoy/latest/configuration/http/http_filters/grpc_web_filter)** - Filter documentation

## Summary

You now have:

- ✅ Complete understanding of gRPC-Web architecture
- ✅ Working Envoy proxy configuration
- ✅ Generated TypeScript gRPC clients
- ✅ Knowledge of common issues and solutions
- ✅ Advanced patterns for production use

For quick setup, return to [QUICKSTART.md](QUICKSTART.md).

---

**Last updated: January 2026**
