// The hero: gold coins with the cat's face rain down, pile up and can be pushed,
// grabbed and thrown. A small circle-physics loop, no library.
// app.js calls window.COINS.drop(n) to add more.
(() => {
  const hero = document.getElementById("hero");
  const canvas = document.getElementById("coins");
  const ctx = canvas.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const MAX = 110;

  let W = 0, H = 0, dpr = 1;
  let coins = [];
  let sprites = [];
  let running = false, visible = true, quiet = 0;
  const pointer = { x: -999, y: -999, vx: 0, vy: 0, on: false, grab: null };

  function resize() {
    const r = hero.getBoundingClientRect();
    W = r.width;
    H = r.height;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    wake();
  }

  /* ---------- sprites ---------- */
  function coinBase(x, S) {
    const c = S / 2;
    const g = x.createLinearGradient(0, 0, S, S);
    g.addColorStop(0, "#fff1a8");
    g.addColorStop(0.45, "#ffc531");
    g.addColorStop(1, "#d97a00");
    x.fillStyle = g;
    x.beginPath();
    x.arc(c, c, c - 1, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = "rgba(120, 60, 0, .55)";
    x.lineWidth = S * 0.02;
    x.beginPath();
    x.arc(c, c, c * 0.83, 0, Math.PI * 2);
    x.stroke();
  }
  function shine(x, S) {
    const c = S / 2;
    x.strokeStyle = "rgba(255, 255, 255, .7)";
    x.lineWidth = S * 0.035;
    x.lineCap = "round";
    x.beginPath();
    x.arc(c, c, c * 0.91, Math.PI * 1.08, Math.PI * 1.42);
    x.stroke();
  }
  function makeSprites(img) {
    const S = 192, c = S / 2;
    const cat = document.createElement("canvas");
    cat.width = cat.height = S;
    let x = cat.getContext("2d");
    coinBase(x, S);
    if (img) {
      x.save();
      x.beginPath();
      x.arc(c, c, c * 0.8, 0, Math.PI * 2);
      x.clip();
      x.drawImage(img, c * 0.2, c * 0.2, S * 0.8, S * 0.8);
      x.restore();
    }
    shine(x, S);

    const thumb = document.createElement("canvas");
    thumb.width = thumb.height = S;
    x = thumb.getContext("2d");
    coinBase(x, S);
    x.font = `${S * 0.5}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText("👍", c, c * 1.06);
    shine(x, S);
    sprites = [cat, cat, thumb];
  }

  /* ---------- coins ---------- */
  function add(x, y, vx = 0, vy = 0) {
    const small = W < 700;
    coins.push({
      x, y, vx, vy,
      r: small ? rand(17, 30) : rand(24, 46),
      a: rand(0, Math.PI * 2), va: rand(-0.1, 0.1),
      img: sprites[Math.floor(Math.random() * sprites.length)],
    });
    if (coins.length > MAX) coins.splice(0, coins.length - MAX);
  }
  function drop(n = 10) {
    for (let i = 0; i < n; i++) add(rand(40, W - 40), -rand(40, 500), rand(-2, 2), rand(0, 4));
    wake();
  }

  function step() {
    const G = 0.55;
    for (const c of coins) {
      if (c === pointer.grab) {
        c.vx = (pointer.x - c.x) * 0.35;
        c.vy = (pointer.y - c.y) * 0.35;
      } else {
        c.vy += G;
      }
      c.vx *= 0.995;
      c.x += c.vx;
      c.y += c.vy;
      c.a += c.va;

      // the pointer shoves coins out of its way
      if (pointer.on && c !== pointer.grab) {
        const dx = c.x - pointer.x, dy = c.y - pointer.y;
        const reach = c.r + 34, d = Math.hypot(dx, dy);
        if (d < reach && d > 0.01) {
          const push = (reach - d) / reach;
          c.vx += (dx / d) * push * 3 + pointer.vx * 0.12;
          c.vy += (dy / d) * push * 3 + pointer.vy * 0.12;
        }
      }
    }

    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < coins.length; i++) {
        const a = coins[i];
        for (let j = i + 1; j < coins.length; j++) {
          const b = coins[j];
          const dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r;
          if (Math.abs(dx) > min || Math.abs(dy) > min) continue;
          const d = Math.hypot(dx, dy) || 0.01;
          if (d >= min) continue;
          const nx = dx / d, ny = dy / d, over = (min - d) / 2;
          a.x -= nx * over; a.y -= ny * over;
          b.x += nx * over; b.y += ny * over;
          const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rel < 0) {
            const k = rel * 0.6; // equal mass, soft bounce
            a.vx += nx * k; a.vy += ny * k;
            b.vx -= nx * k; b.vy -= ny * k;
          }
        }
      }
      for (const c of coins) {
        if (c.x < c.r) { c.x = c.r; c.vx = Math.abs(c.vx) * 0.4; }
        if (c.x > W - c.r) { c.x = W - c.r; c.vx = -Math.abs(c.vx) * 0.4; }
        if (c.y > H - c.r) {
          c.y = H - c.r;
          if (c.vy > 0) c.vy *= -0.3;
          c.vx *= 0.96;
          c.va = c.va * 0.6 + (c.vx / c.r) * 0.4; // roll along the floor
        }
      }
    }
    for (const c of coins) c.va *= 0.985;
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (const c of coins) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.fillStyle = "rgba(11, 18, 32, .13)";
      ctx.beginPath();
      ctx.arc(3, 6, c.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(c.a);
      ctx.drawImage(c.img, -c.r, -c.r, c.r * 2, c.r * 2);
      ctx.restore();
    }
  }

  function loop() {
    if (!running) return;
    step();
    draw();
    pointer.vx *= 0.8;
    pointer.vy *= 0.8;
    let energy = 0;
    for (const c of coins) energy = Math.max(energy, Math.abs(c.vx) + Math.abs(c.vy));
    quiet = energy < 0.9 && !pointer.grab ? quiet + 1 : 0;
    if (quiet > 90 || !visible) running = false; // everything settled: stop until something moves
    else requestAnimationFrame(loop);
  }
  function wake() {
    quiet = 0;
    if (running || !visible || !sprites.length) return;
    running = true;
    requestAnimationFrame(loop);
  }

  /* ---------- pointer ---------- */
  const local = (e) => {
    const r = hero.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  hero.addEventListener("pointermove", (e) => {
    const [x, y] = local(e);
    pointer.vx = x - pointer.x;
    pointer.vy = y - pointer.y;
    pointer.x = x;
    pointer.y = y;
    pointer.on = true;
    wake();
  });
  hero.addEventListener("pointerleave", () => (pointer.on = false));
  hero.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.target.closest("a, button")) return;
    const [x, y] = local(e);
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i];
      if (Math.hypot(c.x - x, c.y - y) < c.r) {
        pointer.grab = c;
        hero.classList.add("grabbing");
        e.preventDefault();
        wake();
        break;
      }
    }
  });
  addEventListener("pointerup", () => {
    pointer.grab = null;
    hero.classList.remove("grabbing");
  });

  /* ---------- start ---------- */
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) wake();
  }).observe(hero);
  addEventListener("resize", resize);

  function start(img) {
    makeSprites(img);
    resize();
    const n = Math.round(Math.max(14, Math.min(38, W / 38)));
    for (let i = 0; i < n; i++) add(rand(40, W - 40), -rand(60, H * 1.6), rand(-2, 2), 0);
    if (calm) {
      for (let i = 0; i < 900; i++) step(); // settle instantly, no animation
      draw();
    } else {
      wake();
    }
  }
  const img = new Image();
  img.onload = () => start(img);
  img.onerror = () => start(null);
  img.src = window.SITE.pfp;

  window.COINS = { drop: (n) => !calm && drop(n) };
})();
