import fs from "node:fs";
import assert from "node:assert/strict";
const r = JSON.parse(
  fs.readFileSync(
    process.env.JUDGE_RESULTS || "evaluation/unfamiliar-judge-resolved.json",
    "utf8",
  ),
);
const get = (id) => r.records.find((x) => x.id === id)?.result?.data;
const checks = [];
function check(name, fn) {
  try {
    fn();
    checks.push({ name, passed: true });
  } catch (e) {
    checks.push({ name, passed: false, error: e.message });
  }
}
check("All seven real public operations completed", () =>
  assert.equal(r.records.filter((x) => x.status === 200).length, 7),
);
check("No page errors", () => assert.equal(r.pageErrors.length, 0));
const a = get("kesar-analysis");
check("Kesar amount and explicit submission date", () => {
  assert.match(JSON.stringify(a.facts), /36,500/);
  assert(a.requirements.some((t) => t.deadlineISO === "2027-02-18"));
});
check("Progress report remains optional", () =>
  assert(
    a.requirements.some(
      (t) =>
        /progress report/i.test(t.action.en) && t.obligation === "recommended",
    ),
  ),
);
check("Repayment is conditional and has no invented calendar date", () => {
  const t = a.requirements.find((t) => /repay/i.test(t.action.en));
  assert.equal(t.obligation, "conditional");
  assert.equal(t.deadlineISO, null);
  assert.match(t.deadlineText, /21 days.*written notice/i);
});
check("OR alternatives preserved", () =>
  assert.match(get("or-question").text.en, /either|one|or/i),
);
check("Exception not automatic", () =>
  assert.match(get("exception-question").text.en, /not automatic/i),
);
check("Unknown payment date stays unknown", () =>
  assert.equal(get("unknown-question").status, "not-stated"),
);
check("Revised date 25 February preserved", () =>
  assert.match(JSON.stringify(get("kesar-revision")), /25 February 2027/),
);
check("Information letter invents no tasks", () =>
  assert.equal(get("information-no-action").requirements.length, 0),
);
check("Aster photo amount and date", () => {
  assert.match(JSON.stringify(get("aster-photo").facts), /18,000/);
  assert(
    get("aster-photo").requirements.some((t) => t.deadlineISO === "2027-03-09"),
  );
});
fs.writeFileSync(
  process.env.JUDGE_CHECK_OUTPUT || "evaluation/failure-resolution-checks.json",
  JSON.stringify(
    {
      note: "Assertions against the stored real public run; fixture-specific checks, not general accuracy or independent language review.",
      checks,
    },
    null,
    2,
  ),
);
console.log(checks);
if (checks.some((x) => !x.passed)) process.exitCode = 1;
