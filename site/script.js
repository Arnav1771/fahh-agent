/* fahh-agent landing page. No dependencies. */
(function () {
  "use strict";
  var root = document.documentElement;
  var KEY = "fahh-agent-theme";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* theme */
  var themeBtn = document.getElementById("theme");
  var dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)");
  function isDark() {
    var t = root.getAttribute("data-theme");
    if (t) return t === "dark";
    return !!(dark && dark.matches);
  }
  function syncTheme() {
    if (themeBtn) themeBtn.setAttribute("aria-pressed", isDark() ? "true" : "false");
  }
  syncTheme();
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      syncTheme();
      var meta = document.querySelectorAll('meta[name="theme-color"]');
      for (var i = 0; i < meta.length; i++) meta[i].removeAttribute("media");
      if (meta[0]) meta[0].setAttribute("content", next === "dark" ? "#0C1330" : "#EEE8D8");
    });
  }
  if (dark && dark.addEventListener) dark.addEventListener("change", syncTheme);

  /* copy buttons */
  var timers = new WeakMap();
  function flash(btn, text) {
    var prev = btn.getAttribute("data-label") || btn.textContent;
    btn.setAttribute("data-label", prev);
    btn.textContent = text;
    btn.classList.add("done");
    clearTimeout(timers.get(btn));
    timers.set(btn, setTimeout(function () {
      btn.textContent = prev;
      btn.classList.remove("done");
    }, 1600));
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }
  Array.prototype.forEach.call(document.querySelectorAll("button.copy"), function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      if (!text) return;
      function done(ok) { flash(btn, ok ? "copied" : "select it"); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else {
        done(fallbackCopy(text));
      }
    });
  });

  /* the terminal session */
  var screen = document.getElementById("screen");
  if (!screen) return;
  var lines = Array.prototype.slice.call(screen.querySelectorAll(".l"));
  var note = document.getElementById("note");
  var defaultNote = note ? note.textContent : "";
  var cursor = document.createElement("span");
  cursor.className = "cur";
  cursor.setAttribute("aria-hidden", "true");
  var run = 0;

  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  /* {{x}} marks a placeholder; while typing, an unclosed one is shown as it grows. */
  function render(raw) {
    return esc(raw).replace(/\{\{([\s\S]*?)(\}\}|$)/g, function (m, inner, close) {
      return '<span class="ph">&lt;' + inner + (close ? "&gt;" : "") + "</span>";
    });
  }
  function sleep(ms) {
    return new Promise(function (r) { setTimeout(r, ms); });
  }
  function toEnd() {
    screen.scrollTop = screen.scrollHeight;
  }
  function showAll() {
    run++;
    lines.forEach(function (l) {
      l.classList.add("on");
      var ty = l.querySelector(".ty");
      if (ty) ty.innerHTML = render(ty.getAttribute("data-t"));
    });
    if (cursor.parentNode) cursor.parentNode.removeChild(cursor);
    if (note) note.textContent = defaultNote;
    var last = lines[lines.length - 1];
    if (last) last.appendChild(cursor);
    if (reduce) cursor.style.animation = "none";
    toEnd();
  }
  function reset() {
    lines.forEach(function (l) {
      l.classList.remove("on");
      var ty = l.querySelector(".ty");
      if (ty) ty.textContent = "";
    });
    screen.scrollTop = 0;
  }

  async function play() {
    var id = ++run;
    reset();
    if (note) note.textContent = defaultNote;
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i];
      var wait = parseInt(l.getAttribute("data-wait") || "0", 10);
      var msg = l.getAttribute("data-note");
      await sleep(wait || 90);
      if (id !== run) return;
      if (msg && note) note.textContent = msg;
      l.classList.add("on");
      var ty = l.querySelector(".ty");
      if (ty) {
        var raw = ty.getAttribute("data-t");
        ty.parentNode.insertBefore(cursor, ty.nextSibling);
        toEnd();
        for (var c = 1; c <= raw.length; c++) {
          await sleep(22 + Math.random() * 34);
          if (id !== run) return;
          ty.innerHTML = render(raw.slice(0, c));
        }
        await sleep(320);
        if (id !== run) return;
      } else {
        l.appendChild(cursor);
      }
      toEnd();
    }
    if (id === run && note) note.textContent = defaultNote;
  }

  var replay = document.getElementById("replay");
  var skip = document.getElementById("skip");
  if (replay) replay.addEventListener("click", function () { if (reduce) showAll(); else play(); });
  if (skip) skip.addEventListener("click", showAll);

  if (reduce) {
    showAll();
    if (skip) skip.hidden = true;
  } else {
    play();
  }
})();
