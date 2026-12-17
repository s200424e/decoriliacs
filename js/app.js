/* ============================================================
   DECORIL · comportamento da página (JS puro, sem bibliotecas)
   ============================================================ */
(() => {
  "use strict";
  const D = window.DC;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const DIAS_LONGOS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const suave = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* ---------- hora de Brasília ---------- */
  function agoraBR() {
    const p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hour12: false, weekday: "short" }).formatToParts(new Date());
    const g = t => p.find(x => x.type === t).value;
    const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday"));
    return { ano: +g("year"), mes: +g("month"), dia: +g("day"), h: +g("hour") % 24, m: +g("minute"), wd };
  }
  const minutos = hhmm => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  const horaBonita = hhmm => { const [h, m] = hhmm.split(":"); return m === "00" ? `${+h}h` : `${+h}h${m}`; };
  const agora = agoraBR();
  const TEMPORADA = agora.mes >= 11 ? agora.ano + 1 : agora.ano;

  function categoriaDe(anoNasc) {
    const idade = TEMPORADA - anoNasc;
    const c = D.categorias.find(c => idade >= c.de && idade <= c.ate);
    return { idade, cat: c || null };
  }
  const turmasDa = sub => D.turmas.filter(t => t.cats.includes(sub));
  function diasTexto(t) {
    const n = t.dias.map(d => DIAS_LONGOS[d]);
    const lista = n.length > 1 ? n.slice(0, -1).join(", ") + " e " + n.at(-1) : n[0];
    return `${lista}, ${horaBonita(t.inicio)} às ${horaBonita(t.fim)}`;
  }

  /* ---------- toast, copiar, enviar ---------- */
  const toastEl = $("#toast");
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add("vis");
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("vis"), 3200);
  }
  async function copiar(txt) {
    try { await navigator.clipboard.writeText(txt); return true; }
    catch { const a = document.createElement("textarea"); a.value = txt; a.style.position = "fixed"; a.style.opacity = "0"; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand("copy"); } catch {} a.remove(); return ok; }
  }
  async function enviar(msg) {
    if (D.whatsapp) { window.open(`https://wa.me/${D.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener"); return; }
    await copiar(msg);
    toast("Mensagem copiada! Cole no Direct da Decoril.");
    setTimeout(() => window.open(`https://ig.me/m/${D.instagram}`, "_blank", "noopener"), 900);
  }
  const linkInsta = `https://www.instagram.com/${D.instagram}/`;
  ["#lnkInsta", "#barraInsta", "#albumInsta"].forEach(s => { const a = $(s); if (a) a.href = linkInsta; });

  /* ---------- abertura: refletores ---------- */
  const abertura = $("#abertura");
  function terminaAbertura() {
    document.body.classList.add("acesas");
    abertura.classList.add("fora");
    setTimeout(() => document.body.classList.add("pronto"), 150);
  }
  if (reduz || sessionStorage.getItem("dc-abertura")) {
    abertura.classList.add("pronta");
    $$(".abertura__luzes i").forEach(i => i.classList.add("on"));
    setTimeout(terminaAbertura, reduz ? 0 : 450);
  } else {
    sessionStorage.setItem("dc-abertura", "1");
    const luzes = $$(".abertura__luzes i");
    const tempos = [250, 520, 760, 980];
    luzes.forEach((l, k) => {
      setTimeout(() => { l.classList.add("on"); setTimeout(() => l.classList.remove("on"), 70); setTimeout(() => l.classList.add("on"), 140); }, tempos[k]);
    });
    setTimeout(() => abertura.classList.add("pronta"), 1150);
    setTimeout(terminaAbertura, 2100);
  }

  /* ---------- topo ---------- */
  const topo = $("#topo");
  let ultimoY = scrollY;
  function aoRolarTopo() {
    const y = scrollY;
    topo.classList.toggle("solido", y > 30);
    if (y > 500 && y > ultimoY + 4) topo.classList.add("escondido");
    else if (y < ultimoY - 4 || y < 500) topo.classList.remove("escondido");
    ultimoY = y;
  }

  /* ---------- faixa de gritos ---------- */
  const faixa = $("#faixa");
  const umaVolta = D.gritos.map(g => `<span class="faixa__item">${g}<svg><use href="#lobo"/></svg></span>`).join("");
  faixa.innerHTML = umaVolta.repeat(4);
  let faixaX = 0, faixaDir = -1, faixaVel = 0;

  /* ---------- manifesto palavra a palavra ---------- */
  const manifesto = $("#manifesto");
  const destaques = /^(gente|disciplina|respeito|fé|família|Ceilândia|Sul|vontade)/i;
  manifesto.innerHTML = manifesto.textContent.trim().split(/\s+/).map(w => `<span class="p${destaques.test(w) ? " dest" : ""}">${w}</span>`).join(" ");
  const palavras = $$(".p", manifesto);

  /* ---------- placar ---------- */
  const relogio = $("#placarRelogio");
  function tic() { const a = agoraBR(); relogio.textContent = `${String(a.h).padStart(2, "0")}:${String(a.m).padStart(2, "0")}`; }
  tic(); setInterval(tic, 15000);
  function contar(el) {
    const alvo = +el.dataset.conta, semPonto = el.hasAttribute("data-sem-ponto");
    const fmt = v => semPonto ? String(v) : v.toLocaleString("pt-BR");
    if (reduz) { el.textContent = fmt(alvo); return; }
    const t0 = performance.now(), dur = alvo > 100 ? 1600 : 900;
    const passo = t => { const k = clamp((t - t0) / dur, 0, 1); el.textContent = fmt(Math.round(alvo * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  }

  /* ---------- hero: próximo treino ---------- */
  function proximoTreino() {
    const a = agoraBR(), nowMin = a.h * 60 + a.m;
    for (const t of D.turmas) if (t.dias.includes(a.wd) && nowMin >= minutos(t.inicio) && nowMin < minutos(t.fim)) return { t, vivo: true, em: 0 };
    for (let k = 0; k < 8; k++) {
      const wd = (a.wd + k) % 7;
      const lista = D.turmas.filter(t => t.dias.includes(wd) && (k > 0 || minutos(t.inicio) > nowMin)).sort((x, y) => minutos(x.inicio) - minutos(y.inicio));
      if (lista.length) return { t: lista[0], vivo: false, em: k, wd };
    }
    return null;
  }
  function chipHoje() {
    const r = proximoTreino(), el = $("#chipHoje");
    if (!r) { el.innerHTML = ""; return; }
    const quem = r.t.cats.join(" e ");
    if (r.vivo) el.innerHTML = `<span class="tag tag--vivo">Ao vivo</span><span><b>${quem}</b> treinando agora, até ${horaBonita(r.t.fim)}</span>`;
    else {
      const quando = r.em === 0 ? "Hoje" : r.em === 1 ? "Amanhã" : DIAS_LONGOS[r.wd][0].toUpperCase() + DIAS_LONGOS[r.wd].slice(1);
      el.innerHTML = `<span class="tag">${quando} ${horaBonita(r.t.inicio)}</span><span>Próximo em campo: <b>${quem}</b></span>`;
    }
  }
  chipHoje(); setInterval(chipHoje, 60000);

  /* ============================================================
     FIGURINHA
     ============================================================ */
  const POS = [["GOL", "Goleiro"], ["ZAG", "Zagueiro"], ["LAT", "Lateral"], ["VOL", "Volante"], ["MEI", "Meia"], ["PON", "Ponta"], ["ATA", "Atacante"]];
  const anos = [];
  for (let a = TEMPORADA - D.idadeMin; a >= TEMPORADA - D.idadeMax; a--) anos.push(a);
  const opcoesAno = sel => anos.map(a => `<option value="${a}"${sel === a ? " selected" : ""}>${a} · ${TEMPORADA - a} anos</option>`).join("");
  const fAno = $("#fAno"), fNome = $("#fNome"), fNum = $("#fNum"), fPos = $("#fPos"), fFoto = $("#fFoto");
  const anoPadrao = TEMPORADA - 10;
  fAno.innerHTML = opcoesAno(anoPadrao);
  fPos.innerHTML = POS.map(([s, n]) => `<button type="button" role="radio" aria-checked="${s === "MEI"}" data-pos="${s}">${n}</button>`).join("");
  $("#cTemp").textContent = TEMPORADA;

  const ficha = { nome: "", ano: anoPadrao, num: 10, pos: "MEI", foto: null };
  const salva = JSON.parse(localStorage.getItem("dc-ficha") || "null");
  if (salva) { Object.assign(ficha, salva, { foto: null }); fNome.value = ficha.nome; fNum.value = ficha.num; if (anos.includes(ficha.ano)) fAno.value = ficha.ano; $$("button", fPos).forEach(b => b.setAttribute("aria-checked", b.dataset.pos === ficha.pos)); }

  function atualizaCarta(virar) {
    $("#cNome").textContent = (ficha.nome || "Seu craque").toUpperCase();
    $("#cNum").textContent = ficha.num;
    $("#cPos").textContent = ficha.pos;
    const { idade, cat } = categoriaDe(ficha.ano);
    $("#cCat").textContent = cat ? cat.sub.toUpperCase() : "ALCATEIA";
    const box = $("#categoria");
    if (cat) {
      const ts = turmasDa(cat.sub);
      box.innerHTML = `<span class="categoria__sub">${cat.sub}</span><b>${cat.apelido} · ${idade} anos em ${TEMPORADA}</b><p>${cat.texto}</p>` +
        (ts.length ? `<div class="dias">Treina: <strong>${ts.map(diasTexto).join(" · ")}</strong></div>` : "");
    } else box.innerHTML = "";
    localStorage.setItem("dc-ficha", JSON.stringify({ nome: ficha.nome, ano: ficha.ano, num: ficha.num, pos: ficha.pos }));
    if (virar && !reduz) { const c = $("#carta"); c.classList.remove("vira"); void c.offsetWidth; c.classList.add("vira"); }
  }
  fNome.addEventListener("input", () => { ficha.nome = fNome.value.trim(); atualizaCarta(); });
  fNum.addEventListener("input", () => { ficha.num = clamp(parseInt(fNum.value) || 0, 0, 99); atualizaCarta(); });
  fAno.addEventListener("change", () => { ficha.ano = +fAno.value; atualizaCarta(true); marcaCategoria(categoriaDe(ficha.ano).cat?.sub); });
  fPos.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $$("button", fPos).forEach(x => x.setAttribute("aria-checked", x === b)); ficha.pos = b.dataset.pos; atualizaCarta(true);
  });
  $("#ficha").addEventListener("submit", e => e.preventDefault());
  fFoto.addEventListener("change", () => {
    const f = fFoto.files[0]; if (!f) return;
    const url = URL.createObjectURL(f), img = new Image();
    img.onload = () => {
      ficha.foto = img;
      const box = $("#cFoto"); $("img", box)?.remove();
      const el = document.createElement("img"); el.src = url; el.alt = ""; box.prepend(el); box.classList.add("tem-foto");
      atualizaCarta(true);
    };
    img.src = url;
  });
  atualizaCarta();

  /* inclinação 3D e brilho holográfico */
  const carta = $("#carta");
  if (!reduz) {
    const mexe = (x, y) => {
      const r = carta.getBoundingClientRect();
      const px = clamp((x - r.left) / r.width, 0, 1), py = clamp((y - r.top) / r.height, 0, 1);
      carta.style.setProperty("--ry", `${(px - .5) * 22}deg`); carta.style.setProperty("--rx", `${(.5 - py) * 22}deg`);
      carta.style.setProperty("--mx", `${px * 100}%`); carta.style.setProperty("--my", `${py * 100}%`);
    };
    carta.addEventListener("pointermove", e => mexe(e.clientX, e.clientY));
    carta.addEventListener("pointerleave", () => { carta.style.setProperty("--rx", "0deg"); carta.style.setProperty("--ry", "0deg"); });
  }

  /* desenho da figurinha no canvas (1080 × 1512) */
  const P_LOBO = ["M50 94 37 80 31 64 23 52 19 31 15 8 33 21 43 17 50 19 57 17 67 21 85 8 81 31 77 52 69 64 63 80Z"];
  const P_ORELHA = "M19 13 31 23 25 35Z M81 13 69 23 75 35Z";
  const P_TESTA = "M50 19 43 17 33 21 38 34 50 40Z M50 19 57 17 67 21 62 34 50 40Z";
  const P_BOCHECHA = "M31 64 23 52 34 52 40 60Z M69 64 77 52 66 52 60 60Z";
  const P_FOCINHO = "M50 50 40 57 43 75 50 82 57 75 60 57Z";
  const P_OLHO = "M32 43 45 47 36 51Z M68 43 55 47 64 51Z";
  const P_IRIS = "M34 44.5 41 46.6 36.5 48.6Z M66 44.5 59 46.6 63.5 48.6Z";
  const P_NARIZ = "M45 73 55 73 50 79Z";
  const P_ESCUDO = "M60 4 112 18 110 70C108 104 86 124 60 136 34 124 12 104 10 70L8 18Z";
  const P_ESTRELA = "M60 15 62.4 20 67.8 20.6 63.8 24.2 64.9 29.5 60 26.8 55.1 29.5 56.2 24.2 52.2 20.6 57.6 20Z";

  function desenhaLobo(ctx, x, y, s, cor) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
    ctx.fillStyle = cor; ctx.fill(new Path2D(P_LOBO[0]));
    ctx.fillStyle = "rgba(10,10,11,.55)"; ctx.fill(new Path2D(P_ORELHA));
    ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fill(new Path2D(P_TESTA));
    ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fill(new Path2D(P_BOCHECHA));
    ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.fill(new Path2D(P_FOCINHO));
    ctx.fillStyle = "#0a0a0b"; ctx.fill(new Path2D(P_OLHO)); ctx.fill(new Path2D(P_NARIZ));
    ctx.fillStyle = "#FFD000"; ctx.fill(new Path2D(P_IRIS));
    ctx.restore();
  }
  function desenhaEscudo(ctx, x, y, larg) {
    const s = larg / 120;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const g = ctx.createLinearGradient(0, 0, 120, 140); g.addColorStop(0, "#FFE45C"); g.addColorStop(.5, "#FFD000"); g.addColorStop(1, "#E8A800");
    const esc = new Path2D(P_ESCUDO);
    ctx.fillStyle = "#0a0a0b"; ctx.fill(esc); ctx.lineWidth = 5; ctx.strokeStyle = g; ctx.stroke(esc);
    ctx.fillStyle = "#FFD000"; ctx.fill(new Path2D(P_ESTRELA));
    ctx.font = '900 23px "Big Shoulders Display"'; ctx.textAlign = "center"; ctx.fillStyle = g; ctx.fillText("DECORIL", 60, 50);
    ctx.restore();
    desenhaLobo(ctx, x + 33 * s, y + 54 * s, 54 * s, "#F3F1EA");
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.font = '800 10px "Big Shoulders Display"'; ctx.textAlign = "center"; ctx.fillStyle = "#FFD000"; ctx.fillText("2024", 60, 120);
    ctx.restore();
  }
  function retRedondo(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }

  async function geraFigurinha() {
    await Promise.all([
      document.fonts.load('900 100px "Big Shoulders Display"'), document.fonts.load('800 100px "Big Shoulders Display"'),
      document.fonts.load('italic 900 60px "Barlow Condensed"'), document.fonts.load('italic 800 60px "Barlow Condensed"')
    ]).catch(() => {});
    const W = 1080, H = 1512, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");
    // moldura dourada
    const ouro = ctx.createLinearGradient(0, 0, W, H);
    ["#8a6500", "#FFE45C", "#E8A800", "#fff6c8", "#C99400", "#FFE45C", "#8a6500"].forEach((c, k, a) => ouro.addColorStop(k / (a.length - 1), c));
    retRedondo(ctx, 0, 0, W, H, 64); ctx.fillStyle = ouro; ctx.fill();
    // miolo
    const ix = 36, iy = 36, iw = W - 72, ih = H - 72;
    ctx.save(); retRedondo(ctx, ix, iy, iw, ih, 44); ctx.clip();
    const fundo = ctx.createRadialGradient(W / 2, H * .35, 40, W / 2, H * .35, H * .8); fundo.addColorStop(0, "#26262c"); fundo.addColorStop(.75, "#0b0b0d");
    ctx.fillStyle = fundo; ctx.fillRect(ix, iy, iw, ih);
    ctx.strokeStyle = "rgba(255,208,0,.07)"; ctx.lineWidth = 6;
    for (let k = -H; k < W + H; k += 70) { ctx.beginPath(); ctx.moveTo(k, iy); ctx.lineTo(k - H * .7, iy + H); ctx.stroke(); }
    // foto ou lobo
    const fx = 110, fy = 300, fw = W - 220, fh = 760;
    if (ficha.foto) {
      const im = ficha.foto, esc = Math.max(fw / im.width, fh / im.height), dw = im.width * esc, dh = im.height * esc;
      ctx.save(); retRedondo(ctx, fx, fy, fw, fh, 36); ctx.clip();
      ctx.drawImage(im, fx + (fw - dw) / 2, fy + (fh - dh) / 2, dw, dh);
      const desv = ctx.createLinearGradient(0, fy + fh * .6, 0, fy + fh); desv.addColorStop(0, "rgba(11,11,13,0)"); desv.addColorStop(1, "rgba(11,11,13,1)");
      ctx.fillStyle = desv; ctx.fillRect(fx, fy, fw, fh); ctx.restore();
    } else {
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,.8)"; ctx.shadowBlur = 60; ctx.shadowOffsetY = 20;
      desenhaLobo(ctx, W / 2 - 330, 360, 660, "#e9e6dc"); ctx.restore();
    }
    // número e posição
    ctx.textAlign = "center"; ctx.fillStyle = "#000"; ctx.font = '900 250px "Big Shoulders Display"';
    ctx.fillText(String(ficha.num), 205, 318); ctx.fillStyle = "#FFD000"; ctx.fillText(String(ficha.num), 200, 310);
    ctx.fillStyle = "#F3F1EA"; ctx.font = 'italic 900 78px "Barlow Condensed"'; ctx.fillText(ficha.pos, 200, 395);
    // escudo
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 24; desenhaEscudo(ctx, W - 290, 90, 190); ctx.restore();
    ctx.restore();
    // faixa do nome (o restore acima zera o alinhamento)
    ctx.textAlign = "center";
    const ny = 1078, nh = 140;
    ctx.beginPath(); ctx.moveTo(80 + 40, ny); ctx.lineTo(W - 80, ny); ctx.lineTo(W - 80 - 40, ny + nh); ctx.lineTo(80, ny + nh); ctx.closePath(); ctx.fillStyle = "#FFD000"; ctx.fill();
    const nome = (ficha.nome || "Seu craque").toUpperCase();
    let tam = 124; ctx.font = `900 ${tam}px "Big Shoulders Display"`;
    while (ctx.measureText(nome).width > W - 260 && tam > 50) { tam -= 4; ctx.font = `900 ${tam}px "Big Shoulders Display"`; }
    ctx.fillStyle = "#0a0a0b"; ctx.textBaseline = "middle"; ctx.fillText(nome, W / 2, ny + nh / 2 + 6); ctx.textBaseline = "alphabetic";
    // atributos
    const atr = [["99", "GAR"], ["99", "DIS"], ["99", "PAI"], ["99", "FAM"]], col = (W - 200) / 4;
    atr.forEach(([v, r], k) => {
      const cx = 100 + col * k + col / 2;
      ctx.fillStyle = "#F3F1EA"; ctx.font = '900 92px "Big Shoulders Display"'; ctx.fillText(v, cx, 1340);
      ctx.fillStyle = "#FFD000"; ctx.font = 'italic 800 42px "Barlow Condensed"'; ctx.fillText(r, cx, 1390);
    });
    // rodapé
    ctx.strokeStyle = "rgba(255,208,0,.35)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(110, 1418); ctx.lineTo(W - 110, 1418); ctx.stroke();
    const { cat } = categoriaDe(ficha.ano);
    ctx.font = 'italic 800 40px "Barlow Condensed"'; ctx.fillStyle = "#d6d3c6";
    ctx.textAlign = "left"; ctx.fillText(cat ? cat.sub.toUpperCase() : "ALCATEIA", 110, 1466);
    ctx.textAlign = "right"; ctx.fillText(`ALCATEIA ${TEMPORADA}`, W - 110, 1466);
    ctx.textAlign = "center"; ctx.fillStyle = "#FFD000"; ctx.fillText(`@${D.instagram}`, W / 2, 1466);
    return cv;
  }
  $("#btnBaixar").addEventListener("click", async () => {
    const b = $("#btnBaixar"); b.disabled = true; b.textContent = "Montando…";
    try {
      const cv = await geraFigurinha();
      const blob = await new Promise(r => cv.toBlob(r, "image/png"));
      const nomeArq = `figurinha-decoril-${(ficha.nome || "craque").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-")}.png`;
      const arquivo = new File([blob], nomeArq, { type: "image/png" });
      if (matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [arquivo] })) {
        await navigator.share({ files: [arquivo], title: "Figurinha Decoril", text: `Pra cima, Decoril! @${D.instagram}` }).catch(() => {});
      } else {
        const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nomeArq; document.body.appendChild(a); a.click(); a.remove();
        toast("Figurinha baixada! Posta e marca @" + D.instagram);
      }
    } finally { b.disabled = false; b.textContent = "Baixar figurinha"; }
  });
  $("#btnFichaMsg").addEventListener("click", () => abreFolha({ nome: ficha.nome, ano: ficha.ano, pos: ficha.pos }));

  /* ============================================================
     TURMAS
     ============================================================ */
  const catsEl = $("#cats"), semanaEl = $("#semana");
  catsEl.innerHTML = D.categorias.map(c => `<button class="cat" type="button" aria-pressed="false" data-sub="${c.sub}">
      <span class="cat__sub">${c.sub}</span><span class="cat__ap">${c.apelido}</span>
      <span class="cat__idade">${c.de === c.ate ? c.de + " anos" : `${c.de} a ${c.ate} anos`} · nasc. ${TEMPORADA - c.ate}${c.de !== c.ate ? "–" + (TEMPORADA - c.de) : ""}</span>
      <svg><use href="#lobo"/></svg></button>`).join("");
  function montaSemana() {
    const a = agoraBR(), nowMin = a.h * 60 + a.m, ordem = [1, 2, 3, 4, 5, 6, 0];
    semanaEl.innerHTML = ordem.map(wd => {
      const ts = D.turmas.filter(t => t.dias.includes(wd)).sort((x, y) => minutos(x.inicio) - minutos(y.inicio));
      const hoje = wd === a.wd;
      return `<div class="dia${hoje ? " hoje" : ""}"><h3>${DIAS[wd]}${hoje ? "<small>hoje</small>" : ""}</h3>` +
        (ts.length ? ts.map(t => {
          const agoraN = hoje && nowMin >= minutos(t.inicio) && nowMin < minutos(t.fim), passou = hoje && nowMin >= minutos(t.fim);
          return `<div class="treinobox${t.jogo ? " jogo" : ""}${agoraN ? " agora" : ""}${passou ? " passou" : ""}" data-cats="${t.cats.join("|")}"><b>${t.cats.join(" · ")}</b><span>${horaBonita(t.inicio)}–${horaBonita(t.fim)}</span></div>`;
        }).join("") : `<span class="dia__vazio">Descanso</span>`) + `</div>`;
    }).join("");
    if (catAtiva) marcaCategoria(catAtiva, true);
  }
  let catAtiva = null;
  function marcaCategoria(sub, manter) {
    if (!manter && catAtiva === sub) sub = null;
    catAtiva = sub;
    $$(".cat", catsEl).forEach(b => b.setAttribute("aria-pressed", b.dataset.sub === sub));
    semanaEl.classList.toggle("filtrando", !!sub);
    $$(".treinobox", semanaEl).forEach(t => t.classList.toggle("marcado", !!sub && (t.dataset.cats.split("|").includes(sub) || t.classList.contains("jogo"))));
  }
  catsEl.addEventListener("click", e => { const b = e.target.closest(".cat"); if (b) marcaCategoria(b.dataset.sub); });
  montaSemana(); setInterval(montaSemana, 60000);
  if (D.avisoHorarios) $("#avisoHorarios").hidden = false;

  /* ============================================================
     PRANCHETA
     ============================================================ */
  const svgNS = "http://www.w3.org/2000/svg";
  const gJog = $("#jogadores"), gSetas = $("#setas");
  const N = 10; // 5 de colete amarelo, 5 de colete branco
  const cores = k => k < 5 ? ["#FFD000", "#0a0a0b"] : ["#F3F1EA", "#0a0a0b"];
  const nums = [7, 10, 9, 5, 11, 4, 8, 3, 6, 2];
  // posições de cada etapa
  const circulo = (k, giro = 0) => { const a = giro + k / N * Math.PI * 2; return [200 + Math.cos(a) * 100, 280 + Math.sin(a) * 100]; };
  const ETAPAS = [
    { nome: "01 · Aquecimento", pos: k => circulo(k), tecnico: [200, 280], bola: [330, 470] },
    { nome: "02 · Fundamentos", pos: k => k < 5 ? [105, 110 + k * 85] : [295, 110 + (k - 5) * 85], tecnico: [200, 520], bola: [105, 110] },
    { nome: "03 · Jogo reduzido", pos: k => [[200, 480], [110, 400], [290, 400], [250, 300], [140, 230], [200, 70], [120, 160], [280, 160], [160, 330], [300, 250]][k], tecnico: [380, 280], bola: [200, 480] },
    { nome: "04 · Roda de conversa", pos: k => { const a = Math.PI * (1.12 + k / (N - 1) * .76); return [200 + Math.cos(a) * 120, 360 + Math.sin(a) * 120]; }, tecnico: [200, 380], bola: [200, 430] }
  ];
  const jogEls = [];
  for (let k = 0; k < N; k++) {
    const g = document.createElementNS(svgNS, "g"); g.setAttribute("class", "jog");
    const [f, t] = cores(k);
    g.innerHTML = `<circle r="15" fill="${f}"/><text fill="${t}">${nums[k]}</text>`;
    gJog.appendChild(g); jogEls.push(g);
  }
  const tecEl = document.createElementNS(svgNS, "g"); tecEl.setAttribute("class", "jog");
  tecEl.innerHTML = `<circle r="17" fill="#0a0a0b" stroke="#FFD000" stroke-width="3"/><text fill="#FFD000">P</text>`;
  gJog.appendChild(tecEl);
  const bolaEl = document.createElementNS(svgNS, "g");
  bolaEl.innerHTML = `<circle r="8" fill="#fff" stroke="#111" stroke-width="1.5"/><path d="M-3-2 0-4 3-2 2 2-2 2Z" fill="#111"/>`;
  gJog.appendChild(bolaEl);
  // setas: passes do fundamento e jogada do coletivo
  gSetas.innerHTML = `<defs><marker id="ponta" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10Z" fill="#FFD000"/></marker></defs>`;
  const passes = [0, 1, 2, 3, 4].map(k => {
    const p = document.createElementNS(svgNS, "path"); const y = 110 + k * 85;
    p.setAttribute("d", `M125 ${y - 6} Q200 ${y - 34} 275 ${y - 6}`); p.setAttribute("class", "seta"); p.setAttribute("marker-end", "url(#ponta)");
    gSetas.appendChild(p); return p;
  });
  const jogada = document.createElementNS(svgNS, "path");
  jogada.setAttribute("d", "M200 480 Q150 450 110 400 Q190 360 250 300 Q215 260 160 330 M160 330 Q170 200 200 40");
  jogada.setAttribute("class", "seta"); jogada.setAttribute("marker-end", "url(#ponta)"); gSetas.appendChild(jogada);
  const jogadaBola = document.createElementNS(svgNS, "path");
  jogadaBola.setAttribute("d", "M200 480 Q150 450 110 400 Q190 360 250 300 Q215 260 160 330 Q170 200 200 40");
  const lenJ = jogada.getTotalLength(), lenB = jogadaBola.getTotalLength();
  [...passes, jogada].forEach(p => { const L = p.getTotalLength(); p.dataset.l = L; p.style.strokeDasharray = `${L}`; p.style.strokeDashoffset = L; });

  const treinoSec = $("#treino"), passosEls = $$(".passo"), etapaRot = $("#etapaRotulo");
  let etapaAtual = -1;
  function poe(el, x, y) { el.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`); }
  function desenhaPrancheta(prog) {
    const s = clamp(prog * 4, 0, 3.999), i = Math.floor(s), t = s - i;
    if (i !== etapaAtual) {
      etapaAtual = i; passosEls.forEach((p, k) => p.classList.toggle("ativo", k === i)); etapaRot.textContent = ETAPAS[i].nome;
    }
    const tr = i > 0 ? suave(clamp(t / .3, 0, 1)) : 1;
    const A = ETAPAS[Math.max(0, i - 1)], B = ETAPAS[i];
    for (let k = 0; k < N; k++) {
      let b = B.pos(k);
      if (i === 0) b = circulo(k, t * Math.PI * 1.2);
      let a = i === 1 ? circulo(k, Math.PI * 1.2) : A.pos(k);
      poe(jogEls[k], lerp(a[0], b[0], tr), lerp(a[1], b[1], tr));
    }
    poe(tecEl, lerp(A.tecnico[0], B.tecnico[0], tr), lerp(A.tecnico[1], B.tecnico[1], tr));
    // bola
    let bx = lerp(A.bola[0], B.bola[0], tr), by = lerp(A.bola[1], B.bola[1], tr);
    const t2 = clamp((t - .3) / .6, 0, 1);
    if (i === 1 && t > .3) { const par = Math.min(4, Math.floor(t2 * 5)), f = (t2 * 5) % 1, y = 110 + par * 85; const vai = f < .5; const u = vai ? f * 2 : 1 - (f - .5) * 2; bx = lerp(118, 282, u); by = y - Math.sin(u * Math.PI) * 26 + 14 - 14; }
    if (i === 2 && t > .3) { const pt = jogadaBola.getPointAtLength(t2 * lenB); bx = pt.x; by = pt.y; }
    poe(bolaEl, bx, by);
    // setas
    passes.forEach((p, k) => { const L = +p.dataset.l; const vis = i === 1 ? clamp(t2 * 5 - k, 0, 1) : (i > 1 ? 0 : 0); p.style.strokeDashoffset = L * (1 - vis); p.style.opacity = i === 1 ? 1 : 0; });
    jogada.style.strokeDashoffset = lenJ * (1 - (i === 2 ? t2 : 0)); jogada.style.opacity = i === 2 ? 1 : 0;
  }
  desenhaPrancheta(0);

  /* ============================================================
     TRAJETÓRIA
     ============================================================ */
  const lt = $("#linhaTempo");
  lt.innerHTML = D.trajetoria.map(m => `<li class="marco${m.destaque ? " marco--destaque" : ""}">
      <div class="marco__quando">${m.quando}</div>
      <div class="marco__corpo"><div>${m.destaque ? `<span class="marco__taca">🏆 Título</span>` : ""}<h3>${m.titulo}</h3><p>${m.texto}</p></div>
      ${m.foto ? `<div class="marco__foto"><img src="${m.foto}" alt="${m.titulo}" loading="lazy"></div>` : ""}</div></li>`).join("");

  /* ============================================================
     ÁLBUM
     ============================================================ */
  const rot = [-2, 1.5, -1, 2, -1.5, 1, -2.5, 2, -1];
  $("#albumGrade").innerHTML = D.fotos.map((f, k) => `<button type="button" class="foto" style="--r:${rot[k % rot.length]}deg" data-k="${k}">
      <img src="${f.src}" alt="${f.legenda}" loading="lazy"><figcaption><span>${f.legenda}</span><i>#${String(k + 1).padStart(2, "0")}</i></figcaption></button>`).join("");
  const lupa = $("#lupa");
  $("#albumGrade").addEventListener("click", e => {
    const b = e.target.closest(".foto"); if (!b) return;
    const f = D.fotos[+b.dataset.k]; $("img", lupa).src = f.src; $("img", lupa).alt = f.legenda; $("figcaption", lupa).textContent = f.legenda; lupa.hidden = false;
  });
  lupa.addEventListener("click", () => { lupa.hidden = true; });

  /* ============================================================
     PAIS: mochila e dúvidas
     ============================================================ */
  const marcados = new Set(JSON.parse(localStorage.getItem("dc-mochila") || "[]"));
  $("#mochila").innerHTML = D.oQueLevar.map((it, k) => `<li><input type="checkbox" id="m${k}"${marcados.has(k) ? " checked" : ""}><label for="m${k}"><span class="caixa"><svg viewBox="0 0 20 20"><path d="M4 10.5 8.2 14.5 16 6"/></svg></span><span class="txt">${it}</span></label></li>`).join("");
  const mochilaOk = () => { $("#mochilaOk").hidden = marcados.size !== D.oQueLevar.length; };
  $("#mochila").addEventListener("change", e => {
    const k = +e.target.id.slice(1); e.target.checked ? marcados.add(k) : marcados.delete(k);
    localStorage.setItem("dc-mochila", JSON.stringify([...marcados])); mochilaOk();
  });
  mochilaOk();
  $("#faq").innerHTML = D.faq.map(f => `<details><summary>${f.p}</summary><p>${f.r}</p></details>`).join("");

  /* ============================================================
     PIX
     ============================================================ */
  const semAcento = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
  function crc16(str) {
    let crc = 0xFFFF;
    for (let k = 0; k < str.length; k++) { crc ^= str.charCodeAt(k) << 8; for (let b = 0; b < 8; b++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1); crc &= 0xFFFF; }
    return crc.toString(16).toUpperCase().padStart(4, "0");
  }
  function brCode(valor) {
    const c = (id, v) => id + String(v.length).padStart(2, "0") + v;
    const conta = c("00", "br.gov.bcb.pix") + c("01", D.pix.chave);
    let s = c("00", "01") + c("26", conta) + c("52", "0000") + c("53", "986") + (valor ? c("54", valor.toFixed(2)) : "") + c("58", "BR") +
      c("59", semAcento(D.pix.nomeRecebedor).slice(0, 25)) + c("60", semAcento(D.pix.cidade).slice(0, 15)) + c("62", c("05", "DECORIL")) + "6304";
    return s + crc16(s);
  }
  let valorPix = D.ajudas[1].valor;
  const pv = $("#pixValores");
  pv.innerHTML = D.ajudas.map(a => `<button type="button" role="radio" aria-checked="${a.valor === valorPix}" data-v="${a.valor}"><small>R$</small>${a.valor}</button>`).join("");
  const vira = () => { const a = D.ajudas.find(x => x.valor === valorPix); $("#pixVira").innerHTML = `<b>R$ ${valorPix}</b> ajuda com ${a.texto}.`; };
  pv.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; valorPix = +b.dataset.v; $$("button", pv).forEach(x => x.setAttribute("aria-checked", x === b)); vira(); });
  vira();
  $("#pixChave").textContent = D.pix.chave.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
  $("#pixTipo").textContent = D.pix.tipo;
  $("#btnPixCopia").addEventListener("click", async () => { await copiar(brCode(valorPix)); toast(`Pix de R$ ${valorPix} copiado. Cole no app do banco. Valeu!`); });
  $("#btnPixChave").addEventListener("click", async () => { await copiar(D.pix.chave); toast("Chave Pix copiada."); });
  $("#btnEmpresa").addEventListener("click", () => enviar(`Olá, Decoril! Vi a página de vocês e tenho interesse em apoiar o projeto com a minha empresa (patrocínio na camisa, uniforme ou transporte). Como funciona?`));
  $("#apoio").innerHTML = D.apoiadores.length ? `<span>Com apoio de</span>${D.apoiadores.map(a => `<span class="selo">${a}</span>`).join("")}` : "";

  /* ============================================================
     ONDE
     ============================================================ */
  const L = D.local;
  $("#localNome").textContent = L.nome; $("#localRef").textContent = L.referencia; $("#localPlus").textContent = L.plusCode;
  $("#lnkMaps").href = L.mapsLink;
  $("#lnkWaze").href = `https://waze.com/ul?ll=${L.lat},${L.lng}&navigate=yes`;
  $("#lnkUber").href = `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[latitude]=${L.lat}&dropoff[longitude]=${L.lng}&dropoff[nickname]=${encodeURIComponent("Decoril")}`;
  function carregaMapa() {
    const m = $("#mapa"); if (m.dataset.ok) return; m.dataset.ok = 1;
    m.innerHTML = `<iframe title="Mapa do campo da Decoril" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${L.lat},${L.lng}&z=16&output=embed"></iframe>`;
  }
  $("#btnMapa").addEventListener("click", carregaMapa);

  /* ============================================================
     FOLHA: treino experimental
     ============================================================ */
  const folha = $("#folha"), eAno = $("#eAno"), eNome = $("#eNome"), eResp = $("#eResp"), eMsg = $("#eMsg");
  eAno.innerHTML = opcoesAno(anoPadrao);
  let posFolha = null, msgEditada = false, focoAntes = null;
  const nomePos = s => (POS.find(p => p[0] === s) || [, ""])[1].toLowerCase();
  function montaMsg() {
    const ano = +eAno.value, { idade, cat } = categoriaDe(ano), nome = eNome.value.trim() || "meu filho(a)";
    const ts = cat ? turmasDa(cat.sub) : [];
    $("#eTurma").innerHTML = cat ? `Turma provável: <b>${cat.sub} · ${cat.apelido}</b>${ts.length ? ` (${ts.map(diasTexto).join(" · ")})` : ""}` : "";
    if (msgEditada) return;
    eMsg.value = `Olá, Decoril! Vi a página de vocês e quero agendar um treino experimental.\n` +
      `Atleta: ${nome} (nascido em ${ano}, ${idade} anos${cat ? " · " + cat.sub : ""})` + (posFolha ? `\nPosição favorita: ${nomePos(posFolha)}` : "") +
      (eResp.value.trim() ? `\nResponsável: ${eResp.value.trim()}` : "") + `\nQual o melhor dia e horário?`;
  }
  function abreFolha(pre = {}) {
    focoAntes = document.activeElement; msgEditada = false;
    if (pre.nome !== undefined) eNome.value = pre.nome || ""; else if (ficha.nome && !eNome.value) eNome.value = ficha.nome;
    eAno.value = anos.includes(pre.ano) ? pre.ano : (anos.includes(ficha.ano) ? ficha.ano : anoPadrao);
    posFolha = pre.pos || null;
    $("#eEnviar").textContent = D.whatsapp ? "Enviar no WhatsApp" : "Copiar e abrir o Direct";
    $("#eDica").textContent = D.whatsapp ? "Abre o WhatsApp com a mensagem pronta." : "A mensagem é copiada: é só colar no Direct do @" + D.instagram + ".";
    montaMsg(); folha.hidden = false; document.body.style.overflow = "hidden";
    setTimeout(() => (eResp.value ? eNome : eResp).focus(), 60);
  }
  function fechaFolha() { folha.hidden = true; document.body.style.overflow = ""; focoAntes?.focus?.(); }
  $$(".js-experimental").forEach(b => b.addEventListener("click", () => abreFolha()));
  $$("[data-fechar]", folha).forEach(b => b.addEventListener("click", fechaFolha));
  [eNome, eResp].forEach(i => i.addEventListener("input", montaMsg)); eAno.addEventListener("change", montaMsg);
  eMsg.addEventListener("input", () => { msgEditada = true; });
  $("#folhaForm").addEventListener("submit", e => { e.preventDefault(); enviar(eMsg.value); });
  addEventListener("keydown", e => { if (e.key === "Escape") { if (!folha.hidden) fechaFolha(); if (!lupa.hidden) lupa.hidden = true; } });

  /* ============================================================
     ROLAGEM: tudo que depende da posição
     ============================================================ */
  const vista = new IntersectionObserver(ents => ents.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target; el.classList.add("vista", "visto");
    if (el.matches(".placar")) $$("[data-conta]", el).forEach(contar);
    if (el.id === "mapa") carregaMapa();
    vista.unobserve(el);
  }), { rootMargin: "0px 0px -12% 0px" });
  $$(".foto, .marco, .placar").forEach(el => vista.observe(el));
  new IntersectionObserver(ents => ents.forEach(en => { if (en.isIntersecting) carregaMapa(); }), { rootMargin: "400px" }).observe($("#mapa"));
  $$(".titulo, .figurinha__palco, .cats, .semana, .prancheta, .pix, .mochila, .faq, .onde__mapa").forEach(el => { if (!el.closest(".treino")) { el.classList.add("surge"); vista.observe(el); } });

  const loboImg = $(".lobo-sec__arte img"), loboSec = $("#mascote"), finalGrito = $(".final__grito"), barra = $("#barraCel"), hero = $(".hero");
  let pedido = false, yAnterior = scrollY;
  function quadro() {
    pedido = false;
    const vh = innerHeight, y = scrollY;
    aoRolarTopo();
    // faixa muda de sentido com a rolagem
    const dy = y - yAnterior; yAnterior = y;
    if (dy) { faixaDir = dy > 0 ? -1 : 1; faixaVel = clamp(Math.abs(dy) * .6, 0, 18); }
    // manifesto
    const rm = manifesto.getBoundingClientRect();
    const pm = clamp((vh * .82 - rm.top) / (rm.height + vh * .35), 0, 1);
    const nAcesas = Math.round(pm * palavras.length);
    palavras.forEach((p, k) => p.classList.toggle("lida", k < nAcesas));
    // prancheta
    if (!reduz) {
      const rt = treinoSec.getBoundingClientRect();
      desenhaPrancheta(clamp(-rt.top / (rt.height - vh), 0, 1));
    }
    // linha do tempo
    const rl = lt.getBoundingClientRect();
    lt.style.setProperty("--prog", `${clamp((vh * .6 - rl.top) / rl.height, 0, 1) * 100}%`);
    // lobo parallax
    const rlb = loboSec.getBoundingClientRect();
    if (!reduz && rlb.bottom > 0 && rlb.top < vh) loboImg.style.transform = `scale(1.06) translateY(${((rlb.top + rlb.height / 2 - vh / 2) / vh * -40).toFixed(1)}px)`;
    // grito final enche
    const rf = finalGrito.getBoundingClientRect();
    finalGrito.style.setProperty("--enche", `${(clamp((vh * .9 - rf.top) / (vh * .6), 0, 1) * 100).toFixed(1)}%`);
    // barra do celular aparece depois do hero
    barra.classList.toggle("vis", y > hero.offsetHeight * .6 && (innerHeight + y) < document.body.scrollHeight - 140);
  }
  const pede = () => { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } };
  addEventListener("scroll", pede, { passive: true });
  addEventListener("resize", pede);
  quadro();

  // laço da faixa
  let tAnt = performance.now();
  function laco(t) {
    const dt = Math.min(50, t - tAnt); tAnt = t;
    faixaVel = lerp(faixaVel, 0, .04);
    faixaX += faixaDir * (0.06 + faixaVel * .05) * dt;
    const meia = faixa.scrollWidth / 2;
    if (faixaX <= -meia) faixaX += meia; if (faixaX > 0) faixaX -= meia;
    faixa.style.transform = `translate3d(${faixaX.toFixed(1)}px,0,0)`;
    requestAnimationFrame(laco);
  }
  if (!reduz) requestAnimationFrame(laco);
})();
