import { NextResponse } from "next/server";

// Function to verify reCAPTCHA token
async function verifyRecaptcha(token: string) {
  // Allow dummy token in development
  if (process.env.NODE_ENV !== 'production' && token === 'development_dummy_token') {
    console.log('Development mode: Using simulated reCAPTCHA response');
    return { 
      success: true, 
      data: {
        success: true,
        challenge_ts: new Date().toISOString(),
        hostname: 'localhost',
        score: 0.9,
        action: 'test',
        note: 'This is a simulated response for development'
      } 
    };
  }

  try {
    if (!process.env.RECAPTCHA_SECRET_KEY) {
      console.error('RECAPTCHA_SECRET_KEY is not set');
      return { success: false, error: 'RECAPTCHA_SECRET_KEY is not set' };
    }

    console.log('Verifying token:', token.substring(0, 10) + '...');

    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${token}`,
    });

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error('reCAPTCHA verification error:', error);
    return { success: false, error: 'reCAPTCHA verification failed' };
  }
}

export async function POST(request: Request) {
  try {
    const { recaptchaToken } = await request.json();
    
    if (!recaptchaToken) {
      return NextResponse.json({ error: "reCAPTCHA token is required" }, { status: 400 });
    }
    
    const result = await verifyRecaptcha(recaptchaToken);
    
    return NextResponse.json(result);
  } catch (error) {
    console.error("Test reCAPTCHA error:", error);
    return NextResponse.json({ error: "Something went wrong." }, { status: 400 });
  }
}