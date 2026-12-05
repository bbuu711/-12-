// Counselor results site: list of submissions + detail report (no login)
const SUPABASE_URL = 'https://dbgwxhcseumuclpkbhdg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_PdnUuN1J7xDkzuh_WAscMg_hwfPpAgS';
const TABLE = 'NPC_tester';
const TIE_PRIORITY = [7, 2, 9, 3, 4, 5, 6, 8, 1];
const MAX_TYPE = 10;   // 2 statements x 5 points
const MAX_CENTER = 30; // 3 types x 10 points

const viewList = document.getElementById('view-list');
const viewDetail = document.getElementById('view-detail');
const listContainer = document.getElementById('list-container');
const detailContainer = document.getElementById('detail-container');
const searchInput = document.getElementById('search-input');
const countChip = document.getElementById('count-chip');

let allRows = [];

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Korean particle helper: josa('추진력', '이', '가') -> '추진력이'
function josa(word, withBatchim, without) {
  const ch = word.charCodeAt(word.length - 1);
  if (ch < 0xac00 || ch > 0xd7a3) return word + without;
  return word + (((ch - 0xac00) % 28) ? withBatchim : without);
}

function api(query) {
  return fetch(`${SUPABASE_URL}/rest/v1/${TABLE}?${query}`, {
    headers: { apikey: SUPABASE_KEY, Accept: 'application/json' }
  }).then(async r => {
    if (!r.ok) throw new Error(`${r.status} ${await r.text().catch(() => '')}`);
    return r.json();
  });
}

function parseScores(row) {
  let s = row.scores;
  if (typeof s === 'string') { try { s = JSON.parse(s); } catch (e) { s = null; } }
  const out = {};
  if (s && typeof s === 'object') {
    for (let n = 1; n <= 9; n++) out[n] = Number(s[n] ?? s[String(n)] ?? 0);
    return out;
  }
  // Older rows: "[점수] 1번:8, 2번:10, ..." inside answers
  const m = String(row.answers || '').matchAll(/(\d)번:(\d+)/g);
  let found = false;
  for (const [, n, v] of m) { out[n] = Number(v); found = true; }
  if (!found) return null;
  for (let n = 1; n <= 9; n++) out[n] = out[n] ?? 0;
  return out;
}

