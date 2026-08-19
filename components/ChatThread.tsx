"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Send, ArrowRight, ImagePlus, Mic, Square, Loader2, X, ShieldOff, ShieldCheck, Check, CheckCheck } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

interface Msg {
  id: string;
  body: string;
  type: "text" | "image" | "audio";
  attachmentUrl: string | null;
  mine: boolean;
  read?: boolean;
  deleted?: boolean;
  edited?: boolean;
  createdAt: string;
}

export default function ChatThread({ conversationId }: { conversationId: string }) {
  const { data: session } = useSession();
  const myUserId = (session?.user as any)?.id as string | undefined;
  const [messages, setMessages] = useState<Msg[]>([]);
  const [pending, setPending] = useState<Msg | null>(null);
  const [otherUserName, setOtherUserName] = useState("");
  const [listingTitle, setListingTitle] = useState("");
  const [listingId, setListingId] = useState<string | null>(null);
  const [iBlockedThem, setIBlockedThem] = useState(false);
  const [theyBlockedMe, setTheyBlockedMe] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [recording, setRecording] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [imagePreview, setImagePreview] = useState<{ file: File; url: string } | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const fetchMessages = useCallback(async () => {
    const res = await fetch(`/api/chat/${conversationId}/messages`);
    if (!res.ok) return;
    const data = await res.json();
    if (data.success) {
      setMessages(data.messages);
      setOtherUserName(data.otherUserName);
      setListingTitle(data.listingTitle);
      setListingId(data.listingId);
      setIBlockedThem(!!data.iBlockedThem);
      setTheyBlockedMe(!!data.theyBlockedMe);
      setLoaded(true);
    }
  }, [conversationId]);

  const toggleBlock = async () => {
    if (blocking) return;
    setBlocking(true);
    const next = !iBlockedThem;
    try {
      const res = await fetch(`/api/chat/${conversationId}/block`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blocked: next }),
      });
      const data = await res.json();
      if (data.success) setIBlockedThem(!!data.blocked);
    } finally {
      setBlocking(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    // Slow backup poll — Realtime (below) delivers new messages instantly
    // when it's connected, but this keeps the chat eventually-correct even
    // if Realtime isn't configured yet or a connection drops silently.
    const interval = setInterval(fetchMessages, 20000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return; // Realtime not configured — the poll above still covers delivery.

    const channel = supabase
      .channel(`chat:${conversationId}`)
      .on("broadcast", { event: "new-message" }, ({ payload }) => {
        const incoming = payload as Msg & { senderId?: string };
        // Only append messages that came from the other participant — our
        // own sends are already appended optimistically by postMessage.
        if (incoming.senderId && incoming.senderId === myUserId) return;
        setMessages((prev) => (prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]));
        // Mark it read immediately since the thread is open right now.
        fetch(`/api/chat/${conversationId}/messages`).catch(() => {});
      })
      .on("broadcast", { event: "read" }, ({ payload }) => {
        if (payload?.readBy === myUserId) return; // that's us marking messages read, not the other side
        setMessages((prev) => prev.map((m) => (m.mine ? { ...m, read: true } : m)));
      })
      .on("broadcast", { event: "message-edited" }, ({ payload }) => {
        setMessages((prev) => prev.map((m) => (m.id === payload?.id ? { ...m, body: payload.body, edited: true } : m)));
      })
      .on("broadcast", { event: "message-deleted" }, ({ payload }) => {
        setMessages((prev) => prev.map((m) => (m.id === payload?.id ? { ...m, deleted: true, body: "", attachmentUrl: null } : m)));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId, myUserId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, pending]);

  const postMessage = async (payload: { body?: string; type?: string; attachmentUrl?: string }) => {
    const res = await fetch(`/api/chat/${conversationId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.success) {
      setMessages((prev) => [...prev, data.message]);
    }
    setPending(null);
    return data;
  };

  const cancelImagePreview = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview.url);
    setImagePreview(null);
    setInput("");
  };

  const [deleteMenuFor, setDeleteMenuFor] = useState<Msg | null>(null);
  const [pressingId, setPressingId] = useState<string | null>(null);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startPress = (m: Msg) => {
    if (m.id === "pending" || m.deleted) return;
    setPressingId(m.id);
    pressTimer.current = setTimeout(() => {
      setDeleteMenuFor(m);
      setPressingId(null);
    }, 450);
  };
  const cancelPress = () => {
    if (pressTimer.current) clearTimeout(pressTimer.current);
    setPressingId(null);
  };

  const deleteMessage = async (messageId: string, scope: "me" | "everyone") => {
    setDeleteMenuFor(null);
    const snapshot = messages;

    if (scope === "me") {
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
    } else {
      setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, deleted: true, body: "", attachmentUrl: null } : m)));
    }

    try {
      const res = await fetch(`/api/chat/messages/${messageId}?scope=${scope}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setMessages(snapshot);
        alert(`تعذّر حذف الرسالة: ${res.status} — ${data?.message ?? "بلا تفاصيل"}`);
      }
    } catch (err: any) {
      setMessages(snapshot);
      alert(`تعذّر حذف الرسالة (خطأ فعلي): ${err?.message ?? err}`);
    }
  };

  const formatMsgTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString("ar", { hour: "2-digit", minute: "2-digit" });
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();

    // Confirmed image send (explicit button press — not automatic on selection).
    if (imagePreview) {
      const { file, url } = imagePreview;
      const caption = input.trim();
      setImagePreview(null);
      setInput("");
      setSending(true);
      setPending({ id: "pending", body: caption, type: "image", attachmentUrl: url, mine: true, createdAt: new Date().toISOString() });
      try {
        const formData = new FormData();
        formData.append("files", file);
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();
        if (data.success && data.urls?.[0]) {
          await postMessage({ type: "image", attachmentUrl: data.urls[0], body: caption });
        } else {
          setPending(null);
          alert(data.message ?? "تعذّر رفع الصورة");
        }
      } finally {
        URL.revokeObjectURL(url);
        setSending(false);
      }
      return;
    }

    if (!input.trim()) return;
    const body = input.trim();
    setInput("");
    setSending(true);
    setPending({ id: "pending", body, type: "text", attachmentUrl: null, mine: true, createdAt: new Date().toISOString() });
    await postMessage({ body, type: "text" });
    setSending(false);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        if (blob.size === 0) return;
        setUploadingAudio(true);
        setPending({ id: "pending", body: "", type: "audio", attachmentUrl: URL.createObjectURL(blob), mine: true, createdAt: new Date().toISOString() });
        try {
          const formData = new FormData();
          formData.append("file", blob, "voice.webm");
          const res = await fetch("/api/chat/upload-audio", { method: "POST", body: formData });
          const data = await res.json();
          if (data.success && data.url) {
            await postMessage({ type: "audio", attachmentUrl: data.url });
          } else {
            setPending(null);
            alert(data.message ?? "تعذّر رفع الرسالة الصوتية");
          }
        } finally {
          setUploadingAudio(false);
        }
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecording(true);
    } catch {
      alert("تعذّر الوصول للميكروفون — تأكد من إعطاء الصلاحية للمتصفح");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  if (!loaded) {
    return <div className="h-screen flex items-center justify-center text-sm text-muted">جارٍ التحميل...</div>;
  }

  const allMessages = pending ? [...messages, pending] : messages;

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto w-full">
      <div className="flex items-center gap-3 border-b border-line px-4 py-3 bg-white shrink-0">
        <Link href="/inbox" className="text-muted hover:text-teal transition-colors">
          <ArrowRight className="w-5 h-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-navy text-sm truncate">{otherUserName}</p>
          {listingId ? (
            <Link href={`/listing/${listingId}`} className="text-xs text-teal hover:underline truncate block">
              {listingTitle}
            </Link>
          ) : (
            <span className="text-xs text-muted">{listingTitle}</span>
          )}
        </div>
        <button
          onClick={toggleBlock}
          disabled={blocking}
          aria-label={iBlockedThem ? "إلغاء حظر المستخدم" : "حظر المستخدم"}
          className={`shrink-0 rounded-lg p-2 transition-colors disabled:opacity-50 ${
            iBlockedThem ? "text-teal hover:bg-sand" : "text-red-600 hover:bg-red-50"
          }`}
        >
          {iBlockedThem ? <ShieldCheck className="w-5 h-5" /> : <ShieldOff className="w-5 h-5" />}
        </button>
      </div>

      <div
        className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-2 bg-[#EFE9DD]"
        style={{ backgroundImage: "url('/chat-pattern.svg')", backgroundRepeat: "repeat", backgroundSize: "300px" }}
      >
        {allMessages.length === 0 && (
          <p className="text-center text-sm text-muted mt-8">ابدأ المحادثة بإرسال أول رسالة.</p>
        )}
        {allMessages.map((m) => (
          <div
            key={m.id}
            onMouseDown={() => startPress(m)}
            onMouseUp={cancelPress}
            onMouseLeave={cancelPress}
            onTouchStart={() => startPress(m)}
            onTouchEnd={cancelPress}
            className={`relative max-w-[75%] rounded-2xl px-3 py-2 text-sm shadow-sm cursor-pointer select-none transition-transform ${
              m.mine ? "self-start bg-teal text-white rounded-tr-sm" : "self-end bg-white text-ink border border-line rounded-tl-sm"
            } ${m.id === "pending" ? "opacity-70" : ""} ${pressingId === m.id ? "scale-95 brightness-95" : "scale-100"}`}
          >
            {m.deleted ? (
              <p className={`italic text-xs ${m.mine ? "text-white/70" : "text-muted"}`}>تم حذف هذه الرسالة</p>
            ) : (
              <>
                {m.type === "image" && m.attachmentUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.attachmentUrl} alt="" className="rounded-lg max-w-full max-h-64 object-cover" />
                )}
                {m.type === "audio" && m.attachmentUrl && (
                  <audio controls src={m.attachmentUrl} className="max-w-[220px]" />
                )}
                {m.type === "text" && m.body}
                {m.body && m.type !== "text" && <p className="mt-1">{m.body}</p>}
              </>
            )}

            <div className={`flex items-center gap-1 mt-1 ${m.mine ? "justify-end" : "justify-start"}`}>
              {m.edited && !m.deleted && (
                <span className={`text-[10px] ${m.mine ? "text-white/60" : "text-muted"}`}>معدَّلة</span>
              )}
              {m.id !== "pending" && (
                <span className={`text-[10px] ${m.mine ? "text-white/70" : "text-muted"}`}>{formatMsgTime(m.createdAt)}</span>
              )}
              {m.mine && m.id !== "pending" && (
                m.read
                  ? <CheckCheck className="w-3.5 h-3.5 text-white" />
                  : <Check className="w-3.5 h-3.5 text-white/70" />
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {deleteMenuFor && (
        <div
          className="fixed inset-0 z-40 bg-black/30 flex items-end sm:items-center justify-center p-4"
          onClick={() => setDeleteMenuFor(null)}
        >
          <div
            className="w-full sm:w-72 bg-white rounded-2xl overflow-hidden shadow-lg animate-fadeIn"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => deleteMessage(deleteMenuFor.id, "me")}
              className="w-full text-right px-4 py-3.5 text-sm text-ink hover:bg-sand transition-colors border-b border-line"
            >
              حذف لديّ فقط
            </button>
            {deleteMenuFor.mine && (
              <button
                type="button"
                onClick={() => deleteMessage(deleteMenuFor.id, "everyone")}
                className="w-full text-right px-4 py-3.5 text-sm text-red-600 hover:bg-red-50 transition-colors border-b border-line"
              >
                حذف لدى الجميع
              </button>
            )}
            <button
              type="button"
              onClick={() => setDeleteMenuFor(null)}
              className="w-full text-center px-4 py-3.5 text-sm text-muted hover:bg-sand transition-colors"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      {(iBlockedThem || theyBlockedMe) ? (
        <div className="border-t border-line p-4 bg-white shrink-0 text-center text-xs text-muted">
          {iBlockedThem ? "حظرت هذا المستخدم — لن تصلك رسائل جديدة." : "لا يمكنك إرسال رسائل بهذه المحادثة."}
        </div>
      ) : (
        <>
          {imagePreview && (
            <div className="flex items-center gap-3 border-t border-line bg-white px-4 pt-3">
              <div className="relative shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imagePreview.url} alt="" className="w-16 h-16 rounded-lg object-cover border border-line" />
                <button
                  type="button"
                  onClick={cancelImagePreview}
                  aria-label="إلغاء الصورة"
                  className="absolute -top-2 -left-2 bg-navy text-white rounded-full p-1 hover:bg-navy-deep"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
              <p className="text-xs text-muted">أضف تعليقاً (اختياري) واضغط إرسال لتأكيد الصورة.</p>
            </div>
          )}

          <form onSubmit={send} className="flex items-center gap-2 border-t border-line p-3 bg-white shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setImagePreview({ file, url: URL.createObjectURL(file) });
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={recording || !!imagePreview}
              aria-label="إرفاق صورة"
              className="shrink-0 text-muted hover:text-teal transition-colors disabled:opacity-40 p-1"
            >
              <ImagePlus className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={recording ? stopRecording : startRecording}
              disabled={uploadingAudio || !!imagePreview}
              aria-label={recording ? "إيقاف التسجيل" : "تسجيل رسالة صوتية"}
              className={`shrink-0 transition-colors disabled:opacity-40 p-1 ${recording ? "text-red-600" : "text-muted hover:text-teal"}`}
            >
              {uploadingAudio ? <Loader2 className="w-5 h-5 animate-spin" /> : recording ? <Square className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={recording ? "جارٍ التسجيل..." : imagePreview ? "تعليق (اختياري)..." : "اكتب رسالتك..."}
              disabled={recording}
              className="flex-1 rounded-full border border-line px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal disabled:opacity-50"
            />
            <button
              disabled={sending || (!imagePreview && !input.trim())}
              type="submit"
              aria-label="إرسال"
              className="shrink-0 bg-teal text-white rounded-full p-2.5 hover:bg-teal-deep transition-colors disabled:opacity-40"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </>
      )}
    </div>
  );
}
