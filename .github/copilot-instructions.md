# EV Charging Station Booking System - Web Application

## System Architecture

This is a **frontend-only web application** that serves as the administrative interface for an EV Charging Station Booking System. The app communicates exclusively with a separate C# Web API backend - all business logic is handled server-side (FAT Service pattern).

**Target Users:**

- **Backoffice Staff**: Full system administration with complete CRUD access
- **Station Operators**: Limited web access + mobile app capabilities for station operations

## Tech Stack & Development

**Framework:** Next.js 15.5.3 with React 19.1.0 using App Router (`src/app/` structure)
**Styling:** Tailwind CSS v4 with PostCSS (`@import "tailwindcss"` in `globals.css`)
**Build Tool:** Turbopack enabled (`--turbopack` flag in dev and build commands)
**TypeScript:** v5 with strict mode and path aliases (`@/*` → `./src/*`)
**UI Components:** shadcn/ui with Radix UI primitives for accessibility
**State Management:** React Query v5.90.2 with dev tools for server state
**Form Handling:** React Hook Form v7.63.0 with Zod v4.1.11 validation
**HTTP Client:** Axios v1.12.2 for API communication
**Styling System:** Class Variance Authority v0.7.1 + clsx v2.1.1 + tailwind-merge v3.3.1
**Icons:** Lucide React v0.544.0 for consistent iconography
**Theming:** next-themes v0.4.6 for light/dark mode support
**Notifications:** Sonner v2.0.7 for toast notifications
**Charts:** Chart.js v4.5.0 with react-chartjs-2 v5.3.0 for data visualization
**Date Handling:** date-fns v4.1.0 and react-day-picker v9.11.0 for date operations
**Development Tools:**

- MSW v2.11.3 for API mocking during development
- Husky v9.1.7 + lint-staged v16.2.0 for git hooks and code quality
- ESLint v9 + Prettier v3.6.2 with Tailwind plugin v0.6.14
- Commitlint v19.8.1 with conventional commits
- TypeScript ESLint v8.44.1 for advanced TypeScript linting

**MCP Integration:**

- Model Context Protocol (MCP) tools for enhanced development workflow
- Sequential thinking patterns for complex problem-solving and planning
- Everything server tools for utility functions and resource management
- Memory and knowledge management capabilities for context persistence

**Development Commands:**

```bash
npm run dev          # Start dev server with Turbopack
npm run build        # Production build with Turbopack
npm run start        # Start production server
npm run lint         # ESLint check and auto-fix
npm run lint:check   # ESLint check only
npm run format       # Prettier format
npm run format:check # Prettier check only
npm run type-check   # TypeScript type checking
npm run prepare      # Husky setup for git hooks
```

**Package Management:**

- Dependencies: 24 production dependencies including React 19.1.0, Next.js 15.5.3
- Dev Dependencies: 17 development tools for linting, formatting, and type checking
- Lint-staged: Configured for both code files (ts,tsx,js,jsx) and config files (json,md,yml,yaml)
- MSW: Configured with worker directory in public folder

## Model Context Protocol (MCP) Integration

**Available MCP Tools:**

- **Sequential Thinking**: Structure complex problem-solving with systematic thought processes
- **Everything Server**: Utility functions, resource management, and development aids
- **Memory Management**: Context persistence and knowledge graph capabilities
- **Calculator & Utilities**: Mathematical operations and data processing

**When to Use MCP Tools:**

- **Complex Feature Development**: Use sequential thinking for multi-step implementations
- **Problem Solving**: Break down complex bugs or architectural decisions systematically
- **Resource Management**: Leverage everything server tools for development utilities
- **Context Maintenance**: Use memory tools to maintain project knowledge and patterns

**MCP Development Patterns:**

```typescript
// Example: Using sequential thinking for complex features
// 1. Plan the feature architecture systematically
// 2. Break down implementation steps
// 3. Consider edge cases and error handling
// 4. Validate against existing patterns
// 5. Implement with proper testing

// Example: Using everything server for development
// - Resource references for documentation
// - Utility functions for common operations
// - Structured content for complex data handling
```

**Integration with Existing Tools:**

