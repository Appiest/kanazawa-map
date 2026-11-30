/** Collects pass and fail lines, so one failed step never hides the steps after it. */
export function createReport() {
  const lines = [];
  let failed = 0;

  const record = (name, pass, detail = "") => {
    if (!pass) failed += 1;
    lines.push(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
    console.log(lines.at(-1));
  };

  /** Runs one step. A step that throws is a failure with its message, and the run goes on. */
  const step = async (name, run) => {
    try {
      const detail = await run();
      record(name, true, typeof detail === "string" ? detail : "");
      return true;
    } catch (cause) {
      record(name, false, describe(cause));
      return false;
    }
  };

  const skip = (name, reason) => console.log(`SKIP  ${name}  (${reason})`);

  return { step, skip, failed: () => failed };
}

/** The error's first line, plus what Playwright was waiting for when it timed out. */
function describe(cause) {
  const lines = String(cause?.message ?? cause).split("\n");
  const waiting = lines.find((line) => line.includes("waiting for"))?.replace(/\x1b\[[0-9;]*m/g, "").trim();
  return [lines[0], waiting].filter(Boolean).join(", ").slice(0, 300);
}

export function expect(condition, message) {
  if (!condition) throw new Error(message);
}
