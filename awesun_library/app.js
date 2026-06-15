/* global AWESUN_ARTICLES, AWESUN_FACTS */

const $ = (id) => document.getElementById(id);

function uniq(arr) {
  return Array.from(new Set(arr.filter((x) => x !== null && x !== undefined && String(x).trim() !== "")));
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalize(s) {
  return String(s ?? "").trim();
}

function setTab(tab) {
  const tabs = ["index", "audit", "generate"];
  for (const t of tabs) {
    const btn = $(`tab-${t}`);
    const panel = $(`panel-${t}`);
    if (!btn || !panel) continue;
    const active = t === tab;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", active ? "true" : "false");
    panel.classList.toggle("hidden", !active);
  }
  const wrap = $("table").closest(".table-wrap");
  if (wrap) wrap.classList.toggle("hidden", tab !== "index");
}

function buildOption(select, values, { includeAll = true, allLabel = "全部", defaultValue = "" } = {}) {
  select.innerHTML = "";
  if (includeAll) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = allLabel;
    select.appendChild(opt);
  }
  for (const v of values) {
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = v;
    select.appendChild(opt);
  }
  select.value = defaultValue;
}

function applyFilters() {
  const q = normalize($("q").value).toLowerCase();
  const product = normalize($("product").value);
  const category = normalize($("category").value);
  const status = normalize($("status").value);
  const lang = normalize($("lang").value);
  const sort = normalize($("sort").value);

  let rows = AWESUN_ARTICLES.slice();

  if (product) rows = rows.filter((r) => r.product === product);
  if (category) rows = rows.filter((r) => r.category === category);
  if (status) rows = rows.filter((r) => r.status === status);
  if (lang) rows = rows.filter((r) => r.lang === lang);

  if (q) {
    rows = rows.filter((r) => {
      const hay = `${r.title} ${r.category} ${r.url} ${r.product}`.toLowerCase();
      return hay.includes(q);
    });
  }

  rows.sort((a, b) => {
    if (sort === "clicks_desc") return (b.clicks || 0) - (a.clicks || 0);
    if (sort === "likes_desc") return (b.likes || 0) - (a.likes || 0);
    if (sort === "id_desc") return (b.id || 0) - (a.id || 0);
    if (sort === "title_asc") return String(a.title).localeCompare(String(b.title));
    return 0;
  });

  renderTable(rows);
  renderStats(rows);
}

function renderTable(rows) {
  const tbody = $("tbody");
  const html = rows
    .slice(0, 1500)
    .map((r) => {
      const title = escapeHtml(r.title);
      const url = escapeHtml(r.url);
      const category = escapeHtml(r.category);
      const status = escapeHtml(r.status);
      const lang = escapeHtml(r.lang);
      const product = escapeHtml(r.product);
      const clicks = r.clicks ?? "";
      const likes = r.likes ?? "";
      const shares = r.shares ?? "";
      return `<tr>
        <td><span class="badge">${product}</span></td>
        <td class="muted">${escapeHtml(r.id)}</td>
        <td><a class="title-link" href="${url}" target="_blank" rel="noreferrer">${title}</a></td>
        <td>${category}</td>
        <td>${status}</td>
        <td class="muted">${lang}</td>
        <td class="muted">${escapeHtml(clicks)}</td>
        <td class="muted">${escapeHtml(likes)}</td>
        <td class="muted">${escapeHtml(shares)}</td>
      </tr>`;
    })
    .join("");

  tbody.innerHTML = html || `<tr><td colspan="9" class="muted">没有匹配结果。</td></tr>`;
}

function renderStats(rows) {
  const total = AWESUN_ARTICLES.length;
  const shown = rows.length;
  const clipped = shown > 1500 ? "（已截断显示前 1500 条）" : "";
  $("stats").textContent = `显示 ${shown} / 总计 ${total} 条 ${clipped}`;
}

function resetAll() {
  $("q").value = "";
  $("product").value = "向日葵";
  $("category").value = "";
  $("status").value = "";
  $("lang").value = "";
  $("sort").value = "clicks_desc";
  syncCategoryOptions();
  applyFilters();
}

function syncCategoryOptions() {
  const product = normalize($("product").value);
  const cats = uniq(
    AWESUN_ARTICLES.filter((r) => !product || r.product === product).map((r) => normalize(r.category))
  ).sort((a, b) => a.localeCompare(b));
  const prev = $("category").value;
  buildOption($("category"), cats, { includeAll: true, allLabel: "全部", defaultValue: cats.includes(prev) ? prev : "" });
}

