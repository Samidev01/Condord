import { cn } from "@/lib/utils";

export function Alert({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "destructive" | "success";
}) {
  return (
    <div
      className={cn(
        "rounded-md border p-4 text-sm",
        variant === "destructive" && "border-destructive/50 bg-destructive/10 text-destructive",
        variant === "success" && "border-green-200 bg-green-50 text-green-800",
        variant === "default" && "border-border bg-muted/50",
        className
      )}
      {...props}
    />
  );
}
