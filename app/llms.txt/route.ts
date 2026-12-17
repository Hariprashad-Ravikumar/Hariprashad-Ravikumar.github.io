import { llmsBody } from "@/lib/llms";

// Built once into out/llms.txt (https://llmstxt.org).
export const dynamic = "force-static";

export function GET() {
  return new Response(llmsBody(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
