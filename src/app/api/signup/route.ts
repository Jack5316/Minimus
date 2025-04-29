// app/api/signup/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";  // Your Prisma client instance
import { RoleType } from "@prisma/client"; // So you can reference the enum if needed

interface SignupBody {
  email: string;
  userRole: RoleType; // "student" | "teacher" | "universityPartner"
  username: string;
  recaptchaToken?: string; // Optional for backward compatibility
}

// Function to verify reCAPTCHA token
async function verifyRecaptcha(token: string) {
  // Allow dummy token in development
  if (process.env.NODE_ENV !== 'production' && token === 'development_dummy_token') {
    console.log('Development mode: Bypassing reCAPTCHA verification');
    return true;
  }

  try {
    if (!process.env.RECAPTCHA_SECRET_KEY) {
      console.error('RECAPTCHA_SECRET_KEY is not set');
      return false;
    }

    console.log(`Verifying reCAPTCHA token (length: ${token.length}, first 10 chars: ${token.substring(0, 10)}...)`);

    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${token}`,
    });

    const data = await response.json();
    console.log('reCAPTCHA verification response:', JSON.stringify(data));

    if (!data.success) {
      console.error('reCAPTCHA verification failed:', {
        errorCodes: data['error-codes'],
        token: token.substring(0, 10) + '...' // Log only first 10 chars for security
      });
      return false;
    }

    // For reCAPTCHA v3, check the score
    // Score ranges from 0.0 to 1.0, where 1.0 is very likely a good interaction
    // and 0.0 is very likely a bot
    if (data.score !== undefined) {
      console.log('reCAPTCHA score:', data.score);
      // Lower the threshold to 0.3 for better user experience
      if (data.score < 0.3) {
        console.error('reCAPTCHA score too low:', {
          score: data.score,
          action: data.action
        });
        return false;
      }
    }

    return true;
  } catch (error) {
    console.error('reCAPTCHA verification error:', error);
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SignupBody;
    const { email, userRole, username, recaptchaToken } = body;

    // Verify reCAPTCHA token if provided
    if (recaptchaToken) {
      const isValidRecaptcha = await verifyRecaptcha(recaptchaToken);
      if (!isValidRecaptcha) {
        return NextResponse.json({ error: "reCAPTCHA verification failed. Please try again." }, { status: 400 });
      }
    }

    // Check if user with this email already exists
    const existingUserEmail = await prisma.minimisUser.findUnique({ where: { email } });
    if (existingUserEmail) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    // Check if username is already taken
    const existingUsername = await prisma.minimisUser.findUnique({ where: { username } });
    if (existingUsername) {
      return NextResponse.json(
        { error: "This username is already taken. Please choose another one." },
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