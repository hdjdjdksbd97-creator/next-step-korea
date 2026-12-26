(function () {
  const get = (key, empty) => {
    try { return JSON.parse(localStorage.getItem(key)) || empty; } catch (e) { return empty; }
  };
  const set = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const user = get("kim", "");

  if (user) {
    const input = document.getElementById("name");
    if (input) { input.value = user; input.parentElement.style.display = "none"; }

    const bar = document.createElement("div");
    bar.style.cssText = "position:fixed;top:8px;right:8px;background:#fff;color:#222;padding:6px 10px;border-radius:10px;font:14px system-ui;z-index:9";
    bar.textContent = "👤 " + user + " ";
    const out = document.createElement("button");
    out.textContent = "Chiqish";
    out.onclick = () => { localStorage.removeItem("kim"); location.reload(); };
    bar.appendChild(out);
    document.body.appendChild(bar);
    return;
  }

  const screen = document.createElement("div");
  screen.style.cssText = "position:fixed;inset:0;background:#2b3440;display:flex;align-items:center;justify-content:center;padding:16px;z-index:99;font-family:system-ui";
  screen.innerHTML = `
    <form style="background:#f5f2eb;color:#2f333a;padding:24px;border-radius:14px;width:100%;max-width:320px;display:flex;flex-direction:column;gap:10px;text-align:center">
      <h2 style="margin:0">Shaxsiy kabinet</h2>
      <input name="login" placeholder="Login" required maxlength="20" autocomplete="username" style="padding:10px;font-size:16px">
      <input name="parol" type="password" placeholder="Parol" required minlength="4" autocomplete="current-password" style="padding:10px;font-size:16px">
      <button value="kirish" style="padding:10px;font-size:16px">Kirish</button>
      <button value="yangi" style="padding:10px;font-size:16px">Roʻyxatdan oʻtish</button>
      <p style="margin:0;color:#a33"></p>
    </form>`;
  document.body.appendChild(screen);

  screen.querySelector("form").onsubmit = async e => {
    e.preventDefault();
    const form = e.target;
    const message = form.querySelector("p");
    const login = form.elements.login.value.trim();
    if (!login) return;

    const bytes = await crypto.subtle.digest("SHA-256",
      new TextEncoder().encode(login + ":" + form.elements.parol.value));
    const hash = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
    const accounts = get("hisoblar", {});

    if (e.submitter.value === "yangi") {
      if (Object.hasOwn(accounts, login)) { message.textContent = "Bu login band."; return; }
      accounts[login] = hash;
      set("hisoblar", accounts);
    } else if (!Object.hasOwn(accounts, login) || accounts[login] !== hash) {
      message.textContent = "Login yoki parol notoʻgʻri.";
      return;
    }
    set("kim", login);
    location.reload();
  };
})();