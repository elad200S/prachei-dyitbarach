"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { WHATSAPP_URL, productQuestionUrl } from "@/lib/contact";

export default function WhatsAppButton() {
  const slug = usePathname().match(/^\/products\/([^/]+)/)?.[1];

  return (
    <a
      href={slug ? productQuestionUrl(slug) : WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={slug ? "שאלה על המוצר בוואטסאפ" : "הזמנה בוואטסאפ"}
      className={`fixed ${slug ? "bottom-44 md:bottom-[6.5rem]" : "bottom-[6.5rem]"} left-[1.75rem] z-40 flex items-center justify-center w-12 h-12 rounded-full bg-ink text-paper shadow-lg hover:scale-105 transition-transform`}
    >
      <MessageCircle size={20} strokeWidth={1.4} />
    </a>
  );
}
