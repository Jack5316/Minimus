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

export function SignUpForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="p-6 md:p-8">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col items-center text-center">
                <h1 className="text-2xl font-bold">Join Minimis</h1>
                <p className="text-balance text-muted-foreground">
                  Create your account to start sharing your models and creations
                </p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="minimis@example.com"
                  required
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
                />
                <p className="text-sm text-muted-foreground">
                  Choose a fun, anonymous username
                </p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="accountType">Account Type</Label>
                <Select>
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
              <Button type="submit" className="w-full">
                Create Account
              </Button>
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
              <div className="relative z-10 text-white">
                <blockquote className="space-y-2">
                  <p className="text-lg">
                    &ldquo;Minimis has revolutionized how we teach AI in our classrooms.
                    The pre-compiled models make it accessible for students of all skill levels.&rdquo;
                  </p>
                  <footer className="text-sm">- Dr. Sarah Chen, Computer Science Professor</footer>
                </blockquote>
              </div>
              <img
                src="/placeholder.svg"  // Replace with your image
                alt="AI Education"
                className="absolute inset-0 h-full w-full object-cover opacity-30"
              />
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
