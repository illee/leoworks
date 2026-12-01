// Run: node docs/free-ad-tools/test.js   (docs/ is not published)
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const T = require("../../assets/adtools/ad-tools.js");

// 1. Tag lines equal the app spec, byte for byte. Pass the spec file path in APP_SPEC (skipped when not set).
const spec = process.env.APP_SPEC || "";
if (spec && fs.existsSync(spec)) {
  const text = fs.readFileSync(spec, "utf8");
  for (const line of [T.UTM_LINES.meta.id, T.UTM_LINES.meta.name, T.UTM_LINES.google.id]) {
    assert.ok(text.includes("`" + line + "`"), "line not found in app spec: " + line);
  }
  console.log("ok  tag lines match the app spec");
} else { console.log("skip app spec check (APP_SPEC not set)"); }
assert.strictEqual(T.utmLine("meta", "name"), T.UTM_LINES.meta.name);
assert.strictEqual(T.utmLine("google", "name"), T.UTM_LINES.google.id);
assert.strictEqual(T.utmLine("tiktok", "id"), "");

// 2. Amount parsing.
const P = T.parseAmount;
assert.strictEqual(P(""), null); assert.strictEqual(P("  "), null);
assert.strictEqual(P("12.50"), 12.5); assert.strictEqual(P("12,50"), 12.5);
assert.strictEqual(P("1,234.50"), 1234.5); assert.strictEqual(P("1.234,50"), 1234.5);
assert.strictEqual(P("1 234,5"), 1234.5); assert.strictEqual(P("1,234"), 1234);
assert.strictEqual(P("1.234"), 1.234); assert.strictEqual(P("1.234.567"), 1234567);
assert.strictEqual(P("0,5"), 0.5); assert.strictEqual(P(".5"), 0.5); assert.strictEqual(P("50"), 50);
assert.ok(isNaN(P("abc"))); assert.ok(isNaN(P("-5"))); assert.ok(isNaN(P("1,2,3.4.5"))); assert.ok(isNaN(P(".")));
console.log("ok  amount parsing");

// 3. Break-even, hand-computed.
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + " != " + b);
const base = { price: null, discount: null, cost: null, shipping: null, feePct: null, feeFixed: null, goalPct: null };
let r = T.breakEven({ ...base, price: 50, cost: 30 });            // S=50, M=20 -> 2.5, CPA 20, 40%
assert.strictEqual(r.status, "ok"); near(r.roas, 2.5); near(r.cpa, 20); near(r.marginPct, 40);
near(r.roas, r.sales / (r.sales - 30));                            // app spec identity: S / (S - C)
r = T.breakEven({ ...base, price: 60, discount: 10, cost: 30 });   // discount lowers sales: same as above
near(r.sales, 50); near(r.roas, 2.5);
r = T.breakEven({ ...base, price: 100, cost: 40, shipping: 8, feePct: 2.9, feeFixed: 0.3 });
near(r.parts.fees, 3.2); near(r.margin, 48.8); near(r.roas, 100 / 48.8); near(r.cpa, 48.8);
near(r.parts.cost + r.parts.shipping + r.parts.fees + r.parts.left, r.sales);
r = T.breakEven({ ...base, price: 50, cost: 30, goalPct: 15 });    // keep 7.5 -> room 12.5 -> 4.0
assert.strictEqual(r.goal.status, "ok"); near(r.goal.roas, 4); near(r.goal.cpa, 12.5);
r = T.breakEven({ ...base, price: 50, cost: 30, goalPct: 45 });
assert.strictEqual(r.goal.status, "unreachable");
r = T.breakEven({ ...base, price: 50, cost: 30, goalPct: 40 });    // goal equal to margin: no room
assert.strictEqual(r.goal.status, "unreachable");
r = T.breakEven({ ...base, price: 20, cost: 18, shipping: 5 });    // loses 3 before ads
assert.strictEqual(r.status, "loss"); near(r.margin, -3); assert.strictEqual(r.roas, null);
r = T.breakEven({ ...base, price: 20, cost: 20 });
assert.strictEqual(r.status, "loss");
assert.strictEqual(T.breakEven({ ...base, price: 50 }).status, "incomplete");
assert.strictEqual(T.breakEven({ ...base }).status, "incomplete");
r = T.breakEven({ ...base, price: 50, discount: 50, cost: 10 });
assert.strictEqual(r.status, "invalid"); assert.ok(r.errors.discount);
r = T.breakEven({ ...base, price: 0, cost: 10 }); assert.ok(r.errors.price);
r = T.breakEven({ ...base, price: 50, cost: NaN }); assert.ok(r.errors.cost);
r = T.breakEven({ ...base, price: 50, cost: 10, feePct: 100 }); assert.ok(r.errors.feePct);
r = T.breakEven({ ...base, price: 50, cost: 0 }); near(r.roas, 1);
console.log("ok  break-even cases");

// 4. URL append.
const L = T.UTM_LINES.google.id;
assert.strictEqual(T.appendLine("https://shop.example.com/products/a", L).url, "https://shop.example.com/products/a?" + L);
assert.strictEqual(T.appendLine("https://shop.example.com/a?variant=1", L).url, "https://shop.example.com/a?variant=1&" + L);
assert.strictEqual(T.appendLine("https://shop.example.com/a?", L).url, "https://shop.example.com/a?" + L);
assert.strictEqual(T.appendLine("https://shop.example.com/a#reviews", L).url, "https://shop.example.com/a?" + L + "#reviews");
assert.strictEqual(T.appendLine(" https://shop.example.com/ ", L).ok, true);
assert.strictEqual(T.appendLine("https://shop.example.com/a?utm_source=x", L).hasUtm, true);
assert.strictEqual(T.appendLine("https://shop.example.com/a?ref=utm_guide", L).hasUtm, false);
for (const bad of ["", "shop.example.com", "ftp://x.com", "https://localhost", "https://a b.com/x"]) {
  assert.strictEqual(T.appendLine(bad, L).ok, false, bad);
}
console.log("ok  url append");
console.log("ALL PASS");
