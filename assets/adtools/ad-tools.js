/* LeoWorks free ad tools: shared logic.
 * Pure functions. No DOM, no network, no dependency. Loads in a browser (window.LeoAdTools) and in Node (module.exports).
 * Spec: .ulpi/design/free-ad-tools.md. The tag lines are fixed strings; the Node test checks them. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) { module.exports = api; }
  else { root.LeoAdTools = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var UTM_LINES = {
    meta: {
      id: "utm_source=facebook&utm_medium=paid_social&utm_campaign={{campaign.id}}&utm_content={{ad.id}}&utm_term={{adset.id}}",
      name: "utm_source=facebook&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_content={{ad.name}}&utm_term={{adset.name}}"
    },
    google: {
      id: "utm_source=google&utm_medium=cpc&utm_campaign={campaignid}&utm_content={adgroupid}"
    }
  };

  function utmLine(channel, key) {
    var ch = UTM_LINES[channel];
    if (!ch) { return ""; }
    return ch[key] || ch.id;
  }

  /* "" -> null, "12,50" -> 12.5, "1.234,50" -> 1234.5, "1,234.50" -> 1234.5, "abc" -> NaN */
  function parseAmount(text) {
    if (text === null || text === undefined) { return null; }
    var s = String(text).replace(/[\s ']/g, "");
    if (s === "") { return null; }
    if (!/^[0-9.,]+$/.test(s) || !/[0-9]/.test(s)) { return NaN; }
    var lastDot = s.lastIndexOf("."), lastComma = s.lastIndexOf(",");
    var dec = -1;
    if (lastDot >= 0 && lastComma >= 0) {
      dec = Math.max(lastDot, lastComma);
      // The decimal separator can appear only once ("1,234.50" is fine, "1,2.3.4" is not).
      if (s.split(s.charAt(dec)).length - 1 !== 1) { return NaN; }
    } else if (lastDot >= 0 || lastComma >= 0) {
      var ch = lastDot >= 0 ? "." : ",";
      var pos = Math.max(lastDot, lastComma);
      var count = s.split(ch).length - 1;
      var after = s.length - pos - 1;
      // One separator is a decimal point unless it looks like a thousands group ("1,234" or "1.234.567").
      if (count === 1 && !(ch === "," && after === 3 && pos > 0)) { dec = pos; }
    }
    var intPart = dec >= 0 ? s.slice(0, dec) : s;
    var fracPart = dec >= 0 ? s.slice(dec + 1) : "";
    intPart = intPart.replace(/[.,]/g, "");
    if (/[.,]/.test(fracPart)) { return NaN; }
    var n = Number((intPart === "" ? "0" : intPart) + (fracPart ? "." + fracPart : ""));
    return isFinite(n) ? n : NaN;
  }

  function num(v) { return v === null || v === undefined ? 0 : v; }

  /* Inputs are numbers, null (empty) or NaN (not a number). Percent inputs are 0-100. */
  function breakEven(input) {
    var errors = {};
    var fields = ["price", "discount", "cost", "shipping", "feePct", "feeFixed", "goalPct"];
    fields.forEach(function (f) {
      var v = input[f];
      if (typeof v === "number" && isNaN(v)) { errors[f] = "Enter a number."; }
      else if (typeof v === "number" && v < 0) { errors[f] = "Enter 0 or more."; }
    });
    var price = input.price, cost = input.cost;
    if (!errors.price && price !== null && price !== undefined && price <= 0) { errors.price = "Enter a price above 0."; }
    if (!errors.feePct && num(input.feePct) >= 100) { errors.feePct = "Enter a rate below 100."; }
    if (!errors.goalPct && num(input.goalPct) >= 100) { errors.goalPct = "Enter a share below 100."; }
    if (!errors.price && !errors.discount && price > 0 && num(input.discount) >= price) {
      errors.discount = "The discount must be lower than the price.";
    }
    var out = { status: "ok", errors: errors, sales: null, margin: null, marginPct: null, roas: null, cpa: null, parts: null, goal: null };
    if (Object.keys(errors).length) { out.status = "invalid"; return out; }
    if (price === null || price === undefined || cost === null || cost === undefined) { out.status = "incomplete"; return out; }

    var sales = price - num(input.discount);
    var shipping = num(input.shipping);
    var fees = sales * num(input.feePct) / 100 + num(input.feeFixed);
    var margin = sales - cost - shipping - fees;
    out.sales = sales;
    out.margin = margin;
    out.marginPct = margin / sales * 100;
    out.parts = { cost: cost, shipping: shipping, fees: fees, left: margin };
    if (margin <= 0) { out.status = "loss"; return out; }
    out.roas = sales / margin;
    out.cpa = margin;
    if (input.goalPct !== null && input.goalPct !== undefined && input.goalPct > 0) {
      var keep = sales * input.goalPct / 100;
      var room = margin - keep;
      out.goal = room > 0
        ? { status: "ok", pct: input.goalPct, roas: sales / room, cpa: room }
        : { status: "unreachable", pct: input.goalPct, roas: null, cpa: null };
    }
    return out;
  }

  /* Adds a tag line to a landing page URL. Keeps an existing query and the #fragment. */
  function appendLine(url, line) {
    var s = String(url || "").trim();
    if (!/^https?:\/\/[^\s/?#]+\.[^\s/?#]+/i.test(s) || /\s/.test(s)) { return { ok: false, url: "", hasUtm: false }; }
    var hash = "";
    var h = s.indexOf("#");
    if (h >= 0) { hash = s.slice(h); s = s.slice(0, h); }
    var q = s.indexOf("?");
    var hasUtm = q >= 0 && /(^|[?&])utm_[a-z]+=/i.test(s.slice(q));
    var sep = q < 0 ? "?" : (/[?&]$/.test(s) ? "" : "&");
    return { ok: true, url: s + sep + line + hash, hasUtm: hasUtm };
  }

  return { UTM_LINES: UTM_LINES, utmLine: utmLine, parseAmount: parseAmount, breakEven: breakEven, appendLine: appendLine };
});
