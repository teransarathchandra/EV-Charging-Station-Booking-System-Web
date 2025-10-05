# EV Charging Station System - Project Structure

This document outlines the comprehensive folder structure and conventions used in the EV Charging Station Management System, which consists of a .NET backend API and Next.js frontend application.

## System Overview

The EV Charging Station Booking System is designed as a comprehensive solution for managing electric vehicle charging infrastructure. The system supports multiple user types with role-based access control and provides both web and mobile interfaces for different use cases.

### System Components

```
EV Charging Station Ecosystem
├── Backend API (.NET 8 Clean Architecture)
├── Web Application (Next.js 15 + React 19)
├── Mobile Application (Android - Separate Repository)
└── Database (NoSQL - MongoDB/CosmosDB)
```

### User Personas & Access Patterns

1. **Backoffice Staff (Web Only)**
   - Complete system administration
   - User management (create/manage Backoffice & Station Operators)
   - EV Owner lifecycle management
   - Station management & configuration
   - Booking oversight & analytics
   - System settings & configurations

2. **Station Operators (Web + Mobile)**
   - Station-specific operations
   - Real-time slot availability management
   - Booking verification via QR codes
   - Station status monitoring
   - Limited to assigned stations

3. **EV Owners (Mobile Only)**
   - Self-service account management
   - Station discovery & booking
   - Booking modification/cancellation
   - Payment processing
   - Charging history & receipts

## Root Directory Structure

```
.
├── docs/                   # Project documentation
│   ├── api/               # API documentation
│   ├── architecture/      # System architecture docs
│   ├── integration/       # Integration guides
│   └── user-guides/       # User documentation
├── ev-backend/            # .NET 8 Web API backend
├── ev-web/                # Next.js 15 frontend application
├── mobile-app/            # Android mobile app (separate repo)
└── infrastructure/        # Infrastructure as Code
    ├── docker/            # Container configurations
    ├── kubernetes/        # K8s deployment manifests
    └── terraform/         # Cloud infrastructure
```

## Backend Structure (`ev-backend/`)

The backend follows Clean Architecture principles with clear separation of concerns:

```
ev-backend/
├── EV-Backend.sln         # Visual Studio solution file
├── docker-compose.yml     # Container orchestration
├── README.md              # Backend documentation
├── src/                   # Source code
│   ├── Domain/            # Domain entities and business rules
│   │   ├── Bookings/      # Booking domain models
│   │   ├── ChargingStations/ # Charging station domain models
│   │   ├── EVOwners/      # EV owner domain models
│   │   ├── Users/         # User domain models
│   │   ├── UserRoles/     # User role domain models
│   │   └── Todos/         # Todo domain models
│   ├── Application/       # Application layer (use cases)
│   │   ├── Abstractions/ # Application interfaces
│   │   ├── Auth/         # Authentication use cases
│   │   ├── Bookings/     # Booking use cases
│   │   ├── ChargingStations/ # Station management use cases
│   │   ├── Dashboard/    # Dashboard analytics use cases
│   │   ├── EVOwners/     # EV owner management use cases
│   │   ├── Users/        # User management use cases
│   │   ├── Todos/        # Todo management use cases
│   │   └── DependencyInjection.cs # Application services registration
│   ├── Infrastructure/   # Infrastructure layer
│   │   ├── Authentication/ # Auth implementation
│   │   ├── Authorization/ # Authorization policies
│   │   ├── Database/     # Data access and persistence
│   │   ├── DomainEvents/ # Domain event handling
│   │   ├── Services/     # External service integrations
│   │   ├── Time/         # Time provider services
│   │   ├── EVOwners/     # EV owner data services
│   │   ├── Todos/        # Todo data services
│   │   ├── Users/        # User data services
│   │   └── DependencyInjection.cs # Infrastructure services registration
│   ├── SharedKernel/     # Shared domain primitives
│   │   ├── Entity.cs     # Base entity class
│   │   ├── Result.cs     # Result pattern implementation
│   │   ├── Error.cs      # Error handling primitives
│   │   ├── ErrorType.cs  # Error type enumeration
│   │   ├── IDomainEvent.cs # Domain event interface
│   │   └── ValidationError.cs # Validation error handling
│   └── Web.Api/          # API presentation layer
│       ├── Endpoints/    # Minimal API endpoints
│       │   ├── Auth/     # Authentication endpoints
│       │   ├── Bookings/ # Booking management endpoints
│       │   ├── ChargingStations/ # Station management endpoints
│       │   ├── Dashboard/ # Analytics endpoints
│       │   ├── EVOwners/ # EV owner endpoints
│       │   ├── Users/    # User management endpoints
│       │   ├── Todos/    # Todo endpoints
│       │   ├── IEndpoint.cs # Endpoint interface
│       │   └── Tags.cs   # OpenAPI tags
│       ├── Extensions/   # Extension methods
│       ├── Infrastructure/ # API-specific infrastructure
│       ├── Middleware/   # Custom middleware
│       ├── Properties/   # Assembly properties
│       ├── Program.cs    # Application entry point
│       ├── appsettings.json # Configuration
│       └── Dockerfile    # Container configuration
└── tests/                # Test projects
    ├── ArchitectureTests/ # Architecture validation tests
    └── SecurityTests/    # Security validation tests
```

