// Runs before `next build`: validates every content file against its schema and
// fails on any em-dash in src/content/ or src/messages/ (content-inventory §4.6).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Organisation, Stats } from "../src/lib/schemas/index.ts";

const SRC = join(import.meta.dirname, "..", "src");
const read = (dir: string, file: string): unknown =>
  JSON.parse(readFileSync(join(SRC, dir, file), "utf8"));

const problems: string[] = [];

const organisation = Organisation.safeParse({
  people: read("content", "people.json"),
  terms: read("content", "terms.json"),
  bodies: read("content", "bodies.json"),
  roles: read("content", "roles.json"),
  roleGroups: read("content", "role-groups.json"),
  regions: read("content", "regions.json"),
  provinces: read("content", "provinces.json"),
  forums: read("content", "forums.json"),
  affiliates: read("content", "affiliates.json"),
});
if (!organisation.success) {
  for (const i of organisation.error.issues)
    problems.push(`organisation ${i.path.join(".")}: ${i.message}`);
}

const stats = Stats.safeParse(read("content", "stats.json"));
if (!stats.success)
  for (const i of stats.error.issues) problems.push(`stats ${i.path.join(".")}: ${i.message}`);

for (const dir of ["content", "messages"]) {
  for (const file of readdirSync(join(SRC, dir)).filter((f) => f.endsWith(".json"))) {
    readFileSync(join(SRC, dir, file), "utf8")
      .split("\n")
      .forEach((line, i) => {
        if (line.includes("—")) problems.push(`src/${dir}/${file}:${i + 1}: em-dash`);
      });
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\nContent check failed: ${problems.length} problem(s).`);
  process.exit(1);
}
console.log("Content check passed.");
