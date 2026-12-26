import { Link } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import { useMessages } from "../../context/MessageContext.jsx";

export default function MessagesLink() {
  const { unread } = useMessages();
  return (
    <Link
      to="/messages"
      aria-label={unread ? `Messages, ${unread} unread` : "Messages"}
      className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100 hover:text-brand-600 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
    >
      <MessageSquare size={20} />
      {unread > 0 && (
        <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </Link>
  );
}