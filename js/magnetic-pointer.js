/* =========================================================
   018-magnetic-pointer · 磁吸指针
   指针靠近导航项 / 链接卡片时，元素向指针方向轻微吸附
   ========================================================= */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var els = Array.prototype.slice.call(document.querySelectorAll("[data-magnetic]"));
  if (!els.length) return;

  var pointer = { x: -9999, y: -9999, active: false };
  var items = els.map(function (el) {
    return {
      el: el,
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      rect: el.getBoundingClientRect()
    };
  });

  /* ---- 018 原版效果：跟随指针的 HUD 括角，吸附到可交互元素 ---- */
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var hud = null;
  var hudTarget = null;

  if (finePointer && !reduceMotion) {
    hud = document.createElement("div");
    hud.className = "hud-cursor";
    hud.setAttribute("aria-hidden", "true");
    hud.innerHTML = "<i></i><i></i><i></i><i></i>";
    document.body.appendChild(hud);
  }

  function placeHud(x, y, w, h) {
    if (!hud) return;
    hud.style.width = w + "px";
    hud.style.height = h + "px";
    hud.style.transform = "translate3d(" + (x - w / 2) + "px," + (y - h / 2) + "px,0)";
  }

  function syncHudToTarget() {
    if (!hud || !hudTarget) return;
    var r = hudTarget.getBoundingClientRect();
    placeHud(r.left + r.width / 2, r.top + r.height / 2, r.width + 18, r.height + 18);
  }

  function refreshRects() {
    items.forEach(function (item) {
      item.rect = item.el.getBoundingClientRect();
    });
    syncHudToTarget();
  }

  function onPointerMove(e) {
    if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;

    if (hud) {
      hud.classList.add("is-on");
      if (!document.body.classList.contains("has-hud-cursor")) {
        document.body.classList.add("has-hud-cursor");
      }
      var target = e.target && e.target.closest ? e.target.closest("[data-magnetic]") : null;
      if (target !== hudTarget) {
        hudTarget = target;
        hud.classList.toggle("is-snap", !!target);
      }
      if (hudTarget) {
        syncHudToTarget();
      } else {
        placeHud(e.clientX, e.clientY, 30, 30);
      }
    }

    // 链接卡片的指针柔光位置
    var cards = document.querySelectorAll(".link-card");
    for (var i = 0; i < cards.length; i++) {
      var r = cards[i].getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        cards[i].style.setProperty("--mx", (e.clientX - r.left) + "px");
        cards[i].style.setProperty("--my", (e.clientY - r.top) + "px");
      }
    }
  }

  function onPointerLeave() {
    pointer.active = false;
    hudTarget = null;
    if (hud) {
      hud.classList.remove("is-on", "is-snap");
    }
  }

  function tick() {
    if (hud && hudTarget) syncHudToTarget();

    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var r = item.rect;
      var cx = r.left + r.width / 2;
      var cy = r.top + r.height / 2;
      var radius = Math.min(190, Math.max(110, r.width / 2 + 62));

      if (reduceMotion || !pointer.active) {
        item.tx = 0;
        item.ty = 0;
      } else {
        var dx = pointer.x - cx;
        var dy = pointer.y - cy;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < radius) {
          var pull = 1 - dist / radius;
          item.tx = Math.max(-18, Math.min(18, dx * 0.22)) * pull;
          item.ty = Math.max(-14, Math.min(14, dy * 0.3)) * pull;
        } else {
          item.tx = 0;
          item.ty = 0;
        }
      }

      item.x += (item.tx - item.x) * 0.16;
      item.y += (item.ty - item.y) * 0.16;

      if (Math.abs(item.x) < 0.05 && Math.abs(item.y) < 0.05) {
        if (item.el.style.transform) item.el.style.transform = "";
      } else {
        item.el.style.transform = "translate3d(" + item.x.toFixed(2) + "px," + item.y.toFixed(2) + "px,0)";
      }
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerMove, { passive: true });
  document.addEventListener("pointerleave", onPointerLeave);
  window.addEventListener("blur", onPointerLeave);
  window.addEventListener("scroll", refreshRects, { passive: true });
  window.addEventListener("resize", refreshRects);
  window.addEventListener("load", refreshRects);
  setInterval(refreshRects, 1200);

  requestAnimationFrame(tick);
})();
