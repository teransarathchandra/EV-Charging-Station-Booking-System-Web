# Frontend Project Structure Documentation

## EV Charging Station Booking System - Web Application

**Version:** 0.1.0  
**Framework:** Next.js 15.5.3 with React 19.1.0  
**Architecture:** App Router with TypeScript  
**Last Updated:** December 2024

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Project Architecture](#project-architecture)
4. [Directory Structure](#directory-structure)
5. [Core Dependencies](#core-dependencies)
6. [Development Workflow](#development-workflow)
7. [Code Patterns & Conventions](#code-patterns--conventions)
8. [Component Architecture](#component-architecture)
9. [State Management](#state-management)
10. [Configuration Files](#configuration-files)
11. [Build & Deployment](#build--deployment)
12. [Quality Assurance](#quality-assurance)

---

## Project Overview

This is a **frontend-only web application** serving as the administrative interface for an EV Charging Station Booking System. The application follows a **FAT Service pattern** where all business logic is handled by a separate C# Web API backend.

### Target Users

- **Backoffice Staff**: Complete system administration with full CRUD access
- **Station Operators**: Limited web access with station-specific operations

### Key Features

- Role-based access control and user management
- EV owner profile management with NIC validation
- Charging station management (AC/DC types)
- Booking system with time constraints (≤7 days ahead, ≥12 hours modification)
- Real-time slot availability management
- QR code integration for mobile app connectivity

---

## Technology Stack

### Core Framework

```
Next.js 15.5.3          # React framework with App Router and Turbopack
React 19.1.0            # UI library with latest concurrent features
TypeScript 5.x          # Static typing with strict mode configuration
Node.js                 # Runtime environment for development and build
```

### Styling & UI

```
Tailwind CSS 4.x        # Utility-first CSS framework with PostCSS
shadcn/ui               # Component library built on Radix UI primitives
Radix UI                # Accessible primitive components with WAI-ARIA compliance
Lucide React 0.544.0    # Icon library with 1000+ customizable icons
next-themes 0.4.6       # Dark/light theme support with system detection
class-variance-authority 0.7.1 # Component variant management and styling
clsx 2.1.1              # Conditional className utility
tailwind-merge 3.3.1    # Tailwind class merging utility
```

### State Management

```
@tanstack/react-query 5.90.2   # Server state management with caching and synchronization
@tanstack/react-query-devtools 5.90.2 # Development tools for query debugging
React Context                   # Authentication and theme state management
React Hook Form 7.63.0         # Form state management with performance optimization
@hookform/resolvers 5.2.2      # Form validation resolvers for React Hook Form
Zod 4.1.11                     # Runtime type validation and schema validation
```

### HTTP & API Integration

```
Axios 1.12.2            # HTTP client with request/response interceptors
MSW 2.11.3              # Mock Service Worker for API mocking in development
nanoid 5.1.6            # Unique ID generation for client-side operations
```

### Date & Time Management

```
date-fns 4.1.0          # Modern date utility library with tree-shaking
react-day-picker 9.11.0 # Date picker component with calendar interface
```

### UI Components & Interactions

```
@radix-ui/react-checkbox 1.3.3      # Checkbox input component
@radix-ui/react-dialog 1.1.15       # Modal dialog component
@radix-ui/react-dropdown-menu 2.1.16 # Dropdown menu component
@radix-ui/react-label 2.1.7         # Form label component
@radix-ui/react-popover 1.1.15      # Popover overlay component
@radix-ui/react-select 2.2.6        # Select dropdown component
@radix-ui/react-slot 1.2.3          # Slot composition utility
@radix-ui/react-switch 1.2.6        # Toggle switch component
@radix-ui/react-tabs 1.1.13         # Tab navigation component
Sonner 2.0.7            # Toast notification system
```

### Data Visualization

```
Chart.js 4.5.0          # Chart rendering library with canvas-based graphics
react-chartjs-2 5.3.0   # React wrapper for Chart.js with TypeScript support
```

### Development Tools

```
ESLint 9.x              # Code linting with TypeScript and Next.js support
@typescript-eslint/eslint-plugin 8.44.1 # TypeScript-specific linting rules
@typescript-eslint/parser 8.44.1        # TypeScript parser for ESLint
eslint-config-next 15.5.3               # Next.js optimized ESLint configuration
eslint-config-prettier 10.1.8           # Prettier integration with ESLint
eslint-plugin-import 2.32.0             # Import/export linting rules
eslint-plugin-prettier 5.5.4            # Prettier as ESLint rule

Prettier 3.6.2          # Code formatting with consistent style
prettier-plugin-tailwindcss 0.6.14      # Tailwind class sorting

Husky 9.1.7             # Git hooks for pre-commit quality checks
lint-staged 16.2.0      # Run linters on staged git files
@commitlint/cli 19.8.1  # Commit message linting
@commitlint/config-conventional 19.8.1  # Conventional commit rules
```

### Build Tools & Configuration

```
Turbopack               # Next.js build tool for faster compilation
PostCSS                 # CSS processing with modern features
@tailwindcss/postcss 4  # Tailwind CSS PostCSS plugin
TypeScript 5.x          # Type checking and compilation
@types/node 20          # Node.js type definitions
@types/react 19         # React type definitions
@types/react-dom 19     # React DOM type definitions
tw-animate-css 1.4.0    # CSS animations for Tailwind
```

---

## Project Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend Web App                         │
│                   (Next.js 15 + React 19)                  │
├─────────────────────────────────────────────────────────────┤
│  App Router Structure                                       │
│  ├── (auth) - Authentication pages                         │
│  ├── (dashboard) - Protected admin interface               │
│  └── api - Server-side API routes                          │
├─────────────────────────────────────────────────────────────┤
│  Component Architecture                                     │
│  ├── UI Components (shadcn/ui + Radix)                     │
│  ├── Feature Components (domain-specific)                  │
│  ├── Layout Components (navigation, headers)               │
│  └── Form Components (validation + submission)             │
├─────────────────────────────────────────────────────────────┤
│  State Management                                           │
│  ├── Server State (React Query)                            │
│  ├── Authentication (React Context)                        │
│  └── Forms (React Hook Form + Zod)                         │
├─────────────────────────────────────────────────────────────┤
│  API Integration                                            │
│  ├── HTTP Client (Axios)                                   │
│  ├── Query Hooks (Custom)                                  │
│  └── Mock Service (MSW for development)                    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                 C# Web API Backend                          │
│              (Separate Repository)                          │
└─────────────────────────────────────────────────────────────┘
```

### App Router Structure

```
src/app/
├── layout.tsx                 # Root layout with providers
├── page.tsx                   # Landing page (redirects)
├── loading.tsx               # Global loading UI
├── globals.css               # Global styles with CSS variables
├── (auth)/                   # Route group for authentication
│   ├── layout.tsx           # Auth-specific layout
│   ├── login/page.tsx       # Login page
│   ├── register/page.tsx    # Registration (if needed)
│   └── forgot-password/page.tsx
├── (dashboard)/             # Protected route group
│   ├── layout.tsx           # Dashboard layout with sidebar
│   ├── dashboard/page.tsx   # Main dashboard
│   ├── owners/              # EV owner management
│   ├── stations/            # Station management
│   ├── bookings/            # Booking management
│   ├── profile/             # User profile
│   └── settings/            # System settings
├── api/auth/                # Server-side API routes
└── unauthorized/page.tsx    # Access denied page
```

---

## Directory Structure

### Complete Project Structure

```
ev-web/
├── � package.json                    # Dependencies and scripts (24 prod + 17 dev deps)
├── 📄 next.config.ts                  # Next.js configuration with Turbopack
├── 📄 tsconfig.json                   # TypeScript strict configuration
├── 📄 tsconfig.tsbuildinfo             # TypeScript build cache
├── 📄 next-env.d.ts                   # Next.js TypeScript declarations
├── 📄 postcss.config.mjs              # PostCSS configuration for Tailwind
├── 📄 eslint.config.mjs               # ESLint v9 flat configuration
├── 📄 commitlint.config.js            # Conventional commits configuration
├── 📄 components.json                 # shadcn/ui configuration
├── 📄 README.md                       # Project documentation
├── 📄 Dockerfile                      # Container configuration for deployment
├── 📄 .gitignore                      # Git ignore patterns
├── 📄 EV_Charging_Station_Booking_System_Requirment.txt # Business requirements
├── 📄 FRONTEND_PROJECT_STRUCTURE.md   # This documentation file
├── 📄 PROJECT_STRUCTURE.md            # Overall project structure documentation
├── 📁 .github/                        # GitHub configuration
│   └── copilot-instructions.md        # GitHub Copilot instructions for development
├── �📁 public/                         # Static assets served at root
│   └── mockServiceWorker.js           # MSW service worker for API mocking
├── 📁 reports/                        # Build and test reports
├── 📁 docker/                         # Development containers
│   ├── 📁 fluentd/conf/               # Logging configuration
│   └── 📁 monitoring/                 # Monitoring stack configuration
└── 📁 src/                            # Main source code directory
    ├── 📄 middleware.ts               # Next.js middleware for auth and routing
    ├── 📁 app/                        # App Router pages, layouts, and API routes
    │   ├── 📄 layout.tsx              # Root layout with providers and metadata
    │   ├── 📄 page.tsx                # Home page with navigation logic
    │   ├── 📄 loading.tsx             # Global loading UI component
    │   ├── 📄 globals.css             # Global styles with CSS variables and Tailwind imports
    │   ├── 📄 favicon.ico             # Site favicon
    │   ├── 📁 (auth)/                 # Authentication route group (no layout prefix)
    │   │   ├── 📄 layout.tsx          # Auth-specific layout (minimal, centered)
    │   │   ├── 📁 login/              # Login page directory
    │   │   │   └── 📄 page.tsx        # Login page with form validation
    │   │   ├── 📁 register/           # Registration page directory
    │   │   │   └── 📄 page.tsx        # Registration page (if needed)
    │   │   └── 📁 forgot-password/    # Password recovery directory
    │   │       └── 📄 page.tsx        # Password recovery page
    │   ├── 📁 (dashboard)/            # Protected dashboard route group
    │   │   ├── 📄 layout.tsx          # Dashboard layout with sidebar and navigation
    │   │   ├── 📁 dashboard/          # Main dashboard directory
    │   │   │   └── 📄 page.tsx        # Dashboard homepage with analytics
    │   │   ├── 📁 owners/             # EV owner management pages
    │   │   │   ├── 📄 page.tsx        # EV owners list with CRUD operations
    │   │   │   └── 📁 [id]/           # Dynamic route for specific EV owner
    │   │   │       └── 📄 page.tsx    # EV owner profile details and edit
    │   │   ├── 📁 stations/           # Charging station management pages
    │   │   │   ├── 📄 page.tsx        # Stations list with filtering and controls
    │   │   │   └── 📁 [id]/           # Dynamic route for specific station
    │   │   │       └── 📄 page.tsx    # Station details and slot management
    │   │   ├── 📁 bookings/           # Booking management pages
    │   │   │   ├── 📄 page.tsx        # Bookings list with status filtering
    │   │   │   └── 📁 [id]/           # Dynamic route for specific booking
    │   │   │       └── 📄 page.tsx    # Booking details and modification
    │   │   ├── 📁 profile/            # User profile management
    │   │   │   └── 📄 page.tsx        # User profile editing and settings
    │   │   └── 📁 settings/           # System settings (Backoffice only)
    │   │       └── 📄 page.tsx        # System configuration and admin settings
    │   ├── 📁 api/                    # Server-side API routes
    │   │   ├── 📁 auth/               # Authentication API endpoints
    │   │   │   ├── 📁 login/          # Login endpoint directory
    │   │   │   │   └── 📄 route.ts    # POST /api/auth/login handler
    │   │   │   └── 📁 logout/         # Logout endpoint directory
    │   │   │       └── 📄 route.ts    # POST /api/auth/logout handler
    │   │   └── 📁 stations/           # Station-related API endpoints
    │   │       └── � route.ts        # Station API handlers
    │   └── �📁 unauthorized/           # Access denied page
    │       └── 📄 page.tsx            # Unauthorized access message and redirect
    ├── 📁 components/                 # React components organized by feature
    │   ├── 📄 index.ts                # Central component exports (barrel pattern)
    │   ├── 📄 theme-provider.tsx      # Theme context provider for light/dark mode
    │   ├── 📄 theme-toggle.tsx        # Theme switching component with icon
    │   ├── 📄 data-layer-test.tsx     # Development data layer testing component
    │   ├── 📁 ui/                     # Base shadcn/ui components (Radix UI based)
    │   │   ├── 📄 badge.tsx           # Status badges with color variants
    │   │   ├── 📄 button.tsx          # Primary button with size/variant options
    │   │   ├── 📄 calendar.tsx        # Date picker calendar component
    │   │   ├── 📄 card.tsx            # Container component with shadow variants
    │   │   ├── 📄 checkbox.tsx        # Accessible checkbox with label support
    │   │   ├── 📄 data-table.tsx      # Full-featured data table with sorting/filtering
    │   │   ├── 📄 data-table-filters.tsx # Filter controls for data tables
    │   │   ├── 📄 data-table-pagination.tsx # Pagination controls with page info
    │   │   ├── 📄 date-time-picker.tsx # Combined date and time selection
    │   │   ├── 📄 dialog.tsx          # Modal dialog with overlay and animations
    │   │   ├── 📄 dropdown-menu.tsx   # Accessible dropdown menu with keyboard navigation
    │   │   ├── 📄 form.tsx            # Form wrapper with React Hook Form integration
    │   │   ├── 📄 input.tsx           # Form input with validation state styling
    │   │   ├── 📄 label.tsx           # Form label with proper accessibility
    │   │   ├── 📄 popover.tsx         # Floating popover with positioning
    │   │   ├── 📄 select.tsx          # Dropdown select with search functionality
    │   │   ├── 📄 sheet.tsx           # Slide-out panel component (mobile sidebar)
    │   │   ├── 📄 skeleton.tsx        # Loading skeleton placeholders
    │   │   ├── 📄 sonner.tsx          # Toast notification system integration
    │   │   ├── 📄 states.tsx          # Loading and error state components
    │   │   ├── 📄 switch.tsx          # Toggle switch component with animation
    │   │   ├── 📄 table.tsx           # Basic table structure component
    │   │   ├── 📄 tabs.tsx            # Tab navigation with content panels
    │   │   ├── 📄 textarea.tsx        # Multi-line text input component
    │   │   ├── 📄 typography.tsx      # Text styling components (headings, paragraphs)
    │   │   └── 📄 index.ts            # UI component exports
    │   ├── 📁 auth/                   # Authentication-related components
    │   │   ├── 📄 index.ts            # Auth component exports
    │   │   ├── � permission-gate.tsx # Role-based access control wrapper
    │   │   └── 📄 unauthorized-access.tsx # Access denied UI component
    │   ├── �📁 layout/                 # Layout and navigation components
    │   │   ├── 📄 index.ts            # Layout component exports
    │   │   ├── 📄 app-navigation.tsx  # Main navigation sidebar with responsive design
    │   │   ├── 📄 page-header.tsx     # Page titles, breadcrumbs, and action buttons
    │   │   ├── 📄 page-loading.tsx    # Page-level loading state components
    │   │   ├── � route-transition.tsx # Route change animations and transitions
    │   │   └── 📄 user-menu.tsx       # User dropdown menu with profile options
    │   ├── �📁 forms/                  # Reusable form components
    │   │   ├── 📄 index.ts            # Form component exports
    │   │   ├── � login-form.tsx      # Login form with validation and submission
    │   │   └── 📄 register-form.tsx   # Registration form with field validation
    │   ├── �📁 ev-owners/              # EV owner management feature components
    │   │   ├── 📄 index.ts            # EV owner component exports
    │   │   └── 📄 ev-owner-form-dialog.tsx # Create/edit EV owner modal with validation
    │   ├── 📁 stations/               # Charging station feature components
    │   │   ├── 📄 index.ts            # Station component exports
    │   │   ├── 📄 station-form-dialog.tsx # Create/edit station modal
    │   │   └── 📄 station-schedule-dialog.tsx # Station schedule management interface
    │   ├── 📁 bookings/               # Booking management feature components
    │   │   ├── 📄 index.ts            # Booking component exports
    │   │   └── 📄 booking-form-dialog.tsx # Create/edit booking modal with time validation
    │   ├── 📁 charts/                 # Data visualization components
    │   │   └── 📄 overview-performance-chart.tsx # Dashboard analytics charts
    │   └── 📁 debug/                  # Development and debugging components
    │       └── 📄 index.ts            # Debug component exports
    ├── 📁 hooks/                      # Custom React hooks for business logic
    │   ├── 📄 index.ts                # Hook exports for easy importing
    │   ├── 📄 use-auth.ts             # Authentication hook with user state management
    │   ├── 📄 use-ev-owners.ts        # EV owner CRUD operations with React Query
    │   ├── 📄 use-stations.ts         # Station management with real-time updates
    │   ├── 📄 use-bookings.ts         # Booking operations with time validation
    │   ├── 📄 use-data-table.ts       # Data table state management (sorting, filtering, pagination)
    │   ├── 📄 use-form.ts             # Form utilities and validation helpers
    │   └── 📄 use-toast.ts            # Toast notification management with Sonner
    ├── 📁 lib/                        # Utility libraries and configurations
    │   ├── 📄 index.ts                # Library exports for clean imports
    │   ├── 📄 auth-server.ts          # Server-side authentication utilities
    │   ├── 📄 config.ts               # Application configuration and environment variables
    │   ├── 📄 form-utils.ts           # Form helper functions and validation utilities
    │   ├── 📄 network-logger.ts       # Network request logging for debugging
    │   ├── 📄 network-monitor.ts      # Network monitoring and performance tracking
    │   ├── 📄 permissions.ts          # Role-based permission checking utilities
    │   ├── 📄 react-query-monitoring.ts # React Query development monitoring
    │   ├── 📄 request-context-utils.ts # Request context management utilities
    │   ├── 📁 api/                    # API client and HTTP utilities
    │   │   ├── 📄 index.ts            # API exports
    │   │   ├── 📄 backend.ts          # Backend API client with Axios configuration
    │   │   ├── 📄 client.ts           # HTTP client with interceptors and error handling
    │   │   ├── � config.ts           # API configuration and endpoint definitions
    │   │   ├── 📄 frontend.ts         # Frontend-specific API utilities
    │   │   └── 📄 types.ts            # API request/response type definitions
    │   ├── 📁 utils/                  # General utility functions
    │   │   ├── 📄 index.ts            # Utility exports
    │   │   ├── 📄 date.ts             # Date/time utilities using date-fns
    │   │   ├── 📄 format.ts           # Data formatting utilities (currency, phone, etc.)
    │   │   └── 📄 constants.ts        # Shared constants and configuration values
    │   └── 📁 validations/            # Zod validation schemas
    │       ├── 📄 index.ts            # Validation schema exports
    │       ├── 📄 auth.ts             # Authentication validation schemas
    │       ├── 📄 booking.ts          # Booking validation with business rules
    │       ├── 📄 ev-owner.ts         # EV owner validation with NIC checking
    │       └── 📄 station.ts          # Station validation with location checks
    ├── 📁 types/                      # TypeScript type definitions
    │   ├── 📄 index.ts                # Main type exports and common types
    │   ├── 📄 enums.ts                # Business enumerations (UserRole, BookingStatus, StationStatus)
    │   ├── 📄 auth.ts                 # Authentication types (User, LoginRequest, etc.)
    │   ├── 📄 ev-owner.ts             # EV owner related types and interfaces
    │   ├── 📄 station.ts              # Charging station types and location data
    │   ├── 📄 booking.ts              # Booking and reservation type definitions
    │   ├── 📄 table.ts                # Data table types for sorting and filtering
    │   └── 📄 network-monitoring.ts   # Network monitoring and performance types
    ├── 📁 constants/                  # Application constants and configurations
    │   └── 📄 index.ts                # Routes, UI labels, business rules, and app constants
    ├── 📁 contexts/                   # React context providers for global state
    │   └── 📄 auth-context.tsx        # Authentication context with user state and actions
    ├── 📁 providers/                  # App-level providers for services and state
    │   ├── 📄 msw-provider.tsx        # MSW (Mock Service Worker) provider for development
    │   └── 📄 query-provider.tsx      # React Query provider with development tools setup
    ├── 📁 mocks/                      # Development and testing mock data
    │   ├── 📄 browser.ts              # MSW browser setup and worker configuration
    │   └── 📄 handlers.ts             # API mock handlers for development and testing
    ├── 📁 stores/                     # Client-side state management (Zustand)
    │   └── � index.ts                # Store exports for global client state (when needed)
    └── 📁 styles/                     # Additional stylesheets and theme files
        └── 📄 theme.css               # Extended theme customizations and CSS variables
```

├── next.config.ts # Next.js configuration
├── tsconfig.json # TypeScript configuration
├── tailwind.config.js # Tailwind configuration
├── eslint.config.mjs # ESLint configuration
├── prettier.config.js # Prettier configuration
├── commitlint.config.js # Commit message rules
└── components.json # shadcn/ui configuration

````

### Key Directory Explanations

#### 📁 `src/app/` - App Router Structure
- **Route Groups**: `(auth)` and `(dashboard)` for logical organization
- **Nested Layouts**: Specific layouts for auth and dashboard sections
- **API Routes**: Server-side endpoints in `api/` directory
- **Special Files**: `layout.tsx`, `page.tsx`, `loading.tsx` for Next.js conventions

#### 📁 `src/components/` - Component Library
- **Feature-based Organization**: Components grouped by business domain
- **UI Foundation**: Base components in `ui/` using shadcn/ui patterns
- **Barrel Exports**: Each directory has `index.ts` for clean imports
- **Separation of Concerns**: Layout, forms, and feature components separated

#### 📁 `src/lib/` - Utility Libraries
- **API Layer**: Centralized API client and type definitions
- **Validation**: Zod schemas for runtime type checking
- **Utilities**: Shared functions and business logic helpers
- **Auth**: Server-side authentication utilities

#### 📁 `src/types/` - Type System
- **Enum-driven**: Business logic represented as TypeScript enums
- **Domain Types**: Clear interfaces for each business entity
- **API Types**: Request/response type definitions
- **Generic Types**: Reusable type utilities

---

## Core Dependencies

### Production Dependencies

#### UI & Styling
```json
{
  "@radix-ui/react-*": "^2.x",      // Accessible UI primitives
  "class-variance-authority": "^0.7.1", // Component variants
  "clsx": "^2.1.1",                 // Conditional classes
  "tailwind-merge": "^3.3.1",       // Tailwind class merging
  "lucide-react": "^0.544.0",       // Icon library
  "next-themes": "^0.4.6"           // Theme management
}
````

#### State Management & Forms

```json
{
  "@tanstack/react-query": "^5.90.2", // Server state
  "@tanstack/react-query-devtools": "^5.90.2", // Query debugging
  "react-hook-form": "^7.63.0", // Form management
  "@hookform/resolvers": "^5.2.2", // Form validation
  "zod": "^4.1.11" // Runtime validation
}
```

#### HTTP & Utilities

```json
{
  "axios": "^1.12.2", // HTTP client
  "date-fns": "^4.1.0", // Date utilities
  "nanoid": "^5.1.6", // ID generation
  "sonner": "^2.0.7" // Toast notifications
}
```

#### Data Visualization

```json
{
  "chart.js": "^4.5.0", // Chart library
  "react-chartjs-2": "^5.3.0", // React Chart.js wrapper
  "react-day-picker": "^9.11.0" // Date picker
}
```

### Development Dependencies

#### Code Quality

```json
{
  "@typescript-eslint/eslint-plugin": "^8.44.1",
  "@typescript-eslint/parser": "^8.44.1",
  "eslint": "^9",
  "eslint-config-next": "15.5.3",
  "eslint-config-prettier": "^10.1.8",
  "prettier": "^3.6.2",
  "prettier-plugin-tailwindcss": "^0.6.14"
}
```

#### Git Workflow

```json
{
  "husky": "^9.1.7", // Git hooks
  "lint-staged": "^16.2.0", // Staged file processing
  "@commitlint/cli": "^19.8.1", // Commit message linting
  "@commitlint/config-conventional": "^19.8.1"
}
```

#### Testing & Mocking

```json
{
  "msw": "^2.11.3" // API mocking
}
```

---

## Development Workflow

### Available Scripts

```bash
# Development
npm run dev          # Start dev server with Turbopack
npm run build        # Production build with Turbopack
npm run start        # Start production server

# Code Quality
npm run lint         # ESLint check and auto-fix
npm run lint:check   # ESLint check only
npm run format       # Prettier format all files
npm run format:check # Prettier check without changes
npm run type-check   # TypeScript type checking

# Git Integration
npm run prepare      # Husky setup (automatic)
```

### Git Workflow Integration

#### Pre-commit Hooks (via Husky)

```json
{
  "lint-staged": {
    "*.{ts,tsx,js,jsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md,yml,yaml}": ["prettier --write"]
  }
}
```

#### Commit Message Standards

- Uses **Conventional Commits** specification
- Enforced via `@commitlint/config-conventional`
- Format: `type(scope): description`

Examples:

```
feat(auth): add role-based access control
fix(booking): resolve time validation issue
docs(readme): update installation instructions
refactor(components): extract common UI patterns
```

---

## Code Patterns & Conventions

### File Naming Conventions

```
📁 Directories     → kebab-case (ev-owners, auth-context)
📄 Components      → kebab-case.tsx (ev-owner-form-dialog.tsx)
📄 Hooks          → use-*.ts (use-ev-owners.ts)
📄 Types          → kebab-case.ts (ev-owner.ts)
📄 Utils          → kebab-case.ts (form-utils.ts)
📄 Constants      → kebab-case.ts (api-endpoints.ts)
```

### Code Naming Conventions

```typescript
// Components - PascalCase
export function EVOwnerFormDialog() {}

// Functions & Variables - camelCase
const isValidNIC = (nic: string) => {};
const useEvOwners = () => {};

// Constants - SCREAMING_SNAKE_CASE
export const USER_ROLE_LABELS = {};
export const API_ENDPOINTS = {};

// Types & Interfaces - PascalCase
interface EvOwner {}
type BookingStatus = string;

// Enums - PascalCase with descriptive values
enum UserRole {
  BACKOFFICE = "backoffice",
  STATION_OPERATOR = "station_operator",
}
```

### Component Architecture Patterns

#### Feature Component Structure

```typescript
// Feature Directory Structure
components/feature-name/
├── index.ts                    # Barrel export
├── feature-list.tsx            # List/table view
├── feature-form-dialog.tsx     # Create/edit modal
├── feature-detail-view.tsx     # Detail component
└── feature-actions.tsx         # Action buttons

// Example Implementation
export function EVOwnerFormDialog({
  evOwner,
  isOpen,
  onClose
}: EVOwnerFormDialogProps) {
  const form = useForm<EvOwnerInput>({
    resolver: zodResolver(evOwnerSchema),
    defaultValues: evOwner || {}
  })

  const { mutate: createEvOwner } = useCreateEvOwner()

  const onSubmit = async (data: EvOwnerInput) => {
    try {
      await createEvOwner(data)
      toast.success('EV Owner created successfully')
      onClose()
    } catch (error) {
      toast.error('Failed to create EV Owner')
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            {/* Form fields */}
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
```

#### Data Flow Pattern

```
API Client → React Query Hooks → Components
     ↓              ↓              ↓
HTTP Requests → Server State → UI Updates
```

#### Form Validation Pattern

```typescript
// 1. Define Zod Schema
const evOwnerSchema = z.object({
  nic: z.string().min(10).max(12),
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().regex(/^[0-9+\-\s]+$/),
});

// 2. Create Form Hook
const form = useForm<EvOwnerInput>({
  resolver: zodResolver(evOwnerSchema),
  defaultValues: {},
});

// 3. Handle Submission
const onSubmit = (data: EvOwnerInput) => {
  // Data is automatically validated
};
```

### State Management Patterns

#### Server State (React Query)

```typescript
// Custom Hook Pattern
export function useEvOwners(params: EvOwnerSearchParams) {
  return useQuery({
    queryKey: ["ev-owners", params],
    queryFn: () =>
      apiClient.get<PaginatedResponse<EvOwner>>("/ev-owners", params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Mutation Pattern with Optimistic Updates
export function useCreateEvOwner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateEvOwnerInput) =>
      apiClient.post<EvOwner>("/ev-owners", data),
    onSuccess: () => {
      queryClient.invalidateQueries(["ev-owners"]);
    },
  });
}
```

#### Authentication State (Context)

```typescript
const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
```

#### Form State (React Hook Form)

```typescript
const form = useForm<FormData>({
  resolver: zodResolver(schema),
  defaultValues: {},
  mode: "onChange",
});

// Form validation happens automatically
const { errors, isValid } = form.formState;
```

---

## Component Architecture

### UI Component Hierarchy

```
📁 components/
├── 📁 ui/                         # Base components (shadcn/ui)
│   ├── button.tsx                 # Primary button component
│   ├── input.tsx                  # Form input fields
│   ├── dialog.tsx                 # Modal dialogs
│   ├── table.tsx                  # Data tables
│   ├── form.tsx                   # Form wrapper
│   └── data-table.tsx             # Enhanced data table
├── 📁 layout/                     # Layout components
│   ├── app-navigation.tsx         # Main sidebar navigation
│   ├── page-header.tsx            # Page titles & actions
│   └── user-menu.tsx              # User dropdown menu
├── 📁 auth/                       # Authentication
│   ├── permission-gate.tsx        # Role-based access
│   └── unauthorized-access.tsx    # Access denied UI
├── 📁 forms/                      # Reusable forms
│   └── [form-components]          # Specific form fields
└── 📁 [features]/                 # Domain-specific
    ├── [feature]-list.tsx         # Data listing
    ├── [feature]-form-dialog.tsx  # Create/edit form
    └── [feature]-actions.tsx      # Action buttons
```

### Component Design Principles

1. **Single Responsibility**: Each component has one clear purpose
2. **Composition over Inheritance**: Components combine rather than extend
3. **Props Interface**: Clear, typed interfaces for all props
4. **Accessibility**: Built on Radix UI for screen reader support
5. **Responsive Design**: Mobile-first approach with Tailwind CSS

### shadcn/ui Integration

The project uses **shadcn/ui** for base components, which provides:

- **Accessibility**: Built on Radix UI primitives
- **Customization**: Fully customizable with Tailwind CSS
- **TypeScript**: Complete type safety
- **Consistency**: Unified design system

```typescript
// Example: Enhanced Button Component
import { cva, type VariantProps } from "class-variance-authority"

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground",
        outline: "border border-input hover:bg-accent",
        secondary: "bg-secondary text-secondary-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
```

---

## State Management

### State Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Client State                             │
├─────────────────────────────────────────────────────────────┤
│  Authentication State (React Context)                      │
│  ├── User session                                          │
│  ├── Role permissions                                      │
│  └── Login/logout actions                                  │
├─────────────────────────────────────────────────────────────┤
│  Server State (React Query)                                │
│  ├── API data caching                                      │
│  ├── Background refetching                                 │
│  ├── Optimistic updates                                    │
│  └── Error handling                                        │
├─────────────────────────────────────────────────────────────┤
│  Form State (React Hook Form)                              │
│  ├── Form validation                                       │
│  ├── Field-level state                                     │
│  └── Submission handling                                   │
├─────────────────────────────────────────────────────────────┤
│  UI State (Local useState)                                 │
│  ├── Dialog open/close                                     │
│  ├── Loading states                                        │
│  └── Temporary UI state                                    │
└─────────────────────────────────────────────────────────────┘
```

### React Query Implementation

#### Query Organization

```typescript
// Query Key Factory Pattern
export const queryKeys = {
  evOwners: {
    all: ["ev-owners"] as const,
    lists: () => [...queryKeys.evOwners.all, "list"] as const,
    list: (params: EvOwnerSearchParams) =>
      [...queryKeys.evOwners.lists(), params] as const,
    details: () => [...queryKeys.evOwners.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.evOwners.details(), id] as const,
  },
  stations: {
    all: ["stations"] as const,
    // ... similar pattern
  },
  bookings: {
    all: ["bookings"] as const,
    // ... similar pattern
  },
};

// Custom Hook Implementation
export function useEvOwners(params: EvOwnerSearchParams) {
  return useQuery({
    queryKey: queryKeys.evOwners.list(params),
    queryFn: () =>
      apiClient.get<PaginatedResponse<EvOwner>>("/ev-owners", params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useEvOwner(id: string) {
  return useQuery({
    queryKey: queryKeys.evOwners.detail(id),
    queryFn: () => apiClient.get<EvOwner>(`/ev-owners/${id}`),
    enabled: !!id,
  });
}
```

#### Mutation Patterns

```typescript
export function useCreateEvOwner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateEvOwnerInput) =>
      apiClient.post<EvOwner>("/ev-owners", data),

    onMutate: async newEvOwner => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({
        queryKey: queryKeys.evOwners.lists(),
      });

      // Snapshot previous value
      const previousEvOwners = queryClient.getQueryData(
        queryKeys.evOwners.lists()
      );

      // Optimistically update
      queryClient.setQueryData(queryKeys.evOwners.lists(), (old: any) => ({
        ...old,
        data: [...old.data, { ...newEvOwner, id: "temp-id" }],
      }));

      return { previousEvOwners };
    },

    onError: (err, newEvOwner, context) => {
      // Rollback on error
      queryClient.setQueryData(
        queryKeys.evOwners.lists(),
        context?.previousEvOwners
      );
    },

    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({
        queryKey: queryKeys.evOwners.lists(),
      });
    },
  });
}
```

### Authentication Context

```typescript
interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  isLoading: boolean
  isAuthenticated: boolean
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing session
    checkAuthStatus()
  }, [])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const response = await apiClient.post('/auth/login', { email, password })
      setUser(response.data.user)
    } catch (error) {
      throw new Error('Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    await apiClient.post('/auth/logout')
    setUser(null)
  }

  const value = {
    user,
    login,
    logout,
    isLoading,
    isAuthenticated: !!user
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
```

---

## Configuration Files

### TypeScript Configuration (`tsconfig.json`)

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true, // Strict type checking
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,

    // Enhanced type checking
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "exactOptionalPropertyTypes": true,

    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"] // Path mapping for clean imports
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### ESLint Configuration (`eslint.config.mjs`)

```javascript
import eslint from "@eslint/js";
import nextPlugin from "eslint-config-next";
import prettierConfig from "eslint-config-prettier";
import importPlugin from "eslint-plugin-import";
import prettierPlugin from "eslint-plugin-prettier";
import tseslint from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";

export default [
  eslint.configs.recommended,
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    plugins: {
      "@typescript-eslint": tseslint,
      import: importPlugin,
      prettier: prettierPlugin,
    },
    parser: tsParser,
    parserOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      ecmaFeatures: { jsx: true },
    },
    rules: {
      // TypeScript rules
      "@typescript-eslint/no-unused-vars": "error",
      "@typescript-eslint/no-explicit-any": "warn",

      // Import rules
      "import/order": [
        "error",
        {
          groups: ["builtin", "external", "internal", "parent", "sibling"],
          "newlines-between": "always",
          alphabetize: { order: "asc" },
        },
      ],

      // General rules
      "no-console": "warn",
      "prefer-const": "error",
    },
  },
  prettierConfig,
];
```

### Prettier Configuration

```javascript
// prettier.config.js
module.exports = {
  semi: false,
  singleQuote: true,
  tabWidth: 2,
  trailingComma: "es5",
  printWidth: 80,
  plugins: ["prettier-plugin-tailwindcss"],
};
```

### Tailwind Configuration

```javascript
// tailwind.config.js
import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        // ... more theme colors
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config
```

---

## Build & Deployment

### Next.js Configuration

```typescript
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    turbo: {
      rules: {
        "*.svg": {
          loaders: ["@svgr/webpack"],
          as: "*.js",
        },
      },
    },
  },
  images: {
    domains: ["example.com"], // Add allowed image domains
  },
  async redirects() {
    return [
      {
        source: "/",
        destination: "/dashboard",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
```

### Build Process

```bash
# Development build with Turbopack
npm run dev          # Uses --turbopack flag for faster builds

# Production build
npm run build        # Next.js optimized production build
npm run start        # Start production server

# Type checking
npm run type-check   # TypeScript compilation check
```

### Docker Configuration

```dockerfile
# Dockerfile
FROM node:18-alpine AS base

# Install dependencies
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --only=production && npm cache clean --force

# Build the application
FROM base AS builder
WORKDIR /app
COPY . .
COPY --from=deps /app/node_modules ./node_modules
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000
ENV PORT 3000

CMD ["node", "server.js"]
```

---

## Quality Assurance

### Code Quality Tools

#### ESLint Rules

- **TypeScript**: Strict typing enforcement
- **Import Organization**: Automatic import sorting
- **Code Style**: Consistent formatting rules
- **Best Practices**: React and Next.js specific rules

#### Prettier Configuration

- **Consistent Formatting**: Automatic code formatting
- **Tailwind Integration**: Class sorting for CSS
- **Multi-file Support**: JS, TS, JSON, MD formatting

#### Husky Integration

```json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged",
      "commit-msg": "commitlint -E HUSKY_GIT_PARAMS"
    }
  }
}
```

### Testing Strategy

#### API Mocking with MSW

```typescript
// src/mocks/handlers.ts
import { http, HttpResponse } from "msw";

export const handlers = [
  // EV Owner endpoints
  http.get("/api/ev-owners", () => {
    return HttpResponse.json({
      data: mockEvOwners,
      pagination: {
        page: 1,
        limit: 10,
        total: 100,
        totalPages: 10,
      },
    });
  }),

  http.post("/api/ev-owners", async ({ request }) => {
    const newEvOwner = await request.json();
    return HttpResponse.json({
      data: { ...newEvOwner, id: nanoid() },
      success: true,
    });
  }),

  // Authentication endpoints
  http.post("/api/auth/login", async ({ request }) => {
    const { email, password } = await request.json();

    if (email === "admin@example.com" && password === "password") {
      return HttpResponse.json({
        data: {
          user: mockUsers.backoffice,
          token: "mock-jwt-token",
        },
      });
    }

    return HttpResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }),
];
```

#### Development vs Production

```typescript
// src/providers/msw-provider.tsx
'use client'

import { useEffect, useState } from 'react'

export function MSWProvider({ children }: { children: React.ReactNode }) {
  const [mswReady, setMswReady] = useState(false)

  useEffect(() => {
    const initMsw = async () => {
      if (process.env.NODE_ENV === 'development') {
        const { worker } = await import('@/mocks/browser')
        await worker.start({
          onUnhandledRequest: 'warn',
        })
      }
      setMswReady(true)
    }

    initMsw()
  }, [])

  if (!mswReady) {
    return <div>Loading...</div>
  }

  return <>{children}</>
}
```

### Performance Monitoring

#### React Query DevTools

```typescript
// src/providers/query-provider.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,    // 5 minutes
      gcTime: 10 * 60 * 1000,      // 10 minutes
      retry: 3,
      refetchOnWindowFocus: false,
    },
  },
})

