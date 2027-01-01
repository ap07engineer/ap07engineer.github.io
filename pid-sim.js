// Ball-on-beam simulator for the PID balancer page. Distances in cm, time in seconds, angles in radians.
{
  const SET = 17, LENGTH = 24, SHOWN = 10;    // set point, beam length, seconds on the plot
  const DT = 1 / 50, SUBSTEPS = 4;            // the control loop runs at 50 Hz, like the real one
  const ROLL = 5 / 7 * 981;                   // a solid ball rolling without slipping
  const SCALE = 0.0032, D_TIME = 0.18;        // turn the gains into a beam angle that suits this model
  const MAX_TILT = 0.21, MAX_RATE = 2.5;      // servo limits
  const UNEVEN = 0.009;                       // a slightly uneven beam, which gives the integral term a job

  const $ = id => document.getElementById(id);
  const beam = $('sim-beam'), plot = $('sim-plot'), status = $('sim-status');
  const gains = { kp: $('kp'), ki: $('ki'), kd: $('kd') };
  const css = getComputedStyle(document.documentElement);
  const colour = name => css.getPropertyValue('--' + name).trim();
  let x, v, tilt, sum, t, lost, fall, trace, running = false, visible = true, last = 0, owed = 0;

  function drop(at) {
    x = at; v = tilt = sum = t = 0; lost = false; fall = 0; trace = [[0, x]];
  }

  function step() {
    if (lost) {                               // the beam goes flat and the ball drops away
      tilt *= 0.85; fall += 1; x += v * DT; t += DT;
      return;
    }
    const error = SET - x;
    sum = Math.abs(error) > 15 ? 0 : sum + error * DT;
    const want = SCALE * (+gains.kp.value * error + +gains.ki.value * sum - +gains.kd.value * D_TIME * v);
    const target = Math.max(-MAX_TILT, Math.min(MAX_TILT, want));
    tilt += Math.max(-MAX_RATE * DT, Math.min(MAX_RATE * DT, target - tilt));
    for (let i = 0; i < SUBSTEPS; i++) {
      v += ROLL * Math.sin(tilt - UNEVEN) * DT / SUBSTEPS;
      x += v * DT / SUBSTEPS;
    }
    t += DT;
    if (x < 0 || x > LENGTH) lost = true;
    else trace.push([t, x]);
    while (trace[0][0] < t - SHOWN) trace.shift();
  }

  function settled() {
    if (lost) return fall > 50;
    if (t < 3) return false;
    const recent = trace.filter(p => p[0] > t - 2).map(p => p[1]);
    return Math.max(...recent) - Math.min(...recent) < 0.05;
  }

  function fit(canvas) {                      // match the canvas to its size on the page
    const ratio = devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
    const c = canvas.getContext('2d');
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.clearRect(0, 0, w, h);
    c.font = '14px Archivo, Helvetica, Arial, sans-serif';
    return [c, w, h];
  }

  function line(c, points, stroke, width, dash = []) {
    c.beginPath(); points.forEach(p => c.lineTo(...p));
    c.strokeStyle = stroke; c.lineWidth = width; c.setLineDash(dash); c.stroke(); c.setLineDash([]);
  }

  function drawBeam() {
    const [c, w, h] = fit(beam);
    const cm = Math.min((w - 60) / LENGTH, 26), r = 13, midY = h * 0.5;
    c.save();
    c.translate(w / 2, midY);
    c.beginPath(); c.moveTo(0, 5); c.lineTo(-24, h - midY - 16); c.lineTo(24, h - midY - 16); c.closePath();
    c.fillStyle = colour('soft'); c.fill(); c.strokeStyle = colour('ink'); c.lineWidth = 1.5; c.stroke();
    line(c, [[-w / 2, h - midY - 16], [w / 2, h - midY - 16]], colour('rule'), 1);
    const at = d => (d - LENGTH / 2) * cm;
    c.rotate(tilt);                           // positive tilt lowers the right end, so the ball rolls away from the sensor
    c.fillStyle = '#fff'; c.strokeStyle = colour('ink');
    c.fillRect(at(0), 0, LENGTH * cm, 9); c.strokeRect(at(0), 0, LENGTH * cm, 9);
    c.fillStyle = colour('blue'); c.fillRect(at(0) - 9, -24, 9, 33);
    line(c, [[at(SET), -40], [at(SET), 16]], colour('blue'), 1.5, [5, 4]);
    c.fillStyle = colour('blue'); c.textAlign = 'center'; c.fillText('17 cm', at(SET), -48);
    c.textAlign = 'left'; c.fillText('Sensor', at(0) - 9, -34);
    if (!lost || fall < 50) {
      c.beginPath(); c.arc(at(x), -r + (lost ? fall * fall * 0.25 : 0), r, 0, 7);
      c.fillStyle = colour('hot'); c.fill(); c.strokeStyle = colour('ink'); c.lineWidth = 1.5; c.stroke();
    }
    c.restore();
  }

  function drawPlot() {
    const [c, w, h] = fit(plot);
    const left = 34, right = w - 8, top = 12, bottom = h - 30, start = Math.max(0, t - SHOWN);
    const X = s => left + (s - start) / SHOWN * (right - left), Y = d => bottom - d / LENGTH * (bottom - top);
    c.fillStyle = colour('quiet'); c.textAlign = 'right';
    for (const d of [0, 6, 12, 18, 24]) { line(c, [[left, Y(d)], [right, Y(d)]], colour('rule'), 1); c.fillText(d, left - 8, Y(d) + 5); }
    c.textAlign = 'center';
    for (let s = Math.ceil(start / 2) * 2; s <= start + SHOWN; s += 2) if (X(s) < right - 12) c.fillText(s + ' s', X(s), h - 8);
    line(c, [[left, Y(SET)], [right, Y(SET)]], colour('blue'), 1.5, [6, 4]);
    line(c, trace.map(p => [X(p[0]), Y(p[1])]), colour('hot'), 2.5);
  }

  function draw() {
    drawBeam(); drawPlot();
    status.textContent = lost ? 'Ball lost. The beam goes flat until it is dropped again.'
      : `Ball at ${x.toFixed(1)} cm, ${Math.abs(x - SET).toFixed(1)} cm off target`;
  }

  function frame(now) {
    if (!running) return;
    owed = Math.min(owed + (now - last) / 1000, 0.1); last = now;
    while (owed >= DT) { step(); owed -= DT; }
    draw();
    if (settled()) running = false; else if (visible) requestAnimationFrame(frame); else running = false;
  }

  function run() {
    if (running) return;
    running = true; last = performance.now(); owed = 0;
    requestAnimationFrame(frame);
  }

  function showGains() {
    for (const [id, input] of Object.entries(gains)) $(id + '-value').textContent = (+input.value).toFixed(1);
  }

  $('sim-drop').addEventListener('click', () => {
    let at;
    do at = 2 + Math.random() * 18; while (Math.abs(at - SET) < 4);
    drop(at); run();
  });
  $('sim-reset').addEventListener('click', () => {
    for (const input of Object.values(gains)) input.value = input.defaultValue;
    showGains(); if (!lost) run();
  });
  for (const input of Object.values(gains)) input.addEventListener('input', () => { showGains(); if (!lost) run(); });
  new IntersectionObserver(seen => {
    visible = seen[0].isIntersecting;
    if (visible && trace && !settled()) run();
  }).observe(beam);
  new ResizeObserver(draw).observe(beam);
  document.fonts.ready.then(draw);

  for (const input of Object.values(gains)) input.value = input.defaultValue;
  showGains(); drop(5);
  while (t < SHOWN - 0.01) step();            // open with one finished run on the plot
  draw();
}
