// الدعم: إرسال رسالة، ورسايلي السابقة (لو مسجّل)
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ensureSession, supabase } from "./supabase";

export type Ticket = {
  id: string;
  topic: string;
  message: string;
  status: "open" | "closed";
  admin_note: string;
  created_at: string;
};

const messages: Record<string, string> = {
  too_many: "بعت رسايل كتير النهارده، هنرد عليك قريب",
  busy: "الدعم مشغول دلوقتي، جرّب بعد شوية",
  invalid: "اتأكد من البيانات",
};

export function useSubmitTicket() {
  const qc = useQueryClient();
  return async (t: {
    name: string;
    email: string;
    topic: string;
    message: string;
  }) => {
    await ensureSession();
    const { error } = await supabase.rpc("submit_ticket", {
      p_name: t.name.trim(),
      p_email: t.email.trim(),
      p_topic: t.topic,
      p_message: t.message.trim(),
    });
    if (error)
      return (
        messages[error.hint ?? ""] ??
        (/fetch|network/i.test(error.message)
          ? "مفيش اتصال — جرّب تاني"
          : "حصلت مشكلة، جرّب تاني")
      );
    await qc.invalidateQueries({ queryKey: ["tickets"] });
    return null;
  };
}

export const useMyTickets = (userId: string | undefined) =>
  useQuery({
    queryKey: ["tickets", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("support_tickets")
        .select("id, topic, message, status, admin_note, created_at")
        .eq("user_id", userId!)
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw new Error(error.message);
      return data as Ticket[];
    },
  });
