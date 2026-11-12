import { z } from "zod";

// The form schemas run in the browser. By default Zod compiles object parsers with
// `new Function`, which the content security policy blocks (no 'unsafe-eval'); jitless
// mode parses without it and skips the eval probe that would be reported as a violation.
z.config({ jitless: true });

export { z };
