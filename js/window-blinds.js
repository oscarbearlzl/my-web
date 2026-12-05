/* =========================================================
   020-window-blinds · 板块切换百叶窗转场
   全屏竖条依次落下遮住页面 → 滚动到目标 → 反向收起
   ========================================================= */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var COUNT = 9;

  var overlay = document.createElement("div");
  overlay.className = "blinds";
  overlay.setAttribute("aria-hidden", "true");

  var blinds = [];
  for (var i = 0; i < COUNT; i++) {
    var blind = document.createElement("span");
    blind.className = "blind";
    blind.style.setProperty("--i", i);
    overlay.appendChild(blind);
    blinds.push(blind);
  }
  document.body.appendChild(overlay);

  var busy = false;
  var activeAnimations = [];

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function animateBlind(blind, from, to, duration, delay, origin) {
    blind.style.transformOrigin = origin;
    var anim = blind.animate(
      [{ transform: "rotateX(" + from + "deg)" }, { transform: "rotateX(" + to + "deg)" }],
      {
        duration: duration,
        delay: delay,
        easing: "cubic-bezier(0.65, 0, 0.35, 1)",
        fill: "both"
      }
    );
    activeAnimations.push(anim);
    return anim.finished;
  }

  function cover() {
    return Promise.all(blinds.map(function (blind, i) {
      return animateBlind(blind, 90, 0, 470, i * 28, "50% 0%");
    }));
  }

  function uncover() {
    return Promise.all(blinds.map(function (blind, i) {
      return animateBlind(blind, 0, -90, 560, (COUNT - 1 - i) * 28, "50% 0%");
    }));
  }

  function resetAnimations() {
    activeAnimations.forEach(function (anim) {
      try { anim.cancel(); } catch (err) { /* 忽略 */ }
    });
    activeAnimations = [];
    blinds.forEach(function (blind) {
      blind.style.transformOrigin = "";
    });
  }

  /**
   * 播放一次转场。onCovered 在页面被完全遮住时执行（用于滚动）。
   * @param {Function} onCovered
   * @returns {Promise<void>}
   */
  function transitionTo(onCovered) {
    if (busy) return Promise.resolve();
    if (reduceMotion) {
      if (typeof onCovered === "function") onCovered();
      return Promise.resolve();
    }

    busy = true;
    overlay.classList.add("is-on");

    return cover()
      .then(function () {
        if (typeof onCovered === "function") onCovered();
        // 让遮罩稳定一帧，避免滚动与收起同时发生
        return wait(60);
      })
      .then(uncover)
      .then(function () {
        overlay.classList.remove("is-on");
      })
      .catch(function () {
        overlay.classList.remove("is-on");
        if (typeof onCovered === "function") onCovered();
      })
      .then(function () {
        resetAnimations();
        busy = false;
      });
  }

  window.WindowBlinds = {
    transitionTo: transitionTo,
    isBusy: function () { return busy; }
  };
})();