function splitSentences(text) {
  const t = normalize(text);
  if (!t) return [];
  const parts = t
    .replaceAll("\r\n", "\n")
    .replaceAll("\r", "\n")
    .split(/(?<=[。！？!?])\s+|\n+/g);
  return parts.map((p) => p.trim()).filter(Boolean);
}

function matchFacts(sentence, product) {
  const facts = (AWESUN_FACTS || []).filter((f) => !product || !f.product || f.product === product);
  const s = sentence.toLowerCase();
  const hits = [];
  for (const f of facts) {
    const ks = (f.keywords || []).map((k) => String(k).toLowerCase());
    if (!ks.length) continue;
    if (ks.some((k) => k && s.includes(k))) hits.push(f);
  }
  return hits;
}

function auditText() {
  const text = $("auditText").value || "";
  const sentences = splitSentences(text);
  const product = normalize($("genProduct").value) || "向日葵";

  const riskyWordRe = /\b(best|fastest|safest|guarantee|100%|zero latency|unlimited)\b/i;
  const riskyZhRe = /(最强|最好|最稳|最安全|绝对|保证|100%|零延迟|不限|无限)/;
  const numberRe = /(\d+(\.\d+)?)\s*(ms|fps|mbps|gbps|%|seconds|sec|minutes|min|小时|分钟|秒|帧|fps|Mbps|Gbps)/i;
  const claimVerbRe = /(supports?|support|feature|secure|encryption|permission|audit|cross-platform|remote|control|access|latency|fps|bandwidth|支持|实现|提供|可以|能够|无须|无需|自动|加密|认证|权限|审计|跨平台|跨系统|低延迟|高帧率|稳定|安全)/i;

  const unverified = [];
  const ambiguous = [];
  const ok = [];

  for (const s of sentences) {
    const facts = matchFacts(s, product);
    const hasRisky = riskyWordRe.test(s) || riskyZhRe.test(s);
    const hasNumber = numberRe.test(s);
    const looksLikeClaim = claimVerbRe.test(s) || hasNumber || hasRisky;

    if (!looksLikeClaim) continue;

    if (!facts.length) {
      unverified.push({ s, reason: "疑似产品能力/数据，但事实库未命中关键词（请补充 facts.js 或改写更泛化的说法）" });
      continue;
    }

    const factHasNumber = facts.some((f) => /(\d+(\.\d+)?)/.test(String(f.claimZh || "") + " " + String(f.claimEn || "")));
    if (hasNumber && !factHasNumber) {
      ambiguous.push({ s, reason: "包含具体数值，但匹配到的事实库条目未包含对应数值（建议核对来源后再写）", facts });
      continue;
    }

    if (hasRisky) {
      ambiguous.push({ s, reason: "含绝对化/风险措辞（建议改成更克制的说法）", facts });
      continue;
    }

    ok.push({ s, facts });
  }

  const renderFacts = (facts) => {
    if (!facts || !facts.length) return "";
    return (
      `<div class="muted" style="margin-top:6px">参考：</div>` +
      `<ul>` +
      facts
        .slice(0, 4)
        .map((f) => {
          const t = escapeHtml(f.evidenceTitle || f.id || "evidence");
          const u = escapeHtml(f.evidenceUrl || "");
          const c = escapeHtml(f.claimZh || f.claimEn || "");
          const link = u ? ` <a class="small-link" href="${u}" target="_blank" rel="noreferrer">来源</a>` : "";
          return `<li><span class="pill ok">fact</span>${c}${link}<div class="muted">${t}</div></li>`;
        })
        .join("") +
      `</ul>`
    );
  };

  const block = (title, items, type) => {
    const pill = type === "warn" ? "pill warn" : "pill ok";
    if (!items.length) return `<div class="muted">${title}：无</div>`;
    return (
      `<div class="result-title">${title}（${items.length}）</div>` +
      `<ul>` +
      items
        .slice(0, 50)
        .map((it) => {
          const s = escapeHtml(it.s);
          const r = escapeHtml(it.reason || "");
          return `<li><span class="${pill}">${type === "warn" ? "check" : "ok"}</span>${s}<div class="muted" style="margin-top:4px">${r}</div>${
            it.facts ? renderFacts(it.facts) : ""
          }</li>`;
        })
        .join("") +
      `</ul>`
    );
  };

  const res =
    block("需要补证据/未命中事实库", unverified, "warn") +
    `<div style="height:10px"></div>` +
    block("建议谨慎改写/核对", ambiguous, "warn") +
    `<div style="height:10px"></div>` +
    block("已命中事实库（初步通过）", ok, "ok");

  $("auditResult").innerHTML = res;
  $("auditStats").textContent = `识别出 ${unverified.length + ambiguous.length + ok.length} 条疑似产品相关表述（句子级）`;
}

