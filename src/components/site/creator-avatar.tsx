import { forwardRef, useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const BUCKET = "creator-avatars";
const TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_BYTES = 2 * 1024 * 1024;
const SIZES = { md: "size-16 text-xl", lg: "size-32 text-4xl" } as const;

export interface CreatorAvatarProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** The signed-in account's id; a creator can only reach their own photo. */
  accountId: string;
  name: string | null;
  hasPhoto: boolean;
  size?: keyof typeof SIZES;
  /** Use "onDark" on the dark setup sheet. */
  tone?: "default" | "onDark";
  /** Called after a photo is saved, so the profile can record that one exists. */
  onPhotoSaved?: () => void;
  disabled?: boolean;
}
/** The creator's private profile photo with an upload button; shows their initial until a photo exists. */
export const CreatorAvatar = forwardRef<HTMLDivElement, CreatorAvatarProps>(function CreatorAvatar({ accountId, name, hasPhoto, size = "lg", tone = "default", onPhotoSaved, disabled = false, className, ...props }, ref) {
  const input = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const path = `${accountId}/avatar`;
  useEffect(() => {
    if (!hasPhoto) return;
    let active = true;
    void supabase.storage.from(BUCKET).createSignedUrl(path, 3600).then(({ data }) => { if (active && data) setUrl(data.signedUrl); });
    return () => { active = false; };
  }, [hasPhoto, path]);
  const choose = async (file: File | undefined) => {
    if (!file || busy) return;
    if (!TYPES.includes(file.type)) { setProblem("Choose a PNG, JPEG or WebP image."); return; }
    if (file.size > MAX_BYTES) { setProblem("Choose an image under 2 MB."); return; }
    setBusy(true); setProblem(null);
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: true, contentType: file.type });
    if (error) { setProblem("Your photo could not be saved. Please try again."); setBusy(false); return; }
    const signed = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
    setUrl(signed.data?.signedUrl ?? null);
    setBusy(false);
    onPhotoSaved?.();
  };
  return <div {...props} ref={ref} className={cn("flex flex-col items-center gap-4", className)}>
    <Avatar className={cn("border-4 border-lilac/30 bg-lilac", SIZES[size])}>
      {url ? <AvatarImage src={url} alt={name ? `${name}'s profile photo` : "Your profile photo"} className="object-cover" /> : null}
      <AvatarFallback className="bg-lilac font-display font-bold text-matte">{(name?.trim()[0] ?? "C").toUpperCase()}</AvatarFallback>
    </Avatar>
    <input ref={input} type="file" accept={TYPES.join(",")} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(event) => { void choose(event.target.files?.[0]); event.target.value = ""; }} />
    <Button type="button" variant="outline" className={cn("rounded-xl", tone === "onDark" && "border-butter/20 bg-transparent text-butter hover:bg-butter/10 hover:text-butter")} disabled={busy || disabled} onClick={() => input.current?.click()}>{busy ? "Uploading…" : hasPhoto || url ? "Change photo" : "Upload photo"}</Button>
    {problem ? <p role="alert" className="text-sm text-orange">{problem}</p> : null}
  </div>;
});
