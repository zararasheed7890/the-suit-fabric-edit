import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-md px-5 py-28 text-center">
      <h1 className="text-4xl">We couldn't open the shop shelves</h1>
      <p className="mt-3 text-muted-foreground">Please try again in a moment.</p>
      <Button
        className="mt-6 rounded-full"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="mx-auto max-w-md px-5 py-28 text-center">
      <h1 className="text-4xl">We couldn't find that piece</h1>
      <p className="mt-3 text-muted-foreground">It may have been taken off the shelf.</p>
      <Button asChild className="mt-6 rounded-full">
        <Link to="/">Back to the shop</Link>
      </Button>
    </div>
  );
}
