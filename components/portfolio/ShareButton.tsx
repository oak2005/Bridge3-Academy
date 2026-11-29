"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { TactileButton } from "@/components/motion/MotionPrimitives";

export function ShareButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  function share() {
    if (navigator.share) {
      navigator.share({ title: "Bridge3 Academy Portfolio", url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <TactileButton type="button" onClick={share} className="px-4 py-2 text-xs">
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Link copied</span>
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Share this profile</span>
        </>
      )}
    </TactileButton>
  );
}
