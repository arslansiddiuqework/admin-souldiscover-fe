"use client";

import React, { useEffect, useState } from "react";
import { useContactMessages, useNewsletterSubscribers } from "@/hooks/useInbox";
import type { ContactMessage, ContactMessageStatus } from "@/services/inboxService";
import { Drawer } from "@/components/ui/Drawer";
import { useToast } from "@/components/providers";
import { PageHeader } from "@/components/layout/PageHeader";
import { MetricTile } from "@/components/layout/ScreenHero";

const STATUS_CHIPS = [
  { id: "all", label: "All" },
  { id: "new", label: "New" },
  { id: "read", label: "Read" },
  { id: "resolved", label: "Resolved" },
] as const;

const TOPIC_LABELS: Record<string, string> = {
  general: "General",
  support: "Support",
  account: "Account",
  consultation: "Sessions",
  privacy: "Privacy",
  feedback: "Feedback",
};

function statusPill(status: string) {
  if (status === "resolved") return "bg-[#EAF7EF] text-[#287D58] border-[#287D58]/25";
  if (status === "read") return "bg-[#EEF4FF] text-[#315FC2] border-[#4F7FE8]/25";
  return "bg-[#FFF0F6] text-[#B74783] border-[#B74783]/30";
}

function formatDate(value: string) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function InboxPage() {
  const [tab, setTab] = useState<"messages" | "subscribers">("messages");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [subscriberPage, setSubscriberPage] = useState(1);
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { messages, pagination, summary, isLoading, updateStatus, isUpdatingStatus } =
    useContactMessages({ search: debouncedSearch, status, page, limit: 20 });

  const subscribers = useNewsletterSubscribers({ page: subscriberPage, limit: 25 });

  const setMessageStatus = async (message: ContactMessage, next: ContactMessageStatus) => {
    try {
      await updateStatus({ id: message._id, status: next });
      setSelected((prev) => (prev && prev._id === message._id ? { ...prev, status: next } : prev));
      showToast(`Marked as ${next}`, "success");
    } catch {
      showToast("Failed to update message", "error");
    }
  };

  const openMessage = (message: ContactMessage) => {
    setSelected(message);
    if (message.status === "new") void setMessageStatus(message, "read");
  };

  return (
    <div className="page-shell">
      <PageHeader
        tone="sky"
        eyebrow="Support desk"
        title="Inbox"
        description="Messages sent from the website's contact form and people who joined the newsletter."
        meta={<span className="badge badge-sky">{summary.new} new</span>}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MetricTile tone="orchid" icon="mark_email_unread" label="New" value={summary.new} />
        <MetricTile tone="sky" icon="drafts" label="Read" value={summary.read} />
        <MetricTile tone="mint" icon="task_alt" label="Resolved" value={summary.resolved} />
        <MetricTile
          tone="violet"
          icon="group_add"
          label="Subscribers"
          value={subscribers.pagination.total}
        />
      </div>

      <div className="flex gap-1.5" role="tablist" aria-label="Inbox sections">
        {(["messages", "subscribers"] as const).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
              tab === id
                ? "border-transparent bg-[#B74783] text-white shadow-[0_8px_20px_rgba(183,71,131,0.28)]"
                : "border-[#EADCE5] bg-white text-[#795A70] hover:bg-[#FFF0F6]"
            }`}
          >
            {id === "messages" ? "Messages" : "Newsletter subscribers"}
          </button>
        ))}
      </div>

      {tab === "messages" ? (
        <>
          <div className="flex flex-col gap-3 rounded-[22px] border border-[#EADCE5] bg-white p-3.5 shadow-card lg:flex-row lg:items-center lg:justify-between">
            <div className="field-shell w-full lg:max-w-md !rounded-full">
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-[#B74783]">
                search
              </span>
              <input
                className="field-input py-2.5 pl-11 pr-4 text-xs"
                placeholder="Search name, email, or message..."
                aria-label="Search messages"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_CHIPS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={status === chip.id}
                  onClick={() => {
                    setStatus(chip.id);
                    setPage(1);
                  }}
                  className={`rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition-all ${
                    status === chip.id
                      ? "border-transparent bg-[#49263D] text-white"
                      : "border-[#EADCE5] bg-white text-[#795A70] hover:bg-[#FFF0F6]"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-[22px] border border-[#EADCE5] bg-white shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr className="border-b border-[#EADCE5] bg-[#FBF9FF]">
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-[#795A70]">From</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-[#795A70]">Topic</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-[#795A70]">Message</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-[#795A70]">Received</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-[#795A70]">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EAF0]">
                  {isLoading ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-xs text-[#795A70]">
                        Loading messages...
                      </td>
                    </tr>
                  ) : messages.length === 0 ? (
                    <tr>
                      <td colSpan={5}>
                        <div className="empty-state">
                          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0F6] text-[#B74783]">
                            <span className="material-symbols-outlined text-[28px]">inbox</span>
                          </div>
                          <p className="text-sm font-semibold text-on-surface">No messages</p>
                          <p className="max-w-sm text-xs text-on-surface-variant">
                            Messages from the website contact form appear here.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    messages.map((message) => (
                      <tr
                        key={message._id}
                        tabIndex={0}
                        className="cursor-pointer transition-colors hover:bg-[#FFF8FB] focus-visible:bg-[#FFF8FB] focus-visible:outline-none"
                        onClick={() => openMessage(message)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            openMessage(message);
                          }
                        }}
                      >
                        <td className="px-6 py-4">
                          <div
                            className={`text-xs text-[#49263D] ${
                              message.status === "new" ? "font-bold" : "font-semibold"
                            }`}
                          >
                            {message.name}
                          </div>
                          <div className="text-[11px] text-[#806A79]">{message.email}</div>
                        </td>
                        <td className="px-6 py-4 text-xs text-[#49263D]">
                          {TOPIC_LABELS[message.topic] || message.topic}
                        </td>
                        <td className="max-w-[320px] truncate px-6 py-4 text-xs text-[#795A70]">
                          {message.message}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-[11px] text-[#795A70]">
                          {formatDate(message.createdAt)}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`badge border text-[10px] uppercase tracking-wider ${statusPill(
                              message.status
                            )}`}
                          >
                            {message.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <Pager
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPrev={() => setPage((p) => p - 1)}
              onNext={() => setPage((p) => p + 1)}
            />
          </div>
        </>
      ) : (
        <div className="overflow-hidden rounded-[22px] border border-[#EADCE5] bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left">
              <thead>
                <tr className="border-b border-[#EADCE5] bg-[#FBF9FF]">
                  <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-[#795A70]">Email</th>
                  <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-[#795A70]">Source</th>
                  <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-[#795A70]">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EAF0]">
                {subscribers.isLoading ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-xs text-[#795A70]">
                      Loading subscribers...
                    </td>
                  </tr>
                ) : subscribers.subscribers.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-xs text-[#795A70]">
                      No newsletter subscribers yet.
                    </td>
                  </tr>
                ) : (
                  subscribers.subscribers.map((sub) => (
                    <tr key={sub._id}>
                      <td className="px-6 py-3.5 text-xs font-semibold text-[#49263D]">{sub.email}</td>
                      <td className="px-6 py-3.5 text-xs capitalize text-[#795A70]">{sub.source}</td>
                      <td className="px-6 py-3.5 text-[11px] text-[#795A70]">{formatDate(sub.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pager
            page={subscribers.pagination.page}
            totalPages={subscribers.pagination.totalPages}
            total={subscribers.pagination.total}
            onPrev={() => setSubscriberPage((p) => p - 1)}
            onNext={() => setSubscriberPage((p) => p + 1)}
          />
        </div>
      )}

      <Drawer
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.name || "Message"}
        subtitle={selected?.email || ""}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="space-y-2.5 rounded-2xl border border-[#EADCE5] bg-[#FBF9FF] p-4">
              <div className="flex justify-between">
                <span className="text-[#795A70]">Topic</span>
                <span className="font-semibold text-[#49263D]">
                  {TOPIC_LABELS[selected.topic] || selected.topic}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#795A70]">Received</span>
                <span className="font-semibold text-[#49263D]">{formatDate(selected.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#795A70]">Signed-in user</span>
                <span className="font-semibold text-[#49263D]">{selected.userId ? "Yes" : "No"}</span>
              </div>
              <div className="flex items-center justify-between">
                <label htmlFor="message-status" className="text-[#795A70]">
                  Status
                </label>
                <select
                  id="message-status"
                  value={selected.status}
                  disabled={isUpdatingStatus}
                  onChange={(e) => setMessageStatus(selected, e.target.value as ContactMessageStatus)}
                  className="field-select px-2 py-1 text-[10px] font-semibold uppercase"
                >
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#B74783]">
                Message
              </h4>
              <p className="whitespace-pre-wrap rounded-2xl border border-[#EADCE5] bg-white p-4 leading-relaxed text-[#49263D]">
                {selected.message}
              </p>
            </div>

            <a
              href={`mailto:${encodeURIComponent(selected.email)}?subject=${encodeURIComponent(
                "Re: your message to Soul Discovery"
              )}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#B74783] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(183,71,131,0.28)] hover:bg-[#9F376F]"
            >
              <span className="material-symbols-outlined text-base">reply</span>
              Reply by email
            </a>
          </div>
        )}
      </Drawer>
    </div>
  );
}

function Pager({
  page,
  totalPages,
  total,
  onPrev,
  onNext,
}: {
  page: number;
  totalPages: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 border-t border-[#EADCE5] bg-[#FBF9FF] px-5 py-3.5 text-xs sm:flex-row sm:items-center sm:justify-between">
      <span className="text-[#795A70]">
        Page {page} of {totalPages} ({total} total)
      </span>
      <div className="flex gap-2">
        <button type="button" className="soft-btn" disabled={page <= 1} onClick={onPrev}>
          Previous
        </button>
        <button type="button" className="soft-btn" disabled={page >= totalPages} onClick={onNext}>
          Next
        </button>
      </div>
    </div>
  );
}
