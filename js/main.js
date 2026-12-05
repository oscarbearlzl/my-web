/* =========================================================
   页面主逻辑：导航 / 转场 / 滚动进度 / 折叠面板
   ========================================================= */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.getElementById("site-header");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link[data-nav]"));
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var blindBusy = false;

  function headerHeight() {
    return header ? header.getBoundingClientRect().height : 64;
  }

  function targetY(hash) {
    if (!hash || hash === "#home") return 0;
    var el = document.querySelector(hash);
    if (!el) return null;
    var top = el.getBoundingClientRect().top + window.pageYOffset;
    return Math.max(0, Math.round(top - headerHeight() + 1));
  }

  function setActive(hash) {
    navLinks.forEach(function (link) {
      var on = link.getAttribute("href") === hash;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function commit(hash) {
    try {
      if (history.pushState) history.pushState(null, "", hash);
      else location.hash = hash;
    } catch (err) {
      location.hash = hash;
    }
  }

  function go(hash, push) {
    var y = targetY(hash);
    if (y === null) return;

    function apply() {
      window.scrollTo({ top: y, behavior: "auto" });
      if (push) commit(hash);
      setActive(hash === "#home" ? "" : hash);
    }

    if (reduceMotion || !window.WindowBlinds) {
      if (reduceMotion) {
        apply();
      } else {
        window.scrollTo({ top: y, behavior: "smooth" });
        if (push) commit(hash);
        setActive(hash === "#home" ? "" : hash);
      }
      return;
    }

    if (blindBusy || window.WindowBlinds.isBusy()) return;

    blindBusy = true;
    window.WindowBlinds.transitionTo(apply).then(function () {
      blindBusy = false;
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function (e) {
      var href = link.getAttribute("href");
      if (!href || href.charAt(0) !== "#") return;
      // 保留 Ctrl / Cmd / Shift / 中键的默认行为
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      go(href, true);
    });
  });

  // 浏览器前进 / 后退
  window.addEventListener("popstate", function () {
    var hash = location.hash || "#home";
    var y = targetY(hash);
    if (y === null) return;
    window.scrollTo({ top: y, behavior: "auto" });
    setActive(hash === "#home" ? "" : hash);
  });

  // 带 hash 打开页面
  window.addEventListener("load", function () {
    if (location.hash) {
      var y = targetY(location.hash);
      if (y !== null) {
        window.scrollTo({ top: y, behavior: "auto" });
        setActive(location.hash);
      }
    }
  });

  // 滚动时高亮当前板块
  if ("IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        if (entry.target.id === "home") setActive("");
        else setActive("#" + entry.target.id);
      });
    }, {
      rootMargin: "-42% 0px -52% 0px",
      threshold: 0
    });
    sections.forEach(function (section) { sectionObserver.observe(section); });
  }

  // 顶部滚动进度条
  var progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);

  var scrollQueued = false;
  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(function () {
      scrollQueued = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, window.pageYOffset / max) : 0;
      progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";

      if (header) header.classList.toggle("is-scrolled", window.pageYOffset > 8);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 深度好文：同时只展开一个
  var groups = Array.prototype.slice.call(document.querySelectorAll(".read-group"));
  var toggling = false;
  groups.forEach(function (group) {
    group.addEventListener("toggle", function () {
      if (toggling || !group.open) return;
      toggling = true;
      groups.forEach(function (other) {
        if (other !== group) other.open = false;
      });
      toggling = false;
    });
  });

  // HUD 时钟
  var clock = document.querySelector("[data-clock]");
  if (clock) {
    var pad = function (n) { return n < 10 ? "0" + n : String(n); };
    var updateClock = function () {
      var now = new Date();
      clock.textContent = pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds());
    };
    updateClock();
    setInterval(updateClock, 1000);
  }
})();
