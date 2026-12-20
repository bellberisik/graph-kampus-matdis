if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// Indikator status online/offline
const netStatus = document.getElementById('netStatus');
function updateNet() {
  netStatus.textContent = navigator.onLine ? 'Online · Offline siap' : 'Mode Offline';
}
window.addEventListener('online', updateNet);
window.addEventListener('offline', updateNet);
updateNet();

// Data 20 titik (18 KML + 'simpang lia' + 'simpang gateball' untuk membedakan sisi luar/dalam gerbang)
const nodes = [
  { id: 'kos elvan', lat: -6.9363974, lon: 107.7267519, type: 'kos' },
  { id: 'kos lia sari', lat: -6.9385862, lon: 107.7259157, type: 'kos' },
  { id: 'simpang lia', lat: -6.93858, lon: 107.72612, type: 'simpul' },
  { id: 'kost mulya', lat: -6.9397371, lon: 107.7270286, type: 'kos' },
  { id: 'pondok gusgas', lat: -6.9400106, lon: 107.7235659, type: 'kos' },
  { id: 'gusgas', lat: -6.9399871, lon: 107.7239173, type: 'kampus' },
  { id: 'simpang gateball', lat: -6.93937, lon: 107.72612, type: 'simpul' },
  { id: 'gateball', lat: -6.9393774, lon: 107.72593, type: 'kampus' },
  { id: 'tiga', lat: -6.9393887, lon: 107.7254492, type: 'simpul' },
  { id: 'gedung abu', lat: -6.9394212, lon: 107.7248251, type: 'kampus' },
  { id: 'gedung ukm', lat: -6.9395283, lon: 107.7250551, type: 'kampus' },
  { id: 'ukm', lat: -6.939653, lon: 107.7246723, type: 'kampus' },
  { id: 'pintu pinggir', lat: -6.9397125, lon: 107.7248439, type: 'gerbang' },
  { id: 'tengah', lat: -6.9398323, lon: 107.7242445, type: 'simpul' },
  { id: 'gedung baru', lat: -6.9399634, lon: 107.7248772, type: 'kampus' },
  { id: 'simpul', lat: -6.9398874, lon: 107.72524, type: 'simpul' },
  { id: 'gedung biru', lat: -6.9398817, lon: 107.7253444, type: 'kampus' },
  { id: 'depan gedung biru', lat: -6.9399163, lon: 107.7255205, type: 'simpul' },
  { id: 'biru gerbang', lat: -6.9403277, lon: 107.7255373, type: 'gerbang' },
  { id: 'gerbang depan mesjid', lat: -6.9403187, lon: 107.724357, type: 'gerbang' }
];

// Pengaturan geser posisi label [dx, dy, align] agar tidak bertumpuk
const labelOffset = {
  'kos elvan': [9, 4, 'left'],
  'kos lia sari': [-9, 4, 'right'],
  'simpang lia': [9, -4, 'left'],
  'kost mulya': [-9, 4, 'right'],
  'pondok gusgas': [0, -10, 'left'],
  'gusgas': [0, 14, 'center'],
  'simpang gateball': [9, -8, 'left'],
  'gateball': [0, 15, 'center'],
  'tiga': [0, -10, 'center'],
  'gedung abu': [0, -10, 'center'],
  'gedung ukm': [9, -2, 'left'],
  'ukm': [-9, 4, 'right'],
  'pintu pinggir': [9, 12, 'left'],
  'tengah': [-9, -4, 'right'],
  'gedung baru': [0, 15, 'center'],
  'simpul': [-4, 15, 'right'],
  'gedung biru': [0, -10, 'center'],
  'depan gedung biru': [9, 4, 'left'],
  'biru gerbang': [9, 4, 'left'],
  'gerbang depan mesjid': [0, 15, 'center']
};

