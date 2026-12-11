/* fahh agent landing page — small vanilla script, no dependencies */
/* Theme toggle, copy buttons, single entrance moment. */

(function () {
  var STORAGE_KEY = "fahh-agent-theme";
  var html = document.documentElement;
  var toggle = document.getElementById("theme-toggle");

  function setTheme(theme) {
    if (theme === "light") {
      html.setAttribute("data-theme", "light");
      toggle.setAttribute("aria-checked", "true");
    } else if (theme === "dark") {
      html.setAttribute("data-theme", "dark");
      toggle.setAttribute("aria-checked", "false");
    } else {
      html.removeAttribute("data-theme");
      toggle.setAttribute("aria-checked", "false");
    }
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // localStorage unavailable: ignore
    }
  }

  function resolveInitialTheme() {
    var stored = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      stored = null;
    }
    if (stored === "light" || stored === "dark") {
      return stored;
    }
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return null; // follow system
  }

  setTheme(resolveInitialTheme());

  toggle.addEventListener("click", function () {
    var checked = toggle.getAttribute("aria-checked") === "true";
    setTheme(checked ? "light" : "dark");
  });
  toggle.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggle.click();
    }
  });

  /* Copy buttons with a text fallback. */
  var buttons = document.querySelectorAll("button.copy");
  buttons.forEach(function (button) {
    var pre = button.closest(".codeblock").querySelector("pre");
    var text = button.getAttribute("data-copy");
    if (!text && pre) {
      text = pre.textContent || "";
    }

    function showCopied() {
      var previous = button.textContent;
      button.textContent = "Copied!";
      setTimeout(function () {
        button.textContent = previous;
      }, 1700);
    }

    button.addEventListener("click", function () {
      if (!text) {
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(showCopied)
          .catch(function () {
            fallbackSelect(pre);
          });
      } else {
        fallbackSelect(pre);
      }
    });
  });

  function fallbackSelect(pre) {
    if (!pre) {
      return;
    }
    var selection = window.getSelection();
    var range = document.createRange();
    range.selectNodeContents(pre);
    selection.removeAllRanges();
    selection.addRange(range);
    var previous = (document.querySelector("button.copy:focus") || {}).textContent;
    var btn = Array.from(document.querySelectorAll("button.copy")).find(function (b) {
      return b.closest(".codeblock") && b.closest(".codeblock").contains(pre);
    });
    if (btn) {
      btn.textContent = "Selected — copy it";
      setTimeout(function () {
        btn.textContent = "Copy";
      }, 1700);
    }
  }

  /* Single entrance moment: mark done once the fade-in has run. */
  var body = document.body;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    body.classList.add("entrance-done");
  } else {
    body.addEventListener(
      "animationend",
      function () {
        body.classList.add("entrance-done");
      },
      { once: true }
    );
  }
})();