- MCP tools complement React Query for complex state management decisions
- Sequential thinking enhances MSW mock development planning
- Memory tools help maintain consistency across large codebases
- Everything server utilities integrate with existing development workflow

## Business Logic & Domain Rules

**Core Domain Entities:**

1. **Users (Backoffice/Station Operator)**
   - Authentication and role-based access control
   - User management with status transitions (Active → Inactive → Suspended)
   - Role-specific feature access and permissions

2. **EV Owners (End Users)**
   - NIC-based primary key system (Sri Lankan National Identity Card)
   - Status lifecycle: Active → Inactive → Deactivated → Reactivated
   - Self-service profile management with restrictions

3. **Charging Stations**
   - AC/DC type classification with different charging capabilities
   - Location-based services with GPS coordinates
   - Slot-based availability management
   - Schedule management with time-based constraints

4. **Bookings/Reservations**
   - Time-constrained booking system (≤7 days ahead)
   - Modification rules (≥12 hours before slot time)
   - Status workflow: Pending → Confirmed → Active → Completed/Cancelled

**Business Rules & Constraints:**

**Booking System Rules:**

- Maximum 7-day advance booking window from current date
- Minimum 12-hour notice required for booking modifications/cancellations
- No overlapping bookings for same station slot
- Automatic booking expiration after grace period
- QR code generation upon booking confirmation for mobile app integration

**Station Management Rules:**

- Station deactivation blocked if active bookings exist
- Slot availability updates only by assigned Station Operators
- Schedule changes require validation against existing bookings
- Station assignment to operators with geographical restrictions

**User Access Control:**

- **Backoffice**: Full CRUD on all entities, system administration, reporting
- **Station Operator**: Limited to assigned station(s), slot management, booking monitoring
- **EV Owner** (Mobile only): Own booking management, profile updates, station discovery

**Validation & Data Integrity:**

- NIC validation for EV Owner registration (Sri Lankan format)
- Email uniqueness across user types
- Phone number format validation
- GPS coordinate validation for station locations
- Time slot conflict detection
- Status transition validation (prevent invalid state changes)

**Workflow Processes:**

**EV Owner Lifecycle:**

1. Registration → NIC validation → Email verification → Active status
2. Deactivation → Booking cancellation → Account suspension → Data retention
3. Reactivation → Validation checks → Status restoration → Access restoration

**Booking Workflow:**

1. Slot availability check → Time validation → Booking creation → Payment processing (external)
2. Confirmation → QR code generation → Mobile notification
3. Modification request → Time validation → Update confirmation → Notification
4. Completion → Usage verification → Billing → History update

**Station Management Workflow:**

1. Station registration → Location validation → Slot configuration → Operator assignment
2. Schedule management → Booking conflict check → Availability update → Notification
3. Deactivation request → Active booking check → Graceful shutdown → Status update

## User Roles & Permissions

**1. Backoffice (Web App Only)**

- Create/maintain users (Backoffice + Station Operator roles)
- Full EV Owner management (create/update/delete, activate/deactivate/reactivate)
- Complete charging station management (create/update, schedules, deactivate)
- Full booking management (create/update/cancel within 7-day/12-hour rules)
- Access to system dashboards and reports
- Station deactivation (blocked if active bookings exist)

**2. Station Operator (Web + Mobile Access)**

- Sign in to both web and mobile applications
- Update slot availability for assigned station(s)
- Monitor station bookings/schedule (read-only)
- Scan QR codes, verify with server, finalize charging completion
- **Restricted**: No EV Owner CRUD operations, no station deactivation

**3. EV Owner (Mobile App Only - Reference)**

- Register/login with NIC as primary key, profile updates, self-deactivation
- Create/modify/cancel own reservations (≤7 days ahead, changes ≥12 hours before)
- View upcoming bookings and charging history
- Receive QR codes on booking approval, view nearby stations on map

## Implemented Architecture & Patterns

**Authentication System:**

- Context-based auth with `AuthProvider` and server-side user fetching
- Role-based access control with `UserRole` enum (Backoffice, StationOperator)
- Cookie-based authentication with middleware protection
- Mock users defined in types for development testing
- Login/logout API routes with proper error handling

