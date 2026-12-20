import { NextResponse } from "next/server";
import { validateWorkload } from "@/lib/calculator";
import { TEMPLATES } from "@/lib/templates";

const SYSTEM_PROMPT = `You convert a plain-English description of a cloud workload into JSON for a cost advisor.
Return ONLY a JSON object with this exact shape:
{
  "users": number (>= 1, total users of the app),
  "traffic": number[24] (requests per second for each hour 0..23, 0 is midnight),
  "storageGb": number (>= 0, storage needed in GB),
  "dataOutGb": number (>= 0, data sent out per month in GB),
  "needsOsControl": boolean (true if they need OS-level control, custom software, SSH or root access),
  "dataOnCampus": boolean (true if data must stay on campus or on-premise),
  "summary": string (one short sentence explaining what you assumed)
}
Make the 24 traffic values realistic for the described business (e.g. office hours, lunch and dinner peaks).
If the user gives no storage or transfer numbers, estimate sensible values. Your traffic curve MUST have exactly 24 numbers.
Example templates you can base the shape on:
${TEMPLATES.map((t) => `${t.name}: users ${t.users}, traffic ${JSON.stringify(t.traffic)}`).join("\n")}`;

interface ParsedAI {
  users?: unknown;
  traffic?: unknown;
  storageGb?: unknown;
  dataOutGb?: unknown;
  needsOsControl?: unknown;
  dataOnCampus?: unknown;
  summary?: unknown;
}

function toBool(value: unknown, fallback: boolean): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") return value.toLowerCase() === "true" || value.toLowerCase() === "yes";
  return fallback;
}

function toNumber(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value.replace(/[^0-9.-]/g, ""));
  return NaN;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const description = (body as { description?: unknown } | null)?.description;
  if (typeof description !== "string" || description.trim().length < 8) {
    return NextResponse.json(
      { error: "Please describe your workload in a sentence or two." },
      { status: 400 }
    );
  }
  if (description.length > 2000) {
    return NextResponse.json(
      { error: "Description is too long. Keep it under 2000 characters." },
      { status: 400 }
    );
  }

  const groqKey = process.env.GROQ_API_KEY;
  const hfKey = process.env.HUGGINGFACE_API_KEY;
  if (!groqKey && !hfKey) {
    return NextResponse.json(
      {
        error:
          "AI helper is not configured. Add a free GROQ_API_KEY or HUGGINGFACE_API_KEY environment variable.",
      },
      { status: 503 }
    );
  }

  const endpoint = groqKey
    ? "https://api.groq.com/openai/v1/chat/completions"
    : "https://router.huggingface.co/v1/chat/completions";
  const model = groqKey
    ? process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile"
    : process.env.HF_MODEL ?? "meta-llama/Llama-3.1-8B-Instruct";

  // Groq supports JSON mode. Hugging Face models may not, so it relies on the prompt only.
  const requestBody: Record<string, unknown> = {
    model,
    temperature: 0.2,
    max_tokens: 900,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: description.trim() },
    ],
  };
  if (groqKey) requestBody.response_format = { type: "json_object" };

  let aiText = "";
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqKey ?? hfKey}`,
      },
      signal: AbortSignal.timeout(25000),
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const text = await response.text();
      return NextResponse.json(
        { error: `AI provider returned an error (${response.status}).`, details: text.slice(0, 300) },
        { status: 502 }
      );
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    aiText = data.choices?.[0]?.message?.content ?? "";
  } catch (error) {
    return NextResponse.json(
      { error: "Could not reach the AI provider. Try again.", details: String(error) },
      { status: 502 }
    );
  }

  const cleaned = aiText
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();

  let parsed: ParsedAI;
  try {
    parsed = JSON.parse(cleaned) as ParsedAI;
  } catch {
    return NextResponse.json(
      { error: "The AI reply was not valid JSON. Try a clearer description." },
      { status: 502 }
    );
  }

  const traffic = Array.isArray(parsed.traffic) ? parsed.traffic.map(toNumber) : [];
  const candidate = {
    users: Math.round(toNumber(parsed.users)),
    traffic,
    storageGb: Math.max(0, toNumber(parsed.storageGb)),
    dataOutGb: Math.max(0, toNumber(parsed.dataOutGb)),
    needsOsControl: toBool(parsed.needsOsControl, false),
    dataOnCampus: toBool(parsed.dataOnCampus, false),
  };

  const checked = validateWorkload(candidate);
  if (!checked.ok) {
    return NextResponse.json(
      {
        error: "The AI reply did not match the form. Try a clearer description.",
        details: checked.errors,
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    workload: checked.value,
    summary: typeof parsed.summary === "string" ? parsed.summary : "Form filled from your description.",
  });
}
