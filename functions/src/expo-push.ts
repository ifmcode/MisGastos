import { logger } from "firebase-functions/logger";

import type { ExpoPushMessage } from "./push-message";

const DEFAULT_ENDPOINT = "https://exp.host/--/api/v2/push/send";
const DEVICE_NOT_REGISTERED = "DeviceNotRegistered";

export interface ExpoPushSendResult {
  sent: number;
  failed: number;
  /** Tokens Expo reported as unregistered; the caller revokes them. */
  deviceNotRegistered: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Endpoint override keeps emulator/integration runs off the real service. */
function resolveEndpoint(): string {
  const configured = process.env.EXPO_PUSH_ENDPOINT?.trim();
  return configured && configured.length > 0 ? configured : DEFAULT_ENDPOINT;
}

/**
 * Optional enhanced-security token of the Expo project. When it is configured
 * the project rejects unauthenticated sends, so a leaked function URL cannot be
 * used to spam devices. Without it the push service still works.
 */
function resolveAuthorization(): Record<string, string> {
  const token = process.env.EXPO_ACCESS_TOKEN?.trim();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Expo replies `{ data: ticket | ticket[] }` for a batch. A malformed body is
 * treated as "no tickets", so every message counts as failed and nothing is
 * retried forever.
 */
function readTickets(body: unknown): Record<string, unknown>[] {
  if (!isRecord(body)) return [];

  const data = body.data;
  if (Array.isArray(data)) return data.filter(isRecord);
  return isRecord(data) ? [data] : [];
}

function readTicketError(ticket: Record<string, unknown>): string | null {
  const details = ticket.details;
  if (!isRecord(details)) return null;
  return typeof details.error === "string" ? details.error : null;
}

/** Expo accepts at most 100 messages per request. */
const MAX_BATCH_SIZE = 100;

function emptyResult(): ExpoPushSendResult {
  return { sent: 0, failed: 0, deviceNotRegistered: [] };
}

function mergeResult(
  target: ExpoPushSendResult,
  partial: ExpoPushSendResult,
): void {
  target.sent += partial.sent;
  target.failed += partial.failed;
  target.deviceNotRegistered.push(...partial.deviceNotRegistered);
}

/** One HTTP request for up to 100 messages. */
async function sendChunk(
  messages: readonly ExpoPushMessage[],
): Promise<ExpoPushSendResult> {
  const result = emptyResult();

  const response = await fetch(resolveEndpoint(), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...resolveAuthorization(),
    },
    body: JSON.stringify(messages),
  });

  if (!response.ok) {
    throw new Error(`expo-push-http-${response.status}`);
  }

  const body: unknown = await response.json();
  const tickets = readTickets(body);

  messages.forEach((message, index) => {
    const ticket = tickets[index];
    if (!ticket || ticket.status !== "ok") {
      result.failed += 1;

      const error = ticket ? readTicketError(ticket) : null;
      if (error === DEVICE_NOT_REGISTERED) {
        result.deviceNotRegistered.push(message.to);
      } else {
        logger.warn("push ticket rejected", {
          error: error ?? "missing-ticket",
        });
      }
      return;
    }

    result.sent += 1;
  });

  return result;
}

/**
 * One message per active token, chunked into Expo-sized requests. Tickets stay
 * aligned with each chunk: `DeviceNotRegistered` marks the token for
 * revocation, any other rejection is logged and counted, so a permanent error
 * cannot loop. An HTTP failure rejects the event for the bounded trigger retry.
 */
export async function sendExpoPushBatch(
  messages: readonly ExpoPushMessage[],
): Promise<ExpoPushSendResult> {
  const result = emptyResult();

  for (let index = 0; index < messages.length; index += MAX_BATCH_SIZE) {
    const chunk = messages.slice(index, index + MAX_BATCH_SIZE);
    mergeResult(result, await sendChunk(chunk));
  }

  return result;
}
