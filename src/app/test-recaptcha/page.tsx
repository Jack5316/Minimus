"use client";

import React, { useState, useEffect } from 'react';
import Script from 'next/script';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Define a separate interface to use with type assertion
interface ReCaptchaInstance {
  ready: (callback: () => void) => void;
  execute: (siteKey: string, options: { action: string }) => Promise<string>;
}

export default function TestRecaptchaPage() {
  const [recaptchaReady, setRecaptchaReady] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Listen for custom dev event
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') {
      const handleDevReady = () => {
        console.log('Development reCAPTCHA ready event received');
        setRecaptchaReady(true);
      };
      
      document.addEventListener('devRecaptchaReady', handleDevReady);
      
      return () => {
        document.removeEventListener('devRecaptchaReady', handleDevReady);
      };
    }
  }, []);

  const handleScriptLoad = () => {
    console.log('reCAPTCHA script loaded');
    if (typeof window !== 'undefined' && window.grecaptcha) {
      (window.grecaptcha as ReCaptchaInstance).ready(() => {
        console.log('reCAPTCHA is ready');
        setRecaptchaReady(true);
      });
    }
  };

  const handleTestRecaptcha = async () => {
    setLoading(true);
    try {
      let token;
      
      // In development, use a dummy token
      if (process.env.NODE_ENV !== 'production') {
        console.log('Development mode: Using dummy token');
        token = 'development_dummy_token';
      } else {
        // In production, get a real token
        token = await (window.grecaptcha as ReCaptchaInstance).execute(
          process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!,
          { action: 'test' }
        );
      }
      
      console.log('Token received:', token ? 'Token present' : 'No token');
      
      const response = await fetch('/api/test-recaptcha', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ recaptchaToken: token }),
      });
      
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Error testing reCAPTCHA:', error);
      setResult({ error: 'Failed to test reCAPTCHA' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container flex flex-col items-center justify-center max-w-lg min-h-[600px] py-12">
      {/* Only load reCAPTCHA script in production */}
      {process.env.NODE_ENV === 'production' && (
        <Script
          src={`https://www.google.com/recaptcha/api.js?render=${process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}`}
          strategy="beforeInteractive"
          onLoad={handleScriptLoad}
        />
      )}
      
      {/* In development, set recaptchaReady to true immediately */}
      {process.env.NODE_ENV !== 'production' && (
        <script
          dangerouslySetInnerHTML={{
            __html: `
              console.log('Development mode: Auto-setting reCAPTCHA as ready');
              setTimeout(() => { 
                document.dispatchEvent(new Event('devRecaptchaReady'));
              }, 500);
            `
          }}
        />
      )}
      
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Test reCAPTCHA v3</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            {process.env.NODE_ENV !== 'production' ? (
              <div className="p-3 bg-blue-50 rounded-lg mb-3">
                <p className="font-medium">Development Mode</p>
                <p className="text-sm text-gray-600">
                  Using a dummy token for reCAPTCHA since localhost is not in the list of supported domains.
                </p>
              </div>
            ) : (
              <p>
                Site Key: {process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.substring(0, 10)}...
              </p>
            )}
            <p>Status: {recaptchaReady ? 'Ready' : 'Loading...'}</p>
          </div>
          
          <Button 
            onClick={handleTestRecaptcha} 
            disabled={!recaptchaReady || loading}
            className="w-full"
          >
            {loading ? 'Testing...' : 'Test reCAPTCHA'}
          </Button>
          
          {result && (
            <pre className="mt-4 p-4 bg-gray-100 rounded overflow-auto max-h-60">
              {JSON.stringify(result, null, 2)}
            </pre>
          )}
        </CardContent>
      </Card>
    </div>
  );
}