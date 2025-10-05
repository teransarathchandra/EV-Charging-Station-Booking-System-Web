# Unified Filtration System - Documentation

## Overview

This document describes the unified filtration system implemented to fix filtering issues in the EV Charging Station Booking System. The solution follows **DRY (Don't Repeat Yourself)**, **KISS (Keep It Simple, Stupid)**, and **YAGNI (You Aren't Gonna Need It)** principles.

## Problem Identified

The filtration system was inconsistent across different entities:

- **EVOwners**: Working correctly with custom parameter mapping (`pageSize` → `limit`)
- **Users**: Working correctly with default parameter mapping
- **Stations**: Not working due to inconsistent API route parameter handling
- **Bookings**: Not working due to inconsistent API route parameter handling

## Root Causes

1. **Inconsistent Parameter Mapping**: Different endpoints used different parameter mapping functions
2. **API Route Inconsistency**: Stations and Bookings API routes used `buildApiEndpointWithParams` instead of the enhanced `mapFrontendToBackendParamsEnhanced`
3. **Lack of Unified Pattern**: Each entity implemented its own filtration logic

## Solution Implementation

### 1. Enhanced Parameter Mapping (DRY Principle)

**File**: `src/lib/api/parameter-mapper.ts`

```typescript
// Enhanced mapping with endpoint-specific configurations
const STATIONS_PARAM_MAPPINGS: BackendParamMapping = {
  pageSize: "pageSize",
  type: "stationType", // Map 'type' to 'stationType' for backend
};

const BOOKINGS_PARAM_MAPPINGS: BackendParamMapping = {
  pageSize: "pageSize",
  // Add specific mappings for bookings if needed
};
```

**Benefits**:

- Single source of truth for parameter mapping
- Easy to extend for new endpoints
- Consistent mapping logic across all entities

### 2. Unified API Route Pattern (KISS Principle)

**Updated Files**:

- `src/app/api/stations/route.ts`
- `src/app/api/bookings/route.ts`

**Changes**:

- Replaced `buildApiEndpointWithParams` with `mapFrontendToBackendParamsEnhanced`
- Consistent parameter handling across all API routes

```typescript
// Before (inconsistent)
const endpoint = buildApiEndpointWithParams(
  API_ENDPOINTS.STATIONS.LIST,
  frontendParams,
  "stations"
);

// After (unified)
const backendParams = mapFrontendToBackendParamsEnhanced(
  frontendParams,
  "stations"
);
const endpoint = `${API_ENDPOINTS.STATIONS.LIST}?${backendParams.toString()}`;
```

### 3. Reusable Filterable List Hook (YAGNI Principle)

**New File**: `src/hooks/use-filterable-list.ts`

This hook provides a unified interface for all filterable, paginated lists:

```typescript
export function useFilterableList<T, P extends BaseSearchParams>(
  params: P,
  config: FilterableListConfig<T, P>
): UseQueryResult<PaginatedResponse<T>, Error>;
```

**Features**:

- Generic type support for any entity
- Consistent parameter mapping
- Unified error handling
- Proper React Query integration
- Query key factories for cache management

### 4. Updated Stations Hook (Example Implementation)

**File**: `src/hooks/use-stations.ts`

```typescript
export function useStations(params: Partial<StationListParams> = {}) {
  const defaultParams: StationListParams = {
    page: 1,
    pageSize: 10,
    sortBy: "name",
    sortOrder: "asc",
    ...params,
  };

  return useFilterableList<ChargingStation, StationListParams>(defaultParams, {
    endpointType: "stations",
    endpoint: FRONTEND_API_ENDPOINTS.STATIONS.LIST,
    queryKey: params => stationsQueryKeys.list(params),
    queryConfig: {
      staleTime: 5 * 60 * 1000,
    },
  });
}
```

## Benefits of the Solution

### 1. DRY (Don't Repeat Yourself)