// Koordinat belokan jalan asli (polyline)
const routePaths = {
  'kos elvan|simpang lia': [
    [-6.9364, 107.72675], [-6.9364, 107.72672], [-6.93669, 107.7268], [-6.93706, 107.72688],
    [-6.9371, 107.72687], [-6.93713, 107.72678], [-6.93716, 107.72658], [-6.9372, 107.72634],
    [-6.93721, 107.72627], [-6.93724, 107.72621], [-6.93727, 107.72614], [-6.93732, 107.72609],
    [-6.93734, 107.72608], [-6.93737, 107.72607], [-6.93745, 107.72606], [-6.93753, 107.72606],
    [-6.93759, 107.72606], [-6.93768, 107.72607], [-6.93773, 107.72608], [-6.93775, 107.72608],
    [-6.9378, 107.72609], [-6.93785, 107.7261], [-6.9379, 107.72611], [-6.93807, 107.72612],
    [-6.93826, 107.72613], [-6.93853, 107.72613], [-6.93858, 107.72612]
  ],
  'kos lia sari|simpang lia': [
    [-6.93858, 107.72592], [-6.93858, 107.72612]
  ],
  'simpang lia|simpang gateball': [
    [-6.93858, 107.72612], [-6.93874, 107.72612], [-6.93892, 107.72613], [-6.93911, 107.72614],
    [-6.93921, 107.72614], [-6.93924, 107.72613], [-6.93927, 107.72611], [-6.93928, 107.7261],
    [-6.93932, 107.72608], [-6.93935, 107.72606], [-6.93937, 107.72612]
  ],
  'kost mulya|simpang gateball': [
    [-6.93974, 107.72703], [-6.93983, 107.72694], [-6.93991, 107.72687], [-6.93999, 107.72678],
    [-6.93991, 107.72679], [-6.93979, 107.72681], [-6.93959, 107.72682], [-6.93955, 107.72682],
    [-6.93954, 107.72682], [-6.93953, 107.72682], [-6.93949, 107.72681], [-6.93948, 107.72681],
    [-6.93947, 107.7268], [-6.93946, 107.72679], [-6.93945, 107.72678], [-6.93944, 107.72676],
    [-6.93943, 107.72675], [-6.93943, 107.72674], [-6.93943, 107.72671], [-6.93937, 107.72612]
  ],
  'pondok gusgas|gerbang depan mesjid': [
    [-6.94001, 107.72356], [-6.94038, 107.7236], [-6.94036, 107.72388], [-6.94035, 107.72409],
    [-6.94034, 107.72436], [-6.94032, 107.72436]
  ],
  'biru gerbang|gerbang depan mesjid': [
    [-6.94033, 107.72554], [-6.94035, 107.72554], [-6.94036, 107.72549], [-6.94033, 107.72511],
    [-6.94034, 107.72489], [-6.94034, 107.72441], [-6.94034, 107.72436], [-6.94032, 107.72436]
  ]
};

// Parkiran motor tersedia di: depan gateball (sisi dalam), pintu pinggir (depan kantin), & gerbang depan mesjid
const motorParkingNodes = [
  'gateball',
  'pintu pinggir',
  'gerbang depan mesjid'
];

// Parkiran mobil hanya di depan gedung biru
const carParkingNodes = [
  'depan gedung biru'
];

// Gerbang gateball (simpang gateball <-> gateball) HANYA untuk pejalan kaki (motor & mobil diblokir)
const blockedForVehicles = [
  'simpang gateball|gateball',
  'gateball|simpang gateball'
];

function isEdgeBlocked(u, v, mode) {
  if (mode === 'motor' || mode === 'mobil') {
    return blockedForVehicles.includes(`${u}|${v}`);
  }
  return false;
}

function haversine(a, b) {
  const R = 6371000;
  const rad = (deg) => (deg * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s)) * 10) / 10;
}

function getEdgePath(u, v) {
  return routePaths[`${u}|${v}`] || routePaths[`${v}|${u}`] || null;
}

function pathLength(coords) {
  let total = 0;
  for (let i = 0; i < coords.length - 1; i++) {
    total += haversine(
      { lat: coords[i][0], lon: coords[i][1] },
      { lat: coords[i + 1][0], lon: coords[i + 1][1] }
    );
  }
  return Math.round(total * 10) / 10;
}

const rawEdges = [
  ['gerbang depan mesjid', 'tengah'],
  ['tengah', 'ukm'],
  ['gedung baru', 'pintu pinggir'],
  ['ukm', 'pintu pinggir'],
  ['ukm', 'gedung abu'],
  ['pintu pinggir', 'gedung abu'],
  ['gedung abu', 'gedung ukm'],
  ['gedung ukm', 'pintu pinggir'],
  ['gedung ukm', 'simpul'],
  ['simpul', 'gedung biru'],
  ['gedung baru', 'simpul'],
  ['gedung biru', 'depan gedung biru'],
  ['depan gedung biru', 'biru gerbang'],
  ['depan gedung biru', 'tiga'],
  ['gedung ukm', 'tiga'],
  ['tiga', 'gateball'],
  ['gateball', 'simpang gateball'],        // Gerbang gateball (ditutup untuk motor & mobil)
  ['simpang gateball', 'biru gerbang'],    // Jalur luar untuk motor/mobil memutar ke biru gerbang
  ['gusgas', 'pondok gusgas'],
  ['kos elvan', 'simpang lia'],
  ['kos lia sari', 'simpang lia'],
  ['simpang lia', 'simpang gateball'],
  ['kost mulya', 'simpang gateball'],
  ['pondok gusgas', 'gerbang depan mesjid'],
  ['biru gerbang', 'gerbang depan mesjid']
];

