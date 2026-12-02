import { createFileRoute } from "@tanstack/react-router";
import { createHash, timingSafeEqual } from "crypto";

// ILM NURI's own bot: greets users and opens the ILM NURI Mini App. Akhmad Academy's bot is separate.
const MINI_APP_URL = "https://www.ilmnuri.xyz/tg";

function expectedSecret(token: string) {
  return createHash("sha256").update(`telegram-webhook:${token}`).digest("base64url");
}
function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export const Route = createFileRoute("/api/public/telegram/ilm-nuri")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = process.env.ILM_NURI_TELEGRAM_BOT_TOKEN?.trim();
        if (!token) return new Response("Not configured", { status: 503 });
        const provided = request.headers.get("x-telegram-bot-api-secret-token") ?? "";
        if (!safeEqual(provided, expectedSecret(token))) return new Response("Unauthorized", { status: 401 });

        let update: { message?: { chat?: { id?: number; type?: string }; text?: string; from?: { first_name?: string } } };
        try {
          update = await request.json();
        } catch {
          return new Response("Bad JSON", { status: 400 });
        }
        const chatId = update.message?.chat?.id;
        if (!chatId || update.message?.chat?.type !== "private") return Response.json({ ok: true });

        const name = update.message?.from?.first_name?.slice(0, 40) ?? "";
        const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: `Assalomu alaykum${name ? `, ${name}` : ""}! 👋\n\nILM NURI o'quv markazi botiga xush kelibsiz.\nQuyidagi tugma orqali ilovani oching: ro'yxatdan o'tish, kabinet va ota-ona bo'limi.`,
            reply_markup: { inline_keyboard: [[{ text: "📱 ILM NURI ilovasini ochish", web_app: { url: MINI_APP_URL } }]] },
          }),
        });
        if (!res.ok) console.error("ILM NURI bot reply failed", res.status, await res.text());
        return Response.json({ ok: true });
      },
    },
  },
});
