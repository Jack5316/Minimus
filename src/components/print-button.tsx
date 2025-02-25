"use client"

import { Button } from "@/components/ui/button"
import { PrinterIcon } from "lucide-react"

export function PrintButton() {
  return (
    <Button variant="outline" className="hidden md:inline-flex" onClick={() => window.print()}>
      <PrinterIcon className="mr-2 h-4 w-4" />
      Print
    </Button>
  )
}
