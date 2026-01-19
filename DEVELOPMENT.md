# Development Guide

Comprehensive guide for developers working on the Numino Library UI project. This document covers architecture, coding standards, patterns, and best practices.

## 📚 Table of Contents

1. [Application Architecture](#application-architecture)
2. [Project Structure](#project-structure)
3. [Tech Stack Details](#tech-stack-details)
4. [Component Architecture](#component-architecture)
5. [Service Layer Pattern](#service-layer-pattern)
6. [State Management](#state-management)
7. [Styling Guidelines](#styling-guidelines)
8. [Type Safety](#type-safety)
9. [Testing Strategy](#testing-strategy)
10. [Performance Optimization](#performance-optimization)
11. [Security Considerations](#security-considerations)
12. [Deployment](#deployment)

## Application Architecture

### High-Level Overview

The application follows a **layered architecture** with clear separation of concerns:

```
┌────────────────────────────────────────────┐
│          Presentation Layer                │
│  (React Components + CSS)                  │
│  • BookList, MemberList, Forms             │
│  • User interaction and display            │
└──────────────┬─────────────────────────────┘
               │ Props & State
               ↓
┌────────────────────────────────────────────┐
│           Context Layer                    │
│  (React Context API)                       │
│  • ToastContext - Global notifications     │
│  • Future: AuthContext, ThemeContext       │
└──────────────┬─────────────────────────────┘
               │ Context Providers
               ↓
┌────────────────────────────────────────────┐
│          Service Layer                     │
│  (API Communication)                       │
│  • bookService, memberService              │
│  • gRPC client wrapper                     │
│  • Error handling and transformation       │
└──────────────┬─────────────────────────────┘
               │ gRPC-Web Calls
               ↓
┌────────────────────────────────────────────┐
│         Generated gRPC Clients             │
│  (TypeScript from Proto)                   │
│  • BookServiceClient                       │
│  • MemberServiceClient                     │
│  • Message serialization/deserialization   │
└──────────────┬─────────────────────────────┘
               │ HTTP/1.1 gRPC-Web
               ↓
┌────────────────────────────────────────────┐
│          Envoy Proxy                       │
│  (Protocol Translation)                    │
│  • gRPC-Web → gRPC                        │
│  • CORS handling                           │
└──────────────┬─────────────────────────────┘
               │ HTTP/2 gRPC
               ↓
┌────────────────────────────────────────────┐
│          Backend gRPC Server               │
│  (Business Logic)                          │
│  • Data persistence                        │
│  • Business rules                          │
└────────────────────────────────────────────┘
```

### Design Principles

1. **Separation of Concerns** - Components handle UI, services handle API communication
2. **Single Responsibility** - Each module has one clear purpose
3. **DRY (Don't Repeat Yourself)** - Shared logic extracted to reusable functions
4. **Type Safety** - TypeScript throughout for compile-time error detection
5. **Progressive Enhancement** - Core functionality works, enhanced features layered on top
6. **Accessibility First** - Semantic HTML, ARIA labels, keyboard navigation

## Project Structure

```
numino-library-ui/
├── proto/                          # gRPC service definitions
│   ├── book.proto                  # Book service contract
│   ├── member.proto                # Member service contract
│   └── borrow_return.proto         # Transaction service contract
│
├── src/
│   ├── components/                 # React UI components
│   │   ├── BookList.tsx            # Book listing with search & pagination
│   │   ├── BookList.css            # Component-specific styles
│   │   ├── MemberList.tsx          # Member listing with search
│   │   ├── MemberList.css
│   │   ├── CreateMemberForm.tsx    # Modal form for member creation
│   │   ├── CreateMemberForm.css
│   │   ├── Toast.tsx               # Toast notification component
│   │   └── Toast.css
│   │
│   ├── services/                   # API service layer
│   │   ├── bookService.ts          # Book API operations
│   │   ├── memberService.ts        # Member API operations
│   │   └── borrowReturnService.ts  # Transaction operations
│   │
│   ├── types/                      # TypeScript type definitions
│   │   ├── book.ts                 # Book-related types
│   │   └── member.ts               # Member-related types
│   │
│   ├── generated/                  # Generated gRPC clients (auto-generated)
│   │   ├── BookServiceClientPb.ts
│   │   ├── MemberServiceClientPb.ts
│   │   ├── *_pb.js                 # Message implementations
│   │   └── *_pb.d.ts               # TypeScript definitions
│   │
│   ├── contexts/                   # React Context providers
│   │   └── ToastContext.tsx        # Global toast notification state
│   │
│   ├── App.tsx                     # Main application component & routing
│   ├── App.css                     # Application-level styles
│   ├── main.tsx                    # Application entry point
│   ├── index.css                   # Global styles & CSS variables
│   └── vite-env.d.ts               # Vite type declarations
│
├── scripts/
│   └── generate-protos.js          # Proto file code generation script
│
├── public/                         # Static assets (served as-is)
├── index.html                      # HTML entry point
├── envoy.yaml                      # Envoy proxy configuration
├── docker-compose.yml              # Docker orchestration for Envoy
├── vite.config.ts                  # Vite build tool configuration
├── tsconfig.json                   # TypeScript compiler options
├── tsconfig.node.json              # TypeScript config for Node scripts
├── package.json                    # Dependencies & scripts
├── README.md                       # Project overview
├── QUICKSTART.md                   # Quick setup guide
├── SETUP.md                        # Detailed setup instructions
├── GRPC_SETUP.md                   # gRPC-Web configuration guide
└── DEVELOPMENT.md                  # This file
```

### Directory Conventions

- **proto/** - Source of truth for API contracts
- **src/components/** - Reusable UI components (one component per file)
- **src/services/** - API communication logic (no UI code)
- **src/types/** - Shared TypeScript interfaces and types
- **src/generated/** - Auto-generated, never edit manually
- **src/contexts/** - Global state management with Context API

## Tech Stack Details

### Frontend Framework: React 18

**Why React?**

- Component-based architecture
- Virtual DOM for performance
- Large ecosystem and community
- Excellent TypeScript support
- Battle-tested in production

**Key Features Used:**

- **Hooks** - useState, useEffect, useContext, useCallback
- **Context API** - Global state management
- **Functional Components** - Modern React pattern
- **JSX** - Type-safe template syntax

### Build Tool: Vite

**Why Vite?**

- Lightning-fast Hot Module Replacement (HMR)
- Native ESM support
- Optimized production builds
- Built-in TypeScript support
- Simple configuration

**Configuration** (`vite.config.ts`):

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: false, // Auto-increment if port busy
  },
  build: {
    outDir: "dist",
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
        },
      },
    },
  },
});
```

### Routing: React Router v6

**Why React Router?**

- Declarative routing
- Nested routes support
- Code splitting ready
- Browser history management
- Type-safe with TypeScript

**Current Routes:**

```typescript
<Routes>
  <Route path="/" element={<BookList />} />
  <Route path="/books" element={<BookList />} />
  <Route path="/members" element={<MemberList />} />
  <Route path="*" element={<Navigate to="/" replace />} />
</Routes>
```

### API Communication: gRPC-Web

**Why gRPC-Web?**

- Type-safe generated clients
- Binary protocol (smaller payloads)
- Streaming support
- Strongly-typed contracts
- Cross-language compatibility

**Libraries:**

- `grpc-web` - gRPC-Web runtime
- `google-protobuf` - Protocol buffer runtime
- `grpc-tools` - Code generation tools

### Type Safety: TypeScript 5.3+

**Configuration** (`tsconfig.json`):

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### Styling: CSS with CSS Modules Pattern

**Why not a CSS framework?**

- Full control over styles
- No bloat from unused styles
- Easy to customize
- Learning opportunity
- Better performance

**Features:**

- CSS custom properties for theming
- Mobile-first responsive design
- Component-scoped styles
- Consistent naming conventions

### Styling: CSS with CSS Modules Pattern

**Why not a CSS framework?**

- Full control over styles
- No bloat from unused styles
- Easy to customize
- Learning opportunity
- Better performance

**Features:**

- CSS custom properties for theming
- Mobile-first responsive design
- Component-scoped styles
- Consistent naming conventions

## Component Architecture

### Key Features Implemented

#### 1. BookList Component

**File:** `src/components/BookList.tsx`

**Features:**

- Paginated book listing (10 books per page)
- Full-text search across title, author, and ISBN
- Book status badges (Available/Borrowed)
- Detailed book information display
- Responsive grid layout

**Component Structure:**

```typescript
const BookList: React.FC = () => {
  // State management
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Data fetching with useEffect
  useEffect(() => {
    fetchBooks();
  }, [currentPage, searchQuery]);

  // Event handlers
  const handleSearch = (query: string) => setSearchQuery(query);
  const handlePageChange = (page: number) => setCurrentPage(page);

  // Render
  return (/* JSX */);
};
```

**Key Patterns:**

- **Loading States**: Show spinner while fetching
- **Error Handling**: Display user-friendly error messages
- **Debounced Search**: Implemented with setTimeout (can use useDebouncedEffect)
- **Pagination**: Server-side pagination to handle large datasets
- **Responsive Grid**: CSS Grid with auto-fit columns

#### 2. MemberList Component

**File:** `src/components/MemberList.tsx`

**Features:**

- Paginated member listing (10 per page)
- Search by name, email, or phone
- Clean table layout for tabular data
- Clickable email/phone links (mailto: and tel:)
- "Add New Member" modal trigger

**Data Display:**

- Table format for structured data
- Alternating row colors for readability
- Hover effects for interactivity
- Mobile-responsive (stacks on small screens)

#### 3. CreateMemberForm Component

**File:** `src/components/CreateMemberForm.tsx`

**Features:**

- Modal overlay form with backdrop
- Form validation (required fields, email format)
- Real-time validation feedback
- Error handling with toast notifications
- Success callback to refresh parent list

**Form Validation:**

```typescript
const validateForm = (): boolean => {
  const errors: Record<string, string> = {};

  if (!formData.name.trim()) {
    errors.name = "Name is required";
  }

  if (!formData.email.trim()) {
    errors.email = "Email is required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    errors.email = "Invalid email format";
  }

  setFormErrors(errors);
  return Object.keys(errors).length === 0;
};
```

#### 4. Toast Notification Component

**File:** `src/components/Toast.tsx`

**Features:**

- Auto-dismissing notifications (3 seconds default)
- Success, error, and info variants
- Smooth slide-in/fade-out animations
- Multiple toasts stacked vertically
- Portal rendering (renders at document root)

**Usage via Context:**

```typescript
const { showToast } = useToast();

// Success toast
showToast("Member created successfully!", "success");

// Error toast
showToast("Failed to load books", "error");

// Info toast
showToast("Searching...", "info");
```

## Service Layer Pattern

All API calls go through dedicated service modules in `src/services/`. This provides:

### Benefits

1. **Centralized API Logic** - All gRPC calls in one place
2. **Easy Testing** - Mock services instead of components
3. **Consistent Error Handling** - Standard error transformation
4. **Type Safety** - Strongly typed requests and responses
5. **Reusability** - Services used by multiple components

### bookService.ts

```typescript
import { BookServiceClient } from "../generated/BookServiceClientPb";
import { ListBooksRequest, CreateBookRequest } from "../generated/book_pb";
import type { Book, ListBooksResponse } from "../types/book";

const client = new BookServiceClient("http://localhost:8080", null, null);

export const listBooks = async (
  page: number,
  pageSize: number,
  searchQuery?: string
): Promise<ListBooksResponse> => {
  return new Promise((resolve, reject) => {
    const request = new ListBooksRequest();
    request.setPage(page);
    request.setPageSize(pageSize);

    if (searchQuery) {
      request.setSearchQuery(searchQuery);
    }

    client.listBooks(request, {}, (err, response) => {
      if (err) {
        console.error("gRPC Error:", err);
        reject(transformError(err));
      } else {
        resolve(response.toObject());
      }
    });
  });
};

export const createBook = async (book: Omit<Book, "id">): Promise<Book> => {
  return new Promise((resolve, reject) => {
    const request = new CreateBookRequest();
    request.setTitle(book.title);
    request.setAuthor(book.author);
    request.setIsbn(book.isbn);
    request.setPublicationYear(book.publicationYear);

    client.createBook(request, {}, (err, response) => {
      if (err) {
        reject(transformError(err));
      } else {
        resolve(response.toObject());
      }
    });
  });
};

// Error transformation
const transformError = (err: any): Error => {
  const message = err.message || "An error occurred";
  const code = err.code || "UNKNOWN";
  return new Error(`[${code}] ${message}`);
};
```

### memberService.ts

Similar structure to bookService, with:

- `listMembers()` - Paginated member listing
- `createMember()` - Create new member
- `updateMember()` - Update existing member (future)
- `deleteMember()` - Delete member (future)

### borrowReturnService.ts

Handles book transactions:

- `borrowBook()` - Create borrow transaction
- `returnBook()` - Process book return
- `getBorrowHistory()` - Get member's borrow history

## State Management

### React Context API

We use React Context for global state that needs to be accessed by many components.

**Current Contexts:**

- `ToastContext` - Global toast notification system

**Future Contexts:**

- `AuthContext` - User authentication state
- `ThemeContext` - Dark/light mode preference
- `LanguageContext` - Internationalization (i18n)

### ToastContext Implementation

```typescript
// src/contexts/ToastContext.tsx
import React, { createContext, useContext, useState, ReactNode } from "react";

interface Toast {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

interface ToastContextType {
  toasts: Toast[];
  showToast: (message: string, type: Toast["type"]) => void;
  removeToast: (id: number) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [nextId, setNextId] = useState(0);

  const showToast = (message: string, type: Toast["type"]) => {
    const id = nextId;
    setNextId(id + 1);
    setToasts((prev) => [...prev, { id, message, type }]);

    // Auto-dismiss after 3 seconds
    setTimeout(() => removeToast(id), 3000);
  };

  const removeToast = (id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
};
```

### Local Component State

For component-specific state, we use `useState`:

```typescript
// Simple state
const [count, setCount] = useState(0);

// Object state
const [formData, setFormData] = useState({
  name: "",
  email: "",
  phone: "",
});

// Update object state immutably
setFormData((prev) => ({ ...prev, name: "John" }));
```

### Side Effects with useEffect

```typescript
// Fetch data on mount
useEffect(() => {
  fetchBooks();
}, []); // Empty deps = run once

// Fetch when dependencies change
useEffect(() => {
  fetchBooks(currentPage, searchQuery);
}, [currentPage, searchQuery]);

// Cleanup function
useEffect(() => {
  const stream = subscribeToUpdates();
  return () => stream.cancel(); // Cleanup on unmount
}, []);
```

## Styling Guidelines

### CSS Architecture

**File Organization:**

- **index.css** - Global styles, CSS custom properties, reset
- **App.css** - Application shell styles (nav, container)
- **Component.css** - Component-specific styles (scoped)

### Color System

```css
/* src/index.css */
:root {
  /* Primary Colors */
  --color-primary: #4299e1;
  --color-primary-dark: #3182ce;
  --color-primary-light: #63b3ed;

  /* Status Colors */
  --color-success: #48bb78;
  --color-error: #f56565;
  --color-warning: #ed8936;
  --color-info: #4299e1;

  /* Neutral Colors */
  --color-text: #2d3748;
  --color-text-light: #718096;
  --color-background: #ffffff;
  --color-background-alt: #f7fafc;
  --color-border: #e2e8f0;

  /* Spacing Scale */
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
  --spacing-2xl: 3rem;

  /* Typography */
  --font-family-base: -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto",
    sans-serif;
  --font-size-sm: 0.875rem;
  --font-size-base: 1rem;
  --font-size-lg: 1.125rem;
  --font-size-xl: 1.25rem;
  --font-size-2xl: 1.5rem;

  /* Border Radius */
  --radius-sm: 0.25rem;
  --radius-md: 0.375rem;
  --radius-lg: 0.5rem;

  /* Shadows */
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}
```

### Naming Conventions

**BEM-inspired approach:**

```css
/* Block */
.book-card {
}

/* Element */
.book-card__title {
}
.book-card__author {
}

/* Modifier */
.book-card--featured {
}
.book-card__status--available {
}
```

### Responsive Design

**Mobile-First Approach:**

```css
/* Base styles (mobile) */
.book-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--spacing-md);
}

/* Tablet and up */
@media (min-width: 768px) {
  .book-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Desktop and up */
@media (min-width: 1024px) {
  .book-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

/* Large desktop */
@media (min-width: 1280px) {
  .book-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
```

### Accessibility

```css
/* Focus visible for keyboard navigation */
*:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

/* Screen reader only content */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}

/* Reduced motion support */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

## Type Safety

### TypeScript Configuration

**Strict Mode Enabled:**

- No implicit any
- Strict null checks
- Strict function types
- Strict property initialization

### Type Definitions

**src/types/book.ts:**

```typescript
export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  publicationYear: number;
  isAvailable: boolean;
  borrowedBy?: string;
  borrowedDate?: string;
  dueDate?: string;
}

export interface ListBooksRequest {
  page: number;
  pageSize: number;
  searchQuery?: string;
}

export interface ListBooksResponse {
  books: Book[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
```

**src/types/member.ts:**

```typescript
export interface LibraryMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  membershipDate: string;
  borrowedBooks: string[]; // Book IDs
}

export interface CreateMemberRequest {
  name: string;
  email: string;
  phone: string;
}

export interface ListMembersResponse {
  members: LibraryMember[];
  totalCount: number;
  page: number;
  pageSize: number;
}
```

### Type Guards

```typescript
// Type guard for error objects
export function isGrpcError(
  error: unknown
): error is { code: number; message: string } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    "message" in error
  );
}

// Usage
try {
  await listBooks(1, 10);
} catch (error) {
  if (isGrpcError(error)) {
    console.error(`gRPC Error [${error.code}]: ${error.message}`);
  } else {
    console.error("Unknown error:", error);
  }
}
```

## Testing Strategy

### Unit Testing (Future Implementation)

**Recommended Tools:**

- **Vitest** - Fast unit test runner (Vite-native)
- **React Testing Library** - Component testing
- **MSW** (Mock Service Worker) - API mocking

**Example Test:**

```typescript
// src/components/__tests__/BookList.test.tsx
import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { BookList } from "../BookList";
import * as bookService from "../../services/bookService";

vi.mock("../../services/bookService");

describe("BookList", () => {
  it("displays books after loading", async () => {
    const mockBooks = [
      {
        id: "1",
        title: "1984",
        author: "George Orwell",
        isbn: "123",
        publicationYear: 1949,
        isAvailable: true,
      },
    ];

    vi.spyOn(bookService, "listBooks").mockResolvedValue({
      books: mockBooks,
      totalCount: 1,
      page: 1,
      pageSize: 10,
      totalPages: 1,
    });

    render(<BookList />);

    await waitFor(() => {
      expect(screen.getByText("1984")).toBeInTheDocument();
      expect(screen.getByText("George Orwell")).toBeInTheDocument();
    });
  });

  it("displays error message on fetch failure", async () => {
    vi.spyOn(bookService, "listBooks").mockRejectedValue(
      new Error("Network error")
    );

    render(<BookList />);

    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
    });
  });
});
```

### Integration Testing

**Test full user flows:**

```typescript
// Example: Test member creation flow
it("creates a new member", async () => {
  const user = userEvent.setup();
  render(<App />);

  // Navigate to members page
  await user.click(screen.getByText("Members"));

  // Open form
  await user.click(screen.getByText("Add New Member"));

  // Fill form
  await user.type(screen.getByLabelText("Name"), "John Doe");
  await user.type(screen.getByLabelText("Email"), "john@example.com");
  await user.type(screen.getByLabelText("Phone"), "555-0100");

  // Submit
  await user.click(screen.getByText("Create Member"));

  // Verify success
  await waitFor(() => {
    expect(screen.getByText("Member created successfully")).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
  });
});
```

### E2E Testing with Playwright

**Recommended for critical user journeys:**

```typescript
// tests/e2e/book-management.spec.ts
import { test, expect } from "@playwright/test";

test("user can search for books", async ({ page }) => {
  await page.goto("http://localhost:5173");

  // Wait for books to load
  await expect(page.locator(".book-card")).toHaveCount(10);

  // Perform search
  await page.fill('[placeholder="Search books..."]', "1984");
  await page.press('[placeholder="Search books..."]', "Enter");

  // Verify filtered results
  await expect(page.locator(".book-card")).toHaveCount(1);
  await expect(page.locator(".book-card__title")).toContainText("1984");
});
```

## Performance Optimization

### Current Optimizations

1. **Pagination** - Load only 10 items per page
2. **Component Splitting** - Each component in separate file
3. **CSS Per Component** - Avoid global CSS bloat
4. **Code Splitting** - Vite automatically splits vendor code

### Future Optimizations

#### React.memo for Expensive Components

```typescript
export const BookCard = React.memo(
  ({ book }: { book: Book }) => {
    return <div className="book-card">{/* ... */}</div>;
  },
  (prevProps, nextProps) => {
    return prevProps.book.id === nextProps.book.id;
  }
);
```

#### useMemo for Expensive Calculations

```typescript
const filteredBooks = useMemo(() => {
  return books.filter((book) =>
    book.title.toLowerCase().includes(searchQuery.toLowerCase())
  );
}, [books, searchQuery]);
```

#### useCallback for Stable Function References

```typescript
const handleSearch = useCallback((query: string) => {
  setSearchQuery(query);
}, []);
```

#### Debounced Search

```typescript
const useDebouncedValue = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

// Usage
const debouncedSearch = useDebouncedValue(searchQuery, 300);
useEffect(() => {
  if (debouncedSearch) {
    fetchBooks();
  }
}, [debouncedSearch]);
```

#### Virtual Scrolling (for very large lists)

```typescript
import { useVirtualizer } from "@tanstack/react-virtual";

const BookList = () => {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: books.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 200, // Estimated item height
  });

  return (
    <div ref={parentRef} style={{ height: "600px", overflow: "auto" }}>
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          position: "relative",
        }}
      >
        {virtualizer.getVirtualItems().map((virtualRow) => (
          <div
            key={virtualRow.index}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              transform: `translateY(${virtualRow.start}px)`,
            }}
          >
            <BookCard book={books[virtualRow.index]} />
          </div>
        ))}
      </div>
    </div>
  );
};
```

## Security Considerations

### Current State (Development)

- No authentication implemented
- No authorization checks
- gRPC calls over HTTP (not HTTPS)
- No input sanitization (trusting backend validation)
- No CSRF protection (gRPC-Web uses POST)

### Production Requirements

#### 1. Authentication with JWT

**Client-side:**

```typescript
// Store token in memory (not localStorage)
let authToken: string | null = null;

export const setAuthToken = (token: string) => {
  authToken = token;
};

export const getAuthToken = (): string | null => {
  return authToken;
};

// Add to gRPC calls
client.listBooks(
  request,
  { Authorization: `Bearer ${getAuthToken()}` },
  callback
);
```

#### 2. Input Validation

```typescript
// Sanitize user input before sending
import DOMPurify from "dompurify";

const createMember = async (data: CreateMemberRequest) => {
  const sanitized = {
    name: DOMPurify.sanitize(data.name),
    email: DOMPurify.sanitize(data.email),
    phone: DOMPurify.sanitize(data.phone),
  };

  // Validate email format
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sanitized.email)) {
    throw new Error("Invalid email format");
  }

  return memberService.createMember(sanitized);
};
```

#### 3. HTTPS in Production

```typescript
// Environment-based API URL
const API_URL = import.meta.env.PROD
  ? "https://api.example.com" // Production HTTPS
  : "http://localhost:8080"; // Development HTTP

const client = new BookServiceClient(API_URL);
```

#### 4. Content Security Policy

```html
<!-- index.html -->
<meta
  http-equiv="Content-Security-Policy"
  content="
  default-src 'self';
  script-src 'self' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  connect-src 'self' https://api.example.com;
  img-src 'self' data: https:;
  font-src 'self';
"
/>
```

#### 5. Rate Limiting (Client-Side)

```typescript
class RateLimiter {
  private requests: number[] = [];
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests: number, windowMs: number) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    const now = Date.now();
    this.requests = this.requests.filter((time) => now - time < this.windowMs);

    if (this.requests.length >= this.maxRequests) {
      throw new Error("Rate limit exceeded");
    }

    this.requests.push(now);
    return fn();
  }
}

const rateLimiter = new RateLimiter(10, 1000); // 10 requests per second

export const listBooksWithRateLimit = (page: number, pageSize: number) => {
  return rateLimiter.execute(() => listBooks(page, pageSize));
};
```

## Deployment

### Build for Production

```bash
npm run build
```

**Output:**

- `dist/index.html` - HTML entry point
- `dist/assets/*.js` - JavaScript bundles
- `dist/assets/*.css` - CSS bundles
- Source maps for debugging

### Production Checklist

- [ ] Environment variables configured
- [ ] API URLs point to production backend
- [ ] HTTPS enabled for all endpoints
- [ ] Authentication implemented
- [ ] Error tracking enabled (Sentry, etc.)
- [ ] Analytics added (Google Analytics, etc.)
- [ ] Performance monitoring enabled
- [ ] Browser compatibility tested
- [ ] Accessibility audit passed
- [ ] Security headers configured
- [ ] Compression enabled (gzip/brotli)
- [ ] CDN configured for static assets

### Deployment Options

#### 1. Static Hosting (Vercel, Netlify)

```bash
# Vercel
vercel --prod

# Netlify
netlify deploy --prod
```

#### 2. Docker Container

```dockerfile
# Dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### 3. Kubernetes

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: library-ui
spec:
  replicas: 3
  selector:
    matchLabels:
      app: library-ui
  template:
    metadata:
      labels:
        app: library-ui
    spec:
      containers:
        - name: library-ui
          image: library-ui:latest
          ports:
            - containerPort: 80
          env:
            - name: VITE_API_URL
              value: "https://api.example.com"
---
apiVersion: v1
kind: Service
metadata:
  name: library-ui-service
spec:
  selector:
    app: library-ui
  ports:
    - protocol: TCP
      port: 80
      targetPort: 80
  type: LoadBalancer
```

## Contributing Guidelines

### Code Style

- Use TypeScript for all new files
- Follow existing naming conventions
- Add comments for complex logic
- Keep components under 300 lines
- Extract reusable logic to hooks or utils

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/add-book-editing

# Make changes and commit
git add .
git commit -m "feat: add book editing modal"

# Push and create PR
git push origin feature/add-book-editing
```

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Formatting changes
- `refactor:` Code restructuring
- `test:` Adding tests
- `chore:` Build process or tooling changes

**Examples:**

```
feat(members): add member editing functionality

Add modal form for editing existing members.
Includes validation and error handling.

Closes #123
```

## Resources

- **[React Documentation](https://react.dev)** - Official React docs
- **[TypeScript Handbook](https://www.typescriptlang.org/docs/)** - TypeScript guide
- **[Vite Guide](https://vitejs.dev/guide/)** - Build tool docs
- **[gRPC-Web Documentation](https://github.com/grpc/grpc-web)** - gRPC-Web docs
- **[MDN Web Docs](https://developer.mozilla.org/)** - Web standards reference

---

**Last updated: January 2026**