## Frontend Structure (`ev-web/`)

The frontend is built with Next.js 15.5.3 with React 19.1.0 using the App Router and modern React patterns:

```
ev-web/
├── package.json                # Dependencies and scripts (24 prod + 17 dev deps)
├── next.config.ts             # Next.js configuration with Turbopack
├── tsconfig.json              # TypeScript strict configuration
├── tailwind.config.ts         # Tailwind CSS v4 configuration
├── postcss.config.mjs         # PostCSS configuration
├── eslint.config.mjs          # ESLint v9 configuration
├── commitlint.config.js       # Conventional commits configuration
├── components.json            # shadcn/ui configuration
├── README.md                  # Frontend documentation
├── Dockerfile                 # Container configuration
├── public/                    # Static assets
│   ├── mockServiceWorker.js   # MSW service worker v2.11.3
│   └── *.svg                  # Icon assets and branding
├── reports/                   # Build and test reports
├── docker/                    # Development containers
│   ├── fluentd/conf/         # Logging configuration
│   └── monitoring/           # Monitoring stack
└── src/                       # Source code
    ├── middleware.ts              # Next.js middleware for auth/routing
    ├── app/                       # Next.js App Router pages and layouts
    │   ├── (auth)/               # Authentication route group
    │   │   ├── layout.tsx        # Auth-specific layout
    │   │   ├── login/page.tsx    # Login page with form validation
    │   │   ├── register/page.tsx # Registration page
    │   │   └── forgot-password/page.tsx # Password recovery
    │   ├── (dashboard)/          # Protected dashboard routes
    │   │   ├── layout.tsx        # Dashboard layout with sidebar/navigation
    │   │   ├── dashboard/page.tsx # Main dashboard with analytics
    │   │   ├── bookings/         # Booking management pages
    │   │   │   ├── page.tsx      # Booking list with filters
    │   │   │   └── [id]/page.tsx # Booking detail view
    │   │   ├── owners/           # EV owner management
    │   │   │   ├── page.tsx      # EV owners list with CRUD operations
    │   │   │   └── [id]/page.tsx # EV owner profile details
    │   │   ├── stations/         # Station management
    │   │   │   ├── page.tsx      # Stations list and controls
    │   │   │   └── [id]/page.tsx # Station details and slot management
    │   │   ├── profile/page.tsx  # User profile management
    │   │   └── settings/page.tsx # System settings (Backoffice only)
    │   ├── api/                  # Server-side API routes
    │   │   ├── auth/             # Authentication endpoints
    │   │   │   ├── login/route.ts # POST /api/auth/login
    │   │   │   └── logout/route.ts # POST /api/auth/logout
    │   │   └── stations/         # Station-related API endpoints
    │   ├── unauthorized/page.tsx # Access denied page
    │   ├── layout.tsx            # Root layout with providers
    │   ├── loading.tsx           # Global loading component
    │   ├── page.tsx              # Landing/redirect page
    │   ├── globals.css           # Global styles with CSS variables
    │   └── favicon.ico           # Site icon
    ├── components/               # Reusable UI components
    │   ├── index.ts             # Central component exports
    │   ├── theme-provider.tsx   # Theme context provider (light/dark)
    │   ├── theme-toggle.tsx     # Theme switching component
    │   ├── data-layer-test.tsx  # Development data testing component
    │   ├── auth/                # Authentication components
    │   │   ├── index.ts         # Auth component exports
    │   │   ├── permission-gate.tsx # Role-based access control
    │   │   └── unauthorized-access.tsx # Access denied UI
    │   ├── bookings/            # Booking-specific components
    │   │   ├── index.ts         # Booking component exports
    │   │   └── booking-form-dialog.tsx # Create/edit booking modal
    │   ├── charts/              # Chart and visualization components
    │   │   └── overview-performance-chart.tsx # Dashboard analytics charts
    │   ├── debug/               # Development debugging components
    │   │   └── index.ts         # Debug component exports
    │   ├── ev-owners/           # EV owner management components
    │   │   ├── index.ts         # EV owner component exports
    │   │   └── ev-owner-form-dialog.tsx # Create/edit EV owner modal
    │   ├── forms/               # Form-related components
    │   │   ├── index.ts         # Form component exports
    │   │   ├── login-form.tsx   # Login form with validation
    │   │   └── register-form.tsx # Registration form
    │   ├── layout/              # Layout components (navbar, sidebar)
    │   │   ├── index.ts         # Layout component exports
    │   │   ├── app-navigation.tsx # Main navigation sidebar
    │   │   ├── page-header.tsx  # Page titles and actions
    │   │   ├── page-loading.tsx # Loading states
    │   │   ├── route-transition.tsx # Route change animations
    │   │   └── user-menu.tsx    # User dropdown menu
    │   ├── stations/            # Station management components
    │   │   ├── index.ts         # Station component exports
    │   │   ├── station-form-dialog.tsx # Create/edit station modal
    │   │   └── station-schedule-dialog.tsx # Station schedule management
    │   └── ui/                  # shadcn/ui base components
    │   │   ├── badge.tsx        # Status badges with variants
    │   │   ├── button.tsx       # Primary button component with variants
    │   │   ├── calendar.tsx     # Date picker calendar
    │   │   ├── card.tsx         # Container component with shadowing
    │   │   ├── checkbox.tsx     # Checkbox input with label
    │   │   ├── data-table.tsx   # Data table with sorting/filtering
    │   │   ├── data-table-filters.tsx # Table filter components
    │   │   ├── data-table-pagination.tsx # Table pagination controls
    │   │   ├── date-time-picker.tsx # Combined date/time picker
    │   │   ├── dialog.tsx       # Modal dialogs
    │   │   ├── dropdown-menu.tsx # Dropdown menu components
    │   │   ├── form.tsx         # Form wrapper with validation
    │   │   ├── input.tsx        # Form inputs with validation states
    │   │   ├── label.tsx        # Form labels
    │   │   ├── popover.tsx      # Popover component
    │   │   ├── select.tsx       # Select dropdowns
    │   │   ├── sheet.tsx        # Slide-out panel component
    │   │   ├── skeleton.tsx     # Loading skeleton placeholders
    │   │   ├── sonner.tsx       # Toast notifications with Sonner
    │   │   ├── states.tsx       # Loading/error state components
    │   │   ├── switch.tsx       # Toggle switch component
    │   │   ├── table.tsx        # Basic table component
    │   │   ├── tabs.tsx         # Tab navigation component
    │   │   ├── textarea.tsx     # Multi-line text input
    │   │   ├── typography.tsx   # Text typography components
    │   │   └── index.ts         # UI component exports
    ├── contexts/                 # React context providers
    │   └── auth-context.tsx     # Authentication context and state
    ├── hooks/                   # Custom React hooks
    │   ├── index.ts             # Hook exports
    │   ├── use-auth.ts          # Authentication hook with user state
    │   ├── use-bookings.ts      # Booking management hook with React Query
    │   ├── use-data-table.ts    # Data table functionality (sorting, filtering)
    │   ├── use-ev-owners.ts     # EV owner management hook with CRUD operations
    │   ├── use-form.ts          # Form utilities hook with validation
    │   ├── use-stations.ts      # Station management hook with real-time updates
    │   └── use-toast.ts         # Toast notification hook with Sonner integration
    ├── lib/                     # Utility libraries and configurations
    │   ├── index.ts             # Library exports
    │   ├── auth-server.ts       # Server-side auth utilities
    │   ├── config.ts            # Application configuration
    │   ├── form-utils.ts        # Form utility functions
    │   ├── network-logger.ts    # Network request logging
    │   ├── network-monitor.ts   # Network monitoring utilities
    │   ├── permissions.ts       # Permission checking utilities
    │   ├── react-query-monitoring.ts # React Query dev monitoring
    │   ├── request-context-utils.ts # Request context management
    │   ├── api/                 # API client and configurations
    │   │   ├── backend.ts       # Backend API client with Axios
    │   │   ├── client.ts        # HTTP client configuration
    │   │   ├── config.ts        # API configuration and endpoints
    │   │   ├── frontend.ts      # Frontend API utilities
    │   │   ├── types.ts         # API type definitions
    │   │   └── index.ts         # API exports
    │   ├── utils/               # General utility functions
    │   │   ├── date.ts          # Date/time utilities with date-fns
    │   │   ├── format.ts        # Data formatting utilities
    │   │   ├── constants.ts     # Shared constants
    │   │   └── index.ts         # Utility exports
    │   └── validations/         # Zod validation schemas
    │       ├── auth.ts          # Authentication validation schemas
    │       ├── booking.ts       # Booking validation schemas
    │       ├── ev-owner.ts      # EV owner validation schemas
    │       ├── station.ts       # Station validation schemas
    │       └── index.ts         # Validation exports
    ├── mocks/                    # Mock data for development/testing
    │   ├── browser.ts           # MSW browser setup and configuration
    │   └── handlers.ts          # API mock handlers for development
    ├── providers/               # React providers (Auth, Theme, Query)
    │   ├── msw-provider.tsx     # MSW provider for development mode
    │   └── query-provider.tsx   # React Query provider with dev tools
    ├── stores/                  # State management (Zustand stores)
    │   └── index.ts             # Store exports (for global client state)
    ├── styles/                  # Additional stylesheets
    │   └── theme.css            # Extended theme customizations
    ├── types/                   # TypeScript type definitions
    │   ├── index.ts             # Core application types export
    │   ├── auth.ts              # Authentication types
    │   ├── booking.ts           # Booking-related types
    │   ├── enums.ts             # Application enumerations (UserRole, BookingStatus, etc.)
    │   ├── ev-owner.ts          # EV owner types
    │   ├── network-monitoring.ts # Network monitoring types
    │   ├── station.ts           # Charging station types
    │   └── table.ts             # Data table types
    └── constants/               # Application constants and configurations
        └── index.ts             # Routes, labels, business rules export
```

