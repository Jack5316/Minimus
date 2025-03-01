// app/api/send-magic-link/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";
// You need to implement your own email-sending utility
import { sendEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    // Check if user exists
    const user = await prisma.minimisUser.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: "No account found" }, { status: 404 });
    }

    // Generate random token
    const token = randomBytes(32).toString("hex");

    // Store the token in DB
    await prisma.magicLink.create({
      data: {
        token,
        email,
        used: false,
      },
    });

    // Construct the verification URL
    const verifyUrl = `http://localhost:3000/api/verify-magic-link?token=${token}`;

    // Send the email
    await sendEmail({
      to: email,
      subject: "Your Magic Link",
      html: `
        <p>Click the link below to log in:</p>
        <a href="${verifyUrl}">${verifyUrl}</a>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Send Magic Link error:", error);
    return NextResponse.json({ error: "Something went wrong." }, { status: 400 });
  }
}
