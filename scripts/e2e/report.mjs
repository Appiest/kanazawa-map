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
      record(name, false, String(cause?.message ?? cause).split("\n")[0].slice(0, 200));
      return false;
    }
  };

  const skip = (name, reason) => console.log(`SKIP  ${name}  (${reason})`);

  return { step, skip, failed: () => failed };
}

export function expect(condition, message) {
  if (!condition) throw new Error(message);
}
