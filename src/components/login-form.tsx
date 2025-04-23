"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Sparkles, AlertCircle } from "lucide-react";
import Script from "next/script";

// reCAPTCHA Type Definition (includes v3 'execute')
declare global {
  interface Window {
    grecaptcha: {
      ready: (callback: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
      // Keep render/getResponse/reset for potential type safety, though not used for v3
      render: (elementId: string | HTMLElement, options: Record<string, unknown>) => number;
      getResponse: (widgetId?: number) => string;
      reset: (widgetId?: number) => void;
      enterprise?: { // Enterprise versions might exist alongside
        ready: (callback: () => void) => void;
        execute: (siteKey: string, options: { action: string }) => Promise<string>;
        render: (elementId: string | HTMLElement, options: Record<string, unknown>) => number;
      };
    };
  }
}

// Define your action name (choose something relevant)
const RECAPTCHA_ACTION = 'login';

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
  const [recaptchaReady, setRecaptchaReady] = useState(false); // Indicates if grecaptcha.ready has fired
  const [recaptchaLoaded, setRecaptchaLoaded] = useState(false); // Indicates if the script tag has loaded

  // ---- Environment Variable Check ----
  // It's good practice to check for essential env vars
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  useEffect(() => {
    if (!siteKey) {
      console.error("Error: NEXT_PUBLIC_RECAPTCHA_SITE_KEY environment variable is not set.");
      setError("Configuration error: Cannot initialize security features. Please contact support.");
      setRecaptchaReady(false); // Prevent submission
    }
  }, [siteKey]);


  // ---- URL Parameter Handling ----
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


  // ---- Initialize reCAPTCHA ----
  const handleRecaptchaLoad = useCallback(() => {
    console.log("reCAPTCHA script loaded.");
    setRecaptchaLoaded(true);
  }, []);

  useEffect(() => {
    // Only proceed if the script is loaded and the site key is available
    if (recaptchaLoaded && siteKey) {
      if (typeof window !== 'undefined' && window.grecaptcha) {
        console.log("grecaptcha object found, waiting for ready...");
        try {
          window.grecaptcha.ready(() => {
            console.log("reCAPTCHA is ready to execute.");
            setRecaptchaReady(true);
          });
        } catch (error) {
           console.error("Error setting up grecaptcha.ready:", error);
           setError("Failed to initialize security check. Please refresh the page.");
           setRecaptchaReady(false);
        }
      } else {
        console.error("window.grecaptcha not available after script load.");
        setError("Failed to load security check. Please refresh the page.");
        setRecaptchaReady(false);
      }
    }
  }, [recaptchaLoaded, siteKey]); // Depend on script load state and siteKey presence


  // ---- Login Handler ----
  const handleLogin = async () => {
    // Ensure site key is present and reCAPTCHA is ready before proceeding
    if (!siteKey || !recaptchaReady) {
      setError("Security check not ready. Please wait or refresh the page.");
      if (!siteKey) console.error("Login halted: Site key missing.");
      if (!recaptchaReady) console.error("Login halted: reCAPTCHA not ready.");
      return;
    }

    setLoading(true);
    setError(null);

    let recaptchaToken: string | null = null;
    try {
      console.log(`Executing reCAPTCHA v3 with action: ${RECAPTCHA_ACTION}...`);
      // Get the token using execute
      recaptchaToken = await window.grecaptcha.execute(siteKey, { action: RECAPTCHA_ACTION });
      console.log("reCAPTCHA v3 token received:", recaptchaToken ? "Token present" : "No token returned");

      if (!recaptchaToken) {
        throw new Error("Failed to obtain reCAPTCHA token.");
      }

      // Log token length for debugging (don't log the full token for security)
      console.log(`Token length: ${recaptchaToken.length}, first 10 chars: ${recaptchaToken.substring(0, 10)}...`);

    } catch (error) {
      console.error('reCAPTCHA execution error:', error);
      setError("Failed to perform security check. Please try again.");
      setLoading(false);
      return;
    }

    // Proceed with API call only if token was obtained
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
        console.warn("Request timeout triggered.");
        controller.abort();
    }, 15000); // 15 seconds timeout

    try {
      console.log("Sending magic link request to API...");
      const response = await fetch("/api/send-magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          recaptchaToken // Send the v3 token
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId); // Clear timeout if fetch completes

      if (!response.ok) {
          let errorData;
          try {
              errorData = await response.json();
          } catch (parseError) {
              console.error("Failed to parse error response:", parseError);
              throw new Error(`HTTP error ${response.status}: Failed to send magic link`);
          }

          console.error(`API Error ${response.status}:`, errorData);
          if (response.status === 404) {
              // User not found, redirect to signup
              router.push(`/signup?email=${encodeURIComponent(email)}`);
              return; // Stop further processing in this function
          } else if (response.status === 400 && errorData.error?.includes('reCAPTCHA')) {
             // Specific feedback if backend indicates reCAPTCHA failure
             setError(errorData.error || "Security verification failed. Please try again.");
          } else {
              setError(errorData.error || `Failed to send magic link (Error ${response.status})`);
          }
          // Do not proceed on error
          return;
      }

      // Success case - redirect to check email page
      console.log("Magic link request successful.");
      router.push(`/check-email?email=${encodeURIComponent(email)}`);

    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        // Handle timeout specifically
        console.error("API request timed out.");
        setError("The request timed out. Please check your connection and try again.");
      } else {
        console.error("An unexpected error occurred during fetch:", error);
        setError(error instanceof Error ? error.message : "An unexpected error occurred. Please try again.");
      }
    } finally {
      // Clear timeout just in case it's still pending (e.g., error before fetch)
      clearTimeout(timeoutId);
      setLoading(false);
      // No need to reset reCAPTCHA v3 widget explicitly
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLogin();
  };

  // ---- Render ----
  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      {/* Load reCAPTCHA script (ensure Site Key is available) */}
      {/* Note: For v3, Google might recommend loading like: api.js?render=YOUR_SITE_KEY */}
      {/* Loading just api.js and using grecaptcha.ready() works too. */}
      {/* The Script component handles adding it once. */}
      {siteKey ? (
          <Script
            src={`https://www.google.com/recaptcha/api.js?render=${siteKey}`}
            strategy="afterInteractive" // Load after page is interactive
            onLoad={handleRecaptchaLoad}
            onError={(e) => {
              console.error("Failed to load reCAPTCHA script:", e);
              setError("Critical security component failed to load. Please refresh the page or contact support.");
              setRecaptchaReady(false); // Ensure form stays disabled
              setRecaptchaLoaded(false); // Mark as not loaded
            }}
          />
      ) : (
        // Render placeholder or nothing if siteKey is missing, error state is handled in useEffect
        null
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
                  id="email" // Ensure this ID is unique on your page!
                  type="email"
                  placeholder="minimis@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading} // Disable input while loading
                />
              </div>

              {/* No reCAPTCHA v2 container needed */}

              <Button
                type="submit"
                className="w-full"
                // Disable if loading, or if reCAPTCHA isn't ready, or if siteKey is missing
                disabled={loading || !recaptchaReady || !siteKey}
              >
                {loading ? "Sending..." : "Send Magic Link"}
              </Button>

              {/* Optional: Display reCAPTCHA v3 badge info */}
              {!loading && recaptchaReady && siteKey && (
                  <p className="text-xs text-muted-foreground text-center px-4">
                    This site is protected by reCAPTCHA and the Google&nbsp;
                    <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer" className="underline">Privacy Policy</a> and&nbsp;
                    <a href="https://policies.google.com/terms" target="_blank" rel="noreferrer" className="underline">Terms of Service</a> apply.
                  </p>
              )}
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
  );
}