/* =========================================================
   012-hexagons-matrix · 六边形矩阵背景
   深色六边形网格 + 指针磁场 + 扫描带 + 随机数据脉冲
   ========================================================= */

(function () {
  "use strict";

  var canvas = document.getElementById("hex-bg");
  if (!canvas) return;

  var ctx = canvas.getContext("2d");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  var W = 0, H = 0, R = 34;
  var cells = [];
  var base = document.createElement("canvas");
  var bctx = base.getContext("2d");
  var pointer = { x: -9999, y: -9999 };
  var drops = [];
  var lastDrop = 0;
  var lastFrame = 0;

  function hexPath(g, x, y, r) {
    g.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = (Math.PI / 180) * (60 * i - 30);
      var px = x + r * Math.cos(a);
      var py = y + r * Math.sin(a);
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
  }

  function drawBase() {
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bctx.clearRect(0, 0, W, H);
    bctx.lineWidth = 1;

    var baseAlpha = W < 700 ? 0.024 : 0.042;

    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      hexPath(bctx, c.x, c.y, R);
      bctx.strokeStyle = "rgba(255, 255, 255, " + baseAlpha + ")";
      bctx.stroke();

      // 少量更亮的格子，打破均匀感
      if ((c.gx * 7 + c.gy * 13) % 97 === 0) {
        bctx.fillStyle = "rgba(255, 255, 255, " + (baseAlpha * 0.9) + ")";
        bctx.fill();
      }
    }
  }

  function build() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    base.width = canvas.width;
    base.height = canvas.height;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    R = W < 700 ? 24 : 34;
    var dx = Math.sqrt(3) * R;
    var dy = 1.5 * R;

    cells = [];
    var row = 0;
    for (var y = -dy; y < H + dy; y += dy, row++) {
      var offset = row % 2 ? dx / 2 : 0;
      var col = 0;
      for (var x = -dx; x < W + dx; x += dx, col++) {
        cells.push({ x: x + offset, y: y, gx: col, gy: row });
      }
    }

    drawBase();
    if (reduceMotion) {
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(base, 0, 0, W, H);
    }
  }

  function spawnDrop(time) {
    if (!cells.length) return;
    var cell = cells[(Math.random() * cells.length) | 0];
    var chars = "01<>[]{}/\\|+*#";
    drops.push({
      cell: cell,
      born: time,
      life: 1600 + Math.random() * 1400,
      char: chars.charAt((Math.random() * chars.length) | 0)
    });
    if (drops.length > 26) drops.shift();
  }

  function render(time) {
    requestAnimationFrame(render);
    if (document.hidden) return;
    if (!reduceMotion && time - lastFrame < 26) return;
    lastFrame = time;

    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(base, 0, 0, W, H);

    if (reduceMotion) return;

    var t = time / 1000;

    if (time - lastDrop > 150) {
      lastDrop = time;
      spawnDrop(time);
      if (Math.random() < 0.45) spawnDrop(time);
    }

    var scanY = ((t * 95) % (H + 560)) - 280;

    // 指针附近
    var pr = 175;
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      var glow = 0;

      if (pointer.x > -9999) {
        var ddx = c.x - pointer.x;
        var ddy = c.y - pointer.y;
        var d2 = ddx * ddx + ddy * ddy;
        if (d2 < pr * pr) {
          var d = Math.sqrt(d2);
          glow += 0.32 * (1 - d / pr);
        }
      }

      if (Math.abs(c.y - scanY) < 80) {
        glow += 0.11 * (1 - Math.abs(c.y - scanY) / 80);
      }

      for (var j = 0; j < drops.length; j++) {
        var drop = drops[j];
        if (drop.cell === c) {
          var age = (time - drop.born) / drop.life;
          if (age >= 1) { drops.splice(j, 1); j--; continue; }
          glow += 0.55 * (1 - age);
          break;
        }
      }

      if (glow <= 0.015) continue;

      hexPath(ctx, c.x, c.y, R);
      ctx.fillStyle = "rgba(178, 242, 187, " + (glow * 0.3).toFixed(3) + ")";
      ctx.fill();
      ctx.strokeStyle = "rgba(178, 242, 187, " + Math.min(0.5, 0.05 + glow).toFixed(3) + ")";
      ctx.stroke();
    }

    // 脉冲点上的字符
    for (var k = 0; k < drops.length; k++) {
      var dr = drops[k];
      var a = 1 - (time - dr.born) / dr.life;
      if (a <= 0) continue;
      ctx.fillStyle = "rgba(178, 242, 187, " + (a * 0.32).toFixed(3) + ")";
      ctx.font = "10px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(dr.char, dr.cell.x, dr.cell.y);
    }

    // 指针处的小准星
    if (pointer.x > -9999) {
      ctx.strokeStyle = "rgba(178, 242, 187, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pointer.x - 5, pointer.y);
      ctx.lineTo(pointer.x + 5, pointer.y);
      ctx.moveTo(pointer.x, pointer.y - 5);
      ctx.lineTo(pointer.x, pointer.y + 5);
      ctx.stroke();
    }
  }

  window.addEventListener("pointermove", function (e) {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  }, { passive: true });

  window.addEventListener("pointerleave", function () {
    pointer.x = -9999;
    pointer.y = -9999;
  });

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      build();
      if (reduceMotion) {
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(base, 0, 0, W, H);
      }
    }, 180);
  });

  build();
  if (!reduceMotion) requestAnimationFrame(render);
})();
