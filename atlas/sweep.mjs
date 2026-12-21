import {
  Worker,
  isMainThread,
  parentPort,
  workerData,
} from "node:worker_threads";
import { availableParallelism } from "node:os";
import { writeFileSync, mkdirSync } from "node:fs";
import { simulate, compare, END } from "./engine.mjs";
import { summarize } from "./statistics.mjs";

function run(seed) {
  const control = simulate(seed);
  const trials = Array.from({ length: 32 }, (_, missing) => {
    const counts = simulate(seed, missing);
    return { missing, counts, ...compare(control, counts) };
  });
  return { seed, control, trials };
}

if (!isMainThread) parentPort.postMessage(workerData.map(run));
else {
  const size = Number(process.argv[2] ?? 32);
  if (!Number.isInteger(size) || size < 1 || size > 256)
    throw Error("Use 1..256 seeds");
  const groups = Array.from(
    { length: Math.min(size, 8, availableParallelism()) },
    () => [],
  );
  for (let i = 0; i < size; i++) groups[i % groups.length].push(731 + i);
  const rows = (
    await Promise.all(
      groups.map(
        (workerData) =>
          new Promise((resolve, reject) => {
            const worker = new Worker(new URL(import.meta.url), { workerData });
            worker.once("message", resolve);
            worker.once("error", reject);
            worker.once("exit", (code) => {
              if (code) reject(Error("Worker failed " + code));
            });
          }),
      ),
    )
  )
    .flat()
    .sort((a, b) => a.seed - b.seed);
  const output = process.argv[3] ?? "evidence";
  mkdirSync(output, { recursive: true });
  writeFileSync(
    output + "/pairs.json",
    JSON.stringify({ ticks: END, rows }) + "\n",
  );
  const report = summarize(rows);
  writeFileSync(
    output + "/summary.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(report);
}
