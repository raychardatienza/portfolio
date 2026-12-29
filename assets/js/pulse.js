/* =====================================================================
   NCIP-PULSE DEMO
   The same interface as the monitoring platform, running on made-up data.
   Every service, address, figure and incident below is invented. Nothing
   here connects to a real server, and nothing is sent anywhere.
   ===================================================================== */
(() => {
  'use strict';
  const grid = $('pulse-websites-grid');
  if (!grid) return;

  /* ---------- made-up services: name, subdomain, typical ping, 24h, 7d, 30d uptime, SSL days, blocked requests, network ---------- */
  const SEED = [
    ['Main Website', 'www', 184, 100, 100, 99.98, 61, 412, 0], ['Data Repository', 'data', 206, 100, 100, 99.91, 47, 38, 0], ['Project Management', 'projects', 171, 100, 99.97, 99.88, 47, 0, 3], ['Accounting & Budget', 'budget', 118, 100, 100, 100, 47, 0, 3],
    ['Human Resources', 'hr', 96, 97.9, 99.6, 99.74, 75, 0, 1], ['Document Tracking', 'docs', 198, 100, 100, 99.62, 47, 64, 2], ['Regional Portal', 'regions', 342, 100, 99.9, 99.41, 33, 0, 0], ['Case Records', 'cases', 88, 100, 100, 99.95, 61, 287, 2],
    ['Timekeeping', 'time', 152, 100, 98.7, 99.12, 33, 0, 1], ['E-Signature', 'sign', 109, 100, 100, 99.97, 61, 0, 3], ['Scholarships', 'scholars', 137, 100, 100, 99.83, 47, 193, 2], ['Certificates', 'certs', 163, 100, 100, 99.9, 61, 0, 0],
    ['Employee Self-Service', 'staff', 264, 100, 99.95, 99.7, 33, 0, 1], ['Payroll', 'payroll', 143, 100, 100, 99.99, 75, 0, 1], ['Public Transparency', 'open', 126, 100, 100, 99.89, 61, 121, 0], ['Community Registry', 'registry', 231, 100, 99.8, 99.55, 47, 0, 2],
  ];
  const NETS = ['Public services', 'Staff systems', 'Records', 'Shared services'], PRIVATE = new Set(['staff', 'payroll']); // private: not on the internet, so checked from inside only
  const INCIDENTS = [
    { id: 41, target: 'Human Resources', started: 'Today, 6:10 AM', resolved: 'Today, 6:40 AM', duration: '30 min', cause: 'The connection was refused while the server restarted. It answered normally on the next three checks.' },
    { id: 40, target: 'Timekeeping', started: '3 days ago, 1:05 PM', resolved: '3 days ago, 1:22 PM', duration: '17 min', cause: 'Requests timed out while a long report was running.' },
    { id: 38, target: 'Regional Portal', started: '9 days ago, 9:48 AM', resolved: '9 days ago, 9:55 AM', duration: '7 min', cause: 'Slow responses above the 1,500 ms limit after a deployment.' },
  ];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // lan and wan are the two paths: from inside the office, and from the internet
  const make = () => SEED.map(([name, sub, ms, d1, d7, d30, ssl, blocked, net], i) => settle({ id: i + 1, name, host: `${sub}.agency.example`, net: NETS[net], base: ms, local: PRIVATE.has(sub), inside: true, outside: !PRIVATE.has(sub), lan: Math.round(ms * 0.52), wan: ms, page: 'ok', slow: false, moved: false, maint: false, http: 200, d1, d7, d30, ssl, blocked, times: Array.from({ length: 24 }, () => Math.round(ms * (0.86 + rnd() * 0.3))), dip: d1 < 99 }));
  const settle = (s) => {
    s.status = s.maint ? 'maintenance' : (!s.inside && !s.outside) ? 'offline' : (!s.inside || (!s.outside && !s.local)) ? 'partial' : s.slow || s.page !== 'ok' ? 'degraded' : 'online';
    s.ms = s.outside ? s.wan : s.inside ? s.lan : 0; return s;
  };
  const stamp = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  let acks = {}, current = 'monitors', sites = make(), filter = 'all', query = '', expanded = false, voice = false, auto = true, count = 60, open = null;
  const by = (name) => sites.find((s) => s.name === name), avg = (k) => { const v = sites.map((s) => s[k]).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
  const LABEL = { online: 'Online', partial: 'One side down', degraded: 'Degraded', offline: 'Offline', maintenance: 'Maintenance' }, COLOR = { online: '#00ffcc', partial: '#ff8800', degraded: '#ffcc00', offline: '#ff0055', maintenance: '#ff8800' };
  const good = (v) => (v >= 99.5 ? 'text-[#00ffcc]' : v >= 98 ? 'text-emerald-300' : v >= 95 ? 'text-[#ffcc00]' : 'text-[#ff5c8d]');
  const labelOf = (s) => (s.status === 'partial' ? (s.inside ? 'Outside down' : 'Inside down') : s.status === 'degraded' && s.page !== 'ok' ? 'Page altered' : s.moved && s.status === 'online' ? 'Address changed' : LABEL[s.status]);
  const toneOf = (s) => (s.page !== 'ok' && s.status === 'degraded' ? 'offline' : s.moved && s.status === 'online' ? 'degraded' : s.status), troubled = (s) => s.status !== 'online' || s.moved;
  const httpText = (s) => (s.status === 'offline' && s.http === 200 ? 'No reply' : `HTTP ${s.http}`), msText = (s) => (s.ms ? `${s.ms.toLocaleString()} ms` : 'No answer');
  // The three checks of version 2: [name, state, value]
  const checksOf = (s) => [['Inside', s.inside ? 'ok' : 'bad', s.inside ? `${s.lan.toLocaleString()} ms` : 'No answer'], ['Outside', s.local ? 'na' : s.outside ? 'ok' : s.inside ? 'warn' : 'bad', s.local ? 'Not public' : s.outside ? `${s.wan.toLocaleString()} ms` : 'No answer'], ['Page', !s.inside && !s.outside ? 'na' : s.page === 'ok' ? 'ok' : 'bad', !s.inside && !s.outside ? 'Not read' : s.page === 'ok' ? 'OK' : 'Altered']];
  const say = (text) => { if (!voice || !('speechSynthesis' in window)) return; speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(text)); };

  /* ---------- health monitors ---------- */
  const statusIcon = $('pulse-status-icon'), tick = statusIcon.innerHTML; let iconState = 'ok';
  const warn = '<svg class="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3M12 9v4M12 17h.01"/></svg>';
  const spark = (t, c) => { const hi = Math.max(...t), lo = Math.min(...t), r = hi - lo || 1; return `<svg class="h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true"><polyline points="${t.map((v, i) => `${((i / (t.length - 1)) * 100).toFixed(1)},${(88 - ((v - lo) / r) * 62).toFixed(1)}`).join(' ')}" fill="none" stroke="${c}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`; };
  const blocks = (s) => Array.from({ length: 48 }, (_, i) => { const st = troubled(s) && i > 45 ? toneOf(s) : s.dip && i === 24 ? 'offline' : 'online'; return `<i class="h-full flex-1 rounded-[1.5px]" style="background:${COLOR[st]}${st === 'online' ? 'd0' : ''}"></i>`; }).join('');
  const stat = (k, v) => `<div class="rounded-xl border border-white/5 bg-white/[0.03] p-1.5 sm:p-2"><span class="text-xs text-white/60">${k}</span><p class="mt-1 text-[13px] font-bold tabular-nums ${good(v)}">${v}%</p></div>`;
  const card = (s) => `
    <button type="button" class="pulse-site" data-id="${s.id}" data-state="${toneOf(s)}" aria-label="${esc(s.name)}, ${labelOf(s)}. ${checksOf(s).map(([n, , v]) => `${n}: ${v}`).join(', ')}. Open report.">
      <span class="flex items-start justify-between gap-2">
        <span class="min-w-0"><b class="block truncate text-sm text-white">${esc(s.name)}</b><span class="block truncate text-xs text-white/60">${s.host}</span></span>
        <span class="sc inline-flex flex-none items-center gap-1.5 text-xs font-bold"><i class="dot"></i>${labelOf(s)}</span>
      </span>
      <span class="mt-3.5 grid grid-cols-3 gap-1.5">${checksOf(s).map(([n, st, v]) => `<span class="chk" data-chk="${st}"><small>${n}</small><b>${v}</b></span>`).join('')}</span>
      <span class="mt-1.5 grid grid-cols-4 gap-1.5">
        <span class="relative overflow-hidden rounded-xl border border-white/5 bg-white/[0.03] p-1.5 sm:p-2"><span class="absolute inset-0 top-4 opacity-25">${spark(s.times, COLOR[toneOf(s)])}</span><span class="relative text-xs text-white/60">Ping</span><span class="sc relative mt-1 block text-[13px] font-bold tabular-nums">${s.ms ? `${s.ms}<small class="ml-0.5 text-xs text-white/60">ms</small>` : 'None'}</span></span>
        ${stat('24h', s.d1)}${stat('7d', s.d7)}${stat('30d', s.d30)}
      </span>
      <span class="mt-3.5 flex h-5 w-full gap-[2px] rounded-lg border border-white/5 bg-black/50 p-1">${blocks(s)}</span>
      <span class="mt-1.5 flex justify-between text-xs text-white/60"><span>24h ago</span><span>${s.ssl}d left on SSL · ${httpText(s)}</span></span>
    </button>`;
  const renderSites = () => {
    const n = (st) => sites.filter((s) => s.status === st).length, c = { online: n('online'), partial: n('partial'), degraded: n('degraded'), offline: n('offline'), maintenance: n('maintenance') };
    for (const k of ['online', 'partial', 'degraded', 'offline']) { const el = $(`pulse-count-${k}`); el.textContent = c[k]; if (k !== 'online') el.className = c[k] ? (k === 'offline' ? 'text-[#ff5c8d]' : k === 'partial' ? 'text-[#ff9d33]' : 'text-[#ffcc00]') : 'text-white/40'; }
    $('pulse-fcount-all').textContent = sites.length; for (const k of Object.keys(c)) $(`pulse-fcount-${k}`).textContent = c[k];
    $('monitor-avg-latency').textContent = `${Math.round(avg('ms'))} ms`; $('pulse-global-sla').textContent = `${avg('d30').toFixed(2)}%`;
    const many = (k) => (k === 1 ? 'SYSTEM' : 'SYSTEMS'), altered = sites.filter((s) => s.page !== 'ok').length, moved = sites.filter((s) => s.moved).length, notices = alerts();
    const [state, text] = c.offline ? ['down', `${c.offline} ${many(c.offline)} OFFLINE`] : altered ? ['down', `${altered} PAGE ALTERED`] : c.partial ? ['maint', `${c.partial} ${many(c.partial)} DOWN FROM ${sites.some((s) => s.status === 'partial' && s.inside) ? 'OUTSIDE' : 'INSIDE'}`] : c.degraded ? ['warn', `${c.degraded} ${many(c.degraded)} RUNNING SLOW`] : moved ? ['warn', `${moved} PUBLIC ADDRESS CHANGED`] : c.maintenance ? ['maint', `${c.maintenance} SYSTEM IN MAINTENANCE`] : ['ok', 'ALL SYSTEMS NOMINAL'];
    $('pulse-status-cause').textContent = notices.length ? notices[0].cause : 'Every system answers, and every page looks right.';
    const tally = (id, up, all) => { const el = $(id); el.textContent = `${up} of ${all}`; el.className = up === all ? 'text-[#00ffcc]' : 'text-[#ff9d33]'; }, pub = sites.filter((s) => !s.local);
    tally('pulse-inside', sites.filter((s) => s.inside).length, sites.length); tally('pulse-outside', pub.filter((s) => s.outside).length, pub.length);
    $('pulse-status-banner').dataset.state = state; if (state !== iconState) { iconState = state; statusIcon.innerHTML = state === 'ok' ? tick : state === 'maint' && c.maintenance ? icon('wrench', 'h-7 w-7') : warn; } if ($('monitor-status-badge').textContent !== text) $('monitor-status-badge').textContent = text;
    $('pulse-maint-banner').classList.toggle('hidden', !c.maintenance); $('pulse-maint-banner').classList.toggle('flex', !!c.maintenance);
    const m = sites.find((s) => s.status === 'maintenance'); if (m) $('pulse-maint-target').textContent = m.name;

    const list = sites.filter((s) => (filter === 'all' || s.status === filter) && (!query || `${s.name} ${s.host}`.toLowerCase().includes(query))).sort((a, b) => troubled(b) - troubled(a));
    const short = !expanded && !query && filter === 'all', shown = short ? list.slice(0, innerWidth < 640 ? 3 : 6) : list;
    grid.innerHTML = shown.length ? shown.map(card).join('') : '<p class="col-span-full rounded-2xl border border-white/10 bg-white/[0.02] p-10 text-center text-xs text-white/70">No system matches. Clear the search or pick another status.</p>';
    const more = $('pulse-more-btn'); more.classList.toggle('hidden', !!query || filter !== 'all'); more.textContent = short ? `Show all ${sites.length} systems` : 'Show fewer';

    $('pulse-active-anomalies').innerHTML = notices.length ? notices.map((a) => `<div class="rounded-xl border border-white/15 bg-black p-3.5"><p class="flex items-start justify-between gap-3 text-xs font-bold" style="color:${a.color}">${esc(a.title)}<span class="flex-none">${a.tag}</span></p><p class="mt-1 font-sans text-[13px] leading-relaxed text-white/75">${esc(a.text)}</p>${a.quiet ? '' : acks[a.key] ? `<p class="mt-2.5 text-xs text-[#7dffe4]">Acknowledged at ${acks[a.key]}</p>` : `<button type="button" class="p-btn mt-2.5" data-ack="${esc(a.key)}">Acknowledge</button>`}</div>`).join('') : '<p class="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-center text-xs text-[#7dffe4]">Nothing to report. Every system is healthy.</p>';
    renderMap(); renderSecurity();
  };

  /* ---------- alerts: failures with one shared cause become one alert ---------- */
  function alerts() {
    const list = [], done = new Set(), add = (key, title, tag, tone, text, cause, group, quiet) => { list.push({ key, title, tag, color: { bad: '#ff5c8d', warn: '#ff9d33', slow: '#ffcc00' }[tone], text, cause, quiet }); group.forEach((s) => done.add(s)); };
    for (const net of NETS) { const g = sites.filter((s) => s.net === net && s.status === 'offline'); if (g.length > 2) add(`net-${net}`, net, `${g.length} offline`, 'bad', `${g.length} systems went offline together. They share one network, so check that first. The team gets one email, not ${g.length}.`, `All ${g.length} sit on the same network, so check that network first.`, g); }
    const wan = sites.filter((s) => s.status === 'partial' && s.inside); if (wan.length > 2) add('wan', 'Internet line', `${wan.length} affected`, 'warn', `${wan.length} systems cannot be reached from outside. All of them still work inside the office. The team gets one email, not ${wan.length}.`, 'They all still work inside the office, so check the internet line or the firewall.', wan);
    const tell = (s) => (s.status === 'maintenance' ? ['slow', 'Planned maintenance is running. Alerts stay quiet until it ends.', 'Planned work is running, so no alert was sent.']
      : s.status === 'offline' ? ['bad', 'No answer from inside or outside. Tested twice before this alert.', `${s.name} does not answer from either side, so check its server.`]
      : s.status === 'partial' ? ['warn', `No answer from ${s.inside ? 'outside. It still works inside the office.' : 'inside. The public can still open it.'}`, `${s.name} still works from the other side.`]
      : s.page !== 'ok' ? ['bad', 'The page loads, but its text shows a sign of defacement. Someone should look at it now.', `${s.name} still answers, but its text shows a sign of defacement.`]
      : s.moved ? ['slow', 'Its public address is not the one on record. Confirm that someone planned the move.', `${s.name} is online, but its public address is not the one on record.`]
      : ['slow', 'Slower than the 1,500 ms limit. Most of the time is spent on the server, not the network.', `${s.name} is slow because of its server, not the network.`]);
    const rank = { offline: 0, partial: 2, degraded: 3, maintenance: 5 }; sites.filter((s) => troubled(s) && !done.has(s)).sort((a, b) => (a.page !== 'ok' ? 1 : rank[a.status] ?? 4) - (b.page !== 'ok' ? 1 : rank[b.status] ?? 4)).forEach((s) => { const [tone, text, cause] = tell(s); add(`site-${s.id}`, s.name, labelOf(s), tone, text, cause, [s], s.status === 'maintenance'); });
    return list;
  }
  $('pulse-active-anomalies').addEventListener('click', (e) => { const b = e.target.closest('[data-ack]'); if (!b) return; acks[b.dataset.ack] = stamp(); renderSites(); $('pulse-active-anomalies').focus({ preventScroll: true }); toast('Acknowledged. The team can see that you have it.'); });

  /* ---------- network map: every system between the office and the internet ---------- */
  const ICON = { office: icon('building', 'h-3.5 w-3.5'), web: '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.300 15.300 0 0 1 4 10 15.300 15.300 0 0 1-4 10 15.300 15.300 0 0 1-4-10 15.300 15.300 0 0 1 4-10z"/></svg>' };
  function renderMap() {
    const outOnly = sites.filter((s) => s.inside && !s.outside && !s.local), dead = sites.filter((s) => s.status === 'offline'), bad = sites.filter((s) => s.page !== 'ok'), names = (l) => (l.length > 3 ? `${l.length} systems` : l.map((s) => s.name).join(', '));
    const box = (title, st, text) => `<div class="chk is-lg" data-chk="${st}"><small>${title}</small><b class="!whitespace-normal">${st === 'ok' ? 'Clear' : 'Needs a look'}</b><p class="mt-1 font-sans text-[13px] leading-relaxed text-white/75">${esc(text)}</p></div>`;
    $('pulse-net-findings').innerHTML = box('Path from the internet', outOnly.length ? 'warn' : 'ok', outOnly.length ? `${names(outOnly)}: working inside, no answer outside. Check the internet line or the firewall.` : 'Traffic from outside reaches every public system.')
      + box('Office network and servers', dead.length ? 'bad' : 'ok', dead.length ? `${names(dead)}: no answer from either side. Check the server or its network.` : 'Every system answers from inside the office.')
      + box('Page content', bad.length ? 'bad' : 'ok', bad.length ? `${names(bad)}: the text shows a sign of defacement.` : 'No sign of defacement, error messages or blank pages.');
    $('pulse-net-groups').innerHTML = NETS.map((net) => {
      const g = sites.filter((s) => s.net === net), pub = g.filter((s) => !s.local), up = g.filter((s) => s.inside).length, seen = pub.filter((s) => s.outside).length, st = up < g.length ? 'bad' : seen < pub.length ? 'warn' : 'ok';
      return `<section class="net-box" data-chk="${st}"><div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"><h4 class="text-sm font-bold !text-white">${net}</h4><p class="text-xs text-white/70">Inside ${up} of ${g.length}, outside ${seen} of ${pub.length}</p></div><p class="net-ends"><span>${ICON.office}Office</span><span>Internet${ICON.web}</span></p>${g.map((s) => { const [i, o, p] = checksOf(s), core = p[1] === 'bad' ? 'bad' : s.status === 'offline' ? 'bad' : i[1] === 'bad' || o[1] === 'warn' ? 'warn' : 'ok'; return `<button type="button" class="net-row" data-id="${s.id}" aria-label="${esc(s.name)}. Inside: ${i[2]}. Outside: ${o[2]}. Open report."><span class="end" data-chk="${i[1]}">${i[2]}</span><i data-chk="${i[1]}"></i><b data-chk="${core}">${esc(s.name)}</b><i data-chk="${o[1]}"></i><span class="end" data-chk="${o[1]}">${o[2]}</span></button>`; }).join('')}</section>`;
    }).join('');
  }
  $('pulse-net-groups').addEventListener('click', (e) => { const r = e.target.closest('.net-row'); if (r) report(sites.find((s) => s.id === Number(r.dataset.id))); });
  $('pulse-historical-logs').innerHTML = INCIDENTS.slice(0, 2).map((i) => `<div class="rounded-xl border border-white/10 bg-white/[0.03] p-3.5"><p class="flex justify-between gap-2 text-xs font-bold text-white">${i.target}<span class="font-normal text-[#7dffe4]">Resolved</span></p><dl class="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs"><dt class="text-white/60">Started</dt><dd class="text-right text-white/85">${i.started}</dd><dt class="text-white/60">Lasted</dt><dd class="text-right text-white/85">${i.duration}</dd></dl></div>`).join('');
  grid.addEventListener('click', (e) => { const c = e.target.closest('.pulse-site'); if (c) report(sites.find((s) => s.id === Number(c.dataset.id))); });
  $('pulse-more-btn').addEventListener('click', () => { expanded = !expanded; renderSites(); });
  $('pulse-search-input').addEventListener('input', (e) => { query = e.target.value.trim().toLowerCase(); renderSites(); });
  const pickFilter = (f) => { filter = f; document.querySelectorAll('.pulse-filter-btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pulseFilter === f))); renderSites(); };
  document.querySelectorAll('.pulse-filter-btn').forEach((b) => b.addEventListener('click', () => pickFilter(b.dataset.pulseFilter)));

  /* ---------- views ---------- */
  const view = (id) => { current = id; document.querySelectorAll('.pulse-tab-btn').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.pulseTab === id))); ['monitors', 'network', 'cloudflare', 'security'].forEach((p) => $(`pulse-panel-${p}`).classList.toggle('hidden', p !== id)); };
  document.querySelectorAll('.pulse-tab-btn').forEach((b) => b.addEventListener('click', () => view(b.dataset.pulseTab)));
  const EDGE = { requests: 248310, visits: 6120, gb: 9.4, blocked: SEED.reduce((a, s) => a + s[7], 0), challenged: 3480, success: 99.97, ms: 3.1 }, COUNTRIES = [['Philippines', 168420], ['United States', 38110], ['Singapore', 17940], ['Japan', 9820], ['Everywhere else', 14020]];
  const kpi = (label, value, note, cls) => `<div class="p-box"><span class="p-label">${label}</span><p class="mt-2 text-2xl font-black tabular-nums ${cls}">${value}</p><p class="mt-1 text-xs text-white/65">${note}</p></div>`;
  const bars = (rows, cls, unit) => { const max = Math.max(...rows.map((r) => r[1])); return rows.map(([n, v]) => `<div><p class="mb-1.5 flex justify-between gap-3"><span class="text-white/85">${n}</span><b class="tabular-nums text-white">${v.toLocaleString()}${unit}</b></p><div class="h-2 overflow-hidden rounded-full bg-white/[0.07]"><div class="h-full rounded-full ${cls}" style="width:${((v / max) * 100).toFixed(1)}%"></div></div></div>`).join(''); };
  $('pulse-edge-kpis').innerHTML = kpi('Requests, 24 hours', EDGE.requests.toLocaleString(), `${EDGE.visits.toLocaleString()} visits`, 'text-[#00ffcc]') + kpi('Bandwidth', `${EDGE.gb} GB`, 'All of it over TLS', 'text-cyan-300') + kpi('Blocked at the edge', EDGE.blocked.toLocaleString(), `${EDGE.challenged.toLocaleString()} challenged`, 'text-rose-300') + kpi('Successful', `${EDGE.success}%`, `${EDGE.ms} ms average at the edge`, 'text-emerald-300');
  $('pulse-edge-countries').innerHTML = bars(COUNTRIES, 'bg-[#00ffcc]', ''); $('pulse-edge-hosts').innerHTML = bars(SEED.filter((s) => s[7]).sort((a, b) => b[7] - a[7]).slice(0, 5).map((s) => [`${s[1]}.agency.example`, s[7]]), 'bg-rose-400', '');
  function renderSecurity() {
  const altered = sites.filter((s) => s.page !== 'ok'), moved = sites.filter((s) => s.moved), pub = sites.filter((s) => !s.local).length;
  const CHECKS = [['Page content', `${16 - altered.length} of 16`, altered.length ? -1 : 1, altered.length ? `${altered[0].name} shows a sign of defacement. Check the page now.` : 'Every page is read for signs of defacement, exposed error messages and blank content.'], ['Public addresses unchanged', `${pub - moved.length} of ${pub}`, moved.length ? 0 : 1, moved.length ? `${moved[0].name} points to a new address. Confirm that someone planned it.` : 'Each public system still points to the address on record.'], ['Certificates valid', '16 of 16', 1, 'Every service has a certificate with more than 30 days left.'], ['HTTPS enforced (HSTS)', '16 of 16', 1, 'Browsers are told to refuse unencrypted connections.'], ['TLS 1.2 or newer', '16 of 16', 1, 'Older protocol versions are switched off at the edge.'], ['Origins behind the proxy', '16 of 16', 1, 'Server addresses are hidden and floods are absorbed before they arrive.'], ['Admin access through a tunnel', '16 of 16', 1, 'Management pages need a private tunnel and multi-factor sign-in.'], ['Certificates to renew next', '3 services', 0, 'Regional Portal, Timekeeping and Employee Self-Service expire in 33 days.']];
  const n = (v) => CHECKS.filter((c) => c[2] === v).length;
  $('pulse-sec-kpis').innerHTML = kpi('Checks', CHECKS.length, 'Always running', 'text-white') + kpi('Passed', n(1), 'Nothing to do', 'text-emerald-300') + kpi('To plan', n(0), 'Not urgent', 'text-[#ffcc00]') + kpi('Critical', n(-1), n(-1) ? 'Act now' : 'None', n(-1) ? 'text-[#ff5c8d]' : 'text-[#00ffcc]');
  $('pulse-sec-checks').innerHTML = CHECKS.map(([t, c, ok, d]) => `<div class="p-box"><p class="flex items-center justify-between gap-3 text-xs font-bold text-white">${t}<span class="flex-none rounded px-2 py-0.5 text-xs ${ok > 0 ? 'bg-emerald-400/15 text-emerald-300' : ok < 0 ? 'bg-[#ff0055]/20 text-[#ff8fb0]' : 'bg-[#ffcc00]/15 text-[#ffcc00]'}">${c}</span></p><p class="mt-2 font-sans text-[13px] leading-relaxed text-white/70">${esc(d)}</p></div>`).join('');
  }

  /* ---------- sync, voice, full screen, simulations ---------- */
  const sync = (manual) => {
    sites.forEach((s) => { if (s.slow || s.maint) return; const k = 0.88 + Math.random() * 0.26; s.wan = Math.max(40, Math.round(s.base * k)); s.lan = Math.max(24, Math.round(s.base * 0.52 * k)); settle(s); if (s.ms) s.times = [...s.times.slice(1), s.ms]; });
    count = 60; $('pulse-last-updated').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    renderSites(); stale();
    if (manual) { SoundEngine.success(); toast('All 16 demo systems checked'); say('All sixteen systems checked.'); }
  };
  setInterval(() => { if (!auto || document.hidden) return; count--; if (count <= 0) sync(false); $('pulse-countdown').textContent = `${count}s`; }, 1000);
  $('fleet-ping-btn').addEventListener('click', () => sync(true));
  $('pulse-countdown-btn').addEventListener('click', () => { auto = !auto; $('pulse-countdown').textContent = auto ? `${count}s` : 'PAUSED'; $('pulse-countdown-dot').style.background = auto ? '' : '#ff0055'; $('pulse-countdown-btn').setAttribute('aria-label', auto ? 'Pause automatic sync' : 'Resume automatic sync'); stale(); });
  const stale = () => { $('pulse-stale-banner').classList.toggle('hidden', auto); $('pulse-stale-banner').classList.toggle('flex', !auto); $('pulse-stale-time').textContent = $('pulse-last-updated').textContent; };
  $('pulse-voice-btn').addEventListener('click', (e) => { voice = !voice; e.currentTarget.setAttribute('aria-pressed', String(voice)); $('pulse-voice-label').textContent = voice ? 'Voice on' : 'Voice'; toast(voice ? 'Voice alerts on. Try simulating an outage.' : 'Voice alerts off'); say('Voice alerts on.'); });
  const box = $('monitoring-sandbox');
  $('pulse-noc-btn').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else if (box.requestFullscreen) box.requestFullscreen().catch(() => toast('Your browser blocked full screen')); });
  document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement === box) { expanded = true; renderSites(); } });
  // Each problem starts from a healthy set of systems
  const flood = (on) => { $('pulse-ddos-banner').classList.toggle('hidden', !on); $('pulse-ddos-banner').classList.toggle('flex', on); };
  const SIM = {
    flood: ['One system offline, one slow', () => { Object.assign(by('Case Records'), { inside: false, outside: false, http: 521 }); Object.assign(by('Regional Portal'), { slow: true, lan: 1540, wan: 1680 }); $('pulse-ddos-host').textContent = by('Case Records').host; flood(true); }],
    wan: ['The internet line is down', () => sites.forEach((s) => { s.outside = false; })],
    net: ['The staff network is down', () => sites.filter((s) => s.net === 'Staff systems').forEach((s) => { s.inside = false; s.outside = false; })],
    deface: ['The Main Website was defaced', () => { by('Main Website').page = 'altered'; }],
    dns: ['A public address changed', () => { by('Data Repository').moved = true; }],
    maint: ['Planned maintenance started', () => { by('Accounting & Budget').maint = true; }],
  };
  const simulate = (id) => { const [text, apply] = SIM[id]; sites = make(); acks = {}; flood(false); apply(); sites.forEach(settle); if (current !== 'network' && current !== 'security') view('monitors'); renderSites(); toast(`Simulated: ${text.toLowerCase()}`); say(`Alert. ${text}.`); };
  document.querySelectorAll('[data-sim]').forEach((b) => b.addEventListener('click', () => simulate(b.dataset.sim)));
  $('reset-monitor-btn').addEventListener('click', () => { sites = make(); acks = {}; flood(false); $('pulse-search-input').value = ''; query = ''; expanded = false; pickFilter('all'); toast('Demo reset'); });
  $('pulse-ddos-view-btn').addEventListener('click', () => view('cloudflare'));

  /* ---------- assistant: answers from the demo data ---------- */
  const answerFor = (raw) => {
    const q = raw.toLowerCase(), hit = sites.find((s) => q.includes(s.name.toLowerCase()) || new RegExp(`\\b${s.host.split('.')[0]}\\b`).test(q));
    if (/slow|fast|ping|latency/.test(q) && !hit) { const o = sites.filter((s) => s.ms).sort((a, b) => b.ms - a.ms); if (!o.length) return 'No system is answering right now.'; return `${o[0].name} is the slowest at ${o[0].ms} ms. ${o[o.length - 1].name} is the fastest at ${o[o.length - 1].ms} ms. The average is ${Math.round(avg('ms'))} ms.`; }
    if (hit) { const inc = INCIDENTS.find((i) => i.target === hit.name); return `${hit.name} is ${labelOf(hit).toLowerCase()}. ${checksOf(hit).map(([n, , v]) => `${n.toLowerCase()} ${v === 'OK' ? 'OK' : v.toLowerCase()}`).join(', ')}. Uptime: ${hit.d1}% over 24 hours, ${hit.d7}% over 7 days, ${hit.d30}% over 30 days. Its certificate has ${hit.ssl} days left.${inc ? ` Last incident: ${inc.started}, ${inc.duration}. ${inc.cause}` : ''}`; }
    if (/inside|outside|side|network|wan|lan/.test(q)) { const pub = sites.filter((s) => !s.local), a = alerts(); return `Inside: ${sites.filter((s) => s.inside).length} of 16 answer. Outside: ${pub.filter((s) => s.outside).length} of ${pub.length} public systems answer. ${a.length ? a[0].cause : 'Both sides are working.'}`; }
    if (/defac|page|content|hack/.test(q)) { const p = sites.filter((s) => s.page !== 'ok'); return p.length ? `${p[0].name} shows a sign of defacement. Someone should look at it now.` : 'All 16 pages were read on the last check. None shows a sign of defacement, an error message or blank content.'; }
    if (/ssl|cert|tls|expir/.test(q)) { const o = [...sites].sort((a, b) => a.ssl - b.ssl); return `All 16 certificates are valid. Next to expire: ${o.slice(0, 3).map((s) => `${s.name} (${s.ssl} days)`).join(', ')}.`; }
    if (/attack|block|ddos|flood|threat/.test(q)) return `${EDGE.blocked.toLocaleString()} requests were blocked at the edge in the last 24 hours, most of them on the Main Website.`;
    if (/uptime|sla|status|overall|all/.test(q)) return `${sites.filter((s) => s.status === 'online').length} of 16 systems are online. Average uptime over 30 days is ${avg('d30').toFixed(2)}%.`;
    return 'I can answer about a system by name, which side is down, page checks, overall uptime, the slowest system, blocked requests or SSL certificates.';
  };
  const askFor = (q) => { if (q.trim()) $('pulse-ai-response').textContent = answerFor(q); };
  $('pulse-ai-toggle-btn').addEventListener('click', (e) => { const hidden = $('pulse-ai-drawer').classList.toggle('hidden'); e.currentTarget.setAttribute('aria-expanded', String(!hidden)); if (!hidden) $('pulse-ai-input').focus({ preventScroll: true }); });
  document.querySelectorAll('.pulse-ai-chip').forEach((c) => c.addEventListener('click', () => askFor(c.dataset.aiPrompt)));
  $('pulse-ai-form').addEventListener('submit', (e) => { e.preventDefault(); askFor($('pulse-ai-input').value); $('pulse-ai-input').value = ''; });

  /* ---------- reports ---------- */
  const save = (name, type, body) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  const csv = (list, name) => { save(`${name}.csv`, 'text/csv;charset=utf-8', [['Simulated data', 'Address', 'Network', 'Status', 'Inside', 'Outside', 'Page', 'HTTP', '24h %', '7d %', '30d %', 'SSL days'], ...list.map((s) => [s.name, s.host, s.net, labelOf(s), ...checksOf(s).map((c) => c[2]), s.http, s.d1, s.d7, s.d30, s.ssl])].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n')); toast('CSV downloaded'); };
  const pdf = (list, title) => {
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; f.title = 'Report'; document.body.appendChild(f);
    f.contentDocument.write(`<!doctype html><title>${esc(title)}</title><style>body{font:12px system-ui,sans-serif;color:#0f172a;margin:24px}h1{font-size:20px;margin:0}p{color:#475569;margin:4px 0 16px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #cbd5e1;padding:6px 8px;text-align:left}th{background:#f1f5f9}</style><h1>${esc(title)}</h1><p>Simulated data from the NCIP-PULSE demo on Raychard Atienza's portfolio. ${new Date().toLocaleString()}</p><table><tr><th>System</th><th>Status</th><th>Inside</th><th>Outside</th><th>Page</th><th>24h</th><th>7d</th><th>30d</th><th>SSL</th></tr>${list.map((s) => `<tr><td><b>${esc(s.name)}</b><br>${s.host}</td><td>${labelOf(s)}</td>${checksOf(s).map((c) => `<td>${c[2]}</td>`).join('')}<td>${s.d1}%</td><td>${s.d7}%</td><td>${s.d30}%</td><td>${s.ssl} days</td></tr>`).join('')}</table>`);
    f.contentDocument.close(); setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 60000); }, 150);
  };
  const menus = [['pulse-reports-btn', 'pulse-reports-menu'], ['pulse-sim-btn', 'pulse-sim-menu']].map(([b, m]) => [$(b), $(m)]), setMenu = (open) => menus.forEach(([b, m]) => { m.classList.toggle('hidden', m !== open); b.setAttribute('aria-expanded', String(m === open)); });
  menus.forEach(([b, m]) => b.addEventListener('click', (e) => { e.stopPropagation(); setMenu(m.classList.contains('hidden') ? m : null); }));
  document.addEventListener('click', () => setMenu(null)); document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(null); });
  $('pulse-export-btn').addEventListener('click', () => csv(sites, 'ncip-pulse-demo')); $('pulse-pdf-report-btn').addEventListener('click', () => pdf(sites, 'NCIP-PULSE demo report'));
  $('pulse-modal-csv-btn').addEventListener('click', () => csv([open], `ncip-pulse-demo-${open.host.split('.')[0]}`)); $('pulse-modal-pdf-btn').addEventListener('click', () => pdf([open], `${open.name}: NCIP-PULSE demo report`));

  /* ---------- report for one system ---------- */
  const tab = (id) => { document.querySelectorAll('.pulse-modal-tab-btn').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.modalTab === id))); ['telemetry', 'heatmap', 'incidents', 'diagnostics'].forEach((p) => $(`pulse-mtab-${p}`).classList.toggle('hidden', p !== id)); };
  document.querySelectorAll('.pulse-modal-tab-btn').forEach((b) => b.addEventListener('click', () => tab(b.dataset.modalTab)));
  function report(s) {
    open = s; tab('telemetry');
    $('pulse-modal-dot').style.cssText = `background:${COLOR[toneOf(s)]};box-shadow:0 0 10px ${COLOR[toneOf(s)]}`; $('pulse-modal-title').textContent = s.name; $('pulse-modal-http').textContent = httpText(s); $('pulse-modal-url').textContent = `https://${s.host}`;
    $('pulse-modal-paths').innerHTML = checksOf(s).map(([n, st, v]) => `<div class="chk is-lg" data-chk="${st}"><small>${{ Inside: 'From inside', Outside: 'From outside', Page: 'Page content' }[n]}</small><b>${v}</b></div>`).join('');
    $('pulse-modal-ping').textContent = msText(s); $('pulse-modal-ssl').textContent = `${s.ssl} days`; $('pulse-modal-24h').textContent = `${s.d1}%`; $('pulse-modal-7d').textContent = `${s.d7}%`; $('pulse-modal-30d').textContent = `${s.d30}%`; $('pulse-modal-month').textContent = `${s.d30}%`;
    const t = s.times, hi = Math.max(...t), lo = Math.min(...t) * 0.9, pts = t.map((v, i) => `${((i / (t.length - 1)) * 600).toFixed(1)},${(122 - ((v - lo) / (hi - lo || 1)) * 108).toFixed(1)}`).join(' ');
    $('pulse-modal-latency-stats').innerHTML = `Average <b class="text-[#00ffcc]">${Math.round(t.reduce((a, b) => a + b) / t.length)} ms</b>, highest <b class="text-[#ffcc00]">${hi} ms</b>`;
    $('pulse-modal-area-chart').innerHTML = `<svg viewBox="0 0 600 130" class="h-full w-full" preserveAspectRatio="none" role="img" aria-label="Response time over 24 hours"><defs><linearGradient id="latfill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#00ffcc" stop-opacity=".35"/><stop offset="1" stop-color="#00ffcc" stop-opacity="0"/></linearGradient></defs><path d="M0 40H600M0 85H600" stroke="rgb(255 255 255/.07)"/><polygon points="0,130 ${pts} 600,130" fill="url(#latfill)"/><polyline points="${pts}" fill="none" stroke="#00ffcc" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
    const dns = Math.round(s.ms * 0.09), tcp = Math.round(s.ms * 0.16), tls = Math.round(s.ms * 0.24);
    $('pulse-modal-phases').innerHTML = !s.ms ? '<p class="col-span-full text-xs text-white/75">Nothing answered, so there is nothing to time.</p>' : [['DNS lookup', dns, 'text-[#00ffcc]'], ['Connect', tcp, 'text-[#a6ff40]'], ['TLS handshake', tls, 'text-[#c9b5ff]'], ['First byte', s.ms - dns - tcp - tls, 'text-[#ffcc00]']].map(([n, v, c]) => `<div class="rounded-lg border border-white/5 bg-white/[0.02] p-3"><span class="text-xs text-white/65">${n}</span><p class="mt-1 text-lg font-bold tabular-nums ${c}">${v} <small class="text-xs font-normal text-white/60">ms</small></p></div>`).join('');
    const lost = Math.round((100 - s.d30) * 9), dips = new Set(Array.from({ length: Math.min(6, lost) }, (_, i) => (s.id * 13 + i * 17) % 88)); if (s.dip) dips.add(0);
    $('pulse-modal-heatmap').innerHTML = Array.from({ length: 90 }, (_, i) => { const ago = 89 - i, dip = dips.has(ago), day = new Date(Date.now() - ago * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); return `<i class="h-4 w-4 rounded-[4px]" style="background:${dip ? '#ffcc00' : '#00ffcc'};opacity:${dip ? 1 : 0.8}" title="${day}: ${dip ? 'short outage' : '100%'}"></i>`; }).join('');
    $('pulse-heatmap-perfect').textContent = 90 - dips.size; $('pulse-heatmap-avg').textContent = `${s.d30}%`;
    incidents(s);
    $('pulse-modal-ping-output').textContent = `Ready to probe ${s.host}`;
    Dialog.open($('pulse-node-modal'), document.querySelector('.pulse-modal-tab-btn'));
  }
  const comments = {};
  function incidents(s) {
    const list = INCIDENTS.filter((i) => i.target === s.name); $('pulse-modal-inc-badge').textContent = list.length;
    $('pulse-modal-incidents-list').innerHTML = list.length ? list.map((i) => `
      <div class="p-box space-y-4 !p-5">
        <p class="flex justify-between gap-3 text-sm font-bold text-white">${i.target} was unreachable<span class="rounded bg-[#00ffcc]/15 px-2 py-0.5 text-xs text-[#00ffcc]">Resolved</span></p>
        <dl class="grid grid-cols-3 gap-3 text-xs"><div><dt class="text-white/60">Started</dt><dd class="mt-0.5 text-white">${i.started}</dd></div><div><dt class="text-white/60">Resolved</dt><dd class="mt-0.5 text-white">${i.resolved}</dd></div><div><dt class="text-white/60">Lasted</dt><dd class="mt-0.5 text-white">${i.duration}</dd></div></dl>
        <p class="border-t border-white/10 pt-4 font-sans text-sm leading-relaxed text-white/80"><b class="text-[#c9b5ff]">Cause:</b> ${i.cause}</p>
        <form class="border-t border-white/10 pt-4" data-id="${i.id}"><label class="p-label" for="note-${i.id}">Admin note (kept until you reload)</label><textarea id="note-${i.id}" rows="2" class="p-field mt-2 w-full font-sans">${esc(comments[i.id] || 'Recovered by itself. Watching it for a day.')}</textarea><button type="submit" class="p-btn is-mint mt-2">Save note</button></form>
      </div>`).join('') : `<p class="rounded-xl border border-dashed border-white/15 py-12 text-center text-xs text-white/75">No incidents for ${esc(s.name)} in the last 90 days.</p>`;
  }
  $('pulse-modal-incidents-list').addEventListener('submit', (e) => { e.preventDefault(); comments[e.target.dataset.id] = e.target.querySelector('textarea').value; toast('Note saved'); });
  $('pulse-modal-ping-btn').addEventListener('click', (e) => {
    const btn = e.currentTarget, s = open, pre = $('pulse-modal-ping-output'); let n = 0, sum = 0;
    btn.disabled = true; pre.textContent = `Simulated probe of ${s.host}, 4 packets\n\n`;
    const t = setInterval(() => {
      const ms = Math.max(8, Math.round(s.ms * 0.4 + Math.random() * 16)); sum += ms; n++;
      pre.textContent += s.status === 'offline' ? `Request ${n} timed out\n` : `Reply from ${s.host}: bytes=32 time=${ms}ms TTL=56\n`;
      if (n === 4) { clearInterval(t); btn.disabled = false; pre.textContent += s.status === 'offline' ? '\n4 sent, 0 received, 100% loss' : `\n4 sent, 4 received, 0% loss, average ${Math.round(sum / 4)}ms\nFrom inside: ${checksOf(s)[0][2]}\nFrom outside: ${checksOf(s)[1][2]}`; }
    }, 260);
  });

  /* ---------- alerts preview ---------- */
  $('pulse-subscribe-btn').addEventListener('click', () => { $('pulse-subscribe-status').classList.add('hidden'); Dialog.open($('pulse-subscribe-modal'), $('pulse-subscribe-email')); });
  $('pulse-subscribe-form').addEventListener('submit', (e) => { e.preventDefault(); const el = $('pulse-subscribe-status'); el.innerHTML = `<b class="block text-white">Subject: Case Records is offline</b>To: ${esc($('pulse-subscribe-email').value)}<br><br>From inside the office: no answer<br>From the internet: no answer<br><br>Tested twice before this alert. We will email you again when it recovers.<br><br><span class="inline-block rounded border border-[#00ffcc]/45 px-2.5 py-1 text-[#00ffcc]">Acknowledge this incident</span><br><br><span class="text-white/65">Preview only. Nothing was sent or stored.</span>`; el.classList.remove('hidden'); });

  /* ---------- API explorer: JSON built from the same demo data ---------- */
  const API = {
    '/api/websites': () => ({ simulated: true, uptime_30d: Number(avg('d30').toFixed(2)), websites: sites.map((s) => ({ id: s.id, name: s.name, url: `https://${s.host}`, network: s.net, status: s.status, inside: s.inside ? s.lan : null, outside: s.outside ? s.wan : null, internal_only: s.local, page_check: s.page === 'ok' ? 'passed' : 'altered', response_time: s.ms || null, http_status_code: s.http, uptime_24h: s.d1, uptime_7d: s.d7, uptime_30d: s.d30, ssl_days_remaining: s.ssl })) }),
    '/api/cloudflare/report': () => ({ simulated: true, overview: { total_requests: EDGE.requests, total_visits: EDGE.visits, total_bandwidth_gb: EDGE.gb, success_rate: EDGE.success, avg_latency_ms: EDGE.ms }, security: { blocked: EDGE.blocked, challenged: EDGE.challenged }, countries: COUNTRIES.map(([country, requests]) => ({ country, requests })) }),
    '/api/incidents': () => ({ simulated: true, active: alerts().map((a) => ({ target: a.title, status: a.tag, detail: a.text, acknowledged: !!acks[a.key] })), resolved: INCIDENTS.map(({ id, target, started, duration, cause }) => ({ id, target, started, duration, cause })) }),
    '/api/sysadmin/chat': () => ({ simulated: true, message: 'What is the overall uptime?', reply: answerFor('overall uptime') }),
  };
  const body = $('api-response-body'), sel = $('api-endpoint');
  const paintJson = (o) => esc(JSON.stringify(o, null, 2)).replace(/&quot;([^&]*?)&quot;(:)?/g, (m, t, c) => (c ? `<span class="text-cyan-300">"${t}"</span>:` : `<span class="text-emerald-300">"${t}"</span>`)).replace(/: (-?[\d.]+|true|false)/g, ': <span class="text-amber-300">$1</span>');
  const send = () => { const t = performance.now(), post = sel.value === '/api/sysadmin/chat'; $('api-method').textContent = post ? 'POST' : 'GET'; body.innerHTML = paintJson(API[sel.value]()); $('api-latency').textContent = `built in ${(performance.now() - t).toFixed(1)} ms`; body.scrollTop = 0; };
  $('api-send-btn').addEventListener('click', () => { sync(false); send(); }); sel.addEventListener('change', send);
  $('api-copy-btn').addEventListener('click', async () => { await copyText(body.textContent); toast('JSON copied'); });

  /* ---------- version 2 (2027): what each version says about the same problem ---------- */
  const V2 = { // lan / wan: response time in ms, or 0 for no answer. t: DNS, connect, encryption, server
    ok: { lan: 96, wan: 184, t: [12, 24, 38, 110], v1: ['ok', 'Online', 'One check, made from inside the office.'], v2: ['ok', 'Online on both sides', 'Reached from the office and from the internet, and the page content looks normal.'] },
    wan: { lan: 96, wan: 0, t: [4, 9, 21, 62], v1: ['ok', 'Online', 'Its only check runs from inside the office, so nothing looks wrong.'], v2: ['warn', 'Down from the internet only', 'The system still works inside the office. Look at the internet line or the firewall.'] },
    lan: { lan: 0, wan: 184, t: [12, 24, 38, 110], v1: ['bad', 'Offline', 'It reports a full outage, even though the public can still open the site.'], v2: ['warn', 'Down inside the office only', 'The public is not affected. Look at the office network.'] },
    deface: { lan: 101, wan: 190, t: [12, 25, 39, 114], mid: 'bad', v1: ['ok', 'Online', 'The page answered "200 OK". It passes, unless someone set a key phrase for that page.'], v2: ['bad', 'Signs of defacement', 'The site loads, but its text contains a known sign of defacement. It is flagged for a person to check.'] },
    blank: { lan: 88, wan: 171, t: [12, 23, 37, 99], mid: 'bad', v1: ['ok', 'Online', 'The server answered "200 OK". It passes, unless someone set a key phrase for that page.'], v2: ['bad', 'Offline: the page is blank', 'The server answers, but sends an empty page or its default page instead of the system.'] },
    slow: { lan: 3105, wan: 3240, t: [12, 26, 42, 3160], mid: 'warn', v1: ['warn', 'Degraded', 'Slow, with no reason given.'], v2: ['warn', 'Degraded: the server is slow', 'It times each step, so the team can see that the system or its database is slow, not the network.'] },
    shared: { lan: 0, wan: 0, t: null, mid: 'bad', name: '5 systems', v1: ['bad', '5 separate outages', 'One email for each system.'], v2: ['bad', '1 shared outage', 'All five sit on the same network, so the team gets one email that names the likely cause.'] },
    dns: { lan: 96, wan: 188, t: [14, 24, 38, 112], v1: ['ok', 'Online', 'It does not keep track of addresses.'], v2: ['warn', 'Online, but the public address changed', 'If nobody planned the move, someone may have tampered with the domain records. The team gets a warning.'] },
  };
  const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const GLOBE = svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.400 5.700 12 3"/>');
  const node = (art, name, state = '') => `<div class="v2-node" data-state="${state}"><span class="ic">${art}</span><b>${name}</b></div>`;
  const wire = (ms, from) => `<div class="v2-wire" data-state="${ms ? 'ok' : 'bad'}"><span><small>${from}</small>${ms ? `${ms.toLocaleString()} ms` : 'No answer'}</span><i></i></div>`;
  const showV2 = (id) => {
    const s = V2[id], mid = s.mid || (s.lan || s.wan ? 'ok' : 'bad'), total = s.t && s.t.reduce((a, b) => a + b, 0);
    document.querySelectorAll('[data-v2]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v2 === id)));
    $('v2-path').innerHTML = node(icon('building'), 'Office') + wire(s.lan, 'From inside') + node(icon('server'), s.name || 'Main Website', mid) + wire(s.wan, 'From outside') + node(GLOBE, 'Internet');
    $('v2-result').innerHTML = [['Version 1 says', s.v1], ['Version 2 says', s.v2]].map(([t, [st, head, why]]) => `<div data-state="${st}"><p class="who">${t}</p><p class="say">${esc(head)}</p><p class="why">${esc(why)}</p></div>`).join('');
    const names = ['Find the address', 'Connect', 'Encrypt', 'Server']; // widths keep a floor, so short steps stay visible
    $('v2-timing').innerHTML = `<p><b>Where the time goes</b> <span>${total ? `${total.toLocaleString()} ms` : 'No timing, because nothing answered'}</span></p>` + (total ? `<div class="bar" aria-hidden="true">${s.t.map((v) => `<i style="flex:${v} 1 6px"></i>`).join('')}</div><ul>${s.t.map((v, i) => `<li>${names[i]} <b>${v.toLocaleString()} ms</b></li>`).join('')}</ul>` : '');
  };
  $('v2-scenarios').addEventListener('click', (e) => { const b = e.target.closest('[data-v2]'); if (b) showV2(b.dataset.v2); });
  const launch = PROJECTS.find((p) => p.versionOf === 'NCIP-PULSE'); if (launch) $('v2-launch').textContent = launchText(launch);

  showV2('wan'); sync(false); send();
})();
