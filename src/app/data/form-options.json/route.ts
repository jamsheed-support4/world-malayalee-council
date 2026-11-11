import { getFormOptions } from "@/lib/data";

// Written once at build time as out/data/form-options.json; the enquiry dialog fetches it when it opens.
export const dynamic = "force-static";

export async function GET() {
  return Response.json(await getFormOptions());
}