export function QueryProvider({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
```

#### Network Monitoring

```typescript
// src/lib/network-logger.ts
if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
  // Log all fetch requests
  const originalFetch = window.fetch;

  window.fetch = async (...args) => {
    const [url, options] = args;
    console.log(`🌐 Fetch: ${options?.method || "GET"} ${url}`);

    const start = performance.now();
    const response = await originalFetch(...args);
    const duration = performance.now() - start;

    console.log(`✅ Response: ${response.status} in ${duration.toFixed(2)}ms`);
    return response;
  };
}
```

---

## Best Practices & Conventions

### Component Development

1. **Single Responsibility**: Each component serves one purpose
2. **Composition**: Prefer composition over complex props
3. **TypeScript**: Full type safety for all props and state
4. **Accessibility**: Use Radix UI primitives for screen reader support
5. **Responsive**: Mobile-first design with Tailwind CSS

### State Management

1. **Server State**: Use React Query for all API data
2. **Client State**: Use Context for app-wide state (auth)
3. **Form State**: Use React Hook Form for complex forms
4. **Local State**: Use useState for component-specific state

### Code Organization

1. **Feature-based**: Group related components together
2. **Barrel Exports**: Use index.ts files for clean imports
3. **Type Safety**: Define interfaces for all data structures
4. **Error Boundaries**: Implement proper error handling

### Performance

1. **Code Splitting**: Leverage Next.js automatic code splitting
2. **Image Optimization**: Use Next.js Image component
3. **Bundle Analysis**: Monitor bundle size with webpack-bundle-analyzer
4. **Caching**: Implement proper React Query caching strategies

---

## Security Considerations

### Authentication & Authorization

- **Role-based Access Control**: Enforced at component and route level
- **Server-side Validation**: All auth checks happen on the server
- **Token Management**: Secure cookie-based authentication
- **Permission Gates**: Component-level permission checking

### Data Validation

- **Input Validation**: Zod schemas for all form inputs
- **API Validation**: Server-side validation for all endpoints
- **Type Safety**: TypeScript prevents runtime type errors
- **Sanitization**: Proper data sanitization before API calls

### Network Security

- **HTTPS**: All production traffic over HTTPS
- **CORS**: Proper CORS configuration for API calls
- **CSP**: Content Security Policy headers
- **Rate Limiting**: API rate limiting on backend

---

## Maintenance & Updates

### Dependency Management

- **Regular Updates**: Monthly dependency updates
- **Security Patches**: Immediate security update deployment
- **Breaking Changes**: Careful evaluation of major version updates
- **Audit**: Regular `npm audit` for vulnerability checking

### Code Maintenance

- **Refactoring**: Regular code cleanup and optimization
- **Documentation**: Keep documentation current with changes
- **Testing**: Maintain test coverage for critical paths
- **Performance**: Regular performance monitoring and optimization

### Monitoring

- **Error Tracking**: Implement error tracking (Sentry, Bugsnag)
- **Performance**: Monitor Core Web Vitals
- **User Analytics**: Track user interactions and feature usage
- **API Monitoring**: Monitor API response times and error rates

---

## Conclusion

This frontend project structure represents a modern, scalable approach to building administrative web applications. The combination of Next.js 15, React 19, TypeScript, and carefully selected libraries provides a robust foundation for the EV Charging Station Booking System.

### Key Strengths

- **Type Safety**: Complete TypeScript integration
- **Developer Experience**: Excellent tooling and development workflow
- **Scalability**: Modular architecture supports growth
- **Accessibility**: Built-in accessibility through Radix UI
- **Performance**: Optimized for modern web standards
- **Maintainability**: Clear patterns and conventions

### Future Considerations

- **Testing**: Add comprehensive test suite (Jest, Testing Library)
- **Internationalization**: i18n support for multiple languages
- **Progressive Web App**: PWA features for offline capability
- **Analytics**: User behavior tracking and performance monitoring
- **CI/CD**: Automated deployment pipeline

---

## Comprehensive Naming Conventions

### File and Directory Naming

#### Directories

- **kebab-case**: All directories use lowercase with hyphens
- **Feature-based**: Grouped by business domain (ev-owners, stations, bookings)
- **Clear purpose**: Names clearly indicate the directory's purpose

```
📁 ev-owners/         # EV owner management components
📁 charging-stations/ # Station management (if renamed)
📁 api/auth/         # Authentication API routes
📁 data-visualization/# Charts and analytics
```

#### Files

- **Component files**: `PascalCase.tsx` (e.g., `EVOwnerFormDialog.tsx`)
- **Utility files**: `kebab-case.ts` (e.g., `date-utils.ts`, `form-helpers.ts`)
- **Page files**: `page.tsx` (Next.js App Router convention)
- **Layout files**: `layout.tsx` (Next.js App Router convention)
- **API routes**: `route.ts` (Next.js App Router convention)
- **Type files**: `kebab-case.ts` or descriptive names (e.g., `ev-owner-types.ts`)
- **Constant files**: `kebab-case.ts` with descriptive names (e.g., `api-endpoints.ts`)

### Code Naming Conventions

#### Variables and Functions

```typescript
// Variables: camelCase
const userName = "john.doe";
const isAuthenticated = true;
const evOwnersData = [];

// Functions: camelCase with descriptive verbs
function validateEmailAddress(email: string): boolean;
function formatPhoneNumber(phone: string): string;
function calculateBookingDuration(start: Date, end: Date): number;

// Event handlers: on/handle prefix
const onSubmit = () => {};
const handleFormSubmit = () => {};
const onUserLogin = () => {};
```

#### Components and Classes

```typescript
// Components: PascalCase
export function EVOwnerFormDialog() {}
export function StationScheduleManager() {}
export function BookingConfirmationModal() {}

// Interfaces: PascalCase with descriptive names
interface User {}
interface EVOwnerFormData {}
interface ChargingStationDetails {}
```

#### Constants and Enums

```typescript
// Constants: SCREAMING_SNAKE_CASE
const API_BASE_URL = "https://api.example.com";
const MAX_BOOKING_DAYS = 7;
const MIN_BOOKING_HOURS = 12;

// Enums: PascalCase with descriptive values
enum UserRole {
  BACKOFFICE = "backoffice",
  STATION_OPERATOR = "station_operator",
  EV_OWNER = "ev_owner",
}
```

---

## Import/Export Organization

### Import Order Standards

ESLint configuration enforces this import order:

```typescript
// 1. External libraries (React, Next.js, third-party)
import React, { useState, useEffect } from "react";
import { NextPage } from "next";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

// 2. Internal libraries (@/lib, @/types, @/hooks, etc.)
import { Button, Dialog, Form } from "@/components/ui";
import { UserRole, BookingStatus } from "@/types/enums";
import { useAuth, useEvOwners } from "@/hooks";

// 3. Relative imports (same directory, parent directories)
import { LocalComponent } from "./local-component";
import { ParentComponent } from "../parent-component";
```

### Barrel Export Patterns

Each major directory includes an `index.ts` file for clean imports:

```typescript
// src/components/index.ts
export * from "./auth";
export * from "./bookings";
export * from "./charts";
export * from "./ev-owners";
export * from "./forms";
export * from "./layout";
export * from "./stations";
export * from "./ui";
```

---

## Business Logic Integration

### Domain-Driven Design Patterns

#### Business Rules Implementation

```typescript
// src/lib/business-rules/booking-rules.ts
export class BookingRules {
  static readonly MAX_ADVANCE_DAYS = 7;
  static readonly MIN_MODIFICATION_HOURS = 12;

  static canCreateBooking(
    requestedDate: Date,
    currentDate: Date = new Date()
  ): { allowed: boolean; reason?: string } {
    const daysDifference = differenceInDays(requestedDate, currentDate);

    if (daysDifference < 0) {
      return { allowed: false, reason: "Cannot book slots in the past" };
    }

    if (daysDifference > this.MAX_ADVANCE_DAYS) {
      return {
        allowed: false,
        reason: `Cannot book more than ${this.MAX_ADVANCE_DAYS} days in advance`,
      };
    }

    return { allowed: true };
  }

  static canModifyBooking(
    booking: Booking,
    currentDate: Date = new Date()
  ): { allowed: boolean; reason?: string } {
    const hoursUntilSlot = differenceInHours(
      booking.slotStartTime,
      currentDate
    );

    if (hoursUntilSlot < this.MIN_MODIFICATION_HOURS) {
      return {
        allowed: false,
        reason: `Modifications require at least ${this.MIN_MODIFICATION_HOURS} hours notice`,
      };
    }

    return { allowed: true };
  }
}
```

This comprehensive project structure provides a solid foundation for the EV Charging Station Management System, with clear separation of concerns, maintainable code organization, scalable architectural patterns, and detailed implementation guidelines for consistent development practices.
