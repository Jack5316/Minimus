"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { InfoCircledIcon } from "@radix-ui/react-icons"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Sparkles, AlertCircle } from "lucide-react"
import Image from "next/image";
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
const RECAPTCHA_ACTION = 'signup';

export function SignUpForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showWelcomeMessage, setShowWelcomeMessage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [recaptchaReady, setRecaptchaReady] = useState(false); // Indicates if grecaptcha.ready has fired
  const [recaptchaLoaded, setRecaptchaLoaded] = useState(false); // Indicates if the script tag has loaded

  // Local state for form fields
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student"); // "student", "teacher", or "universityPartner"
  const [username, setUsername] = useState("");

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

  // Check for email parameter in URL
  useEffect(() => {
    const emailParam = searchParams.get("email");
    if (emailParam) {
      setEmail(emailParam);
      setShowWelcomeMessage(true);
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

  // Handle form submission
  async function handleSignUp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // Ensure site key is present and reCAPTCHA is ready before proceeding
    if (!siteKey || !recaptchaReady) {
      setError("Security check not ready. Please wait or refresh the page.");
      if (!siteKey) console.error("Signup halted: Site key missing.");
      if (!recaptchaReady) console.error("Signup halted: reCAPTCHA not ready.");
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

    try {
      // Call your /api/signup endpoint
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          userRole: role, // Must match the Prisma enum: "student" | "teacher" | "universityPartner"
          username,
          recaptchaToken // Send the v3 token
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          // Check if it's a username or email conflict
          if (data.error && data.error.includes("username")) {
            setError(data.error);
          } else if (data.error && data.error.includes("email")) {
            setError("An account with this email already exists. Please log in instead.");
          } else {
            setError(data.error || "An account with this email already exists. Please log in instead.");
          }
          return;
        }
        setError(data.error || "Failed to create account. Please try again.");
        return;
      }

      if (data.success) {
        // Signup successful; redirect to login with email parameter
        router.push(`/login?email=${encodeURIComponent(email)}&new=true`);
      } else {
        setError(data.error || "Unknown signup error");
      }
    } catch (error) {
      console.error("Signup error:", error);
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      {/* Load reCAPTCHA script (ensure Site Key is available) */}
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
            We noticed you don&apos;t have an account yet. Let&apos;s create one for you!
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
      <Card className="overflow-hidden">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form onSubmit={handleSignUp} className="p-6 md:p-8">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col items-center text-center">
                <h1 className="text-2xl font-bold">Join Minimis</h1>
                <p className="text-balance text-muted-foreground">
                  Create your account to start sharing now
                </p>
              </div>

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
              <div className="grid gap-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="username">Username</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <InfoCircledIcon className="h-4 w-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[220px] space-y-2">
                        <p>For your privacy and safety:</p>
                        <ul className="list-inside list-disc text-sm">
                          <li>Don&apos;t use your real name</li>
                          <li>Don&apos;t include your age</li>
                          <li>Don&apos;t use your school name</li>
                          <li>Don&apos;t use personal information</li>
                        </ul>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <Input
                  id="username"
                  type="text"
                  placeholder="coolAIexplorer123"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
                <p className="text-sm text-muted-foreground">
                  Choose a fun, anonymous username
                </p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="accountType">Account Type</Label>
                <Select
                  value={role}
                  onValueChange={(val) => setRole(val)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="teacher">Teacher</SelectItem>
                    <SelectItem value="universityPartner">University Partner</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={loading || !recaptchaReady || !siteKey}
              >
                {loading ? "Creating..." : "Create Account"}
              </Button>

              {/* Optional: Display reCAPTCHA v3 badge info */}
              {!loading && recaptchaReady && siteKey && (
                <p className="text-xs text-muted-foreground text-center px-4 mt-2">
                  This site is protected by reCAPTCHA and the Google&nbsp;
                  <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer" className="underline">Privacy Policy</a> and&nbsp;
                  <a href="https://policies.google.com/terms" target="_blank" rel="noreferrer" className="underline">Terms of Service</a> apply.
                </p>
              )}
              <div className="text-center text-sm">
                Already have an account?{" "}
                <a href="/login" className="underline underline-offset-4">
                  Login
                </a>
              </div>
            </div>
          </form>
          <div className="relative hidden bg-muted md:block">
            <div className="absolute inset-0 bg-zinc-900/80" />
            <div className="relative flex h-full items-center justify-center p-6">
              <div className="absolute inset-0">
                <Image
                  src="/signup.jpeg"
                  alt="AI Education"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  priority
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary">
        By clicking continue, you agree to our <a href="/terms">Terms of Service</a>{" "}
        and <a href="/privacy">Privacy Policy</a>.
      </div>
    </div>
  )
}