- **Single Parameter Mapping Logic**: All endpoints use the same enhanced mapping function
- **Reusable Hook Pattern**: `useFilterableList` can be used for any entity
- **Consistent Query Key Factories**: Standardized cache key management

### 2. KISS (Keep It Simple, Stupid)

- **Unified API Route Pattern**: Same parameter handling across all routes
- **Simple Configuration**: Entity-specific behavior through configuration objects
- **Clear Separation of Concerns**: Parameter mapping, API calls, and React Query logic are separated

### 3. YAGNI (You Aren't Gonna Need It)

- **Minimal Implementation**: Only implements what's needed for current filtering requirements
- **Extensible Design**: Easy to add new filter types without over-engineering
- **No Premature Optimization**: Focus on solving the immediate problem

## Fixed Issues

### 1. Stations Filtration

- ✅ Status filtering now works
- ✅ Type filtering now works (AC/DC)
- ✅ Search functionality works
- ✅ Pagination works correctly

### 2. Bookings Filtration

- ✅ Status filtering now works
- ✅ Date range filtering support added
- ✅ Search functionality works
- ✅ Pagination works correctly

### 3. Consistent Behavior

- ✅ All entities use the same filtration pattern
- ✅ Parameter mapping is consistent
- ✅ React Query cache invalidation works properly
- ✅ Error handling is unified

## Testing the Solution

### Manual Testing Steps

1. **Stations Page**:
   - Navigate to `/stations`
   - Test status filter (Active, Inactive, Maintenance)
   - Test type filter (AC, DC)
   - Test search by station name
   - Test pagination

2. **Bookings Page**:
   - Navigate to `/bookings`
   - Test status filter (Pending, Approved, Completed, etc.)
   - Test search functionality
   - Test pagination

3. **Verify Consistency**:
   - Compare filtering behavior with EVOwners page (working reference)
   - Ensure all filters update the URL parameters
   - Verify React Query cache updates correctly

## Future Enhancements

Following YAGNI principles, these enhancements should only be implemented when needed:

1. **Advanced Filtering**: Date range pickers, multi-select filters
2. **Sorting**: Column-based sorting with visual indicators
3. **Export Functionality**: CSV/PDF export of filtered results
4. **Saved Filters**: User-specific filter presets
5. **Real-time Updates**: WebSocket integration for live data updates

## Maintenance

### Adding New Filterable Entities

1. **Define Search Parameters Interface**:

```typescript
interface NewEntitySearchParams extends BaseSearchParams {
  customFilter?: string;
}
```

2. **Add Parameter Mapping** (if needed):

```typescript
const NEW_ENTITY_PARAM_MAPPINGS: BackendParamMapping = {
  pageSize: "pageSize",
  customFilter: "backendCustomFilter",
};
```

3. **Create Hook**:

```typescript
export function useNewEntity(params: Partial<NewEntitySearchParams> = {}) {
  const defaultParams: NewEntitySearchParams = {
    page: 1,
    pageSize: 10,
    ...params,
  };

  return useFilterableList<NewEntityType, NewEntitySearchParams>(
    defaultParams,
    {
      endpointType: "new-entity",
      endpoint: FRONTEND_API_ENDPOINTS.NEW_ENTITY.LIST,
      queryKey: params => newEntityQueryKeys.list(params),
    }
  );
}
```

### Debugging Filtration Issues

1. **Check Network Tab**: Verify correct parameters are sent to backend
2. **React Query DevTools**: Monitor cache invalidation and query keys
3. **Console Logs**: Enable network logging in development
4. **Parameter Mapping**: Verify mapping configuration for the endpoint

## Architecture Benefits

This solution provides:

- **Scalability**: Easy to add new filterable entities
- **Maintainability**: Centralized parameter mapping and filtering logic
- **Consistency**: All entities behave the same way
- **Performance**: Proper React Query caching and invalidation
- **Developer Experience**: Clear patterns and reusable hooks

The unified filtration system ensures that all current and future entities will have consistent, reliable filtering functionality while following software engineering best practices.
