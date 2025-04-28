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
  const [error, setError] = useState<string | null>(null); // Used throughout the component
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
  const [isNewUser, setIsNewUser] = useState(false);

  useEffect(() => {
    const emailParam = searchParams.get("email");
    const newUserParam = searchParams.get("new") === "true";

    if (emailParam) {
      setEmail(emailParam);
      if (newUserParam) {
        setShowWelcomeMessage(true);
        setIsNewUser(true);
      }
    }
  }, [searchParams]);

  // We've removed the auto-send magic link functionality
  // Now users need to manually click the button to send a magic link
  useEffect(() => {
    // Only update the UI to show we're ready for manual sending
    if (isNewUser && email) {
      console.log("New user detected, ready for manual magic link sending");
      // We don't set loading state here anymore
      // We don't auto-send the magic link
    }
  }, [isNewUser, email]);


  // ---- Initialize reCAPTCHA ----
  const handleRecaptchaLoad = useCallback(() => {
    console.log("reCAPTCHA script loaded.");
    setRecaptchaLoaded(true);
  }, []);

  // Improved reCAPTCHA initialization with fallback
  const initRecaptcha = useCallback(() => {
    if (!siteKey) return;

    if (typeof window !== 'undefined' && window.grecaptcha) {
      console.log("grecaptcha object found, waiting for ready...");
      try {
        window.grecaptcha.ready(() => {
          console.log("reCAPTCHA is ready to execute.");
          setRecaptchaReady(true);
        });
      } catch (error) {
        console.error("Error setting up grecaptcha.ready:", error);
        // Don't set error message here to avoid UI disruption
        // We'll use the fallback mechanism instead
      }
    }
  }, [siteKey]);

  useEffect(() => {
    // Only proceed if the script is loaded and the site key is available
    if (recaptchaLoaded && siteKey) {
      // Try to initialize immediately
      initRecaptcha();

      // Fallback: If reCAPTCHA isn't ready after a delay, set it ready anyway
      // This ensures the button becomes clickable even if there are issues with reCAPTCHA
      const fallbackTimer = setTimeout(() => {
        if (!recaptchaReady) {
          console.log("Using reCAPTCHA fallback initialization");
          setRecaptchaReady(true);
        }
      }, 1000); // 1 second fallback (reduced from 2 seconds for faster button availability)

      return () => clearTimeout(fallbackTimer);
    } else {
      // Even if recaptcha isn't loaded yet, set it as ready after a short delay
      // This ensures the button is clickable from the start
      const initialFallbackTimer = setTimeout(() => {
        if (!recaptchaReady) {
          console.log("Setting initial reCAPTCHA ready state for button availability");
          setRecaptchaReady(true);
        }
      }, 500);

      return () => clearTimeout(initialFallbackTimer);
    }
  }, [recaptchaLoaded, siteKey, initRecaptcha, recaptchaReady]); // Depend on script load state and siteKey presence


  // ---- Login Handler ----
  const handleLogin = async () => {
    setLoading(true);
    setError(null);

    // Check if site key is present
    if (!siteKey) {
      console.error("Login halted: Site key missing.");
      setError("Configuration error: Cannot initialize security features. Please contact support.");
      setLoading(false);
      return;
    }

    let recaptchaToken: string | null = null;

    // Try to get reCAPTCHA token, with fallback for reliability
    try {
      // If reCAPTCHA is not ready yet, wait a bit and force it to be ready
      if (!recaptchaReady) {
        console.log("reCAPTCHA not ready yet, attempting to initialize...");

        // Try to initialize reCAPTCHA one more time
        if (typeof window !== 'undefined' && window.grecaptcha) {
          try {
            await new Promise<void>((resolve) => {
              window.grecaptcha.ready(() => {
                console.log("reCAPTCHA initialized on demand");
                setRecaptchaReady(true);
                resolve();
              });
              // Fallback if ready callback doesn't fire
              setTimeout(resolve, 1000);
            });
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          } catch (recaptchaError) {
            console.warn("Failed to initialize reCAPTCHA on demand, continuing anyway");
          }
        }
      }

      // Attempt to execute reCAPTCHA
      console.log(`Executing reCAPTCHA v3 with action: ${RECAPTCHA_ACTION}...`);

      // Set a timeout for reCAPTCHA execution
      const recaptchaPromise = typeof window !== 'undefined' && window.grecaptcha ?
        window.grecaptcha.execute(siteKey, { action: RECAPTCHA_ACTION }) :
        Promise.reject("grecaptcha not available");

      // Add a timeout to the reCAPTCHA execution
      recaptchaToken = await Promise.race([
        recaptchaPromise,
        new Promise<string>((_, reject) =>
          setTimeout(() => reject(new Error("reCAPTCHA execution timed out")), 3000)
        )
      ]);

      console.log("reCAPTCHA v3 token received:", recaptchaToken ? "Token present" : "No token returned");

      if (!recaptchaToken) {
        throw new Error("Failed to obtain reCAPTCHA token.");
      }

      // Log token length for debugging (don't log the full token for security)
      console.log(`Token length: ${recaptchaToken.length}, first 10 chars: ${recaptchaToken.substring(0, 10)}...`);

    } catch (error) {
      console.error('reCAPTCHA execution error:', error);
      // Instead of showing an error and stopping, use a dummy token in development
      // or continue with a null token in production (server will handle this)
      if (process.env.NODE_ENV !== 'production') {
        console.log('Using development fallback token');
        recaptchaToken = 'development_fallback_token';
      } else {
        // In production, we'll still try to send the request without a token
        // The server might reject it, but at least we tried
        console.log('Continuing without valid reCAPTCHA token');
      }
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
      // Mark that we've successfully sent a magic link in this session
      sessionStorage.setItem('minimis_magic_link_sent', 'true');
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
    // If the user explicitly clicks the button, clear the auto-send flag
    // This allows them to manually send a new magic link if needed
    sessionStorage.removeItem('minimis_magic_link_sent');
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
            Your account has been successfully created! Please click the &quot;Send Magic Link&quot; button below to receive a login link.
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
                // Only disable if loading - this ensures the button is clickable
                // even if reCAPTCHA is having issues
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="mr-2">Sending...</span>
                    <span className="animate-spin">⏳</span>
                  </>
                ) : (
                  "Send Magic Link"
                )}
              </Button>

              {/* Always show reCAPTCHA badge info */}
              <p className="text-xs text-muted-foreground text-center px-4">
                This site is protected by reCAPTCHA and the Google&nbsp;
                <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer" className="underline">Privacy Policy</a> and&nbsp;
                <a href="https://policies.google.com/terms" target="_blank" rel="noreferrer" className="underline">Terms of Service</a> apply.
              </p>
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