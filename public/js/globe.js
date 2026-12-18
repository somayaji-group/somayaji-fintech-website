// Animated globe in the "Let's build the institution of the future" panel on the home page,
// drawn like the logo: yellow cap on top (north), golden crescent underneath (south), and six
// red rings with white-centred connector dots. The yellow parts stay fixed; the red rings are
// circles of latitude on a tilted globe and neighbouring rings turn in opposite directions.
// Visitors who prefer reduced motion see the same drawing standing still. Without JavaScript the
// still picture (globe.png) is shown. No tracking, no external requests.
(function () {
  var box = document.querySelector('.cta-globe');
  if (!box || !document.createElement('canvas').getContext) return;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Geometry measured from globe.png (363 x 353 pixels).
  var W = 363, H = 353, CX = 181, CY = 178, R = 181;
  var TILT = 32.5 * Math.PI / 180, ST = Math.sin(TILT), CT = Math.cos(TILT);
  var RED = '#ff0000', YELLOW = '#ffb200', WHITE = '#ffffff';
  var D2R = Math.PI / 180;
  var HALF = 3.0;          // half thickness of a ring, in degrees of latitude
  var NODE = 8.0, HOLE = 3.6; // connector dot radius and hole radius, in degrees on the globe
  var GAP = 5.5;           // gap between dashes, in degrees measured along the ring
  var PERIOD = 60;         // seconds per full turn
  // Rings from the top (next to the yellow pole) to the bottom; nodes = connector dots per ring.
  var RINGS = [
    { lat: 65.2, nodes: 3, phase: 25 },
    { lat: 48.0, nodes: 4, phase: 70 },
    { lat: 31.2, nodes: 5, phase: 10 },
    { lat: 14.2, nodes: 6, phase: 50 },
    { lat: -3.6, nodes: 6, phase: 20 },
    { lat: -21.0, nodes: 5, phase: 60 }
  ];

  // Small fixed pseudo-random generator, so the pattern is the same on every visit.
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  // Build each ring: connector dots spread around it, dashes between them.
  RINGS.forEach(function (ring) {
    var c = Math.cos(ring.lat * D2R);
    var nodeHalf = NODE / c, gap = GAP / c;
    ring.dots = []; ring.dashes = [];
    for (var i = 0; i < ring.nodes; i++) {
      ring.dots.push(ring.phase + 360 * i / ring.nodes + (rnd() - 0.5) * 24);
    }
    for (var j = 0; j < ring.dots.length; j++) {
      var a = ring.dots[j], b = ring.dots[(j + 1) % ring.dots.length];
      if (b <= a) b += 360;
      var start = a + nodeHalf * 0.7 + (rnd() < 0.4 ? gap + nodeHalf * 0.3 : 0);
      var end = b - nodeHalf * 0.7 - (rnd() < 0.4 ? gap + nodeHalf * 0.3 : 0);
      var span = end - start;
      var pieces = Math.max(1, Math.round(span / (24 + rnd() * 26)));
      var cuts = [start];
      for (var p = 1; p < pieces; p++) cuts.push(start + span * (p + (rnd() - 0.5) * 0.5) / pieces);
      cuts.push(end);
      for (var q = 0; q < cuts.length - 1; q++) {
        var s = cuts[q] + (q > 0 ? gap / 2 : 0), e = cuts[q + 1] - (q < cuts.length - 2 ? gap / 2 : 0);
        if (e - s > gap) ring.dashes.push([s, e]);
      }
    }
  });

  // Project a point on the globe (latitude, longitude in degrees) to the picture.
  // Points on the far side are pushed onto the outline so shapes slide neatly out of view.
  function proj(lat, lon) {
    var p = lat * D2R, l = lon * D2R, cp = Math.cos(p);
    return vec(cp * Math.sin(l), cp * Math.cos(l), Math.sin(p));
  }
  function vec(x, y, z) {
    var up = z * CT - y * ST, depth = y * CT + z * ST;
    if (depth < 0) { var n = Math.sqrt(x * x + up * up) || 1; x /= n; up /= n; }
    return [CX + R * x, CY - R * up];
  }
  function depth(lat, lon) {
    var p = lat * D2R, l = lon * D2R;
    return Math.cos(p) * Math.cos(l) * CT + Math.sin(p) * ST;
  }

  function dash(ctx, lat, a, b) {
    // split into the parts that face the viewer
    var step = 1.5, runs = [], cur = null;
    for (var x = a; x <= b + 1e-6; x += Math.min(step, Math.max(b - x, 1e-3))) {
      if (depth(lat, x) > -0.03) { if (!cur) { cur = [x, x]; runs.push(cur); } cur[1] = x; } else cur = null;
      if (x >= b) break;
    }
    runs.forEach(function (r) {
      var s = r[0], e = r[1], n = Math.max(2, Math.ceil((e - s) / step)), i, pt;
      ctx.beginPath();
      for (i = 0; i <= n; i++) { pt = proj(lat + HALF, s + (e - s) * i / n); i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1]); }
      for (i = n; i >= 0; i--) { pt = proj(lat - HALF, s + (e - s) * i / n); ctx.lineTo(pt[0], pt[1]); }
      ctx.closePath(); ctx.fill();
    });
  }

  function circleOnGlobe(ctx, lat, lon, radius) {
    var p = lat * D2R, l = lon * D2R, a = radius * D2R;
    var c = [Math.cos(p) * Math.sin(l), Math.cos(p) * Math.cos(l), Math.sin(p)];
    var e1 = [Math.cos(l), -Math.sin(l), 0];                                     // east
    var e2 = [-Math.sin(p) * Math.sin(l), -Math.sin(p) * Math.cos(l), Math.cos(p)]; // north
    ctx.beginPath();
    for (var i = 0; i <= 32; i++) {
      var b = i / 32 * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      var pt = vec(c[0] * ca + (e1[0] * cb + e2[0] * sb) * sa, c[1] * ca + (e1[1] * cb + e2[1] * sb) * sa, c[2] * ca + (e1[2] * cb + e2[2] * sb) * sa);
      i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1]);
    }
    ctx.closePath(); ctx.fill();
  }

  // Golden crescent under the globe (south), measured from the logo: the band inside one circle
  // and outside a second, higher one.
  function crescent(ctx) {
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 290, W, H - 290); ctx.clip();
    ctx.beginPath(); ctx.arc(180.7, 146, 207.1, 0, 2 * Math.PI); ctx.clip();
    ctx.beginPath(); ctx.rect(0, 200, W, H - 200); ctx.arc(180.8, 115.4, 231.2, 0, 2 * Math.PI);
    ctx.fillStyle = YELLOW; ctx.fill('evenodd');
    ctx.restore();
  }
  // Yellow cap on top (north pole).
  function cap(ctx) {
    ctx.beginPath(); ctx.ellipse(181, 25.5, 24.5, 12.8, 0, 0, 2 * Math.PI);
    ctx.fillStyle = YELLOW; ctx.fill();
  }

  function draw(ctx, turn) {
    ctx.clearRect(0, 0, W, H);
    crescent(ctx);
    ctx.save();
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, 2 * Math.PI); ctx.clip();
    ctx.fillStyle = RED;
    RINGS.forEach(function (ring, k) {
      var off = (k % 2 ? 1 : -1) * turn; // neighbouring rings turn in opposite directions
      ring.dashes.forEach(function (d) { dash(ctx, ring.lat, d[0] + off, d[1] + off); });
      ring.dots.forEach(function (x) { if (depth(ring.lat, x + off) > -0.12) circleOnGlobe(ctx, ring.lat, x + off, NODE); });
    });
    ctx.fillStyle = WHITE; // white centres in the connector dots, as in the logo
    RINGS.forEach(function (ring, k) {
      var off = (k % 2 ? 1 : -1) * turn;
      ring.dots.forEach(function (x) { if (depth(ring.lat, x + off) > -0.12) circleOnGlobe(ctx, ring.lat, x + off, HOLE); });
    });
    ctx.restore();
    cap(ctx);
  }

  // Replace the still picture with the drawing.
  var picture = box.querySelector('.globe-still');
  var canvas = document.createElement('canvas');
  canvas.className = 'globe-rings'; canvas.setAttribute('aria-hidden', 'true');
  var ctx = canvas.getContext('2d');
  box.appendChild(canvas);
  if (picture) picture.hidden = true;

  var scale = 1;
  function resize() {
    var w = box.clientWidth || W, dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(w * H / W * dpr);
    scale = canvas.width / W;
  }
  var running = false, startTime = null, last = 0;
  function frame(now) {
    if (!running) return;
    if (startTime === null) startTime = now - last;
    last = now - startTime;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    draw(ctx, (last / 1000) * 360 / PERIOD);
    requestAnimationFrame(frame);
  }
  function play() { if (!running) { running = true; startTime = null; requestAnimationFrame(frame); } }
  function pause() { running = false; }
  resize();
  ctx.setTransform(scale, 0, 0, scale, 0, 0); draw(ctx, 0);
  window.addEventListener('resize', function () { resize(); ctx.setTransform(scale, 0, 0, scale, 0, 0); draw(ctx, last / 1000 * 360 / PERIOD); });
  if (still) return; // reduced motion: keep the drawing standing still
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? play() : pause(); }); }).observe(box);
  } else play();
})();