## Business Logic & Domain Rules

### Core Domain Entities

The system manages the following core business entities with specific rules and constraints:

#### 1. **Users & Authentication**

- **Backoffice Users**: Full system administration capabilities
- **Station Operators**: Limited to assigned station operations
- **User Status Lifecycle**: Active → Inactive → Suspended → Reactivated
- **Authentication**: JWT-based with role-based access control (RBAC)

#### 2. **EV Owners (End Users)**

- **Primary Key**: NIC (Sri Lankan National Identity Card) validation
- **Status Lifecycle**: Active → Inactive → Deactivated → Reactivated
- **Self-Service**: Profile management with restricted admin functions
- **Validation Rules**:
  - Email uniqueness across the system
  - Phone number format validation (Sri Lankan standards)
  - NIC format validation (old and new formats)

#### 3. **Charging Stations**

- **Types**: AC (Slow Charging) / DC (Fast Charging) classifications
- **Location Services**: GPS coordinates with radius-based search
- **Slot Management**: Multiple charging slots per station
- **Availability**: Real-time slot status management
- **Schedule System**: Time-based operational schedules
- **Operator Assignment**: Station assignment to operators with geographical restrictions

#### 4. **Bookings/Reservations**

- **Time Constraints**:
  - Maximum 7-day advance booking window from current date
  - Minimum 12-hour notice for modifications/cancellations
