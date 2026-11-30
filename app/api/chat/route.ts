import { NextRequest, NextResponse } from "next/server";
import { getProviderAdapter } from "@/lib/ai/registry";
import { KAYA_SYSTEM_PROMPT } from "@/lib/ai/system-prompt";
import { ProviderError } from "@/lib/ai/providers/gemini";
import { validateChatRequest } from "@/lib/validation/chat";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function toSafeErrorMessage(err: unknown): { message: string; status: number } {
  if (err instanceof ProviderError) {
    return { message: err.message, status: err.status };
  }
  if (err instanceof Error) {
    if (err.name === "AbortError") {
      return { message: "Request was cancelled.", status: 499 };
    }
    // Redact any accidental key-like strings from SDK errors
    const cleaned = err.message.replace(
      /(sk-|gsk_|AIza)[A-Za-z0-9_-]{8,}/g,
      "[REDACTED]",
    );
    return {
      message: cleaned.slice(0, 220) || "The AI provider encountered an error.",
      status: 502,
    };
  }
  return { message: "An unexpected server error occurred.", status: 500 };
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const validation = validateChatRequest(body);
  if (!validation.ok) {
    return NextResponse.json(
      { error: validation.error },
      { status: validation.status },
    );
  }

  const { provider, model, messages } = validation.data;
  const adapter = getProviderAdapter(provider);

  const abortController = new AbortController();
  const onAbort = () => abortController.abort();
  req.signal.addEventListener("abort", onAbort);

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sentAny = false;
      try {
        for await (const delta of adapter.streamChat({
          model,
          messages,
          systemPrompt: KAYA_SYSTEM_PROMPT,
          signal: abortController.signal,
        })) {
          if (abortController.signal.aborted) break;
          sentAny = true;
          controller.enqueue(
            encoder.encode(JSON.stringify({ type: "delta", text: delta }) + "\n"),
          );
        }

        if (!abortController.signal.aborted) {
          controller.enqueue(
            encoder.encode(JSON.stringify({ type: "done", empty: !sentAny }) + "\n"),
          );
        }
      } catch (err) {
        if (!abortController.signal.aborted) {
          const safe = toSafeErrorMessage(err);
          controller.enqueue(
            encoder.encode(
              JSON.stringify({
                type: "error",
                message: safe.message,
                status: safe.status,
              }) + "\n",
            ),
          );
        }
      } finally {
        req.signal.removeEventListener("abort", onAbort);
        try {
          controller.close();
        } catch {
          // Stream already closed
        }
      }
    },
    cancel() {
      abortController.abort();
      req.signal.removeEventListener("abort", onAbort);
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
