import express from "express";
import { createHmac, timingSafeEqual } from "node:crypto";
import { processIncomingMessage } from "./openai-service";

const router = express.Router();

async function sendMetaReply(recipientId: string, text: string, isInstagram: boolean) {
  const token = process.env.META_PAGE_ACCESS_TOKEN;
  const pageId = process.env.META_PAGE_ID;
  if (!token || !pageId) return;
  const url = isInstagram
    ? `https://graph.facebook.com/v21.0/${process.env.INSTAGRAM_ACCOUNT_ID}/messages?access_token=${token}`
    : `https://graph.facebook.com/v21.0/${pageId}/messages?access_token=${token}`;
  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recipient: { id: recipientId }, message: { text } }),
  });
}

router.get("/social/status", (_req, res) => {
  res.json({
    instagramConfigured: Boolean(process.env.INSTAGRAM_ACCOUNT_ID),
    facebookConfigured: Boolean(process.env.META_PAGE_ID && process.env.META_PAGE_ACCESS_TOKEN),
    webhookConfigured: Boolean(process.env.META_APP_SECRET && process.env.META_VERIFY_TOKEN),
    connected: Boolean(process.env.META_PAGE_ACCESS_TOKEN),
  });
});

router.get("/social/【entity-meta¦canonical_name=META】/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  if (mode === "subscribe" && token === process.env.META_VERIFY_TOKEN && process.env.META_VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

router.post("/social/【entity-meta¦canonical_name=META】/webhook", async (req, res) => {
  const secret = process.env.META_APP_SECRET;
  const signature = req.header("x-hub-signature-256");
  const rawBody = (req as any).rawBody as Buffer | undefined;
  if (!secret || !signature || !rawBody) return res.sendStatus(401);
  const expected = "sha256=" + createHmac("sha256", secret).update(rawBody).digest("hex");
  if (signature !== expected) return res.sendStatus(401);
  let event: any;
  try { event = JSON.parse(rawBody.toString("utf8")); } catch { return res.sendStatus(400); }
  console.log("[【entity-META¦canonical_name=META】] Evento:", event.object);
  res.sendStatus(200);

  try {
    for (const entry of event.entry || []) {
      const isInstagram = event.object === "instagram";
      const msgs = entry.messaging || [];
      for (const m of msgs) {
        const text = m.message?.text;
        const sender = m.sender?.id;
        if (!text || !sender) continue;
        if (sender === process.env.META_PAGE_ID || sender === process.env.INSTAGRAM_ACCOUNT_ID) continue;
        console.log(`[META] Recebido (${isInstagram ? "IG" : "FB"}): ${text}`);
        const resposta = await processIncomingMessage(text, "meta", "Joffre");
        console.log(`[META] Enviando: ${resposta.slice(0, 80)}`);
        await sendMetaReply(sender, resposta, isInstagram);
      }
    }
  } catch (e: any) {
    console.log(`[META] ERRO: ${e?.message || e}`);
  }
});

export default router;

