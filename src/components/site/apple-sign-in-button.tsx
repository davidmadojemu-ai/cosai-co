import { forwardRef } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import blackLogo from "@/assets/logos/apple-sign-in-black.svg";
import whiteLogo from "@/assets/logos/apple-sign-in-white.svg";

const LABELS = {
  continue: "Continue with Apple",
  "sign-in": "Sign in with Apple",
  "sign-up": "Sign up with Apple",
} as const;

export interface AppleSignInButtonProps extends Omit<ButtonProps, "children" | "variant" | "size" | "asChild"> {
  /** Apple-approved wording. Match the verb used by neighbouring providers. */
  variant?: keyof typeof LABELS;
}

/** Apple-branded account action; uses original Apple artwork and mandated monochrome tokens. */
export const AppleSignInButton = forwardRef<HTMLButtonElement, AppleSignInButtonProps>(function AppleSignInButton(
  { variant = "continue", className, type = "button", ...props }, ref,
) {
  return <Button {...props} ref={ref} type={type} variant="ghost" size="default"
    className={cn("relative w-full min-w-(--apple-sign-in-min-width) gap-0 overflow-hidden border border-(--apple-sign-in-black) bg-(--apple-sign-in-black) px-[8%] py-0 font-(family-name:--apple-sign-in-font) text-(length:--apple-sign-in-text-size) text-(--apple-sign-in-white) hover:bg-(--apple-sign-in-black) hover:text-(--apple-sign-in-white) dark:border-(--apple-sign-in-white) dark:bg-(--apple-sign-in-white) dark:text-(--apple-sign-in-black) dark:hover:bg-(--apple-sign-in-white) dark:hover:text-(--apple-sign-in-black)", className)}>
    <img src={whiteLogo} alt="" aria-hidden="true" className="absolute left-1 h-full w-auto dark:hidden" />
    <img src={blackLogo} alt="" aria-hidden="true" className="absolute left-1 hidden h-full w-auto dark:block" />
    {LABELS[variant]}
  </Button>;
});