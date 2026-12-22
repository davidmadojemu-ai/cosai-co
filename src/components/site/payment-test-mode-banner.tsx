import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { getPaddleEnvironment } from "@/lib/paddle";
import { cn } from "@/lib/utils";

export interface PaymentTestModeBannerProps extends ComponentPropsWithoutRef<"p"> {}
/** Shown only while payments run in test mode; renders nothing on the published site. */
export const PaymentTestModeBanner = forwardRef<HTMLParagraphElement, PaymentTestModeBannerProps>(function PaymentTestModeBanner({ className, children, ...props }, ref) {
  if (getPaddleEnvironment() !== "sandbox") return null;
  return <p {...props} ref={ref} role="note" className={cn("rounded-2xl border border-signal bg-signal/30 px-5 py-3 text-center text-sm text-foreground", className)}>
    {children ?? <>All payments made in the preview are in test mode. Test credits are shown here but cannot be spent on scripts.{" "}
      <a href="https://docs.lovable.dev/features/payments#test-and-live-environments" target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">Read more</a></>}
  </p>;
});
