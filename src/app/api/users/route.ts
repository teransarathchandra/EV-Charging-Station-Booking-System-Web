import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import { createUserSchema } from "@/lib/validations/user-schema";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Extract query parameters
    const page = searchParams.get("page") || "1";
    const pageSize = searchParams.get("pageSize") || "10";
    const search = searchParams.get("search") || undefined;
    const role = searchParams.get("role") || undefined;
    const isActive = searchParams.get("isActive");
    const sortBy = searchParams.get("sortBy") || undefined;
    const sortOrder = searchParams.get("sortOrder") || "asc";

    // Build backend URL
    const backendParams = new URLSearchParams();
    backendParams.set("page", page);
    backendParams.set("pageSize", pageSize);
    if (search) backendParams.set("search", search);
    if (role) backendParams.set("role", role);
    if (isActive !== null) backendParams.set("isActive", isActive || "");
    if (sortBy) backendParams.set("sortBy", sortBy);
    backendParams.set("sortOrder", sortOrder);

    const { data, error, status } = await backendApi.get<{
      data: Array<{
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        fullName: string;
        roleName: string;
        roleId: string;
        isActive: boolean;
        createdDate: string;
        lastLoginDate?: string;
        assignedStationsCount: number;
      }>;
      pagination: {
        page: number;
        pageSize: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
      };
    }>(`${API_ENDPOINTS.USERS.LIST}?${backendParams.toString()}`);

    if (error || !data) {
      return createErrorResponse(error || "Failed to fetch users", status);
    }

    // Transform backend response to frontend format if needed
    const transformedData = {
      data: data.data.map(user => ({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        roleName: user.roleName,
        roleId: user.roleId,
        isActive: user.isActive,
        createdDate: user.createdDate,
        lastLoginDate: user.lastLoginDate,
        assignedStationsCount: user.assignedStationsCount || 0,
      })),
      pagination: {
        page: data.pagination.page,
        limit: data.pagination.pageSize,
        total: data.pagination.total,
        totalPages: data.pagination.totalPages,
        hasNext: data.pagination.hasNext,
        hasPrev: data.pagination.hasPrev,
      },
    };

    return createSuccessResponse(transformedData);
  } catch (error) {
    console.error("Users API error:", error);
    return createErrorResponse("An unexpected error occurred", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request body
    const validationResult = createUserSchema.safeParse(body);
    if (!validationResult.success) {
      const errorMessage = validationResult.error.issues
        .map(issue => `${issue.path.join(".")}: ${issue.message}`)
        .join(", ");
      return createErrorResponse(errorMessage, 400);
    }

    const userData = validationResult.data;

    const { data, error, status } = await backendApi.post(
      API_ENDPOINTS.USERS.REGISTER,
      userData
    );

    if (error || !data) {
      return createErrorResponse(error || "Failed to create user", status);
    }

    return createSuccessResponse(data);
  } catch (error) {
    console.error("Create user API error:", error);
    return createErrorResponse("An unexpected error occurred", 500);
  }
}