function buildPrompt() {
  const audience = normalize($("genAudience").value);
  const goal = normalize($("genGoal").value);
  const format = normalize($("genFormat").value);
  const product = normalize($("genProduct").value) || "向日葵";
  const extra = normalize($("genExtra").value);

  const facts = (AWESUN_FACTS || []).filter((f) => !f.product || f.product === product);
  const factLines = facts.slice(0, 40).map((f, i) => {
    const en = normalize(f.claimEn) || "";
    const zh = normalize(f.claimZh) || "";
    const ref = f.evidenceUrl ? ` (source: ${f.evidenceUrl})` : "";
    return `- [F${i + 1}] ${en || zh}${ref}`;
  });

  const prompt = [
    "You are a technical marketing writer.",
    `Write in English. Audience: ${audience}. Goal: ${goal}. Output format: ${format}.`,
    "",
    "Hard rules:",
    "- Only use facts explicitly provided in the Fact Library below. If a claim is not supported, do NOT invent it.",
    "- Avoid absolute claims (e.g., 'best', '100%', 'zero latency') unless a fact explicitly says so.",
    "- If you need to mention a link, put it in a separate final line 'Link: ...' (do not embed in the main tweet).",
    "",
    `Product: ${product}`,
    "",
    "Fact Library:",
    factLines.length ? factLines.join("\n") : "- (No facts yet. Ask the user to add facts first.)",
    "",
    extra ? `Extra requirements: ${extra}` : "Extra requirements: (none)",
    "",
    "Deliverable requirements:",
    "- Provide 3 alternative hooks.",
    "- Keep tone natural, concise, non-salesy, and avoid AI clichés.",
    "- End with a question that invites replies (unless the format is FAQ).",
  ].join("\n");

  $("genPrompt").value = prompt;
  $("genStats").textContent = `已注入事实条目：${facts.length} 条`;
}

function boot() {
  const products = uniq(AWESUN_ARTICLES.map((r) => normalize(r.product))).sort((a, b) => a.localeCompare(b));
  const langs = uniq(AWESUN_ARTICLES.map((r) => normalize(r.lang))).sort((a, b) => a.localeCompare(b));

  buildOption($("product"), products, { includeAll: true, allLabel: "全部", defaultValue: "向日葵" });
  buildOption($("lang"), langs, { includeAll: true, allLabel: "全部", defaultValue: "" });
  syncCategoryOptions();

  buildOption($("genProduct"), products, { includeAll: false, defaultValue: "向日葵" });

  $("q").addEventListener("input", applyFilters);
  $("product").addEventListener("change", () => {
    syncCategoryOptions();
    applyFilters();
  });
  $("category").addEventListener("change", applyFilters);
  $("status").addEventListener("change", applyFilters);
  $("lang").addEventListener("change", applyFilters);
  $("sort").addEventListener("change", applyFilters);
  $("reset").addEventListener("click", resetAll);

  for (const t of ["index", "audit", "generate"]) {
    $(`tab-${t}`).addEventListener("click", () => setTab(t));
  }

  $("auditBtn").addEventListener("click", auditText);
  $("auditClear").addEventListener("click", () => {
    $("auditText").value = "";
    $("auditResult").innerHTML = "";
    $("auditStats").textContent = "";
  });

  $("genBtn").addEventListener("click", buildPrompt);
  $("genCopy").addEventListener("click", async () => {
    const v = $("genPrompt").value || "";
    try {
      await navigator.clipboard.writeText(v);
      $("genStats").textContent = "已复制提示词";
    } catch {
      $("genStats").textContent = "复制失败：请手动全选复制";
    }
  });

  setTab("index");
  applyFilters();
}

boot();