- **Status Workflow**: Pending → Confirmed → Active → Completed/Cancelled
- **Conflict Prevention**: No overlapping bookings for same station slot
- **QR Code Generation**: Mobile app integration for booking verification
- **Grace Period**: Automatic booking expiration handling

### Business Rules & Constraints

#### Booking System Rules

1. **Advance Booking Limit**: Users can only book slots up to 7 days in advance
2. **Modification Window**: Changes to bookings require minimum 12 hours notice
3. **Slot Conflicts**: System prevents double-booking of station slots
4. **Booking Expiration**: Automatic cancellation after grace period expires
5. **Payment Integration**: External payment gateway integration (future)
6. **QR Code Workflow**: Generated upon confirmation for mobile verification

#### Station Management Rules

1. **Deactivation Restrictions**: Stations cannot be deactivated if active bookings exist
2. **Operator Permissions**: Only assigned operators can update slot availability
3. **Schedule Validation**: Changes must not conflict with existing bookings
4. **Geographic Restrictions**: Operators limited to geographically assigned stations
5. **Real-time Updates**: Slot availability updates require immediate propagation

#### User Access Control Rules

1. **Backoffice Access**: Complete CRUD operations on all entities
2. **Station Operator Access**: Limited to assigned station(s) operations only
3. **EV Owner Access**: Self-service profile management and booking operations
4. **Role Transitions**: Strict validation for role changes and permissions
5. **Session Management**: JWT token expiration and refresh patterns