**UI Component Library:**

- Complete shadcn/ui implementation with Radix UI primitives
- Responsive design patterns with Tailwind CSS
- Theme switching (light/dark) with `next-themes`
- Accessible components: Button, Dialog, Form, Input, Select, Table, Tabs
- Toast notifications with Sonner
- Navigation with responsive sidebar using Sheet component

**Data Management:**

- React Query v5 for server state management
- Custom hooks pattern (e.g., `use-ev-owners`)
- API client with TypeScript error handling
- MSW v2 for development API mocking
- Enum-based type system for better type safety

**Development Workflow:**

- Husky pre-commit hooks for code quality
- ESLint + Prettier + Commitlint configuration
- Type checking with TypeScript strict mode
- Staged file linting with lint-staged

**MSW Integration:**

- Mock Service Worker v2 configured for development
- Browser and server-side request mocking capability
- Mock handlers in `src/mocks/handlers.ts`
- Worker script in `public/mockServiceWorker.js`
- MSW provider wraps the app in development mode

**React Query Patterns:**

- Server state management with React Query v5
- Custom hooks for data fetching (e.g., `use-ev-owners`)
- Query and mutation patterns for API operations
- Dev tools integration for debugging queries

**Constants Organization:**

- Route definitions in `ROUTES` object
- Display labels for enums (USER_ROLE_LABELS, STATION_TYPE_LABELS)
- Status configuration with colors and variants
- Centralized configuration for consistent UI patterns

## Code Patterns & Conventions

**Theming:** Custom CSS properties in `globals.css` support light/dark modes automatically. Implemented with `next-themes` provider.

```css
:root {
  --background: #ffffff;
  --foreground: #171717;
}
```

**Typography:** Geist fonts loaded in `layout.tsx` with CSS variables (`--font-geist-sans`, `--font-geist-mono`)

**API Integration:** All backend communication through a centralized API client with proper error handling and TypeScript support

**State Management:** React Query for server state, React Context for auth state, custom hooks for feature-specific logic

**Component Organization:** Feature-based component structure with shared UI components in `ui/` directory

**Type System:** Enum-based types for better IntelliSense and runtime safety (UserRole, StationStatus, BookingStatus)

**Project Root Structure:**

```
ev-web/
├── .env*                        # Environment configuration files
├── .github/                     # GitHub configuration
│   └── copilot-instructions.md  # This instructions file
├── .husky/                      # Git hooks configuration
├── .next/                       # Next.js build output
├── docker/                      # Docker development configurations
├── node_modules/                # Dependencies
├── public/                      # Static assets
│   └── mockServiceWorker.js     # MSW service worker
├── reports/                     # Build and analysis reports
├── src/                         # Source code (detailed below)
├── .gitignore                   # Git ignore patterns
├── .gitlab-ci.yml               # GitLab CI configuration
├── .prettierignore              # Prettier ignore patterns
├── .prettierrc.json             # Prettier configuration
├── commitlint.config.js         # Conventional commits configuration
├── components.json              # shadcn/ui configuration
├── Dockerfile                   # Container configuration
├── eslint.config.mjs            # ESLint v9 flat configuration
├── EV_Charging_Station_Booking_System_Requirment.txt # Business requirements
├── FRONTEND_PROJECT_STRUCTURE.md # Detailed frontend documentation
├── next-env.d.ts                # Next.js TypeScript declarations
├── next.config.ts               # Next.js configuration with Turbopack
├── package.json                 # Dependencies and scripts
├── package-lock.json            # Locked dependency versions
├── postcss.config.mjs           # PostCSS configuration for Tailwind
├── PROJECT_STRUCTURE.md         # Overall project documentation
├── README.md                    # Project documentation
├── tsconfig.json                # TypeScript configuration
└── tsconfig.tsbuildinfo         # TypeScript build cache
```

**File Structure:**

- `src/app/` - App Router pages and layouts with route groups
  - `(auth)/` - Authentication routes (login, register, forgot-password)
  - `(dashboard)/` - Protected dashboard routes (dashboard, owners, stations, bookings, profile, settings)
  - `api/` - API routes for auth endpoints
  - `unauthorized/` - Access denied page
