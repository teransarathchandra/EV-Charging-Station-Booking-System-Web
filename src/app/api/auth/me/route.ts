import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth-server";
import { MOCK_USERS } from "@/types/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Get full user data from mock users
    const fullUserData = Object.values(MOCK_USERS).find(
      u => u.user.id === user.id
    )?.user;

    if (!fullUserData) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      ...fullUserData,
      lastLogin: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Auth check error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
