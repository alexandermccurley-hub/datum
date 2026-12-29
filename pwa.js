// Install prompt and offline support. Only the installable copy loads this file.
{
  const bar = document.getElementById("inst"), KEY = "datum-install-hidden";
  const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let hidden = false, ask = null;
  try { hidden = localStorage.getItem(KEY) === "1"; } catch (e) {}
  const show = (text, button) => {
    bar.innerHTML = `<p></p>${button ? '<button class="btn primary" id="instGo">Install</button>' : ""}<button class="x" id="instNo" aria-label="Hide install tip">×</button>`;
    bar.firstChild.textContent = text;
    bar.hidden = false;
    document.getElementById("instNo").onclick = () => { bar.hidden = true; try { localStorage.setItem(KEY, "1"); } catch (e) {} };
    if (button) document.getElementById("instGo").onclick = async () => { ask.prompt(); try { await ask.userChoice; } catch (e) {} ask = null; bar.hidden = true; };
  };
  if (bar && !installed && !hidden) {
    if (ios) show("To install: in Safari, tap Share, then Add to Home Screen.");
    addEventListener("beforeinstallprompt", e => { e.preventDefault(); ask = e; show("Install Datum on this device. It works offline.", true); });
    addEventListener("appinstalled", () => { bar.hidden = true; });
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}
