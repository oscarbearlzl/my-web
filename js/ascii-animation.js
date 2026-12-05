/* =========================================================
   015-ascii-animation · 首页 BEAR 字符点阵
   5×7 点阵字形，每个「点」由 3×2 个字符块组成。
   带呼吸、扫描、指针扰动与入场擦除。
   ========================================================= */

(function () {
  "use strict";

  var canvas = document.getElementById("ascii-bear");
  if (!canvas) return;

  var ctx = canvas.getContext("2d");
  var wrap = canvas.parentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 5×7 点阵字形 */
  var GLYPHS = {
    B: [
      "11110",
      "10001",
      "10001",
      "11110",
      "10001",
      "10001",
      "11110"
    ],
    E: [
      "11111",
      "10000",
      "10000",
      "11110",
      "10000",
      "10000",
      "11111"
    ],
    A: [
      "01110",
      "10001",
      "10001",
      "11111",
      "10001",
      "10001",
      "10001"
    ],
    R: [
      "11110",
      "10001",
      "10001",
      "11110",
      "10100",
      "10010",
      "10001"
    ]
  };

  var WORD = ["B", "E", "A", "R"];
  var DOT_W = 3;      // 每个点占 3 列字符
  var DOT_H = 2;      // 每个点占 2 行字符
  var DOT_GAP_X = 1;  // 点与点之间空 1 列
  var DOT_GAP_Y = 1;  // 点与点之间空 1 行
  var LETTER_GAP = 3; // 字母之间空 3 列
  var MARGIN_X = 3;
  var MARGIN_Y = 1;

  var LETTER_COLS = 5 * (DOT_W + DOT_GAP_X) - DOT_GAP_X; // 19
  var LETTER_ROWS = 7 * (DOT_H + DOT_GAP_Y) - DOT_GAP_Y; // 20
  var STEP_X = LETTER_COLS + LETTER_GAP;                 // 22

  var COLS = MARGIN_X * 2 + STEP_X * (WORD.length - 1) + LETTER_COLS; // 91
  var ROWS = MARGIN_Y * 2 + LETTER_ROWS;                              // 22
  var ASPECT = COLS / (ROWS * 1.5);

  var COLORS = [
    "rgba(190, 196, 192, 0.10)",
    "rgba(192, 198, 194, 0.16)",
    "rgba(196, 202, 198, 0.24)",
    "rgba(202, 208, 204, 0.33)",
    "rgba(210, 216, 212, 0.44)",
    "rgba(222, 228, 224, 0.56)",
    "rgba(238, 244, 240, 0.72)"
  ];
  var GLITCH = "01<>[]{}/\\|+*#%$&";

  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var cw = 0, ch = 0, W = 0, H = 0;

  /* 生成点阵上的每一个点 */
  var dots = [];
  (function buildDots() {
    for (var li = 0; li < WORD.length; li++) {
      var glyph = GLYPHS[WORD[li]];
      for (var ry = 0; ry < 7; ry++) {
        for (var rx = 0; rx < 5; rx++) {
          if (glyph[ry].charAt(rx) !== "1") continue;
          dots.push({
            x: MARGIN_X + li * STEP_X + rx * (DOT_W + DOT_GAP_X),
            y: MARGIN_Y + ry * (DOT_H + DOT_GAP_Y)
          });
        }
      }
    }
  })();

  var start = performance.now();
  var pointer = { x: -9999, y: -9999, active: false };
  var lastDraw = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function build() {
    W = wrap.clientWidth || 900;
    cw = W / COLS;
    ch = cw * 1.5;
    H = ROWS * ch;

    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawDots(time, reveal) {
    ctx.clearRect(0, 0, W, H);
    ctx.font = "500 " + (ch * 1.12).toFixed(2) + 'px "Consolas", "Cascadia Mono", "Courier New", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    var t = time / 1000;
    var radius = Math.max(90, cw * 11);
    var r2 = radius * radius;
    var scanY = ((t * 90) % (H + 260)) - 130;
    var buckets = [[], [], [], [], [], [], []];
    var mintDots = [];
    var edge = reveal * (COLS + 24) - 12;

    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      if (d.x + DOT_W > edge) continue;

      var cx = (d.x + DOT_W / 2) * cw;
      var cy = (d.y + DOT_H / 2) * ch;
      var alpha = 0.9;
      var glitch = false;

      if (!reduceMotion) {
        alpha = 0.9 + 0.1 * Math.sin(t * 1.9 + d.x * 0.22 + d.y * 0.45);

        // 随机少量点变暗，像 LED 坏点
        var n = Math.sin(d.x * 12.9898 + d.y * 78.233) * 43758.5453;
        n = n - Math.floor(n);
        if (n > 0.985) alpha *= 0.5;

        if (Math.abs(cy - scanY) < 90) {
          alpha += 0.12 * (1 - Math.abs(cy - scanY) / 90);
        }

        if (pointer.active) {
          var dx = cx - pointer.x;
          var dy = cy - pointer.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < r2) {
            var f = 1 - Math.sqrt(d2) / radius;
            alpha = Math.min(1, alpha + f * 0.5);
            glitch = f > 0.18;
          }
        }
      }

      alpha = clamp(alpha, 0, 1);
      var level = alpha > 0.96 ? 6 : alpha > 0.86 ? 5 : alpha > 0.7 ? 4 : alpha > 0.5 ? 3 : 2;
      var list = buckets[level];

      for (var yy = 0; yy < DOT_H; yy++) {
        for (var xx = 0; xx < DOT_W; xx++) {
          var glyph = "\u2588";
          var isGlitch = false;
          if (glitch && Math.random() < 0.16) {
            glyph = GLITCH.charAt((Math.random() * GLITCH.length) | 0);
            isGlitch = true;
          } else if (!reduceMotion && Math.random() < 0.006) {
            glyph = "\u2593";
          }
          var gx = (d.x + 0.66 + xx * 0.84) * cw;
          var gy = (d.y + 0.5 + yy) * ch;
          if (isGlitch) {
            mintDots.push([glyph, gx, gy, alpha]);
          } else {
            list.push(glyph, gx, gy);
          }
        }
      }
    }

    for (var b = 0; b < buckets.length; b++) {
      var arr = buckets[b];
      if (!arr.length) continue;
      ctx.fillStyle = COLORS[b];
      for (var k = 0; k < arr.length; k += 3) {
        ctx.fillText(arr[k], arr[k + 1], arr[k + 2]);
      }
    }

    if (mintDots.length) {
      for (var m = 0; m < mintDots.length; m++) {
        var item = mintDots[m];
        ctx.fillStyle = "rgba(178, 242, 187, " + (0.45 + item[3] * 0.5).toFixed(2) + ")";
        ctx.fillText(item[0], item[1], item[2]);
      }
    }
  }

  function draw(time) {
    requestAnimationFrame(draw);
    if (document.hidden) return;
    if (!reduceMotion && time - lastDraw < 31) return;
    lastDraw = time;

    var reveal = reduceMotion ? 1 : clamp((time - start) / 1500, 0, 1);
    drawDots(time, reveal);

    if (reduceMotion) return;

    // 扫描光带
    var t = time / 1000;
    var sy = ((t * 72) % (H + 180)) - 90;
    var grad = ctx.createLinearGradient(0, sy - 34, 0, sy + 34);
    grad.addColorStop(0, "rgba(255, 255, 255, 0)");
    grad.addColorStop(0.5, "rgba(255, 255, 255, 0.045)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, sy - 34, W, 68);

    // 指针 HUD 括角
    if (pointer.active) {
      var r = Math.max(22, cw * 2.2);
      ctx.strokeStyle = "rgba(178, 242, 187, 0.32)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pointer.x - r, pointer.y - r + 7);
      ctx.lineTo(pointer.x - r, pointer.y - r);
      ctx.lineTo(pointer.x - r + 7, pointer.y - r);
      ctx.moveTo(pointer.x + r - 7, pointer.y - r);
      ctx.lineTo(pointer.x + r, pointer.y - r);
      ctx.lineTo(pointer.x + r, pointer.y - r + 7);
      ctx.moveTo(pointer.x - r, pointer.y + r - 7);
      ctx.lineTo(pointer.x - r, pointer.y + r);
      ctx.lineTo(pointer.x - r + 7, pointer.y + r);
      ctx.moveTo(pointer.x + r - 7, pointer.y + r);
      ctx.lineTo(pointer.x + r, pointer.y + r);
      ctx.lineTo(pointer.x + r, pointer.y + r - 7);
      ctx.stroke();
    }
  }

  function onMove(e) {
    var rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = true;
  }

  function onLeave() {
    pointer.active = false;
    pointer.x = -9999;
    pointer.y = -9999;
  }

  canvas.addEventListener("pointermove", onMove, { passive: true });
  canvas.addEventListener("pointerdown", onMove, { passive: true });
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointercancel", onLeave);

  var resizeTimer = null;
  var ro = "ResizeObserver" in window
    ? new ResizeObserver(function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          build();
          if (reduceMotion) drawDots(performance.now(), 1);
        }, 150);
      })
    : null;
  if (ro) ro.observe(wrap);
  else window.addEventListener("resize", build);

  build();
  if (reduceMotion) {
    drawDots(performance.now(), 1);
  } else {
    requestAnimationFrame(draw);
  }
})();
