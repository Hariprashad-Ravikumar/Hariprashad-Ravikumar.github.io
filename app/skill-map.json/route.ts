import { buildSkillMap } from "@/lib/skill-map";

// The Map's data, written once at build time and fetched only when a visitor
// opens the Map, so no page carries it.
export const dynamic = "force-static";

export function GET() {
  return Response.json(buildSkillMap());
}
