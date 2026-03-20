const S = {
    user: null,
    tx: [],
    budgets: [],
    goals: [],
    movType: "income",
    fType: "all",
    editId: null,
};

const CATS = {
    Salario: "💼",
    Comida: "🍽️",
    Transporte: "🚌",
    Entretenimiento: "🎬",
    Salud: "💊",
    Ropa: "👕",
    Educación: "📚",
    Servicios: "⚡",
    Otros: "📦",
};
const CCOLS = {
    Comida: "#E07070",
    Transporte: "#BEDCFE",
    Entretenimiento: "#C9B8F0",
    Salud: "#85BDA6",
    Ropa: "#D4A96A",
    Educación: "#7ed9a8",
    Servicios: "#3E885B",
    Otros: "#4E7068",
    Salario: "#85BDA6",
};
const MONTHS = [
    "Ene",
    "Feb",
    "Mar",
    "Abr",
    "May",
    "Jun",
    "Jul",
    "Ago",
    "Sep",
    "Oct",
    "Nov",
    "Dic",
];

function authTab(t) {
    document
        .getElementById("tab-login")
        .classList.toggle("active", t === "login");
    document.getElementById("tab-reg").classList.toggle("active", t === "reg");
    document.getElementById("form-login").style.display =
        t === "login" ? "block" : "none";
    document.getElementById("form-reg").style.display =
        t === "reg" ? "block" : "none";
}

function doLogin() {
    const email = document.getElementById("l-email").value.trim();
    const pass = document.getElementById("l-pass").value;
    if (!email || !pass) {
        toast("Completa los campos", "e");
        return;
    }
    const users = JSON.parse(localStorage.getItem("kz_u") || "[]");
    const u = users.find((x) => x.email === email && x.pass === pass);
    if (!u && !(email === "demo@kinzo.co" && pass === "123456")) {
        toast("Credenciales incorrectas", "e");
        return;
    }
    loadSession(u || { name: "Demo User", email: "demo@kinzo.co" });
}

function doRegister() {
    const n = document.getElementById("r-name").value.trim();
    const e = document.getElementById("r-email").value.trim();
    const p = document.getElementById("r-pass").value;
    if (!n || !e || !p) {
        toast("Completa los campos", "e");
        return;
    }
    const users = JSON.parse(localStorage.getItem("kz_u") || "[]");
    if (users.find((x) => x.email === e)) {
        toast("El correo ya existe", "e");
        return;
    }
    users.push({ name: n, email: e, pass: p });
    localStorage.setItem("kz_u", JSON.stringify(users));
    loadSession({ name: n, email: e });
    toast("¡Cuenta creada! 🌿", "s");
}

