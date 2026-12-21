// Optional research pass. Send only aggregate metrics to a Responses-compatible endpoint.
import { readFileSync } from "node:fs";
const { ADA_URL, ADA_MODEL, ADA_API_KEY } = process.env;
const input =
  readFileSync(new URL("./brief.md", import.meta.url), "utf8") +
  "\n" +
  ["baseline", "scarcity", "control"]
    .map((name) =>
      readFileSync(new URL("./" + name + ".json", import.meta.url), "utf8"),
    )
    .join("\n");
if (process.argv.includes("--dry-run")) {
  console.log(input);
} else {
  if (
    !ADA_URL ||
    !ADA_MODEL ||
    !ADA_API_KEY ||
    new URL(ADA_URL).protocol !== "https:"
  )
    throw Error(
      "Set ADA_URL, ADA_MODEL and ADA_API_KEY for your authorized HTTPS endpoint, or use --dry-run",
    );
  const response = await fetch(ADA_URL, {
    method: "POST",
    redirect: "error",
    headers: {
      Authorization: "Bearer " + ADA_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: ADA_MODEL, input }),
    signal: AbortSignal.timeout(180000),
  });
  if (!response.ok)
    throw Error("Research request returned HTTP " + response.status);
  const result = await response.json();
  const report = result.output
    ?.flatMap((item) => item.content ?? [])
    .filter((c) => c.type === "output_text")
    .map((c) => c.text)
    .join("\n");
  if (!report) throw Error("No output_text in response");
  console.log(
    JSON.stringify({ id: result.id, model: result.model, report }, null, 2),
  );
}