#### Data Integrity & Validation Rules

1. **NIC Validation**: Sri Lankan National Identity Card format validation
2. **Email Uniqueness**: Enforced across all user types in the system
3. **Phone Number Validation**: Sri Lankan phone number format compliance
4. **GPS Coordinates**: Valid latitude/longitude ranges for station locations
5. **Time Slot Validation**: Prevent invalid time ranges and conflicts
6. **Status Transitions**: Validate business rule compliance for status changes

### Workflow Processes

#### EV Owner Lifecycle Management

```
Registration → NIC Validation → Email Verification → Active Status
     ↓
Profile Updates → Data Validation → Status Confirmation
     ↓
Deactivation → Booking Cancellation → Account Suspension → Data Retention
     ↓
Reactivation → Validation Checks → Status Restoration → Access Restoration
```

#### Booking Management Workflow

```
Slot Discovery → Availability Check → Time Validation → Booking Creation
     ↓
Payment Processing → Confirmation → QR Code Generation → Mobile Notification
     ↓
Modification Request → Time Validation → Update Confirmation → Notification
     ↓
Check-in/Check-out → Usage Verification → Billing → History Update
```

#### Station Operations Workflow

```
Station Registration → Location Validation → Slot Configuration → Operator Assignment
     ↓
Schedule Management → Booking Conflict Check → Availability Update → Notification
     ↓
Maintenance Mode → Active Booking Check → Graceful Shutdown → Status Update
     ↓
Deactivation Request → Active Booking Validation → Operator Notification → Status Change
```

#### Real-time Data Synchronization

```
Mobile App Actions → API Updates → Database Changes → Web App Refresh
     ↓
Operator Updates → Real-time Propagation → Mobile Notifications → Booking Adjustments
```

## Architecture Overview

### Backend Architecture (.NET Clean Architecture)

The backend follows the Clean Architecture pattern with clear separation of concerns and SOLID principles:

**Architecture Layers:**

- **Domain Layer**: Contains business entities, value objects, domain services, and business rules
- **Application Layer**: Contains use cases, application services, command/query handlers (CQRS)
- **Infrastructure Layer**: Contains data access, external services, authentication, and cross-cutting concerns
- **Web.Api Layer**: Contains API endpoints, middleware, dependency injection, and presentation logic
- **SharedKernel**: Contains common primitives, result patterns, and domain events shared across domains

**Key Patterns:**

- **Clean Architecture**: Dependency inversion with business logic independence
- **CQRS**: Command Query Responsibility Segregation for complex operations
- **Domain Events**: Decoupled domain event handling for side effects
- **Result Pattern**: Explicit error handling without exceptions for business logic
- **Minimal APIs**: Lightweight, performance-focused endpoint definitions
- **Dependency Injection**: IoC container for loose coupling and testability

### Frontend Architecture (Next.js + React)

The frontend uses modern React patterns with Next.js App Router and TypeScript:

**Architecture Patterns:**

- **App Router**: File-based routing with layouts, loading states, and error boundaries
- **Component Architecture**: Atomic design principles with reusable UI components
- **Server State Management**: React Query v5.90.2 for API data caching and synchronization
- **Client State Management**: React Context for authentication, Zustand for global state (when needed)
- **Form Management**: React Hook Form v7.63.0 with Zod v4.1.11 validation schemas
- **Type Safety**: Full TypeScript coverage with strict mode and path aliases
- **Styling System**: Tailwind CSS v4 with shadcn/ui component library built on Radix UI

**Modern React Features:**

- **React 19.1.0**: Latest features including automatic batching and concurrent features
- **Suspense Boundaries**: Loading states and error handling
- **Server Components**: When applicable for performance optimization
- **Client Components**: Interactive components with proper hydration

