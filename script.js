/* Vicuna landing — small progressive enhancements only. */

(function () {
  "use strict";

  /* ---------- Copy buttons ---------- */

  const status = document.getElementById("copy-status");

  function announce(message) {
    if (!status) return;
    status.textContent = "";
    window.setTimeout(function () {
      status.textContent = message;
    }, 40);
  }

  function fallbackCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (error) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        /* fall through to execCommand */
      }
    }
    return fallbackCopy(text);
  }

  document.querySelectorAll("[data-copy]").forEach(function (button) {
    let resetTimer = null;

    button.addEventListener("click", async function () {
      const text = button.getAttribute("data-copy") || "";
      const ok = await copyText(text);
      if (!ok) {
        announce("Copy failed — select the command manually.");
        return;
      }

      const label = button.querySelector(".copy-label");
      const previous = label ? label.textContent : "";
      button.classList.add("is-copied");
      if (label) label.textContent = "Copied";
      announce("Copied to clipboard.");

      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(function () {
        button.classList.remove("is-copied");
        if (label) label.textContent = previous || "Copy";
      }, 1800);
    });
  });

  /* ---------- Hero install platform toggle ---------- */

  const installToggle = document.querySelector("[data-install-toggle]");

  if (installToggle) {
    const installs = {
      unix: {
        command: "curl -fsSL https://raw.githubusercontent.com/vicuna-app/vicuna/main/install.sh | sh",
        prompt: "$",
        script: "https://raw.githubusercontent.com/vicuna-app/vicuna/main/install.sh",
        label: "Copy macOS and Linux install command"
      },
      windows: {
        command: "irm https://raw.githubusercontent.com/vicuna-app/vicuna/main/install.ps1 | iex",
        prompt: ">",
        script: "https://raw.githubusercontent.com/vicuna-app/vicuna/main/install.ps1",
        label: "Copy Windows install command"
      }

    };

    const heroCommand = document.getElementById("hero-command");
    const heroPrompt = document.getElementById("hero-prompt");
    const heroCopy = document.getElementById("hero-copy");
    const heroScript = document.getElementById("hero-script-link");
    const platformButtons = Array.prototype.slice.call(installToggle.querySelectorAll("[data-platform]"));

    function selectPlatform(key) {
      const install = installs[key];
      if (!install) return;

      platformButtons.forEach(function (button) {
        const active = button.getAttribute("data-platform") === key;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", active ? "true" : "false");
      });

      if (heroCommand) heroCommand.textContent = install.command;
      if (heroPrompt) heroPrompt.setAttribute("data-prompt", install.prompt);

      if (heroCopy) {
        heroCopy.setAttribute("data-copy", install.command);
        heroCopy.setAttribute("aria-label", install.label);
        heroCopy.classList.remove("is-copied");
      }

      if (heroScript) heroScript.href = install.script;

      document.querySelectorAll("[data-dl-platform]").forEach(function (link) {
        link.hidden = link.getAttribute("data-dl-platform") !== key;
      });
    }

    platformButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        selectPlatform(button.getAttribute("data-platform"));
      });
    });
  }

  /* ---------- Direct downloads: point at the newest release's files ---------- */

  fetch("https://api.github.com/repos/vicuna-app/vicuna/releases/latest")
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (rel) {
      if (!rel || !rel.assets) return;
      /* Keyed by stable filename suffix, not by the versioned fallback filename,
         so updating the HTML fallback release never disables this dynamic update. */
      const patterns = {
        "universal.dmg": /_universal\.dmg$/,
        "amd64.deb": /_amd64\.deb$/,
        "amd64.AppImage": /_amd64\.AppImage$/,
        "x64-setup.exe": /_x64-setup\.exe$/
      };
      document.querySelectorAll("[data-asset]").forEach(function (link) {
        const key = link.getAttribute("data-asset");
        const suffix = Object.keys(patterns).find(function (name) {
          return key === name || key.slice(-name.length) === name;
        });
        const re = suffix ? patterns[suffix] : null;
        const hit = re && rel.assets.find(function (a) { return re.test(a.name); });
        if (!hit) return;
        link.href = hit.browser_download_url;
        const meta = link.querySelector(".dl-meta");
        if (meta) meta.textContent = rel.tag_name + " · " + (hit.size / 1e6).toFixed(1) + " MB";
      });
    })
    .catch(function () {});

  /* ---------- Install tabs ---------- */

  const tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  const panels = Array.prototype.slice.call(document.querySelectorAll('[role="tabpanel"]'));

  function activateTab(tab, moveFocus) {
    tabs.forEach(function (item) {
      const selected = item === tab;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-selected", selected ? "true" : "false");
      item.tabIndex = selected ? 0 : -1;
    });

    panels.forEach(function (panel) {
      const selected = panel.id === tab.getAttribute("aria-controls");
      panel.hidden = !selected;
      panel.classList.toggle("is-active", selected);
    });

    if (moveFocus) tab.focus();
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      activateTab(tab, false);
    });

    tab.addEventListener("keydown", function (event) {
      let next = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        next = tabs[(index + 1) % tabs.length];
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        next = tabs[(index - 1 + tabs.length) % tabs.length];
      } else if (event.key === "Home") {
        next = tabs[0];
      } else if (event.key === "End") {
        next = tabs[tabs.length - 1];
      }

      if (next) {
        event.preventDefault();
        activateTab(next, true);
      }
    });
  });

  /* ---------- Scroll spy for the sticky nav ---------- */

  const navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
  const sections = navLinks
    .map(function (link) {
      const id = link.getAttribute("href").slice(1);
      return document.getElementById(id);
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
          });
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* ---------- Footer year ---------- */

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