function rankTypes(scores) {
  return TIE_PRIORITY
    .map((t, i) => ({ t, s: scores[t], i }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map(o => o.t);
}

function normalize(row) {
  const scores = parseScores(row);
  const ranked = scores ? rankTypes(scores) : [];
  const dominant = Number(row.dominant_type) || ranked[0] || null;
  const key = row.result_code || (row.id != null ? `id-${row.id}` : null);
  return {
    raw: row, key, scores, ranked,
    top3: (Array.isArray(row.top_types) && row.top_types.length ? row.top_types.map(Number) : ranked.slice(0, 3)),
    dominant,
    name: (row.name || '').trim(),
    birth: row.birthdate || '',
    gender: row.gender === 'male' ? '남자' : row.gender === 'female' ? '여자' : '',
    createdAt: row.created_at ? new Date(row.created_at) : null
  };
}

function ageOf(birth) {
  if (!birth) return null;
  const b = new Date(birth + 'T00:00:00');
  if (isNaN(b)) return null;
  const now = new Date();
  let a = now.getFullYear() - b.getFullYear();
  if (now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())) a--;
  return a;
}

const fmtBirth = (b) => b ? b.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$1. $2. $3.') : '미입력';
const fmtDate = (d) => d ? `${d.getFullYear()}. ${String(d.getMonth() + 1).padStart(2, '0')}. ${String(d.getDate()).padStart(2, '0')}. ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : '-';

// ---------- list ----------
function renderList() {
  const q = searchInput.value.trim().toLowerCase();
  const rows = allRows.filter(r => !q || r.name.toLowerCase().includes(q));
  countChip.textContent = q ? `${rows.length} / ${allRows.length} 건` : `${allRows.length} 건`;

  if (!allRows.length) {
    listContainer.innerHTML = `<div class="empty panel"><div class="empty-icon">🗝️</div><p>아직 제출된 기록이 없습니다.</p></div>`;
    return;
  }
  if (!rows.length) {
    listContainer.innerHTML = `<div class="empty panel"><div class="empty-icon">🔍</div><p>'${esc(q)}'에 해당하는 모험가가 없습니다.</p></div>`;
    return;
  }

  listContainer.innerHTML = rows.map((r, i) => {
    const d = r.dominant && REPORT[r.dominant];
    const age = ageOf(r.birth);
    const chips = r.top3.map((t, k) => REPORT[t] ? `<span class="mini-chip rank${k + 1}">${k + 1}위 ${t}번 ${REPORT[t].name}</span>` : '').join('');
    return `
      <button type="button" class="quest-row" data-key="${esc(r.key)}" id="row-${i}" style="animation-delay:${Math.min(i, 12) * 40}ms">
        <span class="emblem"><span class="emblem-badge">${d ? d.badge : '❔'}</span><span class="emblem-num">${r.dominant || '?'}</span></span>
        <span class="quest-main">
          <span class="quest-name">${esc(r.name || '이름 미입력')}</span>
          <span class="quest-meta">🎂 ${fmtBirth(r.birth)}${age != null ? ` · 만 ${age}세` : ''} <span class="dot">·</span> 🕰️ ${fmtDate(r.createdAt)}</span>
          <span class="quest-chips">${chips || '<span class="mini-chip">점수 정보 없음</span>'}</span>
        </span>
        <span class="quest-type">${d ? `<b>${r.dominant}번</b>${d.name}` : ''}</span>
        <span class="chev">▸</span>
      </button>`;
  }).join('');
}

listContainer.addEventListener('click', (e) => {
  const row = e.target.closest('.quest-row');
  if (row && row.dataset.key) go(row.dataset.key);
});
searchInput.addEventListener('input', renderList);
document.getElementById('btn-refresh').addEventListener('click', () => loadList(true));

async function loadList(force) {
  if (allRows.length && !force) { renderList(); return; }
  listContainer.innerHTML = `<div class="loading panel"><span class="spinner"></span> 기록을 불러오는 중...</div>`;
  try {
    const rows = await api('select=*&order=created_at.desc');
    allRows = rows.map(normalize).filter(r => r.key);
    renderList();
  } catch (err) {
    listContainer.innerHTML = errorBox(err);
  }
}

function errorBox(err) {
  return `<div class="empty panel error"><div class="empty-icon">⚠️</div>
    <p>기록을 불러오지 못했습니다.</p>
    <p class="err-detail">Supabase에서 <b>counselor_setup.sql</b>을 실행했는지 확인해 주세요.<br><code>${esc(err.message).slice(0, 200)}</code></p></div>`;
}

// ---------- detail ----------
function bar(value, max, cls = '') {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return `<div class="meter ${cls}"><div class="meter-fill" style="--w:${pct}%"></div></div>`;
}

function radarSVG(scores, top) {
  const W = 400, H = 340, cx = 200, cy = 170, R = 105, N = 9;
  const pt = (i, r) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / N; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const poly = (r) => Array.from({ length: N }, (_, i) => pt(i, r).map(v => v.toFixed(1)).join(',')).join(' ');
  let svg = `<svg viewBox="0 0 ${W} ${H}" class="radar" role="img" aria-label="9개 유형 점수 레이더 차트">`;
  [2, 4, 6, 8, 10].forEach(lv => { svg += `<polygon points="${poly((lv / 10) * R)}" class="r-grid"/>`; });
  for (let i = 0; i < N; i++) { const [x, y] = pt(i, R); svg += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="r-axis"/>`; }
  const pts = Array.from({ length: N }, (_, i) => pt(i, (scores[i + 1] / MAX_TYPE) * R).map(v => v.toFixed(1)).join(',')).join(' ');
  svg += `<g class="r-data"><polygon points="${pts}" class="r-area"/>`;
  for (let i = 0; i < N; i++) {
    const t = i + 1, [x, y] = pt(i, (scores[t] / MAX_TYPE) * R);
    svg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${t === top ? 5.5 : 3.5}" class="r-dot${t === top ? ' top' : ''}"/>`;
  }
  svg += `</g>`;
  for (let i = 0; i < N; i++) {
    const t = i + 1, [lx, ly] = pt(i, R + 26);
    const c = Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / N);
    const anchor = c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle';
    svg += `<text x="${lx.toFixed(1)}" y="${(ly - 2).toFixed(1)}" text-anchor="${anchor}" class="r-label${t === top ? ' top' : ''}">${t}번 ${REPORT[t].name}</text>`;
    svg += `<text x="${lx.toFixed(1)}" y="${(ly + 13).toFixed(1)}" text-anchor="${anchor}" class="r-score${t === top ? ' top' : ''}">${scores[t]}점</text>`;
  }
  return svg + `</svg>`;
}

