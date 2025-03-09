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

    // Enhanced HTML email template
    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Sign in to Minimis</title>
          <link rel="preconnect" href="https://fonts.googleapis.com">
          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
          <link href="https://fonts.googleapis.com/css2?family=Silkscreen&family=Space+Mono&display=swap" rel="stylesheet">
          <style>
            body {
              font-family: 'Space Mono', Consolas, Monaco, 'Courier New', monospace;
              line-height: 1.6;
              color: #333;
              margin: 0;
              padding: 0;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
            }
            .logo {
              font-family: 'Silkscreen', 'Courier New', monospace;
              font-size: 24px;
              font-weight: bold;
              color: #000;
            }
            h1, h2, h3 {
              font-family: 'Silkscreen', 'Courier New', monospace;
            }
            .button {
              font-family: 'Silkscreen', 'Courier New', monospace;
              display: inline-block;
              padding: 12px 24px;
              background-color: #000;
              color: #fff;
              text-decoration: none;
              border-radius: 6px;
              margin: 20px 0;
            }
            .footer {
              margin-top: 30px;
              font-size: 14px;
              color: #666;
              text-align: center;
            }
            .security-note {
              font-size: 12px;
              color: #666;
              margin-top: 20px;
              border-top: 1px solid #eee;
              padding-top: 20px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">🤖 Minimis</div>
            </div>

            <h1 style="font-family: 'Silkscreen', 'Courier New', monospace;">Welcome to Minimis</h1>

            <p>Click the button below to sign in to your Minimis account. This link will expire in 10 minutes and can only be used once.</p>

            <div style="text-align: center;">
              <a href="${verifyUrl}" class="button">Sign in to Minimis</a>
            </div>

            <p>If you didn't request this link, you can safely ignore this email.</p>

            <div class="footer">
              <p style="font-family: 'Silkscreen', 'Courier New', monospace;">Minimis - AI For Everyone</p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Send the email
    await sendEmail({
      to: email,
      subject: "Sign in to Minimis",
      html: emailHtml,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Send Magic Link error:", error);
    return NextResponse.json({ error: "Something went wrong." }, { status: 400 });
  }
}
