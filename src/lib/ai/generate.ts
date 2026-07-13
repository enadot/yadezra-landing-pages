import { z } from "zod";
import type { Audience } from "@prisma/client";
import { anthropic, AI_MODEL } from "./client";
import { buildSystemPrompt } from "./systemPrompt";
import {
  generatedPageSchema,
  sectionSchema,
  SECTION_CONTENT_SCHEMAS,
  type GeneratedPage,
  type Section,
  type SectionType,
} from "@/lib/sections";

const MAX_ATTEMPTS = 3;

function toToolSchema(schema: z.ZodType): Record<string, unknown> {
  return z.toJSONSchema(schema, { target: "draft-7", io: "output" }) as Record<
    string,
    unknown
  >;
}

/**
 * Call Claude with a forced tool so the response is structured JSON,
 * validate with zod, and retry with the validation error on mismatch.
 */
async function structuredCall<T>(opts: {
  system: string;
  userBlocks: (
    | { type: "text"; text: string }
    | { type: "image"; source: { type: "url"; url: string } }
  )[];
  toolName: string;
  toolDescription: string;
  schema: z.ZodType<T>;
  maxTokens?: number;
}): Promise<T> {
  const client = anthropic();
  const inputSchema = toToolSchema(opts.schema);
  let lastError = "";

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const messages: { role: "user"; content: typeof opts.userBlocks }[] = [
      {
        role: "user",
        content: lastError
          ? [
              ...opts.userBlocks,
              {
                type: "text" as const,
                text: `הפלט הקודם נכשל בוולידציה. תקן את השגיאות הבאות והחזר JSON תקין:\n${lastError}`,
              },
            ]
          : opts.userBlocks,
      },
    ];

    const response = await client.messages.create({
      model: AI_MODEL,
      max_tokens: opts.maxTokens ?? 8192,
      system: opts.system,
      messages,
      tools: [
        {
          name: opts.toolName,
          description: opts.toolDescription,
          input_schema: inputSchema as never,
        },
      ],
      tool_choice: { type: "tool", name: opts.toolName },
    });

    const toolUse = response.content.find((b) => b.type === "tool_use");
    if (!toolUse || toolUse.type !== "tool_use") {
      lastError = "לא הוחזר tool_use";
      continue;
    }

    const parsed = opts.schema.safeParse(toolUse.input);
    if (parsed.success) return parsed.data;
    lastError = JSON.stringify(parsed.error.issues.slice(0, 10));
  }

  throw new Error(`AI output failed validation after ${MAX_ATTEMPTS} attempts: ${lastError}`);
}

export type GenerateInput = {
  prompt: string;
  brief: string;
  program: string;
  audience: Audience;
  attachedText?: string;
  imageUrls?: string[];
};

export async function generateLandingPage(input: GenerateInput): Promise<GeneratedPage> {
  const userBlocks: Parameters<typeof structuredCall>[0]["userBlocks"] = [];

  let text = `צור דף נחיתה חדש לגיוס תרומות.

## תוכנית
${input.program}

## הנחיה חופשית
${input.prompt || "(לא סופקה)"}

## בריף
${input.brief || "(לא סופק)"}`;

  if (input.attachedText) {
    text += `\n\n## חומר רקע מקבצים מצורפים\n${input.attachedText.slice(0, 30000)}`;
  }
  if (input.imageUrls?.length) {
    text += `\n\n## תמונות שהועלו (לשיבוץ בשדות image לפי התאמה)\n${input.imageUrls.join("\n")}`;
  }
  userBlocks.push({ type: "text", text });

  return structuredCall({
    system: buildSystemPrompt(input.audience),
    userBlocks,
    toolName: "create_landing_page",
    toolDescription: "יצירת תוכן מובנה מלא לדף נחיתה",
    schema: generatedPageSchema,
  });
}

export async function rewriteSection(opts: {
  section: Section;
  instruction: string;
  audience: Audience;
  pageContext: string;
}): Promise<Section> {
  const contentSchema = SECTION_CONTENT_SCHEMAS[
    opts.section.type as SectionType
  ] as unknown as z.ZodType<Record<string, unknown>>;
  const rewritten = await structuredCall({
    system: buildSystemPrompt(opts.audience),
    userBlocks: [
      {
        type: "text",
        text: `שכתב את הסקשן הבא מתוך דף נחיתה קיים. שמור על אותו מבנה, שנה רק את התוכן בהתאם להנחיה.

## הקשר הדף
${opts.pageContext}

## הסקשן הנוכחי (type: ${opts.section.type})
${JSON.stringify(opts.section.content, null, 2)}

## הנחיית השכתוב
${opts.instruction}`,
      },
    ],
    toolName: "rewrite_section",
    toolDescription: "שכתוב תוכן סקשן בודד",
    schema: contentSchema,
    maxTokens: 4096,
  });

  return sectionSchema.parse({ ...opts.section, content: rewritten });
}