- `src/components/` - Organized component library
  - `ui/` - shadcn/ui base components (Button, Input, Dialog, etc.)
  - `layout/` - Navigation components (AppHeader, AppSidebar)
  - `auth/` - Authentication components (PermissionGate, UnauthorizedAccess)
  - `ev-owners/` - Feature-specific components (EVOwnerFormDialog)
  - `stations/` - Station management components (StationFormDialog, StationScheduleDialog)
  - `bookings/` - Booking management components (BookingFormDialog)
  - `forms/` - Reusable form components (LoginForm, RegisterForm)
  - `charts/` - Data visualization components (OverviewPerformanceChart)
  - `debug/` - Development debugging components
  - `theme-provider.tsx` - Theme context provider
  - `theme-toggle.tsx` - Light/dark mode toggle
  - `data-layer-test.tsx` - Development data testing component
- `src/lib/` - Core utilities and clients
  - `api/` - API client with error handling (backend.ts, client.ts, config.ts, frontend.ts, types.ts)
  - `validations/` - Zod schemas (auth.ts, booking-schema.ts, ev-owner-schema.ts, station-schema.ts)
  - `utils/` - Shared utility functions
  - `auth-server.ts` - Server-side auth utilities
  - `config.ts` - Application configuration
  - `form-utils.ts` - Form utility functions
  - `network-logger.ts` - Network request logging
  - `network-monitor.ts` - Network monitoring utilities
  - `permissions.ts` - Role-based permission logic
  - `react-query-monitoring.ts` - React Query development monitoring
  - `request-context-utils.ts` - Request context utilities
- `src/types/` - TypeScript definitions with enums
  - `auth.ts` - Authentication types
  - `booking.ts` - Booking-related types
  - `enums.ts` - Application enumerations
  - `ev-owner.ts` - EV owner types
  - `network-monitoring.ts` - Network monitoring types
  - `station.ts` - Charging station types
  - `table.ts` - Data table types
- `src/contexts/` - React contexts (AuthContext)
- `src/hooks/` - Custom hooks (use-auth, use-ev-owners, use-stations, use-bookings, use-data-table, use-form, use-toast)
- `src/constants/` - Routes, labels, and configuration
- `src/providers/` - App providers (MSW, Query)
- `src/mocks/` - MSW handlers and setup (browser.ts, handlers.ts)
- `src/stores/` - Client state management (if needed)
- `src/styles/` - Additional stylesheets (theme.css)

## Detailed Folder Structure & Organization

**Application Structure (`src/app/`):**

```
src/app/
├── layout.tsx                 # Root layout with providers
├── loading.tsx               # Global loading UI
├── page.tsx                  # Landing/redirect page
├── globals.css               # Global styles with CSS variables
├── favicon.ico               # App favicon
├── (auth)/                   # Route group for auth pages
│   ├── layout.tsx           # Auth-specific layout
│   ├── login/
│   │   └── page.tsx         # Login page
│   ├── register/
│   │   └── page.tsx         # Registration page (if needed)
│   └── forgot-password/
│       └── page.tsx         # Password recovery
├── (dashboard)/             # Protected route group
│   ├── layout.tsx           # Dashboard layout with sidebar
│   ├── dashboard/
│   │   └── page.tsx         # Main dashboard page
│   ├── owners/
│   │   ├── page.tsx         # EV owners list
│   │   └── [id]/
│   │       └── page.tsx     # EV owner details
│   ├── stations/
│   │   ├── page.tsx         # Stations list
│   │   └── [id]/
│   │       └── page.tsx     # Station details
│   ├── bookings/
│   │   ├── page.tsx         # Bookings list
│   │   └── [id]/
│   │       └── page.tsx     # Booking details
│   ├── profile/
│   │   └── page.tsx         # User profile management
│   └── settings/
│       └── page.tsx         # System settings (Backoffice only)
├── api/                     # API routes
│   └── auth/
│       ├── login/
│       │   └── route.ts     # POST /api/auth/login
│       └── logout/
│           └── route.ts     # POST /api/auth/logout
└── unauthorized/
    └── page.tsx             # Access denied page
```

