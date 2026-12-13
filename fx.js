// Visual effects only: wordmark letters, marquee, scroll reveal, 3D tilt, thumb bursts.
// Nothing here is needed for the site to work. app.js calls window.FX.burst(x, y).
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);

  /* wordmark: one element per letter so each line can slide up out of its mask */
  let n = 0;
  document.querySelectorAll(".wordmark .line").forEach((line) => {
    [...line.dataset.text].forEach((ch) => {
      const b = document.createElement("b");
      b.textContent = ch;
      b.setAttribute("aria-hidden", "true");
      b.style.setProperty("--i", n++);
      line.appendChild(b);
    });
  });

  /* marquee: the word list repeated so the loop is seamless */
  document.querySelectorAll(".track").forEach((track) => {
    const words = track.dataset.words.split("|");
    for (let k = 0; k < 4; k++) {
      words.forEach((w) => {
        const s = document.createElement("span");
        s.textContent = w;
        track.append(s, document.createElement("i"));
      });
    }
  });

  /* scroll reveal */
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    { rootMargin: "0px 0px -8% 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* 3D tilt: the hero photo follows the pointer, picture tiles tilt under it */
  if (!calm && matchMedia("(hover: hover)").matches) {
    const stage = document.getElementById("badge");
    document.getElementById("hero").addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / innerWidth;
      const dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      stage.style.setProperty("--ry", dx * 30 + "deg");
      stage.style.setProperty("--rx", -dy * 30 + "deg");
    });
    const grid = document.getElementById("grid");
    grid.addEventListener("pointermove", (e) => {
      const tile = e.target.closest(".tile");
      if (!tile) return;
      const r = tile.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      tile.style.setProperty("--ry", (px - 0.5) * 16 + "deg");
      tile.style.setProperty("--rx", (0.5 - py) * 16 + "deg");
      tile.style.setProperty("--gx", px * 100 + "%");
      tile.style.setProperty("--gy", py * 100 + "%");
    });
    grid.addEventListener("pointerout", (e) => {
      const tile = e.target.closest(".tile");
      if (tile && !tile.contains(e.relatedTarget)) {
        tile.style.removeProperty("--rx");
        tile.style.removeProperty("--ry");
      }
    });
  }

  /* thumb burst: a fountain of 👍 and gold sparks from a point */
  const canvas = document.getElementById("fx");
  const ctx = canvas.getContext("2d");
  let parts = [], running = false, dpr = 1;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
  }
  resize();
  addEventListener("resize", resize);

  const thumb = document.createElement("canvas");
  thumb.width = thumb.height = 96;
  const tx = thumb.getContext("2d");
  tx.font = '72px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
  tx.textAlign = "center";
  tx.textBaseline = "middle";
  tx.fillText("👍", 48, 52);
  const sparks = ["#ffc531", "#ffffff", "#ffe07a", "#7ad1ff"];

  function frame() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => p.life > 0 && p.y < innerHeight + 80);
    for (const p of parts) {
      p.vy += 0.42;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.spin;
      p.life -= 1;
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life / 22);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.color) {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 5, p.size, p.size / 2.5);
      } else {
        ctx.drawImage(thumb, -p.size / 2, -p.size / 2, p.size, p.size);
      }
      ctx.restore();
    }
    if (parts.length) requestAnimationFrame(frame);
    else running = false;
  }

  window.FX = {
    burst(x, y, count = 18) {
      if (calm) return;
      for (let i = 0; i < count; i++) {
        const a = rand(-Math.PI * 0.95, -Math.PI * 0.05);
        const v = rand(6, 19);
        const spark = i % 3 !== 0;
        parts.push({
          x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          rot: rand(-1, 1), spin: rand(-0.25, 0.25),
          size: spark ? rand(7, 15) : rand(30, 58),
          life: rand(60, 110),
          color: spark ? sparks[Math.floor(Math.random() * sparks.length)] : null,
        });
      }
      if (parts.length > 500) parts.splice(0, parts.length - 500);
      if (!running) {
        running = true;
        requestAnimationFrame(frame);
      }
    },
  };
})();