function section(en, ko, body, extra = '') {
  return `<section class="panel report-sec ${extra}">
    <div class="sec-head"><span class="sec-en">${en}</span><h2>${ko}</h2></div>
    ${body}
  </section>`;
}

function renderDetail(r) {
  const s = r.scores;
  const dom = r.dominant;
  const D = REPORT[dom];
  const age = ageOf(r.birth);

  // 1) profile
  let html = `
  <section class="panel profile-card">
    <div class="profile-left">
      <div class="profile-en">ADVENTURER PROFILE</div>
      <h1 class="profile-name">${esc(r.name || '이름 미입력')}</h1>
      <dl class="profile-grid">
        <div><dt>생년월일</dt><dd>${fmtBirth(r.birth)}</dd></div>
        <div><dt>만 나이</dt><dd>${age != null ? `${age}세` : '-'}</dd></div>
        <div><dt>성별</dt><dd>${r.gender || '-'}</dd></div>
        <div><dt>제출일시</dt><dd>${fmtDate(r.createdAt)}</dd></div>
      </dl>
    </div>
    ${D ? `<div class="profile-right">
      <div class="profile-type-badge">${D.badge}</div>
      <div class="profile-type-label">대표 유형</div>
      <div class="profile-type-name">${dom}번 ${D.name}</div>
      <div class="profile-tagline">${D.tagline}</div>
    </div>` : ''}
  </section>`;

  if (!s || !D) {
    html += section('NO DATA', '점수 정보 없음', `<p class="muted">이 기록에는 유형별 점수가 저장되어 있지 않습니다.</p>`);
    detailContainer.innerHTML = html;
    return;
  }

  // 2) top 3
  const medals = ['🥇', '🥈', '🥉'];
  html += section('TOP 3 TYPES', '상위 에니어 유형 3', `
    <div class="top3">
      ${r.top3.map((t, k) => `
        <article class="top-card rank${k + 1}">
          <div class="top-medal">${medals[k]} <span>${k + 1}위</span></div>
          <div class="top-img"><img src="${typeImage(t)}" alt="${t}번 ${REPORT[t].name}" loading="lazy" onerror="this.parentNode.innerHTML='<span class=&quot;img-fallback&quot;>${REPORT[t].badge}</span>'"></div>
          <div class="top-name">${t}번 ${REPORT[t].name}</div>
          <div class="top-score"><b>${s[t]}</b> / ${MAX_TYPE}</div>
          ${bar(s[t], MAX_TYPE, 'gold')}
          <div class="top-tag">${REPORT[t].tagline}</div>
        </article>`).join('')}
    </div>`);

  // 3) all types
  const rankOf = {}; r.ranked.forEach((t, i) => { rankOf[t] = i + 1; });
  html += section('ALL TYPES', '모든 에니어 유형 결과', `
    <div class="all-grid">
      <div class="type-bars">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(t => `
          <div class="type-row ${r.top3.includes(t) ? 'hl' : ''} ${t === dom ? 'top' : ''}">
            <span class="type-label"><span class="type-badge">${REPORT[t].badge}</span>${t}번 ${REPORT[t].name}</span>
            ${bar(s[t], MAX_TYPE, t === dom ? 'gold' : r.top3.includes(t) ? 'amber' : '')}
            <span class="type-val">${s[t]}<small>점 · ${rankOf[t]}위</small></span>
          </div>`).join('')}
      </div>
      <div class="radar-box">${radarSVG(s, dom)}</div>
    </div>`);

  // 4) centers
  const centers = Object.values(CENTERS).map(c => ({ ...c, sum: c.types.reduce((a, t) => a + s[t], 0) }));
  const maxSum = Math.max(...centers.map(c => c.sum));
  const leaders = centers.filter(c => c.sum === maxSum);
  const mainCenter = leaders.find(c => c.key === D.center) || leaders[0];
  const total = centers.reduce((a, c) => a + c.sum, 0) || 1;
  html += section('TRIADS', '가슴 · 머리 · 장 유형별 결과', `
    <div class="centers">
      ${centers.map(c => `
        <article class="center-card ${c === mainCenter ? 'main' : ''}">
          ${c === mainCenter ? '<span class="center-flag">주 센터</span>' : ''}
          <div class="center-icon">${c.icon}</div>
          <div class="center-name">${c.name}</div>
          <div class="center-sub">${c.sub} · ${c.types.join('·')}번</div>
          <div class="center-score"><b>${c.sum}</b> / ${MAX_CENTER} <small>(${Math.round((c.sum / total) * 100)}%)</small></div>
          ${bar(c.sum, MAX_CENTER, c === mainCenter ? 'gold' : '')}
        </article>`).join('')}
    </div>
    <p class="center-desc"><b>${mainCenter.icon} ${mainCenter.name}</b> — ${mainCenter.desc}</p>`);

  // 5) traits
  const [t1, t2, t3] = r.top3;
  const wl = dom === 1 ? 9 : dom - 1, wr = dom === 9 ? 1 : dom + 1;
  let wingText;
  if (s[wl] === s[wr]) {
    wingText = `<b>${dom}w${wl} · ${dom}w${wr} 균형</b> — 양쪽 날개 점수가 같아, ${wl}번의 ${josa(REPORT[wl].support, '과', '와')} ${wr}번의 ${josa(REPORT[wr].support, '을', '를')} 상황에 따라 고루 꺼내 씁니다.`;
  } else {
    const w = s[wl] > s[wr] ? wl : wr;
    wingText = `<b>${dom}w${w}</b> — ${D.name}의 ${D.keyword}에 ${w}번 ${REPORT[w].name}의 ${josa(REPORT[w].support, '이', '가')} 더해진 모습입니다.`;
  }
  const topCenters = new Set(r.top3.map(t => REPORT[t].center));
  const comboText = `1위 ${t1}번의 ${josa(REPORT[t1].keyword, '을', '를')} 중심으로, 2위 ${t2}번의 ${josa(REPORT[t2].support, '과', '와')} 3위 ${t3}번의 ${josa(REPORT[t3].support, '이', '가')} 함께 작용합니다. ` +
    (topCenters.size === 1
      ? `상위 세 유형이 모두 <b>${CENTERS[REPORT[t1].center].name}</b>에 모여 있어 ${CENTERS[REPORT[t1].center].sub} 성향이 특히 뚜렷하게 나타납니다.`
      : `상위 유형이 서로 다른 센터에 고르게 퍼져 있어, 상황에 따라 여러 방식으로 유연하게 반응하는 균형형입니다.`);
  const ar = ARROWS[dom];

  html += section('CHARACTER TRAITS', '이 사람의 특징', `
    <div class="story-box">
      <div class="sub-title">📖 서사</div>
      <p>${D.story}</p>
    </div>

    <div class="pc-grid">
      <div class="pc pros">
        <div class="sub-title">✨ 장점</div>
        <ul>${D.pros.map(p => `<li><b>${p.t}</b><span>${p.d}</span></li>`).join('')}</ul>
      </div>
      <div class="pc cons">
        <div class="sub-title">🔧 보완점</div>
        <ul>${D.cons.map(p => `<li><b>${p.t}</b><span>${p.d}</span></li>`).join('')}</ul>
      </div>
    </div>

    <div class="synergy">
      <div class="sub-title">⚡ 시너지</div>
      <div class="syn-item"><span class="syn-tag">날개</span><p>${wingText}</p></div>
      <div class="syn-item"><span class="syn-tag">상위 조합</span><p>${comboText}</p></div>
      <div class="syn-item arrows">
        <span class="syn-tag">성장 · 스트레스</span>
        <div class="arrow-grid">
          <div class="arrow-card up"><div class="arrow-head">🌱 성장할 때 → ${ar.growth}번 ${REPORT[ar.growth].name}</div><p>${D.growthDesc}</p></div>
          <div class="arrow-card down"><div class="arrow-head">🌧️ 스트레스 받을 때 → ${ar.stress}번 ${REPORT[ar.stress].name}</div><p>${D.stressDesc}</p></div>
        </div>
      </div>
    </div>

    <div class="overcome">
      <div class="sub-title">🌱 극복방법</div>
      <ol>${D.overcome.map(o => `<li>${o}</li>`).join('')}</ol>
    </div>

    <div class="compat">
      <div class="compat-card good"><div class="compat-label">💞 환상의 궁합</div><div class="compat-name">${D.perfect}번 ${REPORT[D.perfect].name}</div><p>${D.perfectDesc}</p></div>
      <div class="compat-card bad"><div class="compat-label">💥 환장의 궁합</div><div class="compat-name">${D.worst}번 ${REPORT[D.worst].name}</div><p>${D.worstDesc}</p></div>
    </div>

    <div class="counsel-tip"><span class="tip-icon">🗨️</span><div><b>상담 포인트</b><p>${D.counsel}</p></div></div>
  `);

  detailContainer.innerHTML = html;
}

