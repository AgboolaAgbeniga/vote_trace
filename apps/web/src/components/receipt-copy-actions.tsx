"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";
import { useLocale } from "@/lib/locale-context";

export function ReceiptCopyActions({
  referenceNo,
  shareSlug,
  primaryHash,
}: {
  referenceNo: string;
  shareSlug: string;
  primaryHash: string | null;
}) {
  const { t } = useLocale();
  const [copied, setCopied] = useState<string | null>(null);

  const shareUrl = `https://votetrace.ng/submissions/${encodeURIComponent(shareSlug)}`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `VoteTrace Nigeria Citizen Receipt ${referenceNo} (SHA-256 sealed Form EC8A proof): ${shareUrl}`
  )}`;

  function copyValue(key: string, value: string) {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  return (
    <div className="flex flex-wrap gap-2.5">
      <button
        type="button"
        onClick={() =>
          copyValue("link", `${window.location.origin}/submissions/${shareSlug}`)
        }
        className="vt-btn-primary gap-2"
      >
        {copied === "link" ? (
          <Check className="h-4 w-4" />
        ) : (
          <Share2 className="h-4 w-4" />
        )}
        <span>
          {copied === "link" ? t.copyShareLinkDone : t.copyShareLink}
        </span>
      </button>

      <button
        type="button"
        onClick={() => copyValue("ref", referenceNo)}
        className="vt-btn-outline gap-2"
      >
        {copied === "ref" ? (
          <Check className="h-4 w-4" />
        ) : (
          <Copy className="h-4 w-4" />
        )}
        <span>{copied === "ref" ? t.copyRefNoDone : t.copyRefNo}</span>
      </button>

      {primaryHash && (
        <button
          type="button"
          onClick={() => copyValue("hash", primaryHash)}
          className="vt-btn-secondary gap-2 font-mono text-xs font-bold uppercase tracking-[1.3px]"
        >
          {copied === "hash" ? (
            <Check className="h-4 w-4 text-vt-green" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          <span>{copied === "hash" ? t.copySha256Done : t.copySha256}</span>
        </button>
      )}

      <a
        href={whatsappShareUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="vt-btn-outline inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[1.3px]"
      >
        <MessageCircle className="h-4 w-4" />
        <span>Share on WhatsApp</span>
      </a>
    </div>
  );
}
