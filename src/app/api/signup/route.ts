// app/api/signup/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";  // Your Prisma client instance
import { RoleType } from "@prisma/client"; // So you can reference the enum if needed

interface SignupBody {
  email: string;
  userRole: RoleType; // "student" | "teacher" | "universityPartner"
  username: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SignupBody;
    const { email, userRole, username } = body;

    // Check if user already exists
    const existingUser = await prisma.minimisUser.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    // Create new user
    const user = await prisma.minimisUser.create({
      data: {
        email,
        userRole,
        username,
        isBanned: false,
        isModerator: false,
      },
    });

    // Return success
    return NextResponse.json({ success: true, user });
  } catch (error) {
    // 更详细的错误日志
    console.error("Signup error:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error details:", errorMessage);
    // 返回更具体的错误信息
    return NextResponse.json({ error: `Something went wrong: ${errorMessage}` }, { status: 400 });
  }
}