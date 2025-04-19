"use client";

import { useState, useEffect } from "react";
import { formatDistanceToNow, format } from "date-fns";

interface ClientTimeProps {
  date: Date;
  className?: string;
}

export function ClientTime({ date, className }: ClientTimeProps) {
  const [formattedDate, setFormattedDate] = useState<string>(
    // Initial state uses a stable format that won't change between server and client
    format(date, "MMM d, yyyy")
  );
  
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Mark as mounted
    setMounted(true);
    
    // Update to relative time once mounted on client
    setFormattedDate(formatDistanceToNow(date, { addSuffix: true }));
    
    // Optional: Set up an interval to refresh the time periodically
    const intervalId = setInterval(() => {
      setFormattedDate(formatDistanceToNow(date, { addSuffix: true }));
    }, 60000); // Update every minute
    
    return () => clearInterval(intervalId);
  }, [date]);

  return <span className={className}>{formattedDate}</span>;
}
