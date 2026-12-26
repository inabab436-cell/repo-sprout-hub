import { useEffect, useRef, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowUp, Ban, Check, ChevronRight, Flag, Pencil, Search, X } from "lucide-react";
import { toast } from "sonner";
import { MessageActions } from "@/components/chat/MessageActions";
import { MessageList } from "@/components/chat/MessageList";
import { PeerStatus } from "@/components/chat/PeerStatus";
import { FanBadge } from "@/components/FanBadge";
import { Screen, iconButton, primaryButton } from "@/components/Screen";
import { SaveNote } from "@/components/SaveNote";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { getArtist } from "@/lib/artists";
import {
  blockChat,
  deleteMessage,
  editMessage,
  markRead,
  notifyTyping,
  openChat,
  refreshPresence,
  reportChat,
  sendMessage,
  useFanly,
  type Message,
} from "@/lib/fanly-store";
import { artistName, fanAlias, useT } from "@/lib/i18n";
import type { MessageAction } from "@/lib/message-rules";

export const Route = createFileRoute("/chat/$chatId")({
  head: () => ({
    meta: [
      { title: "دردشة — Fanly" },
      { name: "description", content: "دردشة مع معجب يحبّ فنانتك نفسها." },
      { property: "og:title", content: "دردشة — Fanly" },
      { property: "og:description", content: "دردشة مع معجب يحبّ فنانتك نفسها." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ChatScreen,
});

/** How often the chat asks whether the other fan is still here. */
const PRESENCE_EVERY_MS = 30_000;

function ChatScreen() {
  const { chatId } = Route.useParams();
  const { authReady, account, userId, favorite, chats, chatsLoaded } = useFanly();
  const { lang, t } = useT();
  const navigate = useNavigate();
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [held, setHeld] = useState<Message | null>(null);
  const [editing, setEditing] = useState<Message | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const chat = chats.find((c) => c.id === chatId && !c.blocked);
  const artist = getArtist(chat?.artistId);
  const count = chat?.messages.length ?? 0;
  const typing = chat?.typing ?? false;
  const newestTheirs = chat?.messages.findLast((m) => m.from === "them")?.id;

  // Load the history, and catch up whenever the fan comes back to the tab.
  useEffect(() => {
    if (!userId) return;
    const load = () => {
      if (document.visibilityState === "visible") void openChat(chatId).catch(() => undefined);
    };
    load();
    document.addEventListener("visibilitychange", load);
    window.addEventListener("online", load);
    return () => {
      document.removeEventListener("visibilitychange", load);
      window.removeEventListener("online", load);
    };
  }, [chatId, userId]);

  // Online now, or when they were last here: asked again every half minute.
  useEffect(() => {
    const tick = () => {
      setNow(Date.now());
      if (document.visibilityState === "visible") void refreshPresence(chatId);
    };
    tick();
    const timer = setInterval(tick, PRESENCE_EVERY_MS);
    return () => clearInterval(timer);
  }, [chatId, userId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [count, typing]);

  // Their messages count as read while this chat is open and in front.
  useEffect(() => {
    if (!newestTheirs) return;
    const seen = () => {
      if (document.visibilityState === "visible") markRead(chatId);
    };
    seen();
    document.addEventListener("visibilitychange", seen);
    return () => document.removeEventListener("visibilitychange", seen);
  }, [chatId, newestTheirs]);

  if (!authReady || (userId && !chatsLoaded)) return <Screen>{null}</Screen>;

  if (!chat || !artist) {
    return (
      <Screen className="items-center justify-center gap-6 px-7 text-center">
        <p className="font-display text-lg font-bold">{t.chatMissing}</p>
        <Link to="/chats" className={primaryButton}>
          {t.chats}
        </Link>
      </Screen>
    );
  }

  const alias = fanAlias(chat.alias, t);
  const name = artistName(artist, lang);

  function submit(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setDraft("");
    const target = editing;
    setEditing(null);
    (target ? editMessage(target.id, text) : sendMessage(chatId, text))
      .catch(() => {
        // Give the words back so nothing typed is lost.
        setDraft((current) => current || text);
        setEditing((current) => current ?? target);
        toast(target ? t.actionError : t.sendError);
      })
      .finally(() => setSending(false));
  }

  function act(action: MessageAction, message: Message) {
    setHeld(null);
    if (action === "edit") {
      setEditing(message);
      setDraft(message.text);
      return;
    }
    if (editing?.id === message.id) stopEditing();
    deleteMessage(chatId, message.id, action === "deleteForAll").then(
      () => toast(t.deleteDone),
      () => toast(t.actionError),
    );
  }

  function stopEditing() {
    setEditing(null);
    setDraft("");
  }

  return (
    <Screen className="h-dvh">
      <header className="flex items-center gap-1.5 border-b border-border/60 bg-background/80 px-3 pb-3 pt-safe backdrop-blur-md">
        <Link to="/chats" aria-label={t.backToChats} className={iconButton}>
          <ChevronRight className="size-5 ltr:rotate-180" strokeWidth={1.75} />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1 ps-1.5">
          <div className="flex max-w-full items-center gap-2">
            <p className="shrink-0 text-[0.9375rem] font-bold leading-tight">{alias}</p>
            <FanBadge artist={artist} className="min-w-0" />
          </div>
          {typing ? (
            <p className="flex h-5 items-center gap-1.5 text-xs font-medium text-primary">
              {t.typing}
              <span aria-hidden="true" className="flex gap-0.5 pt-1">
                <span className="animate-dot size-1 rounded-full bg-primary" />
                <span className="animate-dot size-1 rounded-full bg-primary [animation-delay:0.2s]" />
                <span className="animate-dot size-1 rounded-full bg-primary [animation-delay:0.4s]" />
              </span>
            </p>
          ) : (
            <PeerStatus seenAt={chat.peerSeenAt} now={now} />
          )}
        </div>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button type="button" aria-label={t.report} className={iconButton}>
              <Flag className="size-5" strokeWidth={1.75} />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent className="max-w-[22rem] rounded-3xl border-border bg-card">
            <AlertDialogHeader>
              <AlertDialogTitle className="font-display text-base font-bold">
                {t.reportTitle(alias)}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {chat.reported ? t.reportedBefore : t.reportBody}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="h-11 rounded-2xl border-border bg-transparent">{t.cancel}</AlertDialogCancel>
              <AlertDialogAction
                className="h-11 rounded-2xl"
                disabled={chat.reported}
                onClick={() => {
                  reportChat(chatId).then(
                    () => toast(t.reportDone),
                    () => toast(t.actionError),
                  );
                }}
              >
                {t.report}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button type="button" aria-label={t.block} className={iconButton}>
              <Ban className="size-5" strokeWidth={1.75} />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent className="max-w-[22rem] rounded-3xl border-border bg-card">
            <AlertDialogHeader>
              <AlertDialogTitle className="font-display text-base font-bold">
                {t.blockTitle(alias)}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {t.blockBody}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="h-11 rounded-2xl border-border bg-transparent">{t.cancel}</AlertDialogCancel>
              <AlertDialogAction
                className="h-11 rounded-2xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => {
                  blockChat(chatId).then(
                    () => {
                      toast(t.blockDone);
                      void navigate({ to: "/chats", replace: true });
                    },
                    () => toast(t.actionError),
                  );
                }}
              >
                {t.block}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </header>

      {account === "guest" ? (
        <SaveNote className="mx-3 mt-3" title={t.saveFriend} text={t.guestNote} />
      ) : null}

      {/* What you share, and the way to another fan, always in reach. */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 pt-3">
        <p className="truncate rounded-full bg-tint px-4 py-2 text-[0.8125rem] text-secondary-foreground">
          {t.bothLove(name)}
        </p>
        <Link
          to={favorite ? "/waiting" : "/pick"}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-primary/20 bg-card ps-3 pe-3.5 text-xs font-bold text-primary shadow-soft transition active:scale-[0.97] active:bg-secondary"
        >
          <Search aria-hidden="true" className="size-4" strokeWidth={2} />
          {t.findFan}
        </Link>
      </div>

      <main className="flex-1 overflow-y-auto overscroll-contain px-4 py-5">
        <MessageList messages={chat.messages} peerReadAt={chat.peerReadAt} typing={typing} onHold={setHeld} />
        <div ref={endRef} />
      </main>

      <MessageActions message={held} onPick={act} onClose={() => setHeld(null)} />

      {editing ? (
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-t border-border/60 bg-tint/60 px-4 py-2">
          <Pencil aria-hidden="true" className="size-4 text-primary" strokeWidth={1.75} />
          <p className="min-w-0 text-xs leading-relaxed">
            <span className="block font-bold text-primary">{t.editing}</span>
            <span className="block truncate text-muted-foreground">{editing.text}</span>
          </p>
          <button
            type="button"
            aria-label={t.cancelEdit}
            onClick={stopEditing}
            className="inline-flex size-8 items-center justify-center rounded-full bg-card text-muted-foreground transition active:bg-secondary"
          >
            <X className="size-4" strokeWidth={1.75} />
          </button>
        </div>
      ) : null}

      <form onSubmit={submit} className="flex items-center gap-2 border-t border-border/60 bg-background px-3 pt-3 pb-safe">
        <input
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            if (!editing && e.target.value.trim()) notifyTyping(chatId);
          }}
          aria-label={t.yourMessage}
          placeholder={t.writeMessage}
          autoComplete="off"
          enterKeyHint="send"
          className="h-12 min-w-0 flex-1 rounded-2xl border bg-card px-4 font-chat text-base outline-hidden transition placeholder:text-muted-foreground focus-visible:border-ring"
        />
        <button
          type="submit"
          aria-label={editing ? t.saveEdit : t.send}
          disabled={!draft.trim() || sending}
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground transition active:scale-95 disabled:opacity-40"
        >
          {editing ? (
            <Check className="size-5" strokeWidth={2} />
          ) : (
            <ArrowUp className="size-5" strokeWidth={1.75} />
          )}
        </button>
      </form>
    </Screen>
  );
}