**Component Library (`src/components/`):**

```
src/components/
├── index.ts                 # Central export file
├── theme-provider.tsx       # Theme context provider
├── theme-toggle.tsx         # Light/dark mode toggle
├── data-layer-test.tsx      # Development data testing component
├── ui/                      # shadcn/ui base components
│   ├── badge.tsx           # Status badges
│   ├── button.tsx          # Primary button component
│   ├── calendar.tsx        # Calendar component
│   ├── card.tsx            # Container component
│   ├── checkbox.tsx        # Checkbox input component
│   ├── data-table.tsx      # Reusable data table
│   ├── data-table-filters.tsx  # Table filtering
│   ├── data-table-pagination.tsx  # Table pagination
│   ├── date-time-picker.tsx # Date and time picker
│   ├── dialog.tsx          # Modal dialogs
│   ├── dropdown-menu.tsx   # Dropdown menus
│   ├── form.tsx            # Form wrapper with validation
│   ├── input.tsx           # Form inputs
│   ├── label.tsx           # Form labels
│   ├── popover.tsx         # Popover component
│   ├── select.tsx          # Select dropdowns
│   ├── sheet.tsx           # Slide-out sheet component
│   ├── skeleton.tsx        # Loading skeletons
│   ├── sonner.tsx          # Toast notifications
│   ├── states.tsx          # Loading/error states
│   ├── switch.tsx          # Toggle switch
│   ├── table.tsx           # Data tables
│   ├── tabs.tsx            # Tab navigation
│   ├── textarea.tsx        # Text area input
│   ├── typography.tsx      # Typography components
│   └── index.ts            # UI component exports
├── layout/                  # Layout components
│   ├── index.ts            # Export file
│   ├── app-navigation.tsx  # Main navigation sidebar
│   ├── page-header.tsx     # Page titles and actions
│   ├── page-loading.tsx    # Loading states
│   ├── route-transition.tsx # Route transitions
│   └── user-menu.tsx       # User dropdown menu
├── auth/                   # Authentication components
│   ├── index.ts            # Export file
│   ├── permission-gate.tsx # Role-based access control
│   └── unauthorized-access.tsx # Access denied UI
├── ev-owners/              # EV Owner feature components
│   ├── index.ts            # Export file
│   └── ev-owner-form-dialog.tsx # Create/edit EV owner
├── stations/               # Station feature components
│   ├── index.ts            # Export file
│   ├── station-form-dialog.tsx # Create/edit station
│   └── station-schedule-dialog.tsx # Manage schedules
├── bookings/               # Booking feature components
│   ├── index.ts            # Export file
│   └── booking-form-dialog.tsx # Create/edit booking
├── forms/                  # Reusable form components
│   ├── index.ts            # Export file
│   ├── login-form.tsx      # Login form component
│   └── register-form.tsx   # Registration form component
├── charts/                 # Data visualization
│   └── overview-performance-chart.tsx # Dashboard charts
└── debug/                  # Development debugging components
    └── index.ts            # Debug component exports
```

**Library & Utilities (`src/lib/`):**

```
src/lib/
├── index.ts                # Central exports
├── auth-server.ts          # Server-side auth utilities
├── config.ts               # Application configuration
├── form-utils.ts           # Form validation helpers
├── network-logger.ts       # Network request logging
├── network-monitor.ts      # Network monitoring utilities
├── permissions.ts          # Role-based permission logic
├── react-query-monitoring.ts # React Query development monitoring
├── request-context-utils.ts # Request context utilities
├── api/                    # API client and types
│   ├── backend.ts          # Backend API client
│   ├── client.ts           # HTTP client configuration
│   ├── config.ts           # API configuration
│   ├── frontend.ts         # Frontend API utilities
│   └── types.ts            # API response types
├── utils/                  # General utility functions
│   └── [utility-files]     # Shared utility functions
└── validations/            # Zod schemas
    ├── index.ts            # Validation exports
    ├── auth.ts             # Auth validation schemas
    ├── booking-schema.ts   # Booking validation
    ├── ev-owner-schema.ts  # EV owner validation
    └── station-schema.ts   # Station validation
```

