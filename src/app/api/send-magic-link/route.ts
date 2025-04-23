// app/api/send-magic-link/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";
// You need to implement your own email-sending utility
import { sendEmail } from "@/lib/email";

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
    const { email, recaptchaToken } = await request.json();

    // Verify reCAPTCHA token
    if (!recaptchaToken) {
      return NextResponse.json({ error: "reCAPTCHA verification required" }, { status: 400 });
    }

    const isValidRecaptcha = await verifyRecaptcha(recaptchaToken);

    if (!isValidRecaptcha) {
      return NextResponse.json({ error: "reCAPTCHA verification failed" }, { status: 400 });
    }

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
    const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/verify-magic-link?token=${token}`;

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
              <a href="${verifyUrl}" class="button" style="color: #fff; text-decoration: none;">Sign in to Minimis</a>
            </div>

            <p>If you didn't request this link, you can safely ignore this email.</p>

            <div class="footer">
              <p style="font-family: 'Silkscreen', 'Courier New', monospace;">Minimis - AI For Everyone</p>
            </div>

            <div class="security-note">
              <p>This email was sent to ${email}. If you did not request this email, please ignore it.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Send the email in the background
    // Don't await - return success immediately and let the email send in the background
    sendEmail({
      to: email,
      subject: "Sign in to Minimis",
      html: emailHtml,
    }).catch(err => {
      console.error("Error sending email:", err);
      // Still continue with the request - we've already created the DB record
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Send Magic Link error:", error);
    return NextResponse.json({ error: "Something went wrong." }, { status: 400 });
  }
}
