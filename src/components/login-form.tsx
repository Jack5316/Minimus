"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Sparkles, AlertCircle } from "lucide-react"
import Script from "next/script";

// Add reCAPTCHA type definition
declare global {
  interface Window {
    grecaptcha: {
      ready: (callback: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
      render: (elementId: string, options: Record<string, unknown>) => number;
      getResponse: (widgetId?: number) => string;
      reset: (widgetId?: number) => void;
    };
  }
}

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [showWelcomeMessage, setShowWelcomeMessage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recaptchaReady, setRecaptchaReady] = useState(false);

  // Check for email parameter in URL
  useEffect(() => {
    const emailParam = searchParams.get("email");
    const isNewUser = searchParams.get("new") === "true";

    if (emailParam) {
      setEmail(emailParam);
      if (isNewUser) {
        setShowWelcomeMessage(true);
      }
    }
  }, [searchParams]);

  // Initialize reCAPTCHA when the script loads
  const handleRecaptchaLoad = () => {
    console.log("reCAPTCHA script loaded");
    if (typeof window !== 'undefined' && window.grecaptcha) {
      console.log("window.grecaptcha exists");
      window.grecaptcha.ready(() => {
        console.log("reCAPTCHA is ready");
        setRecaptchaReady(true);
      });
    } else {
      console.log("window.grecaptcha does not exist yet");
      // Try again in a moment
      setTimeout(() => {
        if (typeof window !== 'undefined' && window.grecaptcha) {
          window.grecaptcha.ready(() => {
            console.log("reCAPTCHA is now ready (after delay)");
            setRecaptchaReady(true);
          });
        } else {
          console.error("Failed to initialize reCAPTCHA");
        }
      }, 1000);
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    setError(null);

    try {
      // Check if recaptcha is ready
      if (!recaptchaReady) {
        setError("reCAPTCHA is not ready. Please refresh the page and try again.");
        setLoading(false);
        return;
      }

      // In development, we'll use a dummy token since localhost might not be on the allowed domain list
      let recaptchaToken = 'development_dummy_token';
      
      // Only try to execute reCAPTCHA in production
      if (process.env.NODE_ENV === 'production') {
        try {
          console.log("Executing reCAPTCHA...");
          
          if (!window.grecaptcha) {
            throw new Error("reCAPTCHA not initialized");
          }

          recaptchaToken = await window.grecaptcha.execute(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!, {
            action: 'login'
          });
          console.log("reCAPTCHA token received:", recaptchaToken ? "Token present" : "No token");
          
          if (!recaptchaToken) {
            throw new Error("Failed to get reCAPTCHA token");
          }
        } catch (error) {
          console.error('reCAPTCHA execution error:', error);
          setError("Failed to verify reCAPTCHA. Please refresh the page and try again.");
          setLoading(false);
          return;
        }
      } else {
        console.log("Development mode: Using dummy reCAPTCHA token");
      }

      // Set a timeout to handle long-running requests
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 seconds timeout
      
      let response;
      try {
        response = await fetch("/api/send-magic-link", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            email,
            recaptchaToken 
          }),
          signal: controller.signal,
        });
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          // If we aborted due to timeout, still redirect
          clearTimeout(timeoutId);
          router.push(`/check-email?email=${encodeURIComponent(email)}`);
          return;
        }
        throw err;
      } finally {
        clearTimeout(timeoutId);
      }
      
      // If we aborted and redirected
      if (!response) return;

      let data;
      try {
        data = await response.json();
      } catch (err) {
        console.error('Failed to parse response:', err);
        setError("Failed to process server response. Please try again.");
        setLoading(false);
        return;
      }

      if (!response.ok) {
        if (response.status === 404) {
          router.push(`/signup?email=${encodeURIComponent(email)}`);
          return;
        }
        setError(data.error || "Failed to send magic link");
        return;
      }

      // Success case - redirect to check email page
      router.push(`/check-email?email=${encodeURIComponent(email)}`);
    } catch (error) {
      console.error("An unexpected error occurred:", error);
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
      // Reset reCAPTCHA
      if (typeof window !== 'undefined' && window.grecaptcha) {
        try {
          window.grecaptcha.reset();
        } catch (err) {
          console.error('Failed to reset reCAPTCHA:', err);
        }
      }
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLogin();
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      {/* Only load reCAPTCHA in production */}
      {process.env.NODE_ENV === 'production' ? (
        <Script
          src={`https://www.google.com/recaptcha/api.js?render=${process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}`}
          strategy="beforeInteractive"
          onLoad={handleRecaptchaLoad}
          onError={() => {
            console.error("Failed to load reCAPTCHA script");
            setError("Failed to load reCAPTCHA. Please refresh the page and try again.");
          }}
        />
      ) : (
        // In development mode, auto-set recaptchaReady to true after component mounts
        <>{useEffect(() => {
          console.log('Development mode: Auto-setting reCAPTCHA as ready');
          setTimeout(() => { setRecaptchaReady(true); }, 500);
        }, [])}</>
        
      )}

      {showWelcomeMessage && (
        <Alert>
          <Sparkles className="h-4 w-4" />
          <AlertTitle>Welcome to Minimis!</AlertTitle>
          <AlertDescription>
            Your account has been successfully created! Please log in to continue.
          </AlertDescription>
        </Alert>
      )}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">🤖 Login to Minimis</CardTitle>
          <CardDescription>
            Enter your email to receive a magic link
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit}>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="minimis@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              {/* reCAPTCHA v3 is invisible */}
              <div id="recaptcha-container" className="hidden"></div>
              <Button type="submit" className="w-full" disabled={loading || !recaptchaReady}>
                {loading ? "Sending..." : "Send Magic Link"}
              </Button>
            </div>
            <div className="mt-4 text-center text-sm">
              Don&apos;t have an account?{" "}
              <a href="/signup" className="underline underline-offset-4">
                Sign up
              </a>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
