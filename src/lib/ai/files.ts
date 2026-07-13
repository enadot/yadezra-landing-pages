import mammoth from "mammoth";
import { extractText, getDocumentProxy } from "unpdf";

/**
 * Convert an uploaded brief file (PDF / docx / plain text) to text
 * that gets appended to the AI generation context.
 */
export async function fileToText(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const name = file.name.toLowerCase();

  if (name.endsWith(".pdf") || file.type === "application/pdf") {
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const { text } = await extractText(pdf, { mergePages: true });
    return text;
  }

  if (
    name.endsWith(".docx") ||
    file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  // Fall back to reading as UTF-8 text (txt, md, csv...)
  return buffer.toString("utf-8");
}

export async function filesToText(files: File[]): Promise<string> {
  const parts: string[] = [];
  for (const file of files) {
    try {
      const text = (await fileToText(file)).trim();
      if (text) parts.push(`--- ${file.name} ---\n${text}`);
    } catch (e) {
      parts.push(`--- ${file.name} --- (נכשל חילוץ הטקסט: ${String(e)})`);
    }
  }
  return parts.join("\n\n");
}