**Type System (`src/types/`):**

```
src/types/
├── index.ts              # Central type exports
├── enums.ts              # All system enums
├── auth.ts               # Authentication types
├── ev-owner.ts           # EV owner related types
├── station.ts            # Station related types
├── booking.ts            # Booking related types
├── table.ts              # Data table types
└── network-monitoring.ts # Network monitoring types
```

**State Management (`src/hooks/`, `src/contexts/`, `src/stores/`):**

```
src/hooks/
├── index.ts              # Hook exports
├── use-auth.ts           # Authentication hook
├── use-ev-owners.ts      # EV owner data operations
├── use-stations.ts       # Station data operations
├── use-bookings.ts       # Booking data operations
├── use-data-table.ts     # Table state management
├── use-form.ts           # Form utilities
└── use-toast.ts          # Toast notifications

src/contexts/
└── auth-context.tsx      # User authentication state

src/stores/
└── index.ts              # Store exports (client state stores if needed)
```

**Development & Testing (`src/mocks/`, `src/providers/`):**

```
src/mocks/
├── browser.ts            # MSW browser setup
└── handlers.ts           # API mock handlers

src/providers/
├── msw-provider.tsx      # MSW setup for development
└── query-provider.tsx    # React Query setup
```

**Configuration & Constants (`src/constants/`):**

```
src/constants/
└── index.ts              # All constants export (routes, labels, permissions, validation, API config)
```

**Naming Conventions:**

- **Files**: kebab-case (`ev-owner-form-dialog.tsx`)
- **Components**: PascalCase (`EVOwnerFormDialog`)
- **Functions/Variables**: camelCase (`useEvOwners`, `isValidNIC`)
- **Constants**: SCREAMING_SNAKE_CASE (`USER_ROLE_LABELS`)
- **Types/Interfaces**: PascalCase (`EvOwner`, `BookingStatus`)
- **Enums**: PascalCase with descriptive values (`UserRole.BACKOFFICE`)

**File Organization Principles:**

- **Feature-based grouping**: Components organized by domain feature
- **Barrel exports**: Each directory has an `index.ts` for clean imports
- **Separation of concerns**: UI, logic, types, and data clearly separated
- **Reusability**: Shared components in `ui/`, feature-specific in feature folders
- **Co-location**: Related files kept together (component + types + tests)
- **Consistent structure**: Every feature follows the same organizational pattern

## Code Structure & Architectural Patterns

**Component Architecture:**

```typescript
// Feature Component Structure
components/
├── feature-name/
│   ├── index.ts                    # Barrel export
│   ├── feature-list.tsx            # List/table view
│   ├── feature-form-dialog.tsx     # Create/edit modal
│   ├── feature-detail-view.tsx     # Detail/view component
│   └── feature-actions.tsx         # Action buttons/dropdowns

// Example: EV Owner Components
components/ev-owners/
├── index.ts                        # export { EVOwnerFormDialog, ... }
├── ev-owner-form-dialog.tsx        # Create/edit EV owner
├── ev-owner-list.tsx              # Table with pagination
└── ev-owner-status-badge.tsx      # Status display component
```

**Data Flow Patterns:**

```typescript
// React Query + Custom Hooks Pattern
// 1. API client handles HTTP requests
// 2. Custom hooks manage React Query state
// 3. Components consume hooks for data

// Example: EV Owner Data Flow
api/client.ts → hooks/use-ev-owners.ts → components/ev-owners/

// API Client Layer
export const apiClient = {
  get: <T>(url: string, params?: object): Promise<T> => { /* */ },
  post: <T>(url: string, data: object): Promise<T> => { /* */ },
  // ... other methods
}

// Custom Hook Layer
export function useEvOwners(params: EvOwnerSearchParams) {
  return useQuery({
    queryKey: queryKeys.evOwners.list(params),
    queryFn: () => apiClient.get<PaginatedResponse<EvOwner>>('/ev-owners', params),
  })
}

// Component Layer
export function EVOwnerList() {
  const { data, isLoading, error } = useEvOwners({ page: 1 })
  // Component logic
}
```