**Performance Optimization:**

- **Code Splitting**: Route-based and component-based lazy loading
- **Image Optimization**: Next.js Image component with automatic optimization
- **Bundle Analysis**: Turbopack for faster builds and hot module replacement
- **Caching Strategy**: Efficient API response caching with React Query

## Key Architectural Decisions

### Backend Patterns

1. **Clean Architecture**: Clear separation between business logic and infrastructure
2. **CQRS**: Command Query Responsibility Segregation for complex operations
3. **Domain Events**: Decoupled domain event handling
4. **Result Pattern**: Explicit error handling without exceptions
5. **Minimal APIs**: Lightweight endpoint definitions
6. **Dependency Injection**: IoC container for loose coupling

### Frontend Patterns

1. **Feature-Based Organization**: Components organized by business domain
2. **Custom Hooks**: Reusable business logic encapsulation
3. **Compound Components**: Complex UI component patterns
4. **Error Boundaries**: Graceful error handling at component level
5. **Loading States**: Consistent loading and error state management
6. **Form Management**: React Hook Form with Zod validation

## Domain Models

The system manages the following core domains:

### Users & Authentication

- **Users**: System users with role-based permissions
- **UserRoles**: Admin, Station Owner, EV Owner roles
- **Auth**: JWT-based authentication with refresh tokens

### EV Owners

- **EVOwners**: Electric vehicle owners who book stations
- **Profiles**: Extended user information for EV owners

### Charging Stations

- **ChargingStations**: Physical charging locations
- **Station Management**: Availability, pricing, capabilities
- **Location Services**: Geographic information and routing

### Bookings

- **Bookings**: Reservation system for charging sessions
- **Scheduling**: Time-based booking management
- **Payment Integration**: Transaction handling

### Analytics & Reporting

- **Dashboard**: Usage statistics and business metrics
- **Reports**: Historical data and trend analysis

## API Architecture

### Backend API Structure

```
/api/v1/
├── auth/                  # Authentication endpoints
│   ├── POST /login        # User login
│   ├── POST /refresh      # Token refresh
│   └── POST /logout       # User logout
├── users/                 # User management
│   ├── GET /users         # List users
│   ├── POST /users        # Create user
│   ├── GET /users/{id}    # Get user details
│   └── PUT /users/{id}    # Update user
├── ev-owners/             # EV owner management
│   ├── GET /ev-owners     # List EV owners
│   ├── POST /ev-owners    # Create EV owner
│   └── GET /ev-owners/{id} # Get EV owner details
├── stations/              # Charging station management
│   ├── GET /stations      # List stations
│   ├── POST /stations     # Create station
│   ├── GET /stations/{id} # Get station details
│   └── PUT /stations/{id} # Update station
├── bookings/              # Booking management
│   ├── GET /bookings      # List bookings
│   ├── POST /bookings     # Create booking
│   ├── GET /bookings/{id} # Get booking details
│   └── PUT /bookings/{id} # Update booking
└── dashboard/             # Analytics endpoints
    ├── GET /stats         # System statistics
    └── GET /reports       # Generate reports
```

### Frontend API Integration

The frontend uses a layered API approach:

1. **API Client Layer**: HTTP client configuration with interceptors
2. **Service Layer**: Domain-specific API service functions
3. **Hook Layer**: React hooks for data fetching and mutations
4. **Component Layer**: UI components that consume data hooks

## Data Flow Architecture

### Backend Data Flow

```
HTTP Request → Endpoint → Application Service → Domain Service → Repository → Database
                ↓
HTTP Response ← Result/Error ← Domain Events ← Entity Changes ← Data Access
```

### Frontend Data Flow

```
User Interaction → Component → Hook → API Service → Backend API
        ↓
UI Update ← State Update ← React Query ← HTTP Response ← API Response
```

## Security Architecture

### Backend Security

- **JWT Authentication**: Stateless token-based auth
- **Role-Based Authorization**: Granular permission system
- **Input Validation**: Request validation at API boundary
- **Error Handling**: Consistent error responses without information leakage
- **CORS Configuration**: Controlled cross-origin resource sharing

### Frontend Security

- **Client-Side Route Protection**: Auth-based navigation guards
- **Token Management**: Secure token storage and refresh
- **Permission-Based UI**: Conditional rendering based on user roles
- **Input Sanitization**: XSS protection for user inputs
- **HTTPS Enforcement**: Secure communication protocols