const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
const edges = rawEdges.map(([u, v]) => {
  const poly = getEdgePath(u, v);
  return {
    u,
    v,
    poly,
    w: poly ? pathLength(poly) : haversine(byId[u], byId[v])
  };
});

const adj = {};
nodes.forEach((n) => (adj[n.id] = []));
edges.forEach(({ u, v, w }) => {
  adj[u].push({ to: v, w });
  adj[v].push({ to: u, w });
});

const startSelect = document.getElementById('startSelect');
const endSelect = document.getElementById('endSelect');
const modeSelect = document.getElementById('modeSelect');
const resultBox = document.getElementById('result');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

nodes.forEach((n) => {
  startSelect.add(new Option(n.id, n.id));
  endSelect.add(new Option(n.id, n.id));
});
startSelect.value = 'kos elvan';
endSelect.value = 'gedung abu';

let activeEdges = [];
let activeNodes = [];
let screenPos = {};
let clickStep = 0;

function resize() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * window.devicePixelRatio;
  canvas.height = rect.height * window.devicePixelRatio;
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  draw();
}

function draw() {
  const w = canvas.getBoundingClientRect().width;
  const h = canvas.getBoundingClientRect().height;
  ctx.clearRect(0, 0, w, h);

  const lats = nodes.map((n) => n.lat);
  const lons = nodes.map((n) => n.lon);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats);
  const minLon = Math.min(...lons), maxLon = Math.max(...lons);

  const padLeft = 42;
  const padRight = 56;
  const padTop = 36;
  const padBottom = 42;

  const toScreen = (lat, lon) => ({
    x: padLeft + ((lon - minLon) / (maxLon - minLon)) * (w - padLeft - padRight),
    y: h - padBottom - ((lat - minLat) / (maxLat - minLat)) * (h - padTop - padBottom)
  });

  nodes.forEach((n) => {
    screenPos[n.id] = toScreen(n.lat, n.lon);
  });

  // Garis (edges) mengikuti belokan polyline asli KML
  edges.forEach(({ u, v, w: dist, poly }) => {
    const highlighted = activeEdges.some(
      (e) => (e[0] === u && e[1] === v) || (e[0] === v && e[1] === u)
    );
    ctx.beginPath();
    if (poly && poly.length > 1) {
      const p0 = toScreen(poly[0][0], poly[0][1]);
      ctx.moveTo(p0.x, p0.y);
      for (let i = 1; i < poly.length; i++) {
        const pi = toScreen(poly[i][0], poly[i][1]);
        ctx.lineTo(pi.x, pi.y);
      }
    } else {
      ctx.moveTo(screenPos[u].x, screenPos[u].y);
      ctx.lineTo(screenPos[v].x, screenPos[v].y);
    }
    ctx.strokeStyle = highlighted ? '#c2410c' : '#a3a39e';
    ctx.lineWidth = highlighted ? 3 : 1.25;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Posisi angka jarak di tengah jalur/polyline
    let mx, my;
    if (poly && poly.length > 1) {
      const mid = poly[Math.floor(poly.length / 2)];
      const pm = toScreen(mid[0], mid[1]);
      mx = pm.x;
      my = pm.y;
    } else {
      mx = (screenPos[u].x + screenPos[v].x) / 2;
      my = (screenPos[u].y + screenPos[v].y) / 2;
    }

    const pxLen = Math.hypot(
      screenPos[u].x - screenPos[v].x,
      screenPos[u].y - screenPos[v].y
    );
    if (pxLen >= 34 || highlighted) {
      ctx.font = highlighted ? '600 10px ui-monospace, monospace' : '9.5px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = highlighted ? '#9a3412' : '#737373';
      ctx.fillText(Math.round(dist) + 'm', mx, my - 4);
    }
  });

  // Titik (nodes) & label anti-tumpuk
  nodes.forEach((n) => {
    const { x, y } = screenPos[n.id];
    const isStart = n.id === startSelect.value;
    const isEnd = n.id === endSelect.value;
    const isActive = activeNodes.includes(n.id);

    ctx.beginPath();
    ctx.arc(x, y, isStart || isEnd ? 6.5 : 4.5, 0, Math.PI * 2);
    ctx.fillStyle = isStart
      ? '#15803d'
      : isEnd
      ? '#b91c1c'
      : isActive
      ? '#c2410c'
      : n.type === 'kos'
      ? '#1d4ed8'
      : '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#171717';
    ctx.lineWidth = 1.25;
    ctx.stroke();

    const [dx, dy, align] = labelOffset[n.id] || [8, 4, 'left'];
    ctx.font = isStart || isEnd ? '600 11px sans-serif' : '10.5px sans-serif';
    ctx.textAlign = align;
    ctx.fillStyle = '#171717';
    ctx.fillText(n.id, x + dx, y + dy);
  });
}

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const cx = e.clientX - rect.left;
  const cy = e.clientY - rect.top;
  let picked = null;
  let best = 24;

  nodes.forEach((n) => {
    const d = Math.hypot(cx - screenPos[n.id].x, cy - screenPos[n.id].y);
    if (d < best) {
      best = d;
      picked = n.id;
    }
  });

  if (picked) {
    if (clickStep % 2 === 0) startSelect.value = picked;
    else endSelect.value = picked;
    clickStep++;
    resetView();
  }
});

