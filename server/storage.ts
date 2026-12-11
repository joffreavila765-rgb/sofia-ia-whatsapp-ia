export type LogLevel = "info" | "success" | "warning" | "error";

export interface WebhookSettings {
  active: boolean;
  port: number;
  startTime: string;
  webhookUrl?: string;
}

interface LogEntry {
  id: number;
  message: string;
  level: LogLevel;
  timestamp: Date;
}

const logEntries: LogEntry[] = [];
let nextLogId = 1;

let webhookSettings: WebhookSettings = {
  active: false,
  port: 3000,
  startTime: new Date().toISOString(),
  webhookUrl: "",
};

export async function addLogEntry(message: string, level: LogLevel) {
  try {
    console.log(`[${level.toUpperCase()}] ${message}`);

    logEntries.push({
      id: nextLogId++,
      message,
      level,
      timestamp: new Date(),
    });

    if (logEntries.length > 1000) {
      logEntries.shift();
    }

    return true;
  } catch (error) {
    console.error("Error logging:", error);
    return false;
  }
}

export async function getLatestLogs(limit = 100) {
  return logEntries.slice(-limit);
}

export async function clearLogs() {
  logEntries.length = 0;
  return true;
}

export function getWebhookSettings(): WebhookSettings {
  return webhookSettings;
}

export function updateWebhookSettings(
  settings: Partial<WebhookSettings>,
): WebhookSettings {
  webhookSettings = {
    ...webhookSettings,
    ...settings,
  };

  return webhookSettings;
}