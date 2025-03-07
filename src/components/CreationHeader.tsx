import { type FC } from 'react';
import { Avatar, AvatarImage } from "@/components/ui/avatar";

interface CreationHeaderProps {
  // Add props if needed
}

export const CreationHeader: FC<CreationHeaderProps> = () => {
  return (
    <div>
      <h1 className="mb-7 mt-9 max-w-3xl text-4xl font-bold md:mb-10 md:text-7xl">
        Creation Title
      </h1>
      <div className="flex items-center gap-3 text-sm md:text-base">
        <Avatar className="h-8 w-8 border">
          <AvatarImage src="https://github.com/shadcn.png" />
        </Avatar>
        <span>
          <a href="#" className="font-medium">
            Creator Name
          </a>
          <span className="ml-1 text-muted-foreground">
            powered by <a href="#">Model Name</a>
          </span>
        </span>
      </div>
    </div>
  );
};
