(() => {
  const SESSION_KEY = "cibero-session-theme";
  let channel = null;
  const THEMES = ["light", "midday", "night"];
  const icons = { light: "☀", midday: "◐", night: "☾" };
  const labels = { light: "Day mode", midday: "Midday mode", night: "Night mode" };
  const initialTheme = document.documentElement.dataset.theme;

  function defaultTheme() {
    return initialTheme === "midday" ? "midday" : "night";
  }

  function storedTheme() {
    try {
      const value = sessionStorage.getItem(SESSION_KEY);
      if (THEMES.includes(value)) return value;
    } catch { /* Themes still work when browser storage is unavailable. */ }
    return defaultTheme();
  }

  function applyTheme(theme, persist = false) {
    const nextTheme = THEMES.includes(theme) ? theme : defaultTheme();
    document.documentElement.dataset.theme = nextTheme;
    if (persist) {
      try { sessionStorage.setItem(SESSION_KEY, nextTheme); } catch { /* Storage is optional. */ }
    }
    document.querySelectorAll("[data-public-theme]").forEach((button) => {
      const active = button.dataset.publicTheme === nextTheme;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function buildSwitch() {
    const control = document.createElement("div");
    control.className = "public-theme-switch";
    control.setAttribute("role", "group");
    control.setAttribute("aria-label", "Aspect pagină");
    THEMES.forEach((theme) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.publicTheme = theme;
      button.title = labels[theme];
      button.setAttribute("aria-label", labels[theme]);
      button.innerHTML = `<span aria-hidden="true">${icons[theme]}</span>`;
      button.addEventListener("click", () => {
        applyTheme(theme, true);
        channel?.postMessage({ type: "choice", theme });
      });
      control.append(button);
    });
    return control;
  }

  function installSwitch() {
    if (document.querySelector(".public-theme-switch")) return;
    const header = document.querySelector(".global-header, .registration-header, .availability-header, .site-title, .subfleet-header");
    if (!header) return;
    const control = buildSwitch();
    const navigation = header.matches(".global-header") ? header.querySelector("nav") : null;
    const menu = header.querySelector(".menu-toggle");
    const language = header.querySelector(".language-switch");
    if (navigation) navigation.append(control);
    else if (menu) header.insertBefore(control, menu);
    else if (language) header.insertBefore(control, language);
    else header.append(control);
    applyTheme(storedTheme());
  }

  // Move the existing controls on mobile, preserving their links, state and event listeners.
  function installMobileNavigation() {
    const header = document.querySelector(".site-header.global-header");
    const navigation = header?.querySelector("nav");
    const account = navigation?.querySelector(".nav-account");
    if (!header || !navigation || header.dataset.mobileNavigationInstalled) return;
    header.dataset.mobileNavigationInstalled = "true";
    const language = header.querySelector(":scope > .public-language-switch");
    const theme = navigation.querySelector(":scope > .public-theme-switch");
    const accountSlot = document.createComment("Desktop registration position");
    const languageSlot = document.createComment("Desktop language position");
    const themeSlot = document.createComment("Desktop theme position");
    account?.before(accountSlot);
    language?.before(languageSlot);
    theme?.before(themeSlot);
    const controls = document.createElement("div");
    controls.className = "mobile-menu-controls";
    const mobile = window.matchMedia("(max-width: 1199px)");
    const simplifiedHubMobile = header.dataset.hubMobileSimple === "true";

    function arrangeNavigation() {
      navigation.classList.remove("open");
      header.querySelector(".menu-toggle")?.setAttribute("aria-expanded", "false");
      if (mobile.matches) {
        if (simplifiedHubMobile) {
          account?.classList.remove("mobile-header-account");
          if (theme) header.append(theme);
          if (language) header.append(language);
          controls.remove();
        } else {
          if (account) accountSlot.after(account);
          account?.classList.remove("mobile-header-account");
          if (language) header.append(language);
          if (theme) header.append(theme);
          controls.remove();
        }
      } else {
        if (account) accountSlot.after(account);
        account?.classList.remove("mobile-header-account");
        if (language) languageSlot.after(language);
        if (theme) themeSlot.after(theme);
        controls.remove();
      }
    }

    header.querySelectorAll(".brand-wordmark picture source").forEach(source => { source.media = "(min-width: 761px)"; });
    arrangeNavigation();
    mobile.addEventListener("change", arrangeNavigation);
  }

  function installHeaderControls() {
    installSwitch();
    installMobileNavigation();
    document.querySelectorAll("[data-theme-switch]").forEach((slot) => {
      if (!slot.firstElementChild) slot.append(buildSwitch());
    });
    applyTheme(storedTheme());
  }

  applyTheme(storedTheme());
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", installHeaderControls, { once: true });
  else installHeaderControls();
  function connectThemeTabs() {
    if (typeof BroadcastChannel !== "function") return;
    channel = new BroadcastChannel("cibero-theme-session");
    channel.addEventListener("message", ({ data }) => {
      if (data?.type === "request") {
        channel.postMessage({ type: "state", theme: document.documentElement.dataset.theme });
      } else if ((data?.type === "choice" || data?.type === "state") && THEMES.includes(data.theme)) {
        applyTheme(data.theme, true);
      }
    });
    channel.postMessage({ type: "request" });
  }
  connectThemeTabs();
  window.addEventListener("pagehide", () => {
    channel?.close();
    channel = null;
  });
  // Leaving this origin ends this tab's visit; internal navigation and refresh keep it.
  window.navigation?.addEventListener("navigate", (event) => {
    if (new URL(event.destination.url).origin !== window.location.origin) {
      try { sessionStorage.removeItem(SESSION_KEY); } catch { /* Storage is optional. */ }
    }
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      applyTheme(storedTheme());
      connectThemeTabs();
    }
  });
})();

/* Start prompts on neutral text rather than an automatically highlighted action. */
(() => {
  if (/^\/(?:admin|ticket|tickete|locuri|inregistrare)(?:\/|$)/.test(location.pathname)) return;
  if (/^\/(?:deschide-cont|legacy-home|glovo-flow-variante|prima-sectiune-variante|wolt-variante|wolt-card-variante|wolt-card-sampleuri)\.html$/.test(location.pathname)) return;
  const selector = 'dialog, [role="dialog"][aria-modal="true"]';
  const opened = new WeakSet();
  function update(root) {
    if (!(root instanceof Element) && root !== document) return;
    const dialogs = [...root.querySelectorAll(selector)];
    if (root instanceof Element && root.matches(selector)) dialogs.unshift(root);
    dialogs.forEach(dialog => {
      const visible = dialog.localName === 'dialog' ? dialog.open : !dialog.closest('[hidden]') && dialog.getClientRects().length > 0;
      if (!visible) { opened.delete(dialog); return; }
      if (opened.has(dialog)) return;
      opened.add(dialog);
      const target = dialog.querySelector('h1, h2') || dialog;
      target.tabIndex = -1;
      target.classList.add('prompt-initial-focus');
      target.focus({ preventScroll: true });
    });
  }
  new MutationObserver(records => {
    records.forEach(record => {
      if (record.type === 'attributes') update(record.target);
      else record.addedNodes.forEach(update);
    });
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'hidden'] });
  update(document);
})();
