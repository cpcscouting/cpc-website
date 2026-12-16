/*!
 * Troop Mentor — Scout Troop Program Guide web app.
 * No build step, no dependencies. Mounted by the [troop_mentor] shortcode.
 * Scouts' names typed into Sign-Off stay in this browser only (localStorage).
 */
(function (root) {
  "use strict";

  /* ------------------------------------------------------------------ *
   * Requirement parsing (pure functions — also exported for tests)
   * ------------------------------------------------------------------ */

  var RANKS = ["Scout", "Tenderfoot", "Second Class", "First Class", "Star", "Life", "Eagle"];
  var RANK_SHORT = { "Scout": "Scout", "Tenderfoot": "TF", "Second Class": "SC", "First Class": "FC", "Star": "Star", "Life": "Life", "Eagle": "Eagle" };

  // Requirement numbers from the official Scouts BSA rank requirements (Scout–First Class).
  var RANK_REQS = {
    "Scout": "1a 1b 1c 1d 1e 1f 2a 2b 2c 2d 3a 3b 4a 4b 5 6a 6b 7",
    "Tenderfoot": "1a 1b 1c 2a 2b 2c 3a 3b 3c 3d 4a 4b 4c 4d 5a 5b 5c 5d 6a 6b 6c 7a 7b 8 9 10 11",
    "Second Class": "1a 1b 1c 2a 2b 2c 2d 2e 2f 2g 3a 3b 3c 3d 4 5a 5b 5c 5d 6a 6b 6c 6d 6e 7a 7b 7c 8a 8b 8c 8d 8e 9a 9b 10 11 12",
    "First Class": "1a 1b 2a 2b 2c 2d 2e 3a 3b 3c 3d 4a 4b 5a 5b 5c 5d 6a 6b 6c 6d 6e 7a 7b 7c 7d 7e 7f 8a 8b 9a 9b 9c 9d 10 11 12 13"
  };
  Object.keys(RANK_REQS).forEach(function (k) { RANK_REQS[k] = RANK_REQS[k].split(" "); });

  function letters(a, b) {
    var out = [];
    for (var c = a.charCodeAt(0); c <= b.charCodeAt(0); c++) out.push(String.fromCharCode(c));
    return out;
  }

  /** "2a–2d, 3 and 4c" → ["2a","2b","2c","2d","3","4c"] */
  function expandCodes(str) {
    var out = [];
    var toks = String(str).match(/\d+[a-g]?(?:\.\d)?(?:\s*[–-]\s*\d*[a-g]?)?/g) || [];
    toks.forEach(function (t) {
      var m = /^(\d+)([a-g])?(?:\.(\d))?(?:\s*[–-]\s*(\d*)([a-g])?)?$/.exec(t.trim());
      if (!m) return;
      var n1 = m[1], l1 = m[2], sub = m[3], n2 = m[4], l2 = m[5];
      if (sub) { out.push(n1 + l1 + "(" + sub + ")"); return; }
      if (l1 && l2 && (!n2 || n2 === n1)) { letters(l1, l2).forEach(function (l) { out.push(n1 + l); }); return; }
      if (!l1 && !l2 && n2) { for (var i = +n1; i <= +n2; i++) out.push(String(i)); return; }
      if (l1 && l2 && n2 && n2 !== n1) { out.push(n1 + l1, n2 + l2); return; }
      out.push(n1 + (l1 || ""));
    });
    return out;
  }

  /**
   * Parse the label part of a requirement-map row into structured references.
   * Returns [{kind: "rank"|"mb"|"award", group: "Second Class", code: "2c"}]
   */
  function parseReqs(text) {
    var head = String(text).split(" — ")[0];
    head = head.replace(/(\d+[a-g])\((\d)\)/g, "$1.$2").replace(/\([^)]*\)?/g, " ");
    var refs = [];
    var seen = {};
    function add(kind, group, code) {
      var k = kind + "|" + group + "|" + code;
      if (!seen[k]) { seen[k] = 1; refs.push({ kind: kind, group: group, code: code }); }
    }
    if (/Firem'n Chit/.test(head)) add("award", "Firem'n Chit", "");
    if (/Totin' Chip/.test(head)) add("award", "Totin' Chip", "");
    var oe = /Outdoor Ethics Awareness Award\s+([\d,\s and]+)/.exec(head);
    if (oe) expandCodes(oe[1]).forEach(function (c) { add("award", "Outdoor Ethics Awareness Award", c); });

    var mbRe = /([A-Z][A-Za-z']*(?: (?:[A-Z][A-Za-z']*|in|the|of|and))*) MB\b([^A-Z]*)/g, m;
    var noMb = head;
    while ((m = mbRe.exec(head))) {
      var codes = expandCodes(m[2]);
      if (!codes.length) add("mb", m[1], "");
      codes.forEach(function (c) { add("mb", m[1], c); });
      noMb = noMb.replace(m[0], " ");
    }
    var rankRe = /\b(Scout|Tenderfoot|Second Class|First Class|Star|Life|Eagle) (\d[^A-Z]*)/g;
    while ((m = rankRe.exec(noMb))) {
      expandCodes(m[2]).forEach(function (c) { add("rank", m[1], c); });
    }
    return refs;
  }

  function refLabel(r, short) {
    if (r.kind === "rank") return (short ? RANK_SHORT[r.group] : r.group) + " " + r.code;
    if (r.kind === "mb") return r.group + " MB" + (r.code ? " " + r.code : "");
    return r.group + (r.code ? " " + r.code : "");
  }

  var api = { parseReqs: parseReqs, expandCodes: expandCodes, refLabel: refLabel, RANK_REQS: RANK_REQS };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }

  /* ------------------------------------------------------------------ *
   * Browser app
   * ------------------------------------------------------------------ */

  var doc = root.document;
  var CFG = root.TroopMentorConfig || {};
  var el = doc.getElementById("troop-mentor-app");
  if (!el) return;

  var D = null;      // guide data
  var PLANS = [];    // every meeting / main event, flattened
  var INDEX = [];    // parsed requirement references

  /* ---------- small utilities ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function md(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"); }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function ul(arr, cls) { return arr && arr.length ? '<ul class="' + (cls || "tm-list") + '">' + arr.map(function (t) { return "<li>" + md(t) + "</li>"; }).join("") + "</ul>" : ""; }
  function ol(arr) { return arr && arr.length ? '<ol class="tm-list">' + arr.map(function (t) { return "<li>" + md(t) + "</li>"; }).join("") + "</ol>" : ""; }
  function table(headers, rows, opts) {
    opts = opts || {};
    return '<div class="tm-table-wrap"><table class="tm-table' + (opts.cls ? " " + opts.cls : "") + '"><thead><tr>' +
      headers.map(function (h) { return '<th scope="col">' + esc(h) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return (i === 0 && opts.rowHeader ? '<th scope="row">' : "<td>") + (opts.raw && opts.raw.indexOf(i) > -1 ? c : md(c)) + (i === 0 && opts.rowHeader ? "</th>" : "</td>"); }).join("") + "</tr>"; }).join("") +
      "</tbody></table></div>";
  }
  function callout(title, lines, tone) {
    return '<aside class="tm-callout' + (tone ? " tm-callout--" + tone : "") + '">' + (title ? '<p class="tm-callout__title">' + esc(title) + "</p>" : "") +
      lines.map(function (l) { return "<p>" + md(l) + "</p>"; }).join("") + "</aside>";
  }
  var STATUS = { C: ["Completes", "c"], T: ["Counts toward", "t"], M: ["Merit badge — counselor", "m"] };
  function badge(s) { var st = STATUS[s] || [s, "t"]; return '<span class="tm-badge tm-badge--' + st[1] + '">' + esc(st[0]) + "</span>"; }
  function link(route, text, cls) { return '<a href="#' + esc(route) + '"' + (cls ? ' class="' + cls + '"' : "") + ">" + text + "</a>"; }
  function ext(url, text, cls) { return '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer"' + (cls ? ' class="' + cls + '"' : "") + ">" + esc(text) + ' <span class="tm-sr">(opens in a new tab)</span></a>'; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

  var store = {
    get: function (k, dflt) { try { var v = root.localStorage.getItem("troopMentor:" + k); return v == null ? dflt : JSON.parse(v); } catch (e) { return dflt; } },
    set: function (k, v) { try { root.localStorage.setItem("troopMentor:" + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
    del: function (k) { try { root.localStorage.removeItem("troopMentor:" + k); } catch (e) { /* ignore */ } }
  };

  /* ---------- data preparation ---------- */
  function prepare(data) {
    D = data;
    PLANS = [];
    D.months.forEach(function (mo, mi) {
      mo.meetings.forEach(function (m, i) {
        PLANS.push({
          key: "a-" + mi + "-" + i, track: "a", mi: mi, i: i, m: m, month: mo,
          route: "/plan/a/" + mi + "/" + i,
          label: mo.month + " · " + (m.outing ? "Main event" : "Meeting " + (i + 1)),
          title: m.title.replace(/^.*? — /, "")
        });
      });
    });
    D.trackB.forEach(function (m, i) {
      PLANS.push({ key: "b-" + i, track: "b", i: i, m: m, route: "/plan/b/" + i, label: "Track B · " + m.feature, title: m.title });
    });
    INDEX = [];
    PLANS.forEach(function (p) {
      p.m.map.forEach(function (row) {
        parseReqs(row[1]).forEach(function (r) {
          INDEX.push({ ref: r, status: row[2], activity: row[0], text: row[1], note: row[3] || "", plan: p });
        });
      });
    });
    D.roles.forEach(function (r) { r.slug = slug(r.name); });
  }
  function planByKey(k) { for (var i = 0; i < PLANS.length; i++) if (PLANS[i].key === k) return PLANS[i]; return null; }

  /* ---------- layout ---------- */
  var NAV = [["/", "Home"], ["/roles", "Roles"], ["/plan/a", "Meeting Plans"], ["/find", "Find a Requirement"], ["/signoff", "Sign-Off"]];
  function shell(route, inner) {
    var top = route.split("/")[1] || "";
    var nav = NAV.map(function (n) {
      var on = (n[0] === "/" && top === "") || (n[0] !== "/" && n[0].split("/")[1] === top);
      return '<li><a href="#' + n[0] + '"' + (on ? ' aria-current="page"' : "") + ">" + esc(n[1]) + "</a></li>";
    }).join("");
    return '<nav class="tm-nav" aria-label="Troop Mentor"><ul>' + nav + "</ul></nav>" +
      '<div class="tm-view">' + inner + "</div>" +
      '<footer class="tm-foot"><p>' + esc(D.guide.disclaimer) + "</p><p>" + esc(D.edition || "") + " · Troop Mentor " + esc(CFG.version || "") + "</p></footer>";
  }
  function crumbs(items) {
    return '<nav class="tm-crumbs" aria-label="Breadcrumb"><ol>' + items.map(function (c, i) {
      return "<li>" + (i < items.length - 1 ? link(c[0], esc(c[1])) : '<span aria-current="page">' + esc(c[1]) + "</span>") + "</li>";
    }).join("") + "</ol></nav>";
  }

  /* ---------- views ---------- */
  function viewHome() {
    var tiles = [
      ["/roles", "Know your role", "Your 10 Essentials, what's yours and what isn't, and your first 30 days."],
      ["/plan/a", "Plan a meeting", "36 scripted 90-minute meetings and 12 main events for newer troops, plus 12 drop-in meetings for established troops."],
      ["/find", "Find a requirement", "Pick any requirement, Scout through First Class, or a merit badge, and see which meetings complete it."],
      ["/signoff", "Run sign-off", "Tick off what each Scout completed tonight, then print it or download a CSV for Scoutbook entry."]
    ].map(function (t) { return '<li class="tm-tile">' + link(t[0], '<span class="tm-tile__title">' + esc(t[1]) + '</span><span class="tm-tile__text">' + esc(t[2]) + "</span>") + "</li>"; }).join("");
    var downloads = (CFG.downloads || []).length
      ? '<section class="tm-section"><h2>Downloadable, role-based Program Guides</h2><p>Print only the section you need.</p><ul class="tm-downloads">' +
        CFG.downloads.map(function (d) { return "<li>" + ext(d.url, d.label) + "</li>"; }).join("") + "</ul></section>" : "";
    var adv = CFG.adventureUrl ? '<section class="tm-section tm-promo"><h2>Choose Your Own Adventure</h2><p>Every month\'s main event needs a place to go. Search the ' + esc(CFG.councilName || "council") +
      " Adventure Planner by adventure type and difficulty — and add the places your troop loves.</p>" + ext(CFG.adventureUrl, "Open the Adventure Planner", "tm-btn") + "</section>" : "";
    return '<header class="tm-hero"><p class="tm-kicker">Scouts BSA</p><h1 tabindex="-1">Your Scout Troop Mentor</h1><p class="tm-lede">Making it easy to run your troop so the Scouts can lead — and to know exactly which requirements every activity completes.</p></header>' +
      '<ul class="tm-tiles">' + tiles + "</ul>" +
      '<section class="tm-section"><h2>How to read a requirement map</h2>' +
      table(["Status", "What it means"], D.guide.legend.map(function (l) { return [badge(l[0]), l[2]]; }), { raw: [0] }) +
      callout("Three rules that keep it honest", D.guide.rules) + "</section>" + adv + downloads;
  }

  function viewRoles() {
    var cards = D.roles.map(function (r) {
      return '<li class="tm-card">' + link("/roles/" + r.slug, '<span class="tm-card__title">' + esc(r.name) + '</span><span class="tm-card__text">' + esc(r.tagline) + "</span>" + (r.sheet ? "" : '<span class="tm-tag">Drafted for review</span>')) + "</li>";
    }).join("");
    return crumbs([["/", "Home"], ["", "Roles"]]) + '<h1 tabindex="-1">Who does what</h1>' +
      "<p class=\"tm-lede\">A troop is led by its Scouts. Adults train and advise them, and the committee handles everything that holds the program up. When a job isn't yours and nobody has it, recruit someone — don't absorb it.</p>" +
      '<ul class="tm-cards">' + cards + "</ul>" + callout("Safety non-negotiables at every meeting and outing", D.guide.safety, "red");
  }

  function viewRole(s) {
    var r = null; D.roles.forEach(function (x) { if (x.slug === s) r = x; });
    if (!r) return viewNotFound();
    var done = store.get("role30:" + r.slug, []);
    var checks = r.first30.map(function (t, i) {
      var id = "tm-r30-" + i;
      return '<li><input type="checkbox" id="' + id + '" data-r30="' + i + '"' + (done.indexOf(i) > -1 ? " checked" : "") + '> <label for="' + id + '">' + md(t) + "</label></li>";
    }).join("");
    var pdf = (CFG.downloads || []).filter(function (d) { return d.label.toLowerCase().indexOf(r.name.toLowerCase()) > -1; });
    return crumbs([["/", "Home"], ["/roles", "Roles"], ["", r.name]]) +
      '<p class="tm-kicker">Role guide</p><h1 tabindex="-1">The ' + esc(r.name) + '</h1><p class="tm-sub">' + esc(r.tagline) + "</p>" +
      (pdf.length ? '<p class="tm-actions">' + pdf.map(function (d) { return ext(d.url, "Download this guide (PDF)", "tm-btn tm-btn--ghost"); }).join(" ") + "</p>" : "") +
      callout("If you read nothing else", r.readFirst) +
      '<section class="tm-section"><h2>The role</h2><p>' + md(r.description) + "</p></section>" +
      '<section class="tm-section"><h2>The 10 Essentials for Success' + (r.sheet ? "" : ' <span class="tm-tag">Drafted for review</span>') + "</h2>" + ol(r.essentials) +
      (r.essentialsNote ? '<p class="tm-note">' + md(r.essentialsNote) + "</p>" : "") + "</section>" +
      '<section class="tm-section"><h2>What is yours — and what is not</h2><div class="tm-split"><div class="tm-split__col tm-split__col--yes"><h3>Yours</h3>' + ul(r.yours) +
      '</div><div class="tm-split__col tm-split__col--no"><h3>Not yours</h3>' + ul(r.notYours) + "</div></div></section>" +
      (r.special === "signoff" ? '<section class="tm-section"><h2>How sign-off works</h2>' + ol(D.guide.signoffSteps) + "<p>" + link("/signoff", "Open the Sign-Off tool →") + "</p></section>" : "") +
      '<section class="tm-section"><h2>Your first 30 days</h2><p class="tm-note">Your ticks are saved in this browser only.</p><ul class="tm-checks" data-role="' + esc(r.slug) + '">' + checks + "</ul></section>";
  }

  function planTabs(active) {
    return '<div class="tm-tabs" role="group" aria-label="Choose a track">' +
      link("/plan/a", "Track A — New troops", "tm-tab" + (active === "a" ? " is-active" : "")) +
      link("/plan/b", "Track B — Established troops", "tm-tab" + (active === "b" ? " is-active" : "")) + "</div>";
  }

  function viewPlanA() {
    var cards = D.months.map(function (mo, mi) {
      var y = D.yearA[mi] || [];
      return '<li class="tm-card">' + link("/plan/a/" + mi, '<span class="tm-card__eyebrow">' + esc(mo.month) + '</span><span class="tm-card__title">' + esc(mo.feature) +
        '</span><span class="tm-card__text">' + esc(y[2] || "") + '</span><span class="tm-card__meta">Main event: ' + esc(y[4] || "") + "</span>") + "</li>";
    }).join("");
    return crumbs([["/", "Home"], ["", "Meeting Plans"]]) + '<h1 tabindex="-1">Meeting Plans</h1>' + planTabs("a") +
      "<p class=\"tm-lede\">For troops whose Scouts are mostly working on Scout through First Class. Each month targets one area: three meetings in order, then a main event.</p>" +
      '<details class="tm-details"><summary>The 90-minute troop meeting</summary>' + table(["Time", "Length", "Segment", "What happens"], D.guide.meetingFormat) + "</details>" +
      '<ul class="tm-cards tm-cards--months">' + cards + "</ul>";
  }

  function featureClean(n) { return n.replace(/\s*★.*$/, "").trim(); }
  function plansForFeature(name) {
    var n = featureClean(name).toLowerCase();
    return PLANS.filter(function (p) { return p.track === "b" && p.m.feature.toLowerCase().split(" · ").indexOf(n) > -1; });
  }

  function viewPlanB() {
    var ready = PLANS.filter(function (p) { return p.track === "b"; }).map(function (p) {
      return '<li class="tm-card">' + link(p.route, '<span class="tm-card__eyebrow">' + esc(p.m.feature) + '</span><span class="tm-card__title">' + esc(p.m.title) + '</span><span class="tm-card__text">' + esc(p.m.covers) + "</span>") + "</li>";
    }).join("");
    var menu = D.menu.map(function (cat) {
      return '<h3 class="tm-cat">' + esc(cat[0]) + "</h3>" + table(["Program feature", "Rank requirements it supports", "Merit badges", "Plans"], cat[1].map(function (r) {
        var ps = plansForFeature(r[0]);
        return [esc(featureClean(r[0])), esc(r[1]), esc(r[2]), ps.length ? ps.map(function (p) { return link(p.route, esc(p.m.title)); }).join("<br>") : '<span class="tm-muted">—</span>'];
      }), { raw: [0, 1, 2, 3], cls: "tm-filterable" });
    }).join("");
    return crumbs([["/", "Home"], ["", "Meeting Plans"]]) + '<h1 tabindex="-1">Meeting Plans</h1>' + planTabs("b") +
      "<p class=\"tm-lede\">For troops with Scouts at every rank. Each meeting stands alone, so the Patrol Leaders' Council can drop it in anywhere. Older Scouts teach — which is advancement too.</p>" +
      '<section class="tm-section"><h2>Ready-to-run meetings</h2><ul class="tm-cards">' + ready + "</ul></section>" +
      '<section class="tm-section"><h2>All 48 program features</h2><p><label for="tm-filter">Filter features, requirements, or merit badges</label><br><input type="search" id="tm-filter" class="tm-input" placeholder="e.g. Cooking, First Class 4b, Swimming"></p>' + menu +
      '<p class="tm-note">* Eagle-required merit badge or Eagle option. This menu shows where a feature fits; use each plan\'s requirement map for sign-off.</p></section>';
  }

  function viewMonth(mi) {
    var mo = D.months[mi]; if (!mo) return viewNotFound();
    var y = D.yearA[mi] || [];
    var cards = mo.meetings.map(function (m, i) {
      return '<li class="tm-card">' + link("/plan/a/" + mi + "/" + i, '<span class="tm-card__eyebrow">' + (m.outing ? "Main event" : "Meeting " + (i + 1) + " of 3") + '</span><span class="tm-card__title">' + esc(m.title.replace(/^.*? — /, "")) +
        '</span><span class="tm-card__text">' + esc(m.goal) + "</span>") + "</li>";
    }).join("");
    var nav = '<p class="tm-pager">' + (mi > 0 ? link("/plan/a/" + (mi - 1), "← " + esc(D.months[mi - 1].month)) : "<span></span>") + (mi < D.months.length - 1 ? link("/plan/a/" + (mi + 1), esc(D.months[mi + 1].month) + " →") : "<span></span>") + "</p>";
    return crumbs([["/", "Home"], ["/plan/a", "Track A"], ["", mo.month]]) +
      '<p class="tm-kicker">Track A · Month ' + (mi + 1) + ' of 12</p><h1 tabindex="-1">' + esc(mo.month) + " — " + esc(mo.feature) + "</h1>" +
      mo.intro.map(function (t) { return "<p>" + md(t) + "</p>"; }).join("") + callout("If you read nothing else", mo.readFirst) +
      '<section class="tm-section"><h2>What this month can complete</h2>' + table(["Rank or award", "Requirements", "Meeting"], mo.completes, { rowHeader: true }) + "</section>" +
      '<section class="tm-section"><h2>The plans</h2><ul class="tm-cards">' + cards + "</ul>" +
      (CFG.adventureUrl && y[5] ? '<p class="tm-actions">' + ext(CFG.adventureUrl, "Find a place for the main event (search: " + y[5] + ")", "tm-btn tm-btn--ghost") + "</p>" : "") + "</section>" + nav;
  }

  function viewMeeting(p) {
    if (!p) return viewNotFound();
    var m = p.m;
    var trail = p.track === "a" ? [["/", "Home"], ["/plan/a", "Track A"], ["/plan/a/" + p.mi, p.month.month], ["", p.m.outing ? "Main event" : "Meeting " + (p.i + 1)]]
      : [["/", "Home"], ["/plan/b", "Track B"], ["", m.title]];
    var kicker = p.track === "a" ? "Track A · " + p.month.month + " · " + (m.outing ? "Main event" : "Meeting " + (p.i + 1) + " of 3") : "Track B · Standalone meeting · " + m.feature;
    var run = m.run ? '<section class="tm-section"><h2>Run of show</h2>' + table(["Time", "Length", "Segment", "What happens"], m.run) + "</section>" : "";
    var sched = m.runOutdoor ? '<section class="tm-section"><h2>Schedule</h2>' + table(["Time", "What happens"], m.runOutdoor) + "</section>" : "";
    var secs = m.sections.map(function (s) {
      return "<h3>" + esc(s.h) + "</h3>" + (s.p || []).map(function (t) { return "<p>" + md(t) + "</p>"; }).join("") + ul(s.bl) + (s.say ? callout("Say something like", [s.say], "blue") : "");
    }).join("");
    var map = table(["Activity", "Requirement", "Status", "Note"], m.map.map(function (r) { return [esc(r[0]), esc(r[1]), badge(r[2]), esc(r[3] || "")]; }), { raw: [0, 1, 2, 3], cls: "tm-map" });
    var sib = PLANS.filter(function (x) { return x.track === p.track && (p.track === "b" || x.mi === p.mi); });
    var idx = sib.indexOf(p);
    var pager = '<p class="tm-pager">' + (idx > 0 ? link(sib[idx - 1].route, "← " + esc(sib[idx - 1].title)) : "<span></span>") + (idx < sib.length - 1 ? link(sib[idx + 1].route, esc(sib[idx + 1].title) + " →") : "<span></span>") + "</p>";
    var adv = p.track === "a" && m.outing && CFG.adventureUrl ? ext(CFG.adventureUrl, "Find a place on the Adventure Planner", "tm-btn tm-btn--ghost") : "";
    return crumbs(trail) + '<p class="tm-kicker">' + esc(kicker) + '</p><h1 tabindex="-1">' + esc(m.title) + '</h1><p class="tm-sub">' + esc(m.goal) + "</p>" +
      '<p class="tm-actions"><button type="button" class="tm-btn" data-print="meeting" data-key="' + p.key + '">Print this plan</button> ' +
      '<button type="button" class="tm-btn tm-btn--ghost" data-print="sheet" data-key="' + p.key + '">Print blank sign-off sheet</button> ' +
      link("/signoff/" + p.key, "Run sign-off on this device", "tm-btn tm-btn--ghost") + " " + adv + "</p>" +
      "<p><strong>Covers:</strong> " + esc(m.covers) + "</p>" + (m.where ? "<p><strong>Where:</strong> " + esc(m.where) + "</p>" : "") +
      (m.why ? callout("Why this meeting", [m.why]) : "") +
      (m.before ? '<section class="tm-section"><h2>Before the meeting</h2>' + ul(m.before) + "</section>" : "") +
      (m.supplies ? '<section class="tm-section"><h2>Supplies</h2>' + ul(m.supplies) + "</section>" : "") +
      run + sched + '<section class="tm-section tm-script">' + secs + "</section>" +
      '<section class="tm-section"><h2>Requirement map</h2>' + map + "</section>" +
      (m.sendHome ? '<section class="tm-section"><h2>Send home with families</h2>' + ul(m.sendHome) + "</section>" : "") +
      (m.notes ? '<section class="tm-section"><h2>Leader notes</h2>' + ul(m.notes) + "</section>" : "") + pager;
  }

  /* ---------- Find a requirement ---------- */
  var findState = { mode: "rank", rank: "Tenderfoot", code: "4a", mb: "" };

  function mbNames() {
    var s = {}; INDEX.forEach(function (x) { if (x.ref.kind !== "rank") s[x.ref.kind === "mb" ? x.ref.group + " MB" : x.ref.group] = 1; });
    return Object.keys(s).sort();
  }

  function finderCovered(rank, code) {
    var hits = (D.finder || []).filter(function (f) { return f[0] === rank && expandCodes(f[1]).indexOf(code) > -1; });
    return hits.length ? hits[0] : null;
  }

  function resultsList(rows) {
    if (!rows.length) return '<p class="tm-muted">None.</p>';
    var byPlan = {};
    var order = [];
    rows.forEach(function (x) { if (!byPlan[x.plan.key]) { byPlan[x.plan.key] = []; order.push(x.plan.key); } byPlan[x.plan.key].push(x); });
    return '<ul class="tm-results">' + order.map(function (k) {
      var xs = byPlan[k], p = xs[0].plan;
      return "<li>" + link(p.route, '<span class="tm-results__where">' + esc(p.label) + "</span> " + esc(p.title)) +
        '<ul class="tm-results__rows">' + xs.map(function (x) { return "<li>" + badge(x.status) + " " + esc(x.activity) + (x.note ? ' <span class="tm-muted">— ' + esc(x.note) + "</span>" : "") + "</li>"; }).join("") + "</ul></li>";
    }).join("") + "</ul>";
  }

  function viewFind() {
    var s = findState;
    var modeTabs = '<div class="tm-tabs" role="group" aria-label="Search by">' +
      '<button type="button" class="tm-tab' + (s.mode === "rank" ? " is-active" : "") + '" data-findmode="rank" aria-pressed="' + (s.mode === "rank") + '">Rank requirement</button>' +
      '<button type="button" class="tm-tab' + (s.mode === "mb" ? " is-active" : "") + '" data-findmode="mb" aria-pressed="' + (s.mode === "mb") + '">Merit badge or award</button></div>';
    var form, results = "";
    if (s.mode === "rank") {
      if (RANK_REQS[s.rank].indexOf(s.code) < 0) s.code = RANK_REQS[s.rank][0];
      form = '<div class="tm-form"><label>Rank<br><select class="tm-input" data-find="rank">' + Object.keys(RANK_REQS).map(function (r) { return "<option" + (r === s.rank ? " selected" : "") + ">" + esc(r) + "</option>"; }).join("") + "</select></label>" +
        '<label>Requirement<br><select class="tm-input" data-find="code">' + RANK_REQS[s.rank].map(function (c) { return "<option" + (c === s.code ? " selected" : "") + ">" + esc(c) + "</option>"; }).join("") + "</select></label></div>";
      var hits = INDEX.filter(function (x) { return x.ref.kind === "rank" && x.ref.group === s.rank && x.ref.code === s.code; });
      var cov = finderCovered(s.rank, s.code);
      results = '<h2 class="tm-result-title">' + esc(s.rank + " " + s.code) + "</h2>" +
        (cov ? '<p class="tm-lede">' + esc(cov[2]) + '</p><p><strong>Track A covers it:</strong> ' + esc(cov[3]) + "</p>" : "") +
        '<h3>Completes it</h3>' + resultsList(hits.filter(function (x) { return x.status === "C"; })) +
        '<h3>Counts toward it</h3>' + resultsList(hits.filter(function (x) { return x.status !== "C"; })) +
        '<p class="tm-note">Sign off using the official requirement text in the Scouts BSA Handbook.</p>';
    } else {
      var names = mbNames();
      if (names.indexOf(s.mb) < 0) s.mb = names[0] || "";
      form = '<div class="tm-form"><label>Merit badge or award<br><select class="tm-input" data-find="mb">' + names.map(function (n) { return "<option" + (n === s.mb ? " selected" : "") + ">" + esc(n) + "</option>"; }).join("") + "</select></label></div>";
      var rows = INDEX.filter(function (x) { return (x.ref.kind === "mb" ? x.ref.group + " MB" : x.ref.group) === s.mb; });
      var seen = {}, uniq = [];
      rows.forEach(function (x) { var k = x.plan.key + "|" + x.text; if (!seen[k]) { seen[k] = 1; uniq.push(x); } });
      results = '<h2 class="tm-result-title">' + esc(s.mb) + "</h2>" +
        '<ul class="tm-results">' + uniq.map(function (x) {
          return "<li>" + link(x.plan.route, '<span class="tm-results__where">' + esc(x.plan.label) + "</span> " + esc(x.plan.title)) + '<ul class="tm-results__rows"><li>' + badge(x.status) + " " + esc(x.text) + "</li></ul></li>";
        }).join("") + "</ul>" +
        (s.mb.indexOf(" MB") > -1 ? '<p class="tm-note">Only a registered counselor for this badge can approve the work, and each Scout must do it personally.</p>' : "");
    }
    return crumbs([["/", "Home"], ["", "Find a Requirement"]]) + '<h1 tabindex="-1">Find a requirement</h1>' +
      "<p class=\"tm-lede\">Pick a requirement to see every meeting and main event that completes it or works toward it.</p>" + modeTabs + form + '<div class="tm-results-wrap" aria-live="polite">' + results + "</div>";
  }

  /* ---------- Sign-off ---------- */
  function signoffColumns(p) {
    var cols = [], seen = {};
    p.m.map.forEach(function (row) {
      if (row[2] !== "C" || /^Any\b/.test(row[1])) return;
      parseReqs(row[1]).forEach(function (r) {
        if (r.kind === "mb") return;
        var id = refLabel(r, false);
        if (!seen[id]) { seen[id] = 1; cols.push({ id: id, short: refLabel(r, true), r: r }); }
      });
    });
    // Order: awards first, then Scout → Eagle, then by requirement number.
    function rankPos(c) { return c.r.kind === "rank" ? RANKS.indexOf(c.r.group) + 1 : 0; }
    function codeKey(c) { var m = /^(\d+)(.*)$/.exec(c.r.code || ""); return m ? ("000" + m[1]).slice(-3) + m[2] : c.r.group; }
    cols.sort(function (a, b) { return rankPos(a) - rankPos(b) || (codeKey(a) < codeKey(b) ? -1 : codeKey(a) > codeKey(b) ? 1 : 0); });
    return cols;
  }
  function sessionKey(p) { return "session:" + p.key; }
  function getSession(p) {
    var s = store.get(sessionKey(p), null);
    return s && typeof s === "object" ? s : { date: today(), signer: "", ticks: {}, present: {}, other: {} };
  }

  function viewSignoffPick() {
    var opts = D.months.map(function (mo, mi) {
      return '<optgroup label="Track A — ' + esc(mo.month) + " · " + esc(mo.feature) + '">' + PLANS.filter(function (p) { return p.track === "a" && p.mi === mi; }).map(function (p) {
        return '<option value="' + p.key + '">' + esc((p.m.outing ? "Main event" : "Meeting " + (p.i + 1)) + " — " + p.title) + "</option>";
      }).join("") + "</optgroup>";
    }).join("") + '<optgroup label="Track B — Standalone meetings">' + PLANS.filter(function (p) { return p.track === "b"; }).map(function (p) {
      return '<option value="' + p.key + '">' + esc(p.title + " (" + p.m.feature + ")") + "</option>";
    }).join("") + "</optgroup>";
    return crumbs([["/", "Home"], ["", "Sign-Off"]]) + '<h1 tabindex="-1">Run sign-off</h1>' +
      "<p class=\"tm-lede\">At the end of the meeting, an approved leader ticks each requirement each Scout actually did. Then print it, or download a CSV for entering in Scoutbook within 48 hours.</p>" +
      '<div class="tm-form"><label>Which meeting?<br><select class="tm-input" id="tm-pick">' + opts + "</select></label>" +
      '<button type="button" class="tm-btn" data-go-signoff>Start</button></div>' +
      callout("Privacy", ["Scouts' names you type here are saved only in this browser on this device. Nothing is sent to the website."], "blue") +
      '<section class="tm-section"><h2>How sign-off works</h2>' + ol(D.guide.signoffSteps) + "</section>";
  }

  function viewSignoff(p) {
    if (!p) return viewNotFound();
    var cols = signoffColumns(p);
    var roster = store.get("roster", []);
    var s = getSession(p);
    var head = '<tr><th scope="col">Scout</th><th scope="col">Here</th>' + cols.map(function (c) { return '<th scope="col" title="' + esc(c.id) + '">' + esc(c.short) + "</th>"; }).join("") + '<th scope="col">Other / make-ups</th><th scope="col"><span class="tm-sr">Remove</span></th></tr>';
    var body = roster.map(function (name, ri) {
      var t = s.ticks[name] || {};
      return "<tr><th scope=\"row\">" + esc(name) + "</th>" +
        '<td><input type="checkbox" aria-label="' + esc(name) + ' was here" data-present="' + ri + '"' + (s.present[name] ? " checked" : "") + "></td>" +
        cols.map(function (c) { return '<td><input type="checkbox" aria-label="' + esc(name + ": " + c.id) + '" data-tick="' + ri + '" data-col="' + esc(c.id) + '"' + (t[c.id] ? " checked" : "") + "></td>"; }).join("") +
        '<td><input type="text" class="tm-input tm-input--sm" aria-label="' + esc(name) + ' other requirements" data-other="' + ri + '" value="' + esc(s.other[name] || "") + '" placeholder="e.g. TF 4b"></td>' +
        '<td><button type="button" class="tm-icon" data-remove="' + ri + '" aria-label="Remove ' + esc(name) + ' from roster">×</button></td></tr>';
    }).join("");
    var count = 0; Object.keys(s.ticks).forEach(function (n) { Object.keys(s.ticks[n]).forEach(function (k) { if (s.ticks[n][k]) count++; }); });
    return crumbs([["/", "Home"], ["/signoff", "Sign-Off"], ["", p.title]]) +
      '<p class="tm-kicker">' + esc(p.label) + '</p><h1 tabindex="-1">Sign-off — ' + esc(p.title) + "</h1>" +
      '<p>' + link(p.route, "View this plan") + "</p>" +
      '<div class="tm-form"><label>Date<br><input type="date" class="tm-input" data-sess="date" value="' + esc(s.date) + '"></label>' +
      '<label>Signed by (approved leader)<br><input type="text" class="tm-input" data-sess="signer" value="' + esc(s.signer) + '"></label></div>' +
      (cols.length ? "" : callout("Nothing to sign tonight", ["This plan has no 'Completes' rank requirements. Use Other / make-ups for anything a Scout finished."], "blue")) +
      '<div class="tm-table-wrap"><table class="tm-table tm-grid"><thead>' + head + "</thead><tbody>" +
      (body || '<tr><td colspan="' + (cols.length + 4) + '" class="tm-muted">Add your Scouts below to start.</td></tr>') + "</tbody></table></div>" +
      '<form class="tm-form" data-add-scout><label>Add a Scout<br><input type="text" class="tm-input" name="scout" autocomplete="off" placeholder="First name and last initial"></label><button type="submit" class="tm-btn tm-btn--ghost">Add</button></form>' +
      '<p class="tm-actions"><button type="button" class="tm-btn" data-csv="' + p.key + '">Download CSV (' + count + " sign-offs)</button> " +
      '<button type="button" class="tm-btn tm-btn--ghost" data-print="filled" data-key="' + p.key + '">Print this sheet</button> ' +
      '<button type="button" class="tm-btn tm-btn--ghost" data-clear="' + p.key + '">Clear ticks</button></p>' +
      '<p class="tm-note">Column key: ' + cols.map(function (c) { return esc(c.short) + " = " + esc(c.id); }).join(" · ") + "</p>" +
      callout("Before you tick", ["Tick only what the Scout did as written. Merit badge work goes on the counselor's record, not this sheet.", "Names and ticks are saved only in this browser."], "blue");
  }

  function csvFor(p) {
    var s = getSession(p), cols = signoffColumns(p), lines = [["Date", "Scout", "Requirement", "Meeting", "Signed by"]];
    Object.keys(s.ticks).sort().forEach(function (name) {
      cols.forEach(function (c) { if (s.ticks[name][c.id]) lines.push([s.date, name, c.id, p.label + " — " + p.title, s.signer]); });
    });
    Object.keys(s.other).sort().forEach(function (name) { if (s.other[name]) lines.push([s.date, name, s.other[name], p.label + " — " + p.title + " (other)", s.signer]); });
    return lines.map(function (r) { return r.map(function (c) { c = String(c == null ? "" : c); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; }).join(","); }).join("\r\n");
  }

  function download(name, text) {
    var blob = new Blob(["﻿" + text], { type: "text/csv;charset=utf-8" });
    var a = doc.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    doc.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------- printing (opens a clean window so the site's theme doesn't print) ---------- */
  var PRINT_CSS = "body{font:11pt/1.4 Arial,Helvetica,sans-serif;color:#111;margin:0.6in}h1{color:#003F87;font-size:18pt;margin:0 0 4pt}h2{color:#003F87;font-size:13pt;margin:14pt 0 4pt}h3{color:#CE1126;font-size:11pt;margin:10pt 0 3pt}" +
    ".k{color:#CE1126;font-weight:bold;font-size:9pt;text-transform:uppercase}.sub{color:#555;font-style:italic}table{border-collapse:collapse;width:100%;margin:4pt 0}th,td{border:1px solid #999;padding:3pt 5pt;text-align:left;vertical-align:top;font-size:9.5pt}th{background:#003F87;color:#fff}" +
    ".say{border-left:4pt solid #003F87;background:#E8EEF7;padding:4pt 8pt}.c{background:#DDEFD9}.t{background:#FFF2CC}.m{background:#E3E9F4}.grid td{height:20pt;text-align:center}.grid td:first-child{text-align:left}.foot{color:#666;font-size:8pt;margin-top:12pt}@page{margin:0.5in}";
  function printHtml(title, body) {
    var w = root.open("", "_blank");
    if (!w) { root.alert("Your browser blocked the print window. Allow pop-ups for this site and try again."); return; }
    w.document.open();
    w.document.write("<!doctype html><html><head><meta charset=\"utf-8\"><title>" + esc(title) + "</title><style>" + PRINT_CSS + "</style></head><body>" + body +
      '<p class="foot">' + esc(D.edition || "") + " · " + esc(D.guide.disclaimer) + "</p></body></html>");
    w.document.close();
    w.focus();
    setTimeout(function () { w.print(); }, 250);
  }
  function printMeeting(p) {
    var m = p.m;
    var secs = m.sections.map(function (s) { return "<h3>" + esc(s.h) + "</h3>" + (s.p || []).map(function (t) { return "<p>" + md(t) + "</p>"; }).join("") + ul(s.bl, "") + (s.say ? '<p class="say"><b>Say something like:</b> ' + esc(s.say) + "</p>" : ""); }).join("");
    var tbl = function (h, rows) { return "<table><tr>" + h.map(function (x) { return "<th>" + esc(x) + "</th>"; }).join("") + "</tr>" + rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + md(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</table>"; };
    var map = "<table><tr><th>Activity</th><th>Requirement</th><th>Status</th><th>Note</th></tr>" + m.map.map(function (r) { var st = STATUS[r[2]] || [r[2], "t"]; return "<tr><td>" + esc(r[0]) + "</td><td>" + esc(r[1]) + '</td><td class="' + st[1] + '">' + esc(st[0]) + "</td><td>" + esc(r[3] || "") + "</td></tr>"; }).join("") + "</table>";
    printHtml(m.title, '<p class="k">' + esc(p.label) + "</p><h1>" + esc(m.title) + '</h1><p class="sub">' + esc(m.goal) + "</p><p><b>Covers:</b> " + esc(m.covers) + "</p>" +
      (m.where ? "<p><b>Where:</b> " + esc(m.where) + "</p>" : "") + (m.before ? "<h2>Before the meeting</h2>" + ul(m.before, "") : "") + (m.supplies ? "<h2>Supplies</h2>" + ul(m.supplies, "") : "") +
      (m.run ? "<h2>Run of show</h2>" + tbl(["Time", "Length", "Segment", "What happens"], m.run) : "") + (m.runOutdoor ? "<h2>Schedule</h2>" + tbl(["Time", "What happens"], m.runOutdoor) : "") +
      secs + "<h2>Requirement map</h2>" + map + (m.sendHome ? "<h2>Send home with families</h2>" + ul(m.sendHome, "") : "") + (m.notes ? "<h2>Leader notes</h2>" + ul(m.notes, "") : ""));
  }
  function printSheet(p, filled) {
    var cols = signoffColumns(p), s = getSession(p);
    var names = filled ? store.get("roster", []) : [];
    while (names.length < (filled ? names.length : 18)) names.push("");
    var rows = names.map(function (n) {
      var t = (filled && s.ticks[n]) || {};
      return "<tr><td>" + esc(n) + "</td>" + cols.map(function (c) { return "<td>" + (t[c.id] ? "✔" : "☐") + "</td>"; }).join("") + "<td>" + esc(filled ? s.other[n] || "" : "") + "</td></tr>";
    }).join("");
    printHtml("Sign-off — " + p.title, '<p class="k">Advancement sign-off · ' + esc(p.label) + "</p><h1>" + esc(p.title) + "</h1>" +
      "<p>Date: " + esc(filled ? s.date : "____________") + " &nbsp; Signed by (approved leader): " + esc(filled && s.signer ? s.signer : "__________________________") + " &nbsp; Entered in Scoutbook: ☐ by ________</p>" +
      '<table class="grid"><tr><th>Scout</th>' + cols.map(function (c) { return "<th>" + esc(c.short) + "</th>"; }).join("") + "<th>Other / make-ups</th></tr>" + rows + "</table>" +
      "<p><b>Key:</b> " + cols.map(function (c) { return esc(c.short) + " = " + esc(c.id); }).join(" · ") + "</p><p class=\"sub\">Tick only what the Scout did as written. Merit badge work goes on the counselor's record, not this sheet.</p>");
  }

  function viewNotFound() {
    return '<h1 tabindex="-1">Page not found</h1><p>' + link("/", "Back to Troop Mentor home") + "</p>";
  }

  /* ---------- router ---------- */
  var DEFAULTS = { home: "/", roles: "/roles", plan: "/plan/a", find: "/find", signoff: "/signoff" };
  function currentRoute() {
    var h = root.location.hash || "";
    if (h.indexOf("#/") === 0) return h.slice(1);
    return DEFAULTS[el.getAttribute("data-view")] || "/";
  }
  function viewFor(route) {
    var p = route.split("/").filter(Boolean);
    if (!p.length) return viewHome();
    if (p[0] === "roles") return p[1] ? viewRole(p[1]) : viewRoles();
    if (p[0] === "plan") {
      if (p[1] === "b") return p[2] != null ? viewMeeting(planByKey("b-" + p[2])) : viewPlanB();
      if (p[2] != null && p[3] != null) return viewMeeting(planByKey("a-" + p[2] + "-" + p[3]));
      if (p[2] != null) return viewMonth(+p[2]);
      return viewPlanA();
    }
    if (p[0] === "find") return viewFind();
    if (p[0] === "signoff") return p[1] ? viewSignoff(planByKey(p[1])) : viewSignoffPick();
    return viewNotFound();
  }
  var lastRoute = null;
  function render(keepScroll) {
    var route = currentRoute();
    el.innerHTML = shell(route, viewFor(route));
    if (route !== lastRoute && !keepScroll) {
      var h1 = el.querySelector("h1");
      if (h1 && lastRoute !== null) {
        h1.focus({ preventScroll: true });
        var top = el.getBoundingClientRect().top + root.pageYOffset - 100;
        if (root.pageYOffset > top) root.scrollTo(0, Math.max(0, top));
      }
    }
    lastRoute = route;
  }
  function go(route) {
    if (("#" + route) === root.location.hash) render(); else root.location.hash = route;
  }

  /* ---------- events (delegated on the app root) ---------- */
  el.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#/"]');
    if (a && el.contains(a)) { e.preventDefault(); e.stopPropagation(); go(a.getAttribute("href").slice(1)); return; }
    var b = e.target.closest("button");
    if (!b || !el.contains(b)) return;
    if (b.hasAttribute("data-findmode")) { findState.mode = b.getAttribute("data-findmode"); render(true); return; }
    if (b.hasAttribute("data-print")) {
      var p = planByKey(b.getAttribute("data-key")); if (!p) return;
      var kind = b.getAttribute("data-print");
      if (kind === "meeting") printMeeting(p); else printSheet(p, kind === "filled");
      return;
    }
    if (b.hasAttribute("data-go-signoff")) { var sel = el.querySelector("#tm-pick"); if (sel) go("/signoff/" + sel.value); return; }
    if (b.hasAttribute("data-csv")) {
      var pc = planByKey(b.getAttribute("data-csv")); if (!pc) return;
      download("troop-signoff-" + getSession(pc).date + "-" + slug(pc.title) + ".csv", csvFor(pc)); return;
    }
    if (b.hasAttribute("data-clear")) {
      var pk = planByKey(b.getAttribute("data-clear"));
      if (pk && root.confirm("Clear all ticks for this meeting? Your roster stays.")) { store.del(sessionKey(pk)); render(true); }
      return;
    }
    if (b.hasAttribute("data-remove")) {
      var roster = store.get("roster", []); var name = roster[+b.getAttribute("data-remove")];
      if (name !== undefined && root.confirm("Remove " + name + " from the roster on this device?")) { roster.splice(+b.getAttribute("data-remove"), 1); store.set("roster", roster); render(true); }
    }
  });

  el.addEventListener("change", function (e) {
    var t = e.target;
    if (t.hasAttribute("data-r30")) {
      var ul2 = t.closest("[data-role]"); var key = "role30:" + ul2.getAttribute("data-role");
      var done = []; ul2.querySelectorAll("[data-r30]").forEach(function (c) { if (c.checked) done.push(+c.getAttribute("data-r30")); });
      store.set(key, done); return;
    }
    if (t.hasAttribute("data-find")) {
      var f = t.getAttribute("data-find"); findState[f] = t.value;
      if (f === "rank") findState.code = RANK_REQS[t.value][0];
      render(true); var again = el.querySelector('[data-find="' + f + '"]'); if (again) again.focus(); return;
    }
    var route = currentRoute(); var p = route.indexOf("/signoff/") === 0 ? planByKey(route.split("/")[2]) : null;
    if (!p) return;
    var s = getSession(p), roster = store.get("roster", []);
    if (t.hasAttribute("data-tick")) {
      var n = roster[+t.getAttribute("data-tick")]; s.ticks[n] = s.ticks[n] || {}; s.ticks[n][t.getAttribute("data-col")] = t.checked;
      if (t.checked) s.present[n] = true;
      store.set(sessionKey(p), s); render(true);
      var same = el.querySelector('[data-tick="' + t.getAttribute("data-tick") + '"][data-col="' + t.getAttribute("data-col").replace(/"/g, '\\"') + '"]'); if (same) same.focus();
      return;
    }
    if (t.hasAttribute("data-present")) { s.present[roster[+t.getAttribute("data-present")]] = t.checked; store.set(sessionKey(p), s); return; }
    if (t.hasAttribute("data-other")) { s.other[roster[+t.getAttribute("data-other")]] = t.value.trim(); store.set(sessionKey(p), s); return; }
    if (t.hasAttribute("data-sess")) { s[t.getAttribute("data-sess")] = t.value; store.set(sessionKey(p), s); }
  });

  el.addEventListener("input", function (e) {
    if (e.target.id !== "tm-filter") return;
    var q = e.target.value.trim().toLowerCase();
    el.querySelectorAll(".tm-filterable tbody tr").forEach(function (tr) { tr.hidden = q && tr.textContent.toLowerCase().indexOf(q) < 0; });
  });

  el.addEventListener("submit", function (e) {
    var f = e.target.closest("[data-add-scout]"); if (!f) return;
    e.preventDefault();
    var name = f.elements.scout.value.trim().slice(0, 60);
    if (!name) return;
    var roster = store.get("roster", []);
    if (roster.indexOf(name) < 0) { roster.push(name); roster.sort(function (a, b) { return a.localeCompare(b); }); store.set("roster", roster); }
    render(true);
    var inp = el.querySelector("[data-add-scout] input"); if (inp) inp.focus();
  });

  root.addEventListener("hashchange", function () { if (D) render(); });

  /* ---------- boot ---------- */
  fetch(CFG.dataUrl, { credentials: "same-origin" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (data) { prepare(data); render(); })
    .catch(function () {
      el.innerHTML = '<div class="tm-callout tm-callout--red"><p class="tm-callout__title">Troop Mentor could not load</p><p>The guide data did not load. Refresh the page, and if it keeps happening, tell the site administrator.</p></div>';
    });
})(typeof window !== "undefined" ? window : this);
