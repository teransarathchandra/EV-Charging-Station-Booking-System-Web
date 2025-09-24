import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { generateAuthToken, setAuthCookie } from "@/lib/auth-server";
import { MOCK_USERS } from "@/types/auth";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Check credentials
    const userRecord = MOCK_USERS[email.toLowerCase()];
    if (!userRecord || userRecord.password !== password) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Update last login
    const user = {
      ...userRecord.user,
      lastLogin: new Date().toISOString(),
    };

    // Generate auth token
    const token = generateAuthToken(user);

    // Set cookie
    await setAuthCookie(token);

    return NextResponse.json({
      user,
      message: "Login successful",
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
