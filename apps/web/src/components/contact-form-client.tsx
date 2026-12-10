"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Mail, MapPin, MessageCircle, Send } from "lucide-react";
import { WHATSAPP_CHANNEL_URL } from "@/lib/seo";
import {
  SUPPORT_CATEGORY_LABELS,
  SUPPORT_TICKET_CATEGORIES,
  type SupportTicketCategory,
} from "@votetrace/shared";

export function ContactFormClient({
  defaultEmail,
  defaultName,
}: {
  defaultEmail?: string | null;
  defaultName?: string | null;
}) {
  const [category, setCategory] = useState<SupportTicketCategory>("GENERAL_SUPPORT");
  const [senderName, setSenderName] = useState(defaultName ?? "");
  const [senderEmail, setSenderEmail] = useState(defaultEmail ?? "");
  const [organizationName, setOrganizationName] = useState("");
  const [subject, setSubject] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [ticketCode, setTicketCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/v1/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category,
        senderName,
        senderEmail,
        organizationName: organizationName || null,
        subject,
        messageBody,
        websiteHoneypot,
      }),
    });
    const json = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(json.error ?? "Unable to submit message.");
      return;
    }
    setTicketCode(json.data.ticketCode);
    setSubject("");
    setMessageBody("");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <section className="rounded-feature border border-vt-frame bg-white p-6 sm:p-8 lg:col-span-8 space-y-5">
        {ticketCode ? (
          <div className="rounded-feature border border-vt-green bg-emerald-50 p-6 space-y-3">
            <div className="flex items-center gap-2 text-emerald-900">
              <CheckCircle2 className="h-5 w-5" />
              <span className="font-mono text-xs font-bold uppercase tracking-[1.3px]">
                MESSAGE RECEIVED | {ticketCode}
              </span>
            </div>
            <p className="text-sm text-emerald-950">
              Your message has been logged in the VoteTrace Nigeria Governance
              Inbox under reference <strong>{ticketCode}</strong>. Our team will
              reply directly to <strong>{senderEmail}</strong>.
            </p>
            <button
              type="button"
              onClick={() => setTicketCode(null)}
              className="vt-btn-outline text-xs"
            >
              SEND ANOTHER MESSAGE
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-ledger border border-red-400 bg-red-50 p-3 text-sm text-red-900">
                {error}
              </div>
            )}

            {/* Invisible anti-bot honeypot */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={websiteHoneypot}
              onChange={(e) => setWebsiteHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <div>
              <label
                htmlFor="contact-category"
                className="vt-mono-label text-vt-secondary"
              >
                Inquiry Category
              </label>
              <select
                id="contact-category"
                name="category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SupportTicketCategory)}
                className="vt-input vt-select mt-1 w-full"
              >
                {SUPPORT_TICKET_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {SUPPORT_CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="vt-mono-label text-vt-secondary"
                >
                  Full Name
                </label>
                <input
                  id="contact-name"
                  name="senderName"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your full name"
                  className="vt-input mt-1 w-full"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="vt-mono-label text-vt-secondary"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  name="senderEmail"
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="you@example.org"
                  className="vt-input mt-1 w-full"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-org"
                className="vt-mono-label text-vt-secondary"
              >
                Organization / Mission / Media Outlet (Optional)
              </label>
              <input
                id="contact-org"
                name="organizationName"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                placeholder="e.g. Observer Mission, CSO, Newsroom, or Citizen"
                className="vt-input mt-1 w-full"
              />
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="vt-mono-label text-vt-secondary"
              >
                Subject
              </label>
              <input
                id="contact-subject"
                name="subject"
                required
                minLength={4}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of your inquiry"
                className="vt-input mt-1 w-full"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="vt-mono-label text-vt-secondary"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                name="messageBody"
                required
                minLength={15}
                rows={5}
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                placeholder="Provide details, relevant polling-unit code, or accreditation reference..."
                className="vt-input mt-1 w-full"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="vt-btn-primary inline-flex items-center gap-2 text-xs"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? "SENDING MESSAGE..." : "SUBMIT MESSAGE"}
            </button>
          </form>
        )}
      </section>

      <aside className="rounded-feature border border-vt-frame bg-vt-slate/40 p-6 lg:col-span-4 space-y-4">
        <div className="flex items-center gap-2 text-vt-green">
          <Mail className="h-5 w-5" />
          <h2 className="vt-mono-label">Direct Governance Desk</h2>
        </div>
        <p className="text-sm leading-relaxed text-vt-muted">
          Messages submitted here route directly into the VoteTrace Nigeria
          Super-Admin Governance Inbox with tracked reference numbers.
        </p>
        <div className="space-y-2 border-t border-vt-frame pt-4 text-xs text-vt-secondary">
          <p>
            <strong className="text-vt-white">Direct Email:</strong>{" "}
            <a href="mailto:admin@votetrace.ng" className="text-vt-green underline">
              admin@votetrace.ng
            </a>
          </p>
          <p>
            <strong className="text-vt-white">NDPA 2023 Deletion SLA:</strong>{" "}
            Processed within 30 calendar days.
          </p>
          <p>
            <strong className="text-vt-white">Legal Holds &amp; Security:</strong>{" "}
            Automatically flagged as URGENT priority.
          </p>
        </div>
        <div className="space-y-2.5 border-t border-vt-frame pt-4">
          <a
            href={WHATSAPP_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="vt-btn-outline flex w-full items-center justify-center gap-2 text-xs"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Join 2027 WhatsApp Channel</span>
          </a>
          <Link
            href="/onboarding"
            className="vt-btn-primary flex w-full items-center justify-center gap-2 text-xs"
          >
            <MapPin className="h-4 w-4" />
            <span>Adopt Your Polling Unit</span>
          </Link>
        </div>
      </aside>
    </div>
  );
}