**Form Handling Patterns:**

```typescript
// React Hook Form + Zod Validation Pattern
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { evOwnerSchema } from '@/lib/validations/ev-owner'

export function EVOwnerForm() {
  const form = useForm<EvOwnerInput>({
    resolver: zodResolver(evOwnerSchema),
    defaultValues: { /* */ }
  })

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
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        {/* Form fields */}
      </form>
    </Form>
  )
}
```

**State Management Patterns:**

```typescript
// Server State: React Query for API data
const { data: evOwners } = useEvOwners();

// Client State: React Context for app-wide state
const { user, login, logout } = useAuth();

// Local State: useState for component-specific state
const [isDialogOpen, setIsDialogOpen] = useState(false);

// Form State: React Hook Form for complex forms
const form = useForm<FormData>();
```

**Error Handling Patterns:**

```typescript
// API Client Error Handling
export class ApiError extends Error {
  constructor(
    public status: number,
    public data: any,
    message: string
  ) {
    super(message)
  }
}

// Component Error Handling
export function EVOwnerList() {
  const { data, isLoading, error } = useEvOwners()

  if (error) {
    return <ErrorBoundary error={error} />
  }

  if (isLoading) {
    return <LoadingSpinner />
  }

  return <DataTable data={data} />
}

// Global Error Boundary
export function ErrorBoundary({ error }: { error: Error }) {
  return (
    <div className="error-container">
      <h2>Something went wrong</h2>
      <p>{error.message}</p>
    </div>
  )
}
```

**Type System Organization:**

```typescript
// Enum Definitions (src/types/enums.ts)
export enum UserRole {
  BACKOFFICE = "backoffice",
  STATION_OPERATOR = "station_operator",
}

// Entity Types (src/types/ev-owner.ts)
export interface EvOwner {
  id: string;
  nic: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: EvOwnerStatus;
  createdAt: Date;
  updatedAt: Date;
}

// Input/Output Types
export interface CreateEvOwnerInput {
  nic: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export interface UpdateEvOwnerInput extends Partial<CreateEvOwnerInput> {
  id: string;
}

// API Response Types (src/lib/api/types.ts)
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
```

**Component Composition Patterns:**

```typescript
// Compound Component Pattern for complex UI
export function DataTable({ children }: { children: React.ReactNode }) {
  return (
    <div className="data-table">
      {children}
    </div>
  )
}

DataTable.Header = function Header({ children }: { children: React.ReactNode }) {
  return <div className="table-header">{children}</div>
}

DataTable.Body = function Body({ children }: { children: React.ReactNode }) {
  return <div className="table-body">{children}</div>
}

// Usage
<DataTable>
  <DataTable.Header>
    <SearchInput />
    <FilterDropdown />
  </DataTable.Header>
  <DataTable.Body>
    {data.map(item => <TableRow key={item.id} data={item} />)}
  </DataTable.Body>
</DataTable>

// Higher-Order Component Pattern for permissions
export function withPermission<P extends object>(
  Component: React.ComponentType<P>,
  requiredRole: UserRole
) {
  return function ProtectedComponent(props: P) {
    const { user } = useAuth()

    if (!user || user.role !== requiredRole) {
      return <UnauthorizedAccess />
    }

    return <Component {...props} />
  }
}

// Usage
const ProtectedSettings = withPermission(SettingsPage, UserRole.BACKOFFICE)
```

**API Integration Patterns:**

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
  // Other entity query keys...
};

