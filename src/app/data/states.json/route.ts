import { getStateLists } from "@/lib/data";

// Written once at build time as out/data/states.json; the forms fetch it when a country is chosen.
export const dynamic = "force-static";

export async function GET() {
  return Response.json(await getStateLists());
}
