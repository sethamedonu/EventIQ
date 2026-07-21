import Link from "next/link";

interface PublicNavProps {
  eventName?: string;
}

export function PublicNav({ eventName = "EventIQ" }: PublicNavProps) {
  return (
    <nav className="fixed top-0 inset-x-0 z-30 border-b bg-background/80 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <span className="text-base font-bold text-primary">{eventName}</span>
        <div className="flex items-center gap-2">
          <Link
            href="/register"
            className="rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            Register
          </Link>
          <Link
            href="/auth"
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Staff Sign In
          </Link>
        </div>
      </div>
    </nav>
  );
}