// Mutation Pattern with Optimistic Updates
export function useCreateEvOwner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateEvOwnerInput) =>
      apiClient.post<EvOwner>("/ev-owners", data),
    onMutate: async newEvOwner => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.evOwners.lists() });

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
      queryClient.invalidateQueries({ queryKey: queryKeys.evOwners.lists() });
    },
  });
}
```

## Required Feature Modules

**User Management Module:**

- User creation/editing forms for Backoffice and Station Operator roles
- Role-based navigation and feature access
- User authentication and session management

**EV Owner Management Module:**

- CRUD interface for EV owner profiles (NIC validation)
- Bulk operations for account activation/deactivation/reactivation
- Account status indicators and history tracking

**Charging Station Management Module:**

- Station registration form (location, type AC/DC, slot count)
- Station schedule management interface
- Real-time slot availability dashboard
- Station status controls with business rule validation

**Booking Management Module:**

- Reservation creation with date/time validation (7-day window)
- Booking modification interface (12-hour rule enforcement)
- Booking status workflow management
- Integration hooks for QR code generation (mobile app feature)

**MCP-Enhanced Development Patterns:**

When implementing complex features:

- **Use Sequential Thinking**: For multi-step feature implementations like booking workflows
- **Leverage Everything Server**: For utility functions, resource management, and development aids
- **Maintain Context**: Use memory tools to track patterns and decisions across the codebase
- **Structured Planning**: Break down complex problems systematically before implementation

**Example MCP Usage Scenarios:**

```typescript
// Complex booking validation logic - use sequential thinking
// 1. Analyze business rules (7-day window, 12-hour changes)
// 2. Design validation chain
// 3. Consider edge cases and user experience
// 4. Implement with proper error handling

// Station management features - leverage everything server
// - Resource references for station data
// - Utility functions for schedule calculations
// - Structured content validation

// Multi-role feature development - use memory tools
// - Track permission patterns across features
// - Maintain consistency in role-based implementations
// - Document decisions for future reference
```

## Web Application Specific Requirements

**UI Framework & Design:**

- Modern, responsive design using Tailwind CSS
- Bootstrap 5 patterns acceptable as reference
- Must work across all devices (desktop, tablet, mobile)
- Support for light/dark mode theming (already configured)

**Navigation & Access Control:**

- Role-based menu systems and page access
- Conditional rendering based on user permissions
- Clear visual indicators for restricted features
- Secure route protection for sensitive operations

**Data Management Patterns:**

- All forms should validate both client-side and server-side
- Real-time updates for availability and booking status
- Proper error handling and user feedback
- Loading states for API operations

**Integration Requirements:**

- RESTful API communication with C# Web API backend
- JSON data exchange patterns
- Authentication token management
- Error handling for network issues

## Development Focus

When implementing features:

1. **API-First**: Design around the C# Web API contract
2. **Role-Aware**: Consider user roles in every feature (Backoffice vs Station Operator)
3. **Responsive**: Must work on all devices per requirements
4. **Time-Sensitive**: Implement booking time constraints carefully
5. **Validation**: Frontend validation + rely on backend for business rules
6. **MCP-Enhanced**: Leverage sequential thinking for complex features and planning
7. **Context-Aware**: Use memory tools to maintain project knowledge and patterns

## Role-Based Development Guidelines

**Backoffice User Features:**

- Full access to all CRUD operations
- Administrative dashboards and reporting views
- System configuration and user management interfaces
- Override capabilities for special cases

**Station Operator Features:**

- Read-only access to booking/schedule data
- Station-specific slot availability management
- Limited to assigned station(s) operations
- No access to user management or station deactivation

**Conditional UI Patterns:**

```tsx
// Example role-based rendering
{
  user.role === "Backoffice" && <AdminControls />;
}
{
  user.role === "StationOperator" &&
    user.assignedStations.includes(stationId) && <SlotControls />;
}
```

**MCP Tool Integration Patterns:**

```typescript
// Example: Using sequential thinking for complex features
// 1. Plan the feature architecture systematically
// 2. Break down implementation steps
// 3. Consider edge cases and error handling
// 4. Validate against existing patterns
// 5. Implement with proper testing

// Example: Using everything server for development
// - Resource references for documentation
// - Utility functions for common operations
// - Structured content for complex data handling
```

**Integration with Existing Tools:**

- MCP tools complement React Query for complex state management decisions
- Sequential thinking enhances MSW mock development planning
- Memory tools help maintain consistency across large codebases
- Everything server utilities integrate with existing development workflow

## Project Context

This is part of a larger system including:

- Android mobile app (separate codebase)
- C# Web API with NoSQL database (separate codebase)
- This web application serves as the administrative dashboard

Follow the established patterns for consistency and maintainability in this specific domain.
