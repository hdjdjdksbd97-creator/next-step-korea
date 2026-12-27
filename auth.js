(function () {
  // Ruxsat jadvalining "Web app" manzilini qo'shtirnoq ichiga qo'ying
  const URL_RUXSAT = "https://script.google.com/macros/s/AKfycbzouq7uXHeUXFOpcUR4LyYPgHKu8zMVkiAlVd1q3Z48bAfjcpHQy0mKzdRrSMod8ajyQQ/exec";

  const read = () => { try { return JSON.parse(localStorage.getItem("nsk_kirish")); } catch (e) { return null; } };
  const others = () => [...document.body.children].filter(x => x !== screen);
  const field = "padding:12px;font-size:16px;border:2px solid #c3cad6;border-radius:12px";
  const button = "padding:12px;font-size:16px;font-weight:700;border-radius:99px;border:2px solid #123a8c;cursor:pointer";

  const screen = document.createElement("div");
  screen.style.cssText = "position:fixed;inset:0;background:#123a8c;display:flex;overflow:auto;padding:16px;z-index:2147483647;font-family:system-ui,'Noto Sans KR',sans-serif";
  screen.innerHTML = `
    <form style="margin:auto;background:#eef0f4;color:#171b26;padding:24px;border-radius:18px;width:100%;max-width:340px;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;text-align:center">
      <h2 style="margin:0;color:#123a8c">로그인 · Kirish</h2>
      <input name="login" placeholder="Login (lotin harflari)" required pattern="[A-Za-z0-9_.]{3,20}" maxlength="20" autocomplete="username" style="${field}">
      <input name="parol" type="password" placeholder="Parol (kamida 6 belgi)" required minlength="6" autocomplete="current-password" style="${field}">
      <input name="ism" placeholder="Ism, familiya (so‘rov uchun)" maxlength="60" style="${field}">
      <input name="guruh" placeholder="Guruh (so‘rov uchun)" maxlength="30" style="${field}">
      <button value="login" style="${button};background:#123a8c;color:#fff">Kirish</button>
      <button value="register" style="${button};background:#fff;color:#123a8c">Ruxsat so‘rash</button>
      <p role="status" style="margin:0;color:#123a8c;padding:0"></p>
    </form>`;
  document.body.appendChild(screen);
  others().forEach(x => x.inert = true);

  const form = screen.querySelector("form");
  const say = t => form.querySelector("p").textContent = t;

  async function ask(data) {
    const r = await fetch(URL_RUXSAT, { method: "POST", body: JSON.stringify(data) });
    const answer = await r.json();
    if (answer.status === "server") { say("Server xatosi: " + answer.message); throw new Error("server"); }
    return answer.status;
  }

  function open(login) {
    others().forEach(x => x.inert = false);
    screen.remove();
    localStorage.setItem("kim", JSON.stringify(login)); // reyting va testlar shu nomni ishlatadi
    const input = document.getElementById("name");
    if (input) { input.value = login; input.parentElement.style.display = "none"; }
    const bar = document.createElement("div");
    bar.style.cssText = "position:fixed;bottom:8px;right:8px;background:#fff;color:#222;padding:6px 10px;border-radius:10px;box-shadow:0 2px 8px #0003;font:14px system-ui;z-index:9";
    bar.textContent = "👤 " + login + " ";
    const out = document.createElement("button");
    out.textContent = "Chiqish";
    out.onclick = () => { localStorage.removeItem("nsk_kirish"); localStorage.removeItem("kim"); location.reload(); };
    bar.appendChild(out);
    document.body.appendChild(bar);
  }

  async function enter(user) {
    say("Tekshirilmoqda…");
    try {
      const status = await ask({ action: "login", login: user.login, hash: user.hash, page: location.pathname.split("/").pop() || "index.html" });
      if (status === "ok") { localStorage.setItem("nsk_kirish", JSON.stringify(user)); open(user.login); }
      else say(status === "kutish" ? "O‘qituvchi hali ruxsat bermagan." : "Login yoki parol noto‘g‘ri.");
    } catch (e) { if (e.message !== "server") say("Ulanib bo‘lmadi. Qayta urinib ko‘ring."); }
  }

  form.onsubmit = async e => {
    e.preventDefault();
    if (!URL_RUXSAT) return say("Sayt hali ruxsat jadvaliga ulanmagan.");
    const f = form.elements, login = f.login.value.trim().toLowerCase();
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(login + ":" + f.parol.value));
    const hash = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
    if (e.submitter.value === "login") return enter({ login, hash });
    const name = f.ism.value.trim(), group = f.guruh.value.trim();
    if (!name || !group) return say("Ism va guruhni ham yozing.");
    say("Yuborilmoqda…");
    try {
      const status = await ask({ action: "register", login, hash, name, group });
      say(status === "yuborildi" ? "So‘rov yuborildi. Ruxsatdan keyin “Kirish”ni bosing." : status === "band" ? "Bu login band." : "Ma’lumotni tekshiring.");
    } catch (err) { if (err.message !== "server") say("Yuborilmadi. Qayta urinib ko‘ring."); }
  };

  const saved = read();
  if (saved && URL_RUXSAT) enter(saved);
})();