function resetView() {
  activeEdges = [];
  activeNodes = [];
  draw();
}

function setResult(html) {
  resultBox.innerHTML = html;
}

// Dijkstra dengan filter mode kendaraan
function dijkstraPair(start, end, mode = 'jalan') {
  const dist = {};
  const prev = {};
  const unvisited = new Set(nodes.map((n) => n.id));
  nodes.forEach((n) => (dist[n.id] = Infinity));
  dist[start] = 0;

  while (unvisited.size) {
    const u = [...unvisited].reduce((a, b) => (dist[a] < dist[b] ? a : b));
    if (u === end || dist[u] === Infinity) break;
    unvisited.delete(u);

    for (const { to, w } of adj[u]) {
      if (isEdgeBlocked(u, to, mode)) continue;
      if (dist[u] + w < dist[to]) {
        dist[to] = dist[u] + w;
        prev[to] = u;
      }
    }
  }

  if (dist[end] === Infinity) return null;

  const path = [];
  for (let cur = end; cur; cur = prev[cur]) path.unshift(cur);
  return { path, dist: dist[end] };
}

function runDijkstra() {
  const start = startSelect.value;
  const end = endSelect.value;
  const mode = modeSelect ? modeSelect.value : 'jalan';

  if (mode === 'jalan') {
    const res = dijkstraPair(start, end, 'jalan');
    if (!res) return setResult('Tidak ditemukan jalur antara kedua titik.');

    activeNodes = res.path;
    activeEdges = res.path.slice(0, -1).map((n, i) => [n, res.path[i + 1]]);
    draw();

    return setResult(
      `[DIJKSTRA - JALAN KAKI]\n${res.path.join(' -> ')}\n\n` +
      `Total jarak : ${res.dist.toFixed(1)} meter\n` +
      `Jumlah edge : ${res.path.length - 1}`
    );
  }

  const parkList = mode === 'motor' ? motorParkingNodes : carParkingNodes;
  const labelKendaraan = mode === 'motor' ? 'Motor' : 'Mobil';
  let best = null;

  for (const park of parkList) {
    const leg1 = dijkstraPair(start, park, mode);
    const leg2 = dijkstraPair(park, end, 'jalan');

    if (leg1 && leg2) {
      const totalDist = leg1.dist + leg2.dist;
      if (!best || totalDist < best.totalDist) {
        best = { park, leg1, leg2, totalDist };
      }
    }
  }

  if (!best) {
    return setResult(
      `[DIJKSTRA - ${labelKendaraan.toUpperCase()}]\n` +
      `Tidak ditemukan rute yang bisa dilewati ${labelKendaraan.toLowerCase()} menuju parkiran.\n` +
      `(Catatan: Gerbang gateball ditutup untuk kendaraan)`
    );
  }

  const fullPath = [...best.leg1.path, ...best.leg2.path.slice(1)];
  activeNodes = fullPath;
  activeEdges = fullPath.slice(0, -1).map((n, i) => [n, fullPath[i + 1]]);
  draw();

  const infoParkir = mode === 'motor'
    ? 'Info: Gerbang gateball (simpang gateball <-> gateball) ditutup untuk motor & mobil. Untuk parkir motor di dalam gateball, motor wajib memutar lewat biru gerbang.\n\n'
    : 'Info: Gerbang gateball ditutup untuk mobil. Parkiran mobil hanya di depan gedung biru.\n\n';

  setResult(
    `[DIJKSTRA - NAIK ${labelKendaraan.toUpperCase()}]\n` +
    `Parkiran dipilih : ${best.park}\n` +
    infoParkir +
    `1. ${labelKendaraan} (Asal -> Parkiran):\n${best.leg1.path.join(' -> ')} (${best.leg1.dist.toFixed(1)} m)\n\n` +
    `2. Jalan kaki (Parkiran -> Tujuan):\n${best.leg2.path.join(' -> ')} (${best.leg2.dist.toFixed(1)} m)\n\n` +
    `Total jarak : ${best.totalDist.toFixed(1)} meter\n` +
    `Jumlah edge : ${fullPath.length - 1}`
  );
}