function loadSession(u) {
    S.user = u;
    const d = JSON.parse(localStorage.getItem(`kz_d_${u.email}`) || "{}");
    S.tx = d.tx || [];
    S.budgets = d.budgets || [];
    S.goals = d.goals || [];
    document.getElementById("auth-screen").style.display = "none";
    document.getElementById("app").style.display = "flex";
    const fn = u.name.split(" ")[0];
    document.getElementById("sb-av").textContent = u.name[0].toUpperCase();
    document.getElementById("sb-name").textContent = fn;
    document.getElementById("dash-fname").textContent = fn;
    document.getElementById("prof-av").textContent = u.name[0].toUpperCase();
    document.getElementById("prof-name").value = u.name;
    document.getElementById("prof-email").value = u.email;
    document.getElementById("m-date").value = new Date()
        .toISOString()
        .split("T")[0];
    const now = new Date();
    document.getElementById("f-month").value =
        `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    updateDash();
    checkBudAlerts();
}

function doLogout() {
    persist();
    Object.assign(S, {
        user: null,
        tx: [],
        budgets: [],
        goals: [],
        movType: "income",
        fType: "all",
        editId: null,
    });
    document.getElementById("app").style.display = "none";
    document.getElementById("auth-screen").style.display = "grid";
    toast("Sesión cerrada", "s");
}

function persist() {
    if (!S.user) return;
    localStorage.setItem(
        `kz_d_${S.user.email}`,
        JSON.stringify({ tx: S.tx, budgets: S.budgets, goals: S.goals }),
    );
}

// ── NAV ────────────────────────────────────────────────────
function go(view, el) {
    document
        .querySelectorAll(".view")
        .forEach((v) => v.classList.remove("active"));
    document
        .querySelectorAll(".sb-item")
        .forEach((b) => b.classList.remove("active"));
    document.getElementById(`view-${view}`).classList.add("active");
    if (el) el.classList.add("active");
    if (view === "dashboard") updateDash();
    if (view === "historial") renderHist();
    if (view === "reportes") renderReports();
    if (view === "presupuesto") renderBud();
    if (view === "metas") renderGoals();
    if (view === "perfil") renderProf();
}

function setType(t) {
    S.movType = t;
    document.getElementById("tt-inc").classList.toggle("active", t === "income");
    document.getElementById("tt-exp").classList.toggle("active", t === "expense");
    document.getElementById("ant-wrap").style.display =
        t === "expense" ? "block" : "none";
    document.getElementById("m-cat").value =
        t === "income" ? "Salario" : "Comida";
}

function saveMov() {
    const amt = parseFloat(document.getElementById("m-amt").value);
    const desc = document.getElementById("m-desc").value.trim();
    const cat = document.getElementById("m-cat").value;
    const date = document.getElementById("m-date").value;
    const isAnt =
        S.movType === "expense" && document.getElementById("m-ant").checked;
    if (!amt || amt <= 0) {
        toast("Monto inválido", "e");
        return;
    }
    if (!desc) {
        toast("Agrega descripción", "e");
        return;
    }
    S.tx.unshift({
        id: Date.now(),
        type: S.movType,
        amount: amt,
        desc,
        cat,
        date,
        isAnt,
    });
    persist();
    closeM("add-mov");
    document.getElementById("m-amt").value = "";
    document.getElementById("m-desc").value = "";
    document.getElementById("m-ant").checked = false;
    toast(
        S.movType === "income" ? "Ingreso guardado 📥" : "Gasto guardado 📤",
        "s",
    );
    updateDash();
    checkBudAlerts();
}

function delMov(id) {
    if (!confirm("¿Eliminar este movimiento?")) return;
    S.tx = S.tx.filter((t) => t.id !== id);
    persist();
    updateDash();
    renderHist();
    checkBudAlerts();
    toast("Movimiento eliminado", "s");
}

function editMov(id) {
    const t = S.tx.find((x) => x.id === id);
    if (!t) return;
    S.editId = id;
    document.getElementById("e-amt").value = t.amount;
    document.getElementById("e-desc").value = t.desc;
    document.getElementById("e-cat").value = t.cat;
    document.getElementById("e-date").value = t.date;
    openM("edit-mov");
}

function updateMov() {
    const t = S.tx.find((x) => x.id === S.editId);
    if (!t) return;
    t.amount = parseFloat(document.getElementById("e-amt").value);
    t.desc = document.getElementById("e-desc").value;
    t.cat = document.getElementById("e-cat").value;
    t.date = document.getElementById("e-date").value;
    persist();
    closeM("edit-mov");
    toast("Movimiento actualizado ✅", "s");
    updateDash();
    renderHist();
    checkBudAlerts();
}

function updateDash() {
    const now = new Date();
    const m = now.getMonth(),
        y = now.getFullYear();
    const thisM = S.tx.filter((t) => {
        const d = new Date(t.date);
        return d.getMonth() === m && d.getFullYear() === y;
    });
    const inc = thisM
        .filter((t) => t.type === "income")
        .reduce((s, t) => s + t.amount, 0);
    const exp = thisM
        .filter((t) => t.type === "expense")
        .reduce((s, t) => s + t.amount, 0);
    const ant = thisM.filter((t) => t.isAnt).reduce((s, t) => s + t.amount, 0);
    const bal =
        S.tx.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0) -
        S.tx.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    // hero
    document.getElementById("hero-bal").innerHTML =
        `<small>$</small><span>${n(bal)}</span>`;
    document.getElementById("hero-bal").querySelector("span").style.color =
        bal >= 0 ? "var(--text)" : "var(--danger)";
    document.getElementById("hero-inc").textContent = f(inc);
    document.getElementById("hero-exp").textContent = f(exp);
    document.getElementById("hero-ant").textContent = f(ant);
    // stats
    document.getElementById("st-count").textContent = S.tx.length;
    document.getElementById("st-inc").textContent = f(inc);
    document.getElementById("st-exp").textContent = f(exp);
    document.getElementById("st-ant").textContent = f(ant);
    document.getElementById("st-inc-c").textContent =
        thisM.filter((t) => t.type === "income").length + " registros";
    document.getElementById("st-exp-c").textContent =
        thisM.filter((t) => t.type === "expense").length + " registros";
    document.getElementById("st-ant-c").textContent =
        thisM.filter((t) => t.isAnt).length + " detectados";
    // list
    const l = document.getElementById("dash-list");
    const rec = S.tx.slice(0, 7);
    l.innerHTML = rec.length
        ? rec.map(txH).join("")
        : '<div class="empty"><div class="empty-ico">🌿</div>Sin movimientos aún</div>';
    drawBar("d-bar");
    drawDonut("d-donut", "d-legend");
}

function txH(t) {
    const cls = t.isAnt ? "ant" : t.type === "income" ? "inc" : "exp";
    const ico = t.isAnt ? "🐜" : t.type === "income" ? "📥" : "📤";
    return `<div class="tx-row">
    <div class="tx-dot ${cls}">${ico}</div>
    <div class="tx-info">
    <div class="tx-name">${t.desc}</div>
    <div class="tx-meta">${t.cat} · ${fd(t.date)} ${t.isAnt ? '<span class="chip ant">hormiga</span>' : ""}</div>
    </div>
    <div class="tx-amt ${t.type === "income" ? "inc" : "exp"}">${t.type === "income" ? "+" : "-"}${f(t.amount)}</div>
    <div class="tx-actions">
    <button class="k-btn-icon" onclick="editMov(${t.id})">✏️</button>
    <button class="k-btn-icon del" onclick="delMov(${t.id})">🗑</button>
    </div>
</div>`;
}

function drawBar(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const m2 = d.getMonth(),
            y2 = d.getFullYear();
        const inc = S.tx
            .filter((t) => {
                const dd = new Date(t.date);
                return (
                    t.type === "income" && dd.getMonth() === m2 && dd.getFullYear() === y2
                );
            })
            .reduce((s, t) => s + t.amount, 0);
        const exp = S.tx
            .filter((t) => {
                const dd = new Date(t.date);
                return (
                    t.type === "expense" &&
                    dd.getMonth() === m2 &&
                    dd.getFullYear() === y2
                );
            })
            .reduce((s, t) => s + t.amount, 0);
        months.push({ lbl: MONTHS[m2], inc, exp });
    }
    const mx = Math.max(...months.map((m) => Math.max(m.inc, m.exp)), 1);
    el.innerHTML = months
        .map(
            (m) => `
    <div class="bar-col">
    <div style="display:flex;gap:3px;align-items:flex-end;width:100%;height:100px">
        <div class="bar inc-bar" style="height:${(m.inc / mx) * 100}%;flex:1"></div>
        <div class="bar exp-bar" style="height:${(m.exp / mx) * 100}%;flex:1"></div>
    </div>
    <div class="bar-lbl">${m.lbl}</div>
    </div>`,
        )
        .join("");
}

function drawDonut(cid, lid) {
    const cv = document.getElementById(cid);
    const lel = document.getElementById(lid);
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const now = new Date();
    const exps = S.tx.filter((t) => {
        const d = new Date(t.date);
        return (
            t.type === "expense" &&
            d.getMonth() === now.getMonth() &&
            d.getFullYear() === now.getFullYear()
        );
    });
    const byCat = {};
    exps.forEach((t) => {
        byCat[t.cat] = (byCat[t.cat] || 0) + t.amount;
    });
    const cats = Object.keys(byCat);
    const tot = Object.values(byCat).reduce((s, v) => s + v, 0);
    ctx.clearRect(0, 0, 130, 130);
    if (!tot) {
        ctx.beginPath();
        ctx.arc(65, 65, 46, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(133,189,166,0.08)";
        ctx.fill();
        if (lel)
            lel.innerHTML =
                '<div style="font-size:11px;color:var(--text3)">Sin gastos este mes</div>';
        return;
    }
    let sa = -Math.PI / 2;
    cats.forEach((cat) => {
        const sl = (byCat[cat] / tot) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(65, 65);
        ctx.arc(65, 65, 46, sa, sa + sl);
        ctx.closePath();
        ctx.fillStyle = CCOLS[cat] || "#4E7068";
        ctx.fill();
        sa += sl;
    });
    ctx.beginPath();
    ctx.arc(65, 65, 26, 0, Math.PI * 2);
    ctx.fillStyle = "var(--card)";
    ctx.fill();
    if (lel) {
        lel.innerHTML = cats
            .map(
                (cat) => `
    <div class="legend-row">
        <div class="legend-sq" style="background:${CCOLS[cat] || "#4E7068"}"></div>
        <span>${cat}</span>
        <span class="legend-val">${f(byCat[cat])}</span>
    </div>`,
            )
            .join("");
    }
}

let fType = "all";
function setF(t, el) {
    fType = t;
    document
        .querySelectorAll(".f-btn")
        .forEach((b) => b.classList.remove("active"));
    el.classList.add("active");
    renderHist();
}

function renderHist() {
    let tx = [...S.tx];
    if (fType === "income") tx = tx.filter((t) => t.type === "income");
    if (fType === "expense") tx = tx.filter((t) => t.type === "expense");
    if (fType === "ant") tx = tx.filter((t) => t.isAnt);
    const cat = document.getElementById("f-cat").value;
    const mo = document.getElementById("f-month").value;
    if (cat) tx = tx.filter((t) => t.cat === cat);
    if (mo) tx = tx.filter((t) => t.date && t.date.startsWith(mo));
    const el = document.getElementById("hist-list");
    el.innerHTML = tx.length
        ? tx.map(txH).join("")
        : '<div class="empty"><div class="empty-ico">🔍</div>Sin resultados</div>';
}


function renderReports() {
    const now = new Date();
    const m = now.getMonth(),
        y = now.getFullYear();
    const thisM = S.tx.filter((t) => {
        const d = new Date(t.date);
        return d.getMonth() === m && d.getFullYear() === y;
    });
    const inc = thisM
        .filter((t) => t.type === "income")
        .reduce((s, t) => s + t.amount, 0);
    const exp = thisM
        .filter((t) => t.type === "expense")
        .reduce((s, t) => s + t.amount, 0);
    const ant = thisM.filter((t) => t.isAnt).reduce((s, t) => s + t.amount, 0);
    const rate = inc > 0 ? (((inc - exp) / inc) * 100).toFixed(1) : 0;
    document.getElementById("r-cards").innerHTML = `
    <div class="stat-card c2"><div class="stat-label">Ingresos del mes</div><div class="stat-val up">${f(inc)}</div></div>
    <div class="stat-card c3"><div class="stat-label">Gastos del mes</div><div class="stat-val down">${f(exp)}</div></div>
    <div class="stat-card c4"><div class="stat-label">Gastos hormiga</div><div class="stat-val warn">${f(ant)}</div></div>
    <div class="stat-card c1"><div class="stat-label">Tasa de ahorro</div><div class="stat-val neu">${rate}%</div></div>
`;
    drawBar("r-bar");
    drawDonut("r-donut", "r-legend");
    const ants = S.tx.filter((t) => t.isAnt);
    document.getElementById("r-ant-list").innerHTML = ants.length
        ? ants.map(txH).join("")
        : '<div class="empty"><div class="empty-ico">🐜</div>Sin gastos hormiga registrados</div>';
}


function saveBud() {
    const cat = document.getElementById("b-cat").value;
    const lim = parseFloat(document.getElementById("b-lim").value);
    if (!lim || lim <= 0) {
        toast("Límite inválido", "e");
        return;
    }
    const i = S.budgets.findIndex((b) => b.cat === cat);
    if (i >= 0) S.budgets[i].lim = lim;
    else S.budgets.push({ id: Date.now(), cat, lim });
    persist();
    closeM("add-bud");
    renderBud();
    checkBudAlerts();
    toast(`Presupuesto ${cat} guardado ✅`, "s");
}

function delBud(id) {
    S.budgets = S.budgets.filter((b) => b.id !== id);
    persist();
    renderBud();
    checkBudAlerts();
    toast("Presupuesto eliminado", "s");
}

function renderBud() {
    const now = new Date();
    const el = document.getElementById("bud-list");
    if (!S.budgets.length) {
        el.innerHTML =
            '<div class="k-card"><div class="empty"><div class="empty-ico">◈</div>No hay presupuestos configurados</div></div>';
        return;
    }
    el.innerHTML = S.budgets
        .map((b) => {
            const spent = S.tx
                .filter((t) => {
                    const d = new Date(t.date);
                    return (
                        t.type === "expense" &&
                        t.cat === b.cat &&
                        d.getMonth() === now.getMonth() &&
                        d.getFullYear() === now.getFullYear()
                    );
                })
                .reduce((s, t) => s + t.amount, 0);
            const pct = Math.min((spent / b.lim) * 100, 100).toFixed(1);
            const cl = pct >= 100 ? "r" : pct >= 80 ? "y" : "g";
            const em = pct >= 100 ? "🔴" : pct >= 80 ? "🟡" : "🟢";
            return `<div class="k-card" style="margin-bottom:14px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <span style="font-size:14px;font-weight:700">${CATS[b.cat] || "📦"} ${b.cat} ${em}</span>
        <button class="k-btn-icon del" onclick="delBud(${b.id})">🗑</button>
    </div>
    <div class="prog-head">
        <span class="prog-label" style="font-size:12px">${f(spent)} de ${f(b.lim)}</span>
        <span class="prog-nums">${pct}%</span>
    </div>
    <div class="prog-bar"><div class="prog-fill ${cl}" style="width:${pct}%"></div></div>
    ${pct >= 80 ? `<div class="prog-alert ${pct >= 100 ? "red" : "warn"}">${pct >= 100 ? "⚠️ Presupuesto superado" : "⚠️ Cerca del límite"}</div>` : ""}
    </div>`;
        })
        .join("");
}

function checkBudAlerts() {
    const now = new Date();
    let al = 0;
    S.budgets.forEach((b) => {
        const sp = S.tx
            .filter((t) => {
                const d = new Date(t.date);
                return (
                    t.type === "expense" &&
                    t.cat === b.cat &&
                    d.getMonth() === now.getMonth() &&
                    d.getFullYear() === now.getFullYear()
                );
            })
            .reduce((s, t) => s + t.amount, 0);
        if (sp >= b.lim * 0.8) al++;
    });
    const bd = document.getElementById("bud-badge");
    if (al) {
        bd.style.display = "flex";
        bd.textContent = al;
    } else bd.style.display = "none";
}


function saveGoal() {
    const name = document.getElementById("g-name").value.trim();
    const target = parseFloat(document.getElementById("g-target").value);
    const curr = parseFloat(document.getElementById("g-curr").value) || 0;
    const date = document.getElementById("g-date").value;
    if (!name) {
        toast("Ingresa el nombre", "e");
        return;
    }
    if (!target || target <= 0) {
        toast("Monto inválido", "e");
        return;
    }
    S.goals.push({ id: Date.now(), name, target, curr, date });
    persist();
    closeM("add-goal");
    renderGoals();
    toast("¡Meta creada! 🎯", "s");
}

function delGoal(id) {
    S.goals = S.goals.filter((g) => g.id !== id);
    persist();
    renderGoals();
    toast("Meta eliminada", "s");
}

function addToGoal(id) {
    const amt = parseFloat(prompt("¿Cuánto quieres agregar?"));
    if (isNaN(amt) || amt <= 0) return;
    const g = S.goals.find((x) => x.id === id);
    if (!g) return;
    g.curr = Math.min(g.curr + amt, g.target);
    persist();
    renderGoals();
    toast("¡Progreso actualizado! 💰", "s");
}

function renderGoals() {
    const el = document.getElementById("goals-list");
    if (!S.goals.length) {
        el.innerHTML =
            '<div class="k-card"><div class="empty"><div class="empty-ico">🎯</div>No hay metas. ¡Crea la primera!</div></div>';
        return;
    }
    el.innerHTML = S.goals
        .map((g) => {
            const pct = Math.min((g.curr / g.target) * 100, 100).toFixed(1);
            const cl = pct >= 100 ? "g" : pct >= 60 ? "y" : "r";
            const days = g.date
                ? Math.ceil((new Date(g.date) - new Date()) / (1000 * 60 * 60 * 24))
                : null;
            return `<div class="goal-item">
    <div class="goal-head">
        <div>
        <div class="goal-name">🎯 ${g.name}</div>
        <div class="goal-date">${g.date ? `📅 ${fd(g.date)}${days !== null ? ` · ${days > 0 ? days + " días" : " Vencida"}` : ""}` : ""}</div>
        </div>
        <div class="goal-actions">
        <button class="k-btn-icon" onclick="addToGoal(${g.id})" style="font-size:11px">+$</button>
        <button class="k-btn-icon del" onclick="delGoal(${g.id})">🗑</button>
        </div>
    </div>
    <div class="prog-head">
        <span class="prog-label" style="font-size:12px">${pct >= 100 ? "✅ ¡Meta alcanzada!" : pct + "% completado"}</span>
        <span class="prog-nums">${f(g.target - g.curr)} restante</span>
    </div>
    <div class="prog-bar"><div class="prog-fill ${cl}" style="width:${pct}%"></div></div>
    <div class="goal-amt">${f(g.curr)} ahorrados de ${f(g.target)}</div>
    </div>`;
        })
        .join("");
}

function saveProf() {
    const name = document.getElementById("prof-name").value.trim();
    const email = document.getElementById("prof-email").value.trim();
    if (!name || !email) {
        toast("Completa los campos", "e");
        return;
    }
    S.user.name = name;
    S.user.email = email;
    document.getElementById("sb-av").textContent = name[0].toUpperCase();
    document.getElementById("sb-name").textContent = name.split(" ")[0];
    document.getElementById("dash-fname").textContent = name.split(" ")[0];
    document.getElementById("prof-av").textContent = name[0].toUpperCase();
    persist();
    toast("Perfil actualizado ✅", "s");
}

function renderProf() {
    const inc = S.tx
        .filter((t) => t.type === "income")
        .reduce((s, t) => s + t.amount, 0);
    const exp = S.tx
        .filter((t) => t.type === "expense")
        .reduce((s, t) => s + t.amount, 0);
    document.getElementById("prof-stats").innerHTML = `
    <div style="display:flex;flex-direction:column;gap:0">
    ${[
            ["Movimientos registrados", S.tx.length, "var(--text)"],
            ["Total ingresos", f(inc), "var(--teal)"],
            ["Total gastos", f(exp), "var(--danger)"],
            [
                "Balance total",
                f(inc - exp),
                inc - exp >= 0 ? "var(--teal)" : "var(--danger)",
            ],
            ["Presupuestos activos", S.budgets.length, "var(--text)"],
            ["Metas de ahorro", S.goals.length, "var(--text)"],
        ]
            .map(
                ([l, v, c]) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid var(--border2)">
        <span style="font-size:13px;color:var(--text3)">${l}</span>
        <span style="font-family:var(--font-mono);font-size:13px;font-weight:500;color:${c}">${v}</span>
        </div>`,
            )
            .join("")}
    </div>`;
}

function openM(id) {
    document.getElementById(`m-${id}`).classList.add("open");
}
function closeM(id) {
    document.getElementById(`m-${id}`).classList.remove("open");
}

document.querySelectorAll(".modal-bg").forEach((el) => {
    el.addEventListener("click", function (e) {
        if (e.target === this) this.classList.remove("open");
    });
});

function f(n) {
    return "$" + Math.round(n).toLocaleString("es-CO");
}
function n(v) {
    return Math.round(v).toLocaleString("es-CO");
}
function fd(s) {
    if (!s) return "";
    const d = new Date(s + "T00:00:00");
    return d.toLocaleDateString("es-CO", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}
function toast(msg, type = "s") {
    const t = document.getElementById("toast");
    const ic = { s: "✓", e: "✕", w: "!" };
    t.innerHTML = `${ic[type] || "i"} ${msg}`;
    t.className = `toast ${type} show`;
    setTimeout(() => (t.className = `toast ${type}`), 3500);
}

// init
document.getElementById("app").style.display = "none";
