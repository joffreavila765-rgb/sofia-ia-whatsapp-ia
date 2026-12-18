import { Telegraf } from "telegraf";
export function startTelegram(onMessage: (text: string, reply: (t: string) => void) => void) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) { console.log("[Telegram] Sem token, pulando"); return; }
  const bot = new Telegraf(token);
  bot.on("text", async (ctx) => {
    try {
      const text = ctx.message.text;
      console.log(`[Telegram] Recebido: ${text}`);
      await onMessage(text, async (resposta: string) => {
        console.log(`[Telegram] Enviando: ${resposta.slice(0, 80)}`);
        await ctx.reply(resposta);
      });
    } catch (e: any) {
      console.log(`[Telegram] ERRO ao responder: ${e?.message || e}`);
    }
  });
  bot.launch().then(() => console.log("[Telegram] Bot conectado")).catch((e: any) => console.log(`[Telegram] ERRO launch: ${e?.message || e}`));
}