function runMST() {
  const parent = {};
  nodes.forEach((n) => (parent[n.id] = n.id));
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const sorted = [...edges].sort((a, b) => a.w - b.w);
  const mst = [];
  let total = 0;

  for (const e of sorted) {
    const ru = find(e.u), rv = find(e.v);
    if (ru !== rv) {
      parent[ru] = rv;
      mst.push([e.u, e.v]);
      total += e.w;
    }
  }

  activeEdges = mst;
  activeNodes = nodes.map((n) => n.id);
  draw();

  setResult(
    `[MST - KRUSKAL]\n${mst.map((e) => `- ${e[0]} -- ${e[1]}`).join('\n')}\n\nTotal bobot: ${total.toFixed(1)} meter`
  );
}

function runBFS() {
  const start = startSelect.value;
  const visited = new Set([start]);
  const q = [start];
  const order = [];
  const tree = [];

  while (q.length) {
    const u = q.shift();
    order.push(u);
    for (const { to } of adj[u]) {
      if (!visited.has(to)) {
        visited.add(to);
        q.push(to);
        tree.push([u, to]);
      }
    }
  }

  activeNodes = order;
  activeEdges = tree;
  draw();
  setResult(`[BFS dari ${start}]\n${order.join(' -> ')}\n\nTerkunjungi: ${order.length}/${nodes.length}`);
}

function runDFS() {
  const start = startSelect.value;
  const visited = new Set();
  const order = [];
  const tree = [];

  function dfs(u) {
    visited.add(u);
    order.push(u);
    for (const { to } of adj[u]) {
      if (!visited.has(to)) {
        tree.push([u, to]);
        dfs(to);
      }
    }
  }

  dfs(start);
  activeNodes = order;
  activeEdges = tree;
  draw();
  setResult(`[DFS dari ${start}]\n${order.join(' -> ')}\n\nTerkunjungi: ${order.length}/${nodes.length}`);
}

function checkEuler() {
  let odd = 0;
  const rows = nodes.map((n) => {
    const d = adj[n.id].length;
    if (d % 2 !== 0) odd++;
    return `${n.id.padEnd(20)} : ${d}`;
  });
  const conclusion =
    odd === 0
      ? 'Sirkuit Euler (semua derajat genap)'
      : odd === 2
      ? 'Lintasan Euler (2 titik ganjil)'
      : `Bukan graph Euler (${odd} titik ganjil)`;
  setResult(`[DERAJAT & EULER]\n${conclusion}\n\n${rows.join('\n')}`);
}

function showMatrix() {
  let html = '[MATRIKS KETETANGGAAN - METER]<table><tr><th></th>';
  nodes.forEach((_, i) => (html += `<th>${i + 1}</th>`));
  html += '</tr>';
  nodes.forEach((u, i) => {
    html += `<tr><th>${i + 1}</th>`;
    nodes.forEach((v) => {
      const e = adj[u.id].find((x) => x.to === v.id);
      html += `<td>${e ? Math.round(e.w) : 0}</td>`;
    });
    html += '</tr>';
  });
  html += '</table>';
  setResult(html);
}

startSelect.addEventListener('change', resetView);
endSelect.addEventListener('change', resetView);
if (modeSelect) modeSelect.addEventListener('change', resetView);
window.addEventListener('resize', resize);
resize();
