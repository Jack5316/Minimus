import { type FC } from 'react';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Download, Share2, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { type License } from "@prisma/client";

interface CreationSidebarProps {
  activeSection: string | null;
  license: License;
}

export const CreationSidebar: FC<CreationSidebarProps> = ({ activeSection, license }) => {
  return (
    <div className="order-1 flex h-fit flex-col text-sm lg:sticky lg:top-8 lg:order-none lg:col-span-3 lg:col-start-10 lg:text-xs">
      {/* Download Button */}
      <div className="mb-6">
        <Button className="w-full" size="lg">
          <Download className="mr-2 h-4 w-4" />
          Download Files
        </Button>
      </div>

      {/* License Information */}
      <div className="mb-6 rounded-lg border p-4">
        <div className="flex items-center gap-2 mb-2">
          <h3 className="text-sm font-medium">License</h3>
          <Badge variant="secondary">{license.name}</Badge>
        </div>
        <p className="text-xs text-muted-foreground mb-2">{license.description}</p>
        {license.url && (
          <a
            href={license.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ExternalLink className="h-3 w-3" />
            View License Details
          </a>
        )}
      </div>

      {/* Navigation */}
      <div>
        <span className="text-xs font-medium">ON THIS PAGE</span>
        <nav className="mt-2 lg:mt-4">
          <ul className="space-y-1">
            <li>
              <a
                href="#description"
                className={cn(
                  "block py-1 transition-colors duration-200",
                  activeSection === "description"
                    ? "text-muted-foreground lg:text-primary"
                    : "text-muted-foreground hover:text-primary"
                )}
              >
                Description
              </a>
            </li>
            <li>
              <a
                href="#files"
                className={cn(
                  "block py-1 transition-colors duration-200",
                  activeSection === "files"
                    ? "text-muted-foreground lg:text-primary"
                    : "text-muted-foreground hover:text-primary"
                )}
              >
                Files
              </a>
            </li>
            <li>
              <a
                href="#comments"
                className={cn(
                  "block py-1 transition-colors duration-200",
                  activeSection === "comments"
                    ? "text-muted-foreground lg:text-primary"
                    : "text-muted-foreground hover:text-primary"
                )}
              >
                Comments
              </a>
            </li>
          </ul>
        </nav>
      </div>

      {/* Share Button */}
      <div className="mt-6">
        <Button variant="outline" className="w-full">
          <Share2 className="mr-2 h-4 w-4" />
          Share
        </Button>
      </div>
    </div>
  );
};
