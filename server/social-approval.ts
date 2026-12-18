import { randomUUID } from "node:crypto";

export type SocialApproval = {
  id: string;
  platform: "instagram" | "facebook";
  recipient: string;
  message: string;
  status: "pending";
  createdAt: string;
};

const pending: SocialApproval[] = [];

export function queueSocialReply(
  platform: "instagram" | "facebook",
  recipient: string,
  message: string
): SocialApproval {
  const item: SocialApproval = {
    id: randomUUID(),
    platform,
    recipient,
    message,
    status: "pending",
    createdAt: new Date().toISOString()
  };

  pending.push(item);
  return item;
}

export function listSocialApprovals(): SocialApproval[] {
  return [...pending];
}