## Development Workflow

### Backend Development

1. **Domain First**: Start with domain entities and business rules
2. **Use Cases**: Implement application services for business operations
3. **Infrastructure**: Add data access and external service integrations
4. **API Endpoints**: Create minimal API endpoints with proper validation
5. **Testing**: Unit tests for domain logic, integration tests for APIs

### Frontend Development

1. **Types First**: Define TypeScript types for new features
2. **API Integration**: Create API service functions and hooks
3. **UI Components**: Build reusable components with proper props
4. **Page Integration**: Compose components into feature pages
5. **State Management**: Add global state only when necessary

### Coding Standards

#### Backend (.NET)

- **C# Naming**: PascalCase for classes, methods, and properties
- **File Organization**: One class per file, matching namespace structure
- **Async/Await**: All I/O operations must be asynchronous
- **Error Handling**: Use Result pattern, avoid throwing exceptions for business logic
- **Dependency Injection**: Constructor injection for all dependencies
- **Code Documentation**: XML comments for public APIs

#### Frontend (TypeScript/React)

- **Naming Conventions**:
  - **Folders**: `kebab-case` (e.g., `charging-stations/`)
  - **Components**: `PascalCase.tsx` (e.g., `ChargingStationForm.tsx`)
  - **Utilities**: `kebab-case.ts` (e.g., `date-utils.ts`)
  - **Types**: `kebab-case.ts` or descriptive names (e.g., `station-types.ts`)
  - **Constants**: `SCREAMING_SNAKE_CASE` for values, `kebab-case.ts` for files

#### Code Conventions

- **Components**: `PascalCase`
- **Functions**: `camelCase`
- **Variables**: `camelCase`
- **Constants**: `SCREAMING_SNAKE_CASE`
- **Types/Interfaces**: `PascalCase`
- **Enums**: `PascalCase`

## Import/Export Patterns

### Barrel Exports

Each major directory includes an `index.ts` file that exports all public APIs:

```typescript
// src/components/index.ts
export * from "./auth";
export * from "./bookings";
export * from "./ev-owners";
export * from "./forms";
export * from "./layout";
export * from "./stations";
export * from "./ui";
```

### Import Order (enforced by ESLint)

1. External libraries (React, Next.js, etc.)
2. Internal libraries (`@/lib`, `@/types`, etc.)
3. Relative imports (`./`, `../`)

Example:

```typescript
import React from "react";
import { NextPage } from "next";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui";
import { UserRole } from "@/types";
import { useAuth } from "@/hooks";

import { LocalComponent } from "./local-component";
```

## Component Organization

### UI Components (`src/components/ui/`)

- Basic, reusable UI elements (buttons, inputs, cards, etc.)
- Primarily from shadcn/ui library
- Styled with Tailwind CSS
- No business logic
- Fully typed with TypeScript
- Accessible by default

### Feature Components

Each domain has its own component directory:

- **Auth Components** (`src/components/auth/`): Login forms, registration, password reset
- **Booking Components** (`src/components/bookings/`): Booking forms, booking lists, booking details
- **EV Owner Components** (`src/components/ev-owners/`): Owner profiles, owner management
- **Station Components** (`src/components/stations/`): Station lists, station forms, station details
- **Chart Components** (`src/components/charts/`): Data visualization components

### Layout Components (`src/components/layout/`)

- Page layout structures
- Navigation components (navbar, sidebar, breadcrumbs)
- Headers, footers, and page wrappers
- Route-specific layouts

## Type Organization

### Domain Types

Types are organized by business domain:

```typescript
// src/types/auth.ts
export interface User {
  id: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// src/types/station.ts
export interface ChargingStation {
  id: string;
  name: string;
  location: Location;
  status: StationStatus;
  connectorTypes: ConnectorType[];
}
```

### Shared Types (`src/types/index.ts`)

- Common utility types
- API response interfaces
- Pagination and filtering types
- Error handling types

## State Management Strategy

### Local State (React useState)

- Component-specific state
- Form inputs and validation
- UI state (modals, toggles, etc.)

### Server State (React Query)

- API data fetching and caching
- Background refetching
- Optimistic updates
- Error handling and retries

### Global State (Zustand)

- Authentication state
- User preferences
- Cross-component shared state
- Theme and localization

