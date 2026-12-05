/* =========================================================
   006-jump-animation · 内容进场「跳跃」动画
   滚动到板块时，内容块带回弹地向上跳入
   ========================================================= */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (!items.length) return;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-in"); });
    return;
  }

  // 同一父级里依次错开，形成波浪式进场
  var counters = new Map();
  items.forEach(function (el) {
    var parent = el.parentElement;
    var index = counters.get(parent) || 0;
    counters.set(parent, index + 1);
    el.style.setProperty("--d", Math.min(index * 70, 320) + "ms");
  });

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      observer.unobserve(entry.target);
    });
  }, {
    root: null,
    rootMargin: "0px 0px -10% 0px",
    threshold: 0.12
  });

  items.forEach(function (el) { observer.observe(el); });
})();
