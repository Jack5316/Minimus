// app/api/signup/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";  // Your Prisma client instance
import { RoleType } from "@prisma/client"; // So you can reference the enum if needed

interface SignupBody {
  email: string;
  userRole: RoleType; // "student" | "teacher" | "universityPartner"
  // Add "username" if you store it, or other fields as needed
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SignupBody;
    const { email, userRole } = body;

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
        isBanned: false,
        isModerator: false,
      },
    });

    // Return success
    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Something went wrong." }, { status: 400 });
  }
}
