import { useCallback, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Mail,
  MailOpen,
  MailCheck,
  Archive,
  Trash2,
  Search,
  Eye,
  Reply,
  X,
  Download,
  Clock,
  User,
  Phone,
  CalendarDays,
  Inbox,
  RotateCcw,
  CheckCheck,
  MessageSquare,
} from "lucide-react";

import type { MessageModel } from "../../UIModel/ui.message";
import MessageServices from "../../services/message.services";

type MessageTab = "Inbox" | "Unread" | "Read" | "Archived";

const formatDate = (date?: string): string => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const ManageMessages = () => {
  const messageServices = useMemo(() => MessageServices(), []);
  const outletContext = useOutletContext<{ darkMode: boolean }>();
  const darkMode = outletContext?.darkMode ?? false;

  const [loading, setLoading] = useState(true);
  const [messageContent, setMessageContent] = useState<MessageModel[]>([]);
  const [activeTab, setActiveTab] = useState<MessageTab>("Inbox");
  const [search, setSearch] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<MessageModel | null>(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [busyMessageIds, setBusyMessageIds] = useState<string[]>([]);

  const showSuccess = useCallback((message: string) => {
    setSuccessMessage(message);

    window.setTimeout(() => {
      setSuccessMessage((current) => (current === message ? "" : current));
    }, 3000);
  }, []);

  const loadMessages = useCallback(async () => {
    setLoading(true);

    try {
      const result = await messageServices.getMessages();
      setMessageContent(Array.isArray(result) ? result : []);
    } catch (error) {
      console.error("Unable to load messages:", error);
      showSuccess("Unable to load messages. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [messageServices, showSuccess]);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  const isMessageBusy = useCallback((id: string) => busyMessageIds.includes(id), [busyMessageIds]);

  const setMessageBusy = useCallback((id: string, busy: boolean) => {
    setBusyMessageIds((current) => {
      if (busy) {
        return current.includes(id) ? current : [...current, id];
      }

      return current.filter((currentId) => currentId !== id);
    });
  }, []);

  /**
   * Saves a message update to the backend.
   * The UI is updated only after the API responds successfully.
   */
  const updateMessage = useCallback(
    async (message: MessageModel, changes: Partial<MessageModel>): Promise<boolean> => {
      if (isMessageBusy(message.id)) return false;

      const updatedMessage: MessageModel = {
        ...message,
        ...changes,
      };

      setMessageBusy(message.id, true);

      try {
        const result = await messageServices.UpdateMessages(updatedMessage);

        if (!Array.isArray(result)) {
          throw new Error("The update API did not return a message array.");
        }

        setMessageContent(result);

        const savedMessage = result.find((item) => item.id === updatedMessage.id);

        setSelectedMessage((current) => {
          if (current?.id !== updatedMessage.id) return current;
          return savedMessage ?? null;
        });

        return true;
      } catch (error) {
        console.error("Unable to update message:", error);
        showSuccess("Could not update the message. Please try again.");
        return false;
      } finally {
        setMessageBusy(message.id, false);
      }
    },
    [isMessageBusy, messageServices, setMessageBusy, showSuccess]
  );

  const openMessage = useCallback(
    async (message: MessageModel) => {
      setSelectedMessage({ ...message });

      if (!message.read) {
        await updateMessage(message, { read: true });
      }
    },
    [updateMessage]
  );

  const toggleRead = useCallback(
    async (message: MessageModel) => {
      const nextRead = !message.read;
      const saved = await updateMessage(message, { read: nextRead });

      if (saved) {
        showSuccess(nextRead ? "Message marked as read." : "Message marked as unread.");
      }
    },
    [updateMessage, showSuccess]
  );

  const toggleArchive = useCallback(
    async (message: MessageModel) => {
      const nextArchived = !message.archived;
      const saved = await updateMessage(message, { archived: nextArchived });

      if (!saved) return;

      if (selectedMessage?.id === message.id) {
        setSelectedMessage(null);
      }

      showSuccess(nextArchived ? "Message moved to archive." : "Message restored to inbox.");
    },
    [selectedMessage?.id, updateMessage, showSuccess]
  );

  const deleteMessage = useCallback(
    async (message: MessageModel) => {
      const confirmed = window.confirm(
        `Are you sure you want to permanently delete the message from ${message.name}?`
      );

      if (!confirmed || isMessageBusy(message.id)) return;

      setMessageBusy(message.id, true);

      try {
        const result = await messageServices.DeleteMessage(message.id);

        if (!Array.isArray(result)) {
          throw new Error("The delete API did not return a message array.");
        }

        setMessageContent(result);

        if (selectedMessage?.id === message.id) {
          setSelectedMessage(null);
        }

        showSuccess("Message deleted successfully.");
      } catch (error) {
        console.error("Unable to delete message:", error);
        showSuccess("Could not delete the message. Please try again.");
      } finally {
        setMessageBusy(message.id, false);
      }
    },
    [isMessageBusy, messageServices, selectedMessage?.id, setMessageBusy, showSuccess]
  );

  const replyToMessage = (message: MessageModel) => {
    const subject = encodeURIComponent(`Re: ${message.subject}`);

    const body = encodeURIComponent(
      `Hello ${message.name},\n\nThank you for contacting LensStudio.\n\n\nBest regards,\nLensStudio Photography`
    );

    window.location.href = `mailto:${message.email}?subject=${subject}&body=${body}`;
  };

  const stats = useMemo(() => {
    const inboxMessages = messageContent.filter((message) => !message.archived);

    return {
      total: inboxMessages.length,
      unread: inboxMessages.filter((message) => !message.read).length,
      read: inboxMessages.filter((message) => message.read).length,
      archived: messageContent.filter((message) => message.archived).length,
    };
  }, [messageContent]);

  const filteredMessages = useMemo(() => {
    const query = search.trim().toLowerCase();

    return messageContent
      .filter((message) => {
        if (activeTab === "Inbox") return !message.archived;
        if (activeTab === "Unread") return !message.archived && !message.read;
        if (activeTab === "Read") return !message.archived && message.read;
        if (activeTab === "Archived") return message.archived;

        return true;
      })
      .filter((message) => {
        if (!query) return true;

        return [
          message.name,
          message.email,
          message.subject,
          message.message,
          message.id,
          message.service,
        ].some((value) => value?.toLowerCase().includes(query));
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [messageContent, activeTab, search]);

  const exportCSV = () => {
    const headers = [
      "Message ID",
      "Name",
      "Email",
      "Phone",
      "Subject",
      "Service",
      "Message",
      "Date",
      "Read",
      "Archived",
    ];

    const escapeCSV = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = filteredMessages.map((message) => [
      message.id,
      message.name,
      message.email,
      message.phone,
      message.subject,
      message.service,
      message.message,
      message.date,
      message.read ? "Yes" : "No",
      message.archived ? "Yes" : "No",
    ]);

    const csv = [headers, ...rows].map((row) => row.map(escapeCSV).join(",")).join("\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "lensstudio-messages.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
    showSuccess("Messages exported successfully.");
  };

  const cardClass = darkMode ? "border-white/10 bg-[#1C1C1C]" : "border-[#EAE8E1] bg-white";

  const headingClass = darkMode ? "text-white" : "text-[#222222]";
  const mutedClass = darkMode ? "text-gray-400" : "text-gray-500";

  const inputClass = darkMode
    ? "border-white/10 bg-[#252525] text-white placeholder:text-gray-500 focus:border-amber-400"
    : "border-gray-200 bg-white text-gray-800 placeholder:text-gray-400 focus:border-amber-500";

  const secondaryButton = darkMode
    ? "border-white/10 bg-[#252525] text-gray-200 hover:bg-[#303030]"
    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50";

  const tabs = [
    { name: "Inbox" as const, count: stats.total, icon: Inbox },
    { name: "Unread" as const, count: stats.unread, icon: Mail },
    { name: "Read" as const, count: stats.read, icon: MailOpen },
    { name: "Archived" as const, count: stats.archived, icon: Archive },
  ];

  const statCards = [
    {
      label: "Inbox Messages",
      value: stats.total,
      icon: Inbox,
      color: "bg-blue-500/10 text-blue-500",
    },
    {
      label: "Unread Messages",
      value: stats.unread,
      icon: Mail,
      color: "bg-amber-500/10 text-amber-500",
    },
    {
      label: "Read Messages",
      value: stats.read,
      icon: MailCheck,
      color: "bg-emerald-500/10 text-emerald-500",
    },
    {
      label: "Archived Messages",
      value: stats.archived,
      icon: Archive,
      color: "bg-purple-500/10 text-purple-500",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <span className="flex items-center gap-3 text-sm">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
          Loading messages content...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm">
            <span className={mutedClass}>Dashboard</span>
            <span className={mutedClass}>/</span>
            <span className="font-medium text-amber-500">Messages</span>
          </div>

          <h1 className={`text-2xl font-bold sm:text-3xl ${headingClass}`}>Manage Messages</h1>

          <p className={`mt-1 text-sm ${mutedClass}`}>
            Manage customer inquiries and communication.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCSV}
          disabled={filteredMessages.length === 0}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${secondaryButton}`}
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      {/* Success and error messages */}
      {successMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-500"
        >
          <CheckCheck size={18} />
          {successMessage}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div key={stat.label} className={`rounded-2xl border p-5 shadow-sm ${cardClass}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${mutedClass}`}>{stat.label}</p>
                  <h2 className={`mt-3 text-3xl font-bold ${headingClass}`}>{stat.value}</h2>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inbox */}
      <div className={`overflow-hidden rounded-2xl border shadow-sm ${cardClass}`}>
        {/* Tabs */}
        <div className="flex flex-col gap-4 border-b border-inherit p-5">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.name;

              return (
                <button
                  key={tab.name}
                  type="button"
                  onClick={() => setActiveTab(tab.name)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-amber-400 text-black"
                      : darkMode
                        ? "bg-[#252525] text-gray-300 hover:bg-[#303030]"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <Icon size={16} />
                  {tab.name}
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      active ? "bg-black/10 text-black" : darkMode ? "bg-white/10" : "bg-white"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className={`text-lg font-bold ${headingClass}`}>{activeTab}</h2>
              <p className={`text-sm ${mutedClass}`}>
                {filteredMessages.length} message
                {filteredMessages.length !== 1 ? "s" : ""}
              </p>
            </div>

            <div className="relative">
              <Search
                size={18}
                className={`absolute left-3 top-1/2 -translate-y-1/2 ${mutedClass}`}
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search messages..."
                className={`w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm outline-none sm:w-72 ${inputClass}`}
              />
            </div>
          </div>
        </div>

        {/* Message list */}
        <div className="divide-y divide-inherit">
          {filteredMessages.map((message) => {
            const busy = isMessageBusy(message.id);

            return (
              <div
                key={message.id}
                className={`flex flex-col gap-4 p-5 transition sm:flex-row sm:items-start ${
                  !message.read ? (darkMode ? "bg-amber-400/[0.04]" : "bg-amber-50/60") : ""
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-400/15 font-bold text-amber-500">
                    {message.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`text-sm ${
                          message.read ? "font-medium" : "font-bold"
                        } ${headingClass}`}
                      >
                        {message.name}
                      </h3>

                      {!message.read && <span className="h-2 w-2 rounded-full bg-amber-400" />}

                      {message.archived && (
                        <span className="rounded-full bg-purple-500/10 px-2 py-0.5 text-[10px] font-semibold text-purple-500">
                          Archived
                        </span>
                      )}
                    </div>

                    <p className={`mt-1 truncate text-xs ${mutedClass}`}>{message.email}</p>

                    <button
                      type="button"
                      onClick={() => void openMessage(message)}
                      className={`mt-3 block max-w-full text-left text-sm transition hover:text-amber-500 ${
                        message.read ? "font-medium" : "font-bold"
                      } ${headingClass}`}
                    >
                      {message.subject}
                    </button>

                    <p className={`mt-1 line-clamp-2 text-sm leading-6 ${mutedClass}`}>
                      {message.message}
                    </p>

                    <div
                      className={`mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs ${mutedClass}`}
                    >
                      <span className="inline-flex items-center gap-1">
                        <Clock size={13} />
                        {formatDate(message.date)}
                      </span>

                      {message.service && (
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare size={13} />
                          {message.service}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1 sm:justify-end">
                  <button
                    type="button"
                    onClick={() => void openMessage(message)}
                    disabled={busy}
                    title="View message"
                    aria-label="View message"
                    className={`rounded-lg p-2 transition hover:bg-amber-400/10 hover:text-amber-500 disabled:cursor-not-allowed disabled:opacity-50 ${mutedClass}`}
                  >
                    <Eye size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => void toggleRead(message)}
                    disabled={busy}
                    title={message.read ? "Mark unread" : "Mark read"}
                    aria-label={message.read ? "Mark unread" : "Mark read"}
                    className={`rounded-lg p-2 transition hover:bg-blue-500/10 hover:text-blue-500 disabled:cursor-not-allowed disabled:opacity-50 ${mutedClass}`}
                  >
                    {message.read ? <Mail size={17} /> : <MailOpen size={17} />}
                  </button>

                  <button
                    type="button"
                    onClick={() => void toggleArchive(message)}
                    disabled={busy}
                    title={message.archived ? "Restore to inbox" : "Archive"}
                    aria-label={message.archived ? "Restore to inbox" : "Archive"}
                    className={`rounded-lg p-2 transition hover:bg-purple-500/10 hover:text-purple-500 disabled:cursor-not-allowed disabled:opacity-50 ${mutedClass}`}
                  >
                    {message.archived ? <RotateCcw size={17} /> : <Archive size={17} />}
                  </button>

                  <button
                    type="button"
                    onClick={() => void deleteMessage(message)}
                    disabled={busy}
                    title="Delete message"
                    aria-label="Delete message"
                    className={`rounded-lg p-2 transition hover:bg-rose-500/10 hover:text-rose-500 disabled:cursor-not-allowed disabled:opacity-50 ${mutedClass}`}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            );
          })}

          {filteredMessages.length === 0 && (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-400/10 text-amber-500">
                <Inbox size={27} />
              </div>

              <h3 className={`mt-4 font-semibold ${headingClass}`}>No messages found</h3>

              <p className={`mt-1 text-sm ${mutedClass}`}>
                Try changing your search or selecting another inbox filter.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Message details modal */}
      {selectedMessage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedMessage(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="message-details-title"
            className={`my-auto w-full max-w-2xl overflow-hidden rounded-2xl border shadow-2xl ${cardClass}`}
          >
            <div className="flex items-center justify-between border-b border-inherit p-5">
              <div>
                <h2 id="message-details-title" className={`text-xl font-bold ${headingClass}`}>
                  Message Details
                </h2>
                <p className={`mt-1 text-xs ${mutedClass}`}>{selectedMessage.id}</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                aria-label="Close message details"
                className={`rounded-lg p-2 ${secondaryButton}`}
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-400/15 text-lg font-bold text-amber-500">
                  {selectedMessage.name.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className={`font-bold ${headingClass}`}>{selectedMessage.name}</h3>
                  <p className={`break-all text-sm ${mutedClass}`}>{selectedMessage.email}</p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    selectedMessage.read
                      ? "bg-emerald-500/10 text-emerald-500"
                      : "bg-amber-500/10 text-amber-500"
                  }`}
                >
                  {selectedMessage.read ? "Read" : "Unread"}
                </span>
              </div>

              <div className={`rounded-xl p-4 ${darkMode ? "bg-[#252525]" : "bg-[#F8F7F4]"}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className={`text-xs ${mutedClass}`}>{formatDate(selectedMessage.date)}</p>

                  {selectedMessage.service && (
                    <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-500">
                      {selectedMessage.service}
                    </span>
                  )}
                </div>

                <h3 className={`mt-3 text-lg font-bold ${headingClass}`}>
                  {selectedMessage.subject}
                </h3>

                <p className={`mt-4 whitespace-pre-wrap text-sm leading-7 ${headingClass}`}>
                  {selectedMessage.message}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <Phone size={18} className="mt-0.5 text-amber-500" />
                  <div>
                    <p className={`text-xs ${mutedClass}`}>Phone Number</p>
                    <p className={`break-all text-sm font-medium ${headingClass}`}>
                      {selectedMessage.phone || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <User size={18} className="mt-0.5 text-amber-500" />
                  <div>
                    <p className={`text-xs ${mutedClass}`}>Customer</p>
                    <p className={`text-sm font-medium ${headingClass}`}>{selectedMessage.name}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 sm:col-span-2">
                  <CalendarDays size={18} className="mt-0.5 text-amber-500" />
                  <div>
                    <p className={`text-xs ${mutedClass}`}>Received On</p>
                    <p className={`text-sm font-medium ${headingClass}`}>
                      {formatDate(selectedMessage.date)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 border-t border-inherit pt-5 sm:flex-row sm:flex-wrap sm:justify-between">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isMessageBusy(selectedMessage.id)}
                    onClick={() => void toggleRead(selectedMessage)}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${secondaryButton}`}
                  >
                    {selectedMessage.read ? <Mail size={16} /> : <MailOpen size={16} />}
                    Mark as {selectedMessage.read ? "Unread" : "Read"}
                  </button>

                  <button
                    type="button"
                    disabled={isMessageBusy(selectedMessage.id)}
                    onClick={() => void toggleArchive(selectedMessage)}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${secondaryButton}`}
                  >
                    {selectedMessage.archived ? <RotateCcw size={16} /> : <Archive size={16} />}
                    {selectedMessage.archived ? "Restore" : "Archive"}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => replyToMessage(selectedMessage)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-black transition hover:bg-amber-300"
                >
                  <Reply size={17} />
                  Reply via Email
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageMessages;