### Form State (React Hook Form)

- Form validation with Zod
- Complex form logic
- Dynamic form fields
- File uploads

## Testing Strategy

### Backend Testing

```
tests/
├── Unit/                  # Domain and application logic tests
│   ├── Domain/           # Entity and domain service tests
│   └── Application/      # Use case and service tests
├── Integration/          # API endpoint tests
│   └── Controllers/      # Full request/response testing
├── Architecture/         # Architecture compliance tests
└── Security/            # Security vulnerability tests
```

### Frontend Testing

```
src/
├── components/
│   ├── __tests__/        # Component tests
│   └── component.test.tsx # Co-located component tests
├── hooks/
│   └── __tests__/        # Custom hook tests
├── lib/
│   └── __tests__/        # Utility function tests
└── e2e/                 # End-to-end tests
    ├── auth.e2e.ts      # Authentication flows
    ├── booking.e2e.ts   # Booking workflows
    └── station.e2e.ts   # Station management
```

### Test Naming Conventions

- **Unit tests**: `component-name.test.tsx`
- **Integration tests**: `feature-name.integration.test.tsx`
- **E2E tests**: `user-journey.e2e.test.tsx`

## Build and Deployment

### Backend Build Pipeline

1. **Restore**: `dotnet restore`
2. **Build**: `dotnet build --configuration Release`
3. **Test**: `dotnet test --configuration Release`
4. **Publish**: `dotnet publish --configuration Release`
5. **Docker**: Multi-stage Dockerfile for containerization

### Frontend Build Pipeline

1. **Install**: `npm ci`
2. **Type Check**: `npm run type-check`
3. **Lint**: `npm run lint`
4. **Test**: `npm run test`
5. **Build**: `npm run build`
6. **Export**: Static site generation for deployment

### Environment Configuration

#### Backend (`appsettings.json`)

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "..."
  },
  "Jwt": {
    "SecretKey": "...",
    "Issuer": "...",
    "Audience": "..."
  },
  "Cors": {
    "AllowedOrigins": ["http://localhost:3000"]
  }
}
```

#### Frontend (`.env.local`)

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Performance Optimization

### Backend Optimization

- **Database Indexing**: Optimized queries with proper indexes
- **Caching**: Redis caching for frequently accessed data
- **Response Compression**: Gzip compression for API responses
- **Connection Pooling**: Efficient database connection management

### Frontend Optimization

- **Code Splitting**: Route-based and component-based lazy loading
- **Image Optimization**: Next.js Image component with automatic optimization
- **Bundle Analysis**: Regular bundle size monitoring and optimization
- **Caching Strategy**: Efficient API response caching with React Query

## Monitoring and Logging

### Backend Monitoring

- **Structured Logging**: Serilog with structured JSON logging
- **Application Metrics**: Performance counters and custom metrics
- **Health Checks**: Built-in health check endpoints
- **Error Tracking**: Centralized error logging and alerting

### Frontend Monitoring

- **Error Boundaries**: React error boundaries for graceful error handling
- **Client-Side Logging**: Console logging in development, remote logging in production
- **Performance Monitoring**: Core Web Vitals tracking
- **User Analytics**: Privacy-compliant usage analytics

## Future Considerations

### Scalability Improvements

As the application grows, consider these architectural enhancements:

#### Backend Scaling

- **Microservices**: Split monolith into domain-specific services
- **Message Queue**: Asynchronous processing with service bus
- **Database Sharding**: Horizontal database scaling
- **API Gateway**: Centralized routing and cross-cutting concerns

#### Frontend Scaling

- **Micro-Frontends**: Split large frontend into smaller, independent applications
- **Feature-Based Organization**: Restructure components by business domains

```
src/
├── features/
│   ├── authentication/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── api/
│   │   ├── types/
│   │   └── pages/
│   ├── ev-owners/
│   ├── charging-stations/
│   └── bookings/
└── shared/
    ├── components/
    ├── utils/
    ├── types/
    └── hooks/
```

### Technology Upgrades

- **Backend**: Consider upgrading to .NET 9+ when stable
- **Frontend**: Next.js 15+ with React 19 features
- **Database**: PostgreSQL with advanced indexing strategies
- **DevOps**: Kubernetes orchestration for container management

This comprehensive project structure provides a solid foundation for the EV Charging Station Management System, with clear separation of concerns, maintainable code organization, and scalable architectural patterns.
