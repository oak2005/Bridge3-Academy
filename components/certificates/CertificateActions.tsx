"use client";

import { useState } from "react";
import { Check, Link2, Printer } from "lucide-react";
import { XBrandIcon } from "@/components/ui/BrandIcons";
import { TactileButton } from "@/components/motion/MotionPrimitives";

interface Props {
  certificateNumber: string;
  studentName: string;
  trackTitle: string;
}

export function CertificateActions({
  certificateNumber,
  studentName,
  trackTitle,
}: Props) {
  const [copied, setCopied] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const tweetText = encodeURIComponent(
    `I just earned my Certificate of Completion in ${trackTitle} from @Bridge3Academy (${studentName})! Verify my credential here: ${
      typeof window !== "undefined" ? window.location.href : ""
    }`
  );
  const twitterShareUrl = `https://twitter.com/intent/tweet?text=${tweetText}`;

  return (
    <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border hairline-border bg-paper-raised p-4 keylight-edge">
      <div className="flex items-center gap-2.5">
        <span className="flex h-2.5 w-2.5 rounded-full bg-accent animate-pulse" />
        <span className="font-mono text-xs font-medium text-ink">
          Verified Credential · {certificateNumber}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <TactileButton
          onClick={handlePrint}
          type="button"
          variant="secondary"
          className="px-3.5 py-2 text-xs"
        >
          <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Print / Save PDF</span>
        </TactileButton>

        <TactileButton
          onClick={handleCopyLink}
          type="button"
          variant="secondary"
          className="px-3.5 py-2 text-xs"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
              <span>Link Copied</span>
            </>
          ) : (
            <>
              <Link2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Copy Verification Link</span>
            </>
          )}
        </TactileButton>

        <a
          href={twitterShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-accent-contrast shadow-tactile transition-colors hover:bg-accent-hover"
        >
          <XBrandIcon className="h-3 w-3" />
          <span>Share on X</span>
        </a>
      </div>
    </div>
  );
}
