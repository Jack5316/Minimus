import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import fs from 'fs';
import path from 'path';

const logToFile = (message: string) => {
  try {
    const logPath = path.join(process.cwd(), 'logs', 'auth.log');
    const timestamp = new Date().toISOString();
    fs.appendFileSync(logPath, `${timestamp} - TEST-COOKIE: ${message}\n`);
  } catch (err) {
    console.error('Failed to write to log file:', err);
  }
};

export async function GET(): Promise<NextResponse> {
  try {
    // Get all cookies
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    const sessionCookie = cookieStore.get('session');
    
    // Log to file
    logToFile("Test cookie request received");
    logToFile(`All cookies: ${JSON.stringify(allCookies.map(c => ({ name: c.name, value: c.value ? c.value.substring(0, 5) + '...' : 'none' })))}`);
    
    if (sessionCookie) {
      logToFile(`Session cookie found: ${sessionCookie.value.substring(0, 10)}...`);
      
      // Return HTML response with cookie info
      const html = `<!DOCTYPE html>
<html>
<head>
  <title>Cookie Test</title>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
    button { padding: 10px; margin: 10px 0; }
    pre { background: #f5f5f5; padding: 10px; border-radius: 5px; overflow: auto; }
  </style>
</head>
<body>
  <h1>Cookie Test Page</h1>
  <h2>Current Cookies:</h2>
  <pre id="cookieInfo">${JSON.stringify(allCookies.map(c => ({ 
    name: c.name, 
    value: c.value ? (c.value.length > 10 ? c.value.substring(0, 10) + '...' : c.value) : 'none'
  })), null, 2)}</pre>
  
  <h2>Session Cookie Value:</h2>
  <pre>${sessionCookie.value.substring(0, 20)}...</pre>
  
  <h2>Actions:</h2>
  <button onclick="setCookie()">Set Test Cookie</button>
  <button onclick="window.location.href='/profile'">Go to Profile</button>
  <button onclick="clearCookies()">Clear All Cookies</button>
  
  <h2>LocalStorage:</h2>
  <pre id="localStorageInfo"></pre>
  
  <script>
    function setCookie() {
      document.cookie = "test_cookie=value123; path=/;";
      document.cookie = "session_test=test123; path=/;";
      alert('Test cookies set');
      window.location.reload();
    }
    
    function clearCookies() {
      const cookies = document.cookie.split(";");
      for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i];
        const eqPos = cookie.indexOf("=");
        const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
        document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;";
      }
      alert('All cookies cleared');
      window.location.reload();
    }
    
    function showLocalStorage() {
      const el = document.getElementById('localStorageInfo');
      try {
        const items = {};
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key) {
            items[key] = localStorage.getItem(key);
          }
        }
        el.textContent = JSON.stringify(items, null, 2);
      } catch (e) {
        el.textContent = 'Cannot read localStorage: ' + e.message;
      }
    }
    
    document.addEventListener('DOMContentLoaded', showLocalStorage);
  </script>
</body>
</html>`;
      
      return new NextResponse(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8'
        }
      });
    } else {
      logToFile("No session cookie found, setting test cookie");
      
      // Create response with test cookie
      const response = NextResponse.json({ 
        status: "no_session_cookie_found",
        message: "Test cookie set for diagnosis" 
      });
      
      // Set test cookie
      response.cookies.set("test_cookie", "test_value", {
        httpOnly: false,
        path: "/",
        maxAge: 60 * 60 * 24 // 1 day
      });
      
      return response;
    }
  } catch (error) {
    console.error("Cookie test error:", error);
    logToFile(`Cookie test error: ${error instanceof Error ? error.message : String(error)}`);
    return NextResponse.json({ error: "Cookie test failed" }, { status: 500 });
  }
}