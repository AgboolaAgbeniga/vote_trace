"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

export function ReceiptCopyActions({
  referenceNo,
  shareSlug,
  primaryHash,
}: {
  referenceNo: string;
  shareSlug: string;
  primaryHash: string | null;
}) {
  const [copied, setCopied] = useState<string | null>(null);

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
          {copied === "link" ? "RECEIPT LINK COPIED" : "COPY SHAREABLE LINK"}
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
        <span>{copied === "ref" ? "REF COPIED" : "COPY REFERENCE NO"}</span>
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
          <span>{copied === "hash" ? "SHA-256 COPIED" : "COPY SHA-256"}</span>
        </button>
      )}
    </div>
  );
}
