"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft, Mail } from "lucide-react";
import Link from "next/link";
import { useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import confetti from "canvas-confetti";

function CheckEmailContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const headingRef = useRef<HTMLHeadingElement>(null);
  
  useEffect(() => {
    const heading = headingRef.current;
    if (!heading) return;
    
    const handleMouseEnter = () => {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#1E40AF', '#3B82F6', '#93C5FD', '#DBEAFE', '#F59E0B'],
        disableForReducedMotion: true,
      });
    };
    
    heading.addEventListener('mouseenter', handleMouseEnter);
    
    return () => {
      heading.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, []);

  return (
    <div className="container flex flex-col items-center justify-center max-w-lg min-h-[600px] py-12">
      <div className="flex flex-col items-center space-y-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          <Mail className="h-10 w-10" />
        </div>

        <div className="flex flex-col space-y-2">
          <h1 
            ref={headingRef}
            className="text-2xl font-semibold tracking-tight cursor-pointer hover:text-primary transition-colors"
          >
            Check your email
          </h1>
          <p className="text-sm text-muted-foreground">
            We&apos;ve sent a magic link to{" "}
            <span className="font-medium">{email}</span>
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs text-muted-foreground">
            Didn&apos;t receive an email? Check your spam folder or try again
          </p>
          <Link href="/login">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to login
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckEmailPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CheckEmailContent />
    </Suspense>
  );
}