async function loadDetail(key) {
  detailContainer.innerHTML = `<div class="loading panel"><span class="spinner"></span> 기록을 펼치는 중...</div>`;
  try {
    let r = allRows.find(x => x.key === key);
    if (!r) {
      const q = key.startsWith('id-')
        ? `select=*&id=eq.${encodeURIComponent(key.slice(3))}`
        : `select=*&result_code=eq.${encodeURIComponent(key)}`;
      const rows = await api(q);
      if (!rows.length) {
        detailContainer.innerHTML = `<div class="empty panel"><div class="empty-icon">🗝️</div><p>해당 기록을 찾을 수 없습니다.</p></div>`;
        return;
      }
      r = normalize(rows[0]);
    }
    document.title = `${r.name || '모험가'} 결과 | 모험가 기록 보관소`;
    renderDetail(r);
  } catch (err) {
    detailContainer.innerHTML = errorBox(err);
  }
}

// ---------- routing (?code=...) ----------
function go(key) {
  history.pushState({}, '', key ? `?code=${encodeURIComponent(key)}` : location.pathname);
  route();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function route() {
  const key = new URLSearchParams(location.search).get('code');
  if (key) {
    viewList.hidden = true;
    viewDetail.hidden = false;
    loadDetail(key);
  } else {
    document.title = '모험가 기록 보관소 | NPC 에니어그램 결과';
    viewDetail.hidden = true;
    viewList.hidden = false;
    loadList(false);
  }
}

document.getElementById('btn-back').addEventListener('click', () => go(null));
document.getElementById('brand-home').addEventListener('click', (e) => { e.preventDefault(); go(null); });
window.addEventListener('popstate', route);
route();
