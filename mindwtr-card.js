const labels = {
  open: "Offen",
  inbox: "Eingang",
  next: "Nächstes",
  waiting: "Abwarten",
  someday: "Irgendwann",
  reference: "Referenz",
  done: "Erledigt",
};
const keys = Object.keys(labels);
const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const options = (map, value) =>
  Object.entries(map)
    .map(
      ([k, v]) =>
        `<option value="${esc(k)}" ${k === value ? "selected" : ""}>${esc(v)}</option>`,
    )
    .join("");
const dateKey = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const day = (d) => (!d ? "" : d.length === 10 ? d : dateKey(new Date(d)));
function accounts(h) {
  const result = {};
  for (const [id, s] of Object.entries(h.states)) {
    if (!id.startsWith("todo.")) continue;
    const name = s.attributes.friendly_name || "";
    const k = keys.find((k) => name.endsWith(" " + labels[k]));
    if (!k || !name.startsWith("Mindwtr ")) continue;
    const prefix = name.slice(0, -labels[k].length - 1);
    const a = (result[prefix] ??= {});
    a[k] = a[k] ? false : id;
  }
  return Object.entries(result).filter(
    ([, a]) =>
      keys.every((k) => a[k]) &&
      new Set(
        Object.values(a)
          .map((id) => h.entities?.[id]?.config_entry_id)
          .filter(Boolean),
      ).size <= 1,
  );
}
const style = `
ha-card.mini{padding:10px 14px}.mini header{margin:2px 0 6px}.mini h2{font-size:16px}.mini .row{min-height:44px;padding-block:2px}.mini .row:last-child{border-bottom:0}
:host{display:block;color:var(--primary-text-color,#20242b);font:14px var(--primary-font-family,system-ui)}
*{box-sizing:border-box}ha-card{display:block;background:var(--ha-card-background,var(--card-background-color,#fff));padding:16px;border-radius:var(--ha-card-border-radius,14px);--p:var(--primary-color,#376599);--soft:color-mix(in srgb,var(--p) 12%,transparent);--muted:var(--secondary-text-color,#646870);--line:var(--divider-color,#ddd)}
header,nav,.row,.actions{display:flex;align-items:center;gap:8px}header{margin-bottom:14px}h2{font-size:19px;font-weight:550;margin:0;flex:1;overflow-wrap:anywhere}
button,select,input,textarea{font:inherit;color:inherit;background:transparent;border:0;border-radius:8px;padding:9px;min-width:0}button,select{cursor:pointer}button:hover,select:hover{background:var(--soft)}button:disabled,select:disabled{opacity:.55}
option{background:var(--card-background-color,white);color:var(--primary-text-color,#222)}
nav{flex-wrap:wrap;overflow-x:auto;gap:4px;scrollbar-width:thin;padding-bottom:6px}nav button{flex:none;white-space:nowrap;color:var(--muted);font-size:13px}nav button.active,.primary{background:var(--p);color:var(--text-primary-color,white)}
.row{min-height:60px;border-bottom:1px solid var(--line);padding:5px 0}.task{text-align:left;flex:1;overflow-wrap:anywhere;padding:8px 2px;font-weight:500}small{display:block;color:var(--muted);font-size:12px;margin-top:4px;font-weight:400}.late,.error{color:var(--error-color,#b53228)}.finished .task{text-decoration:line-through}
input[type=checkbox]{width:20px;height:20px;accent-color:var(--p);cursor:pointer;flex:none}
.row select{max-width:38%;font-size:12px;background:var(--soft);border-radius:16px;padding:8px 5px}
form,label{display:grid;gap:6px}form{padding:10px 0;gap:14px}label{font-size:13px}form :is(input,textarea,select){border:1px solid var(--line);width:100%;font-size:16px}.actions{justify-content:flex-end}
p{color:var(--muted);overflow-wrap:anywhere}footer{margin-top:12px;color:var(--muted);font-size:12px}
.m3{--p:var(--md-sys-color-primary,var(--primary-color,#62548a));--soft:var(--md-sys-color-secondary-container,color-mix(in srgb,var(--p) 15%,transparent));border:0;border-radius:28px;background:var(--md-sys-color-surface-container,var(--card-background-color,#f5f2fa))}
.m3 .row{background:var(--md-sys-color-surface-container-high,color-mix(in srgb,var(--p) 6%,transparent));border:none;border-radius:5px;margin:2px 0;padding:7px 10px}.m3 .row:first-child{border-radius:20px 20px 5px 5px}.m3 .row:last-child{border-radius:5px 5px 20px 20px}.m3 .row:only-child{border-radius:20px}
.m3 button,.m3 input,.m3 textarea{border-radius:18px}.m3 nav button{border:1px solid var(--line);border-radius:24px;padding:9px 14px}.m3 nav .active,.m3 .row select{background:var(--soft);color:var(--md-sys-color-on-secondary-container,inherit);border-color:transparent}.m3 .primary{padding:12px 16px;color:var(--md-sys-color-on-primary,white)}
`;
class MindwtrCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("mindwtr-card-editor");
  }
  static getStubConfig(h) {
    return { entity: accounts(h)[0]?.[1].open || "", design: "classic" };
  }
  constructor() {
    super();
    this.root = this.attachShadow({ mode: "open" });
    this.tab = "open";
    this.stops = [];
    this.data = {};
    this.generation = 0;
  }
  setConfig(c) {
    this.mini = c.view === "mini";
    this.tab = this.mini ? (c.list ?? "next") : "open";
    this.limit = Number(c.limit ?? 3);
    if (
      !keys.includes(this.tab) ||
      (this.mini && (!Number.isSafeInteger(this.limit) || this.limit < 1))
    )
      throw new Error("Liste und positive ganze Anzahl prüfen");
    this.config = c;
    this.stop();
    this.sync();
  }
  set hass(h) {
    this.h = h;
    this.sync();
  }
  connectedCallback() {
    this.sync();
    this.timer = setInterval(() => this.draw(), 60000);
  }
  disconnectedCallback() {
    clearInterval(this.timer);
    this.stop();
  }
  stop() {
    this.generation++;
    this.stops.splice(0).forEach((f) => f());
    this.signature = null;
    this.ids = null;
    this.data = {};
    this.editing = false;
    this.error = "";
    this.busy = false;
  }
  sync() {
    if (!this.isConnected || !this.h || !this.config) return;
    const h = this.h,
      c = this.config;
    if (
      this.states === h.states &&
      this.conn === h.connection &&
      this.signature
    )
      return;
    this.states = h.states;
    const list = accounts(h);
    const pair = c.lists
      ? [c.title || "Mindwtr", c.lists]
      : c.entity
        ? list.find(([, a]) => a.open === c.entity)
        : list.length === 1
          ? list[0]
          : null;
    const valid =
      pair &&
      keys.every(
        (k) =>
          pair[1][k] &&
          h.states[pair[1][k]] &&
          !["unavailable", "unknown"].includes(h.states[pair[1][k]].state),
      );
    const signature = valid ? JSON.stringify(pair) : "missing";
    if (this.signature === signature && this.conn === h.connection) return;
    this.stop();
    this.conn = h.connection;
    this.signature = signature;
    this.ids = valid ? pair[1] : null;
    if (!valid) {
      this.draw();
      return;
    }
    this.title = c.title || pair[0];
    const gen = this.generation;
    for (const key of keys) {
      h.connection
        .subscribeMessage(
          (msg) => {
            if (gen !== this.generation) return;
            this.data[key] = msg.items || [];
            this.draw();
          },
          { type: "todo/item/subscribe", entity_id: this.ids[key] },
        )
        .then((f) => (gen === this.generation ? this.stops.push(f) : f()))
        .catch((e) => {
          if (gen === this.generation) {
            this.error = e.message || "Listen konnten nicht geladen werden";
            this.draw();
          }
        });
    }
    this.draw();
  }
  async write(domain, service, args, id) {
    if (this.busy) return;
    const gen = this.generation;
    this.busy = true;
    this.root
      .querySelectorAll("button,input,textarea,select")
      .forEach((x) => (x.disabled = true));
    try {
      await this.h.callService(domain, service, args, { entity_id: id });
      if (gen === this.generation) {
        this.editing = false;
        this.error = "";
      }
    } catch (e) {
      if (gen === this.generation) {
        this.error = e.message || "Änderung fehlgeschlagen";
        this.root.querySelector(".error").textContent = this.error;
      }
    } finally {
      if (gen === this.generation) {
        this.busy = false;
        this.root
          .querySelectorAll("form button,form input,form textarea,form select")
          .forEach((x) => (x.disabled = false));
        this.draw();
      }
    }
  }
  form(t = {}) {
    this.editing = true;
    const original = day(t.due);
    this.root
      .querySelectorAll("nav button,header button")
      .forEach((b) => (b.disabled = true));
    this.root.querySelector("main").innerHTML = `<form>
  <label>Aufgabe<input name="summary" required value="${esc(t.summary)}"></label>
  <label>Fällig am<input type="date" name="due" value="${original}"></label>
  <label>Beschreibung<textarea rows="3" name="description">${esc(t.description)}</textarea></label>
  ${t.uid ? "" : `<label>Liste<select name="list">${options({ ...labels, open: "Automatisch", done: undefined }, this.tab === "done" ? "open" : this.tab)}</select></label>`}
  <div class="actions"><button type="button">Abbrechen</button><button class="primary">Speichern</button></div></form>`;
    const f = this.root.querySelector("form");
    f.querySelector('[value="done"]')?.remove();
    f.querySelector("button").onclick = () => {
      this.editing = false;
      this.draw();
    };
    f.elements.summary.focus();
    f.onsubmit = (e) => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(f));
      if (!v.summary.trim()) return;
      const args = { item: t.uid || v.summary.trim() };
      if (t.uid && v.summary.trim() !== t.summary)
        args.rename = v.summary.trim();
      if (v.description !== (t.description || ""))
        args.description = v.description;
      if (v.due !== original) {
        if (v.due && t.due?.includes("T")) {
          const d = new Date(t.due);
          const [year, m, day] = v.due.split("-").map(Number);
          d.setFullYear(year, m - 1, day);
          args.due_datetime = d.toISOString();
        } else args.due_date = v.due || null;
      }
      this.write(
        "todo",
        t.uid ? "update_item" : "add_item",
        args,
        this.ids[v.list || this.tab],
      );
    };
  }
  draw() {
    if (!this.isConnected || !this.config || this.editing || this.busy) return;
    const r = this.root;
    const loading = !keys.every((k) => this.data[k]);
    const start = `<style>${style}</style><ha-card class="${this.config.design === "m3" ? "m3" : ""}"><div role="alert" class="error">${esc(this.error)}</div>`;
    if (!this.ids || loading) {
      r.innerHTML =
        start +
        "<p>" +
        (!this.ids
          ? "Bitte eine Mindwtr-Verbindung mit sieben verfügbaren Listen auswählen."
          : "Lade Aufgaben …") +
        "</p></ha-card>";
      return;
    }
    const statuses = new Map();
    for (const k of keys.slice(1))
      for (const t of this.data[k]) statuses.set(t.uid, k);
    const today = dateKey(new Date());
    const tasks = [...this.data[this.tab]].sort((a, b) =>
      (day(a.due) || "z").localeCompare(day(b.due) || "z"),
    );
    if (this.mini) tasks.splice(this.limit);
    const scroll = r.querySelector("nav")?.scrollLeft || 0;
    r.innerHTML =
      start +
      `<header><h2>${esc(this.title)}</h2><button class="primary">＋ Neu</button></header><nav>${keys.map((k) => `<button data-key="${k}" class="${this.tab === k ? "active" : ""}">${labels[k]} · ${this.data[k].length}</button>`).join("")}</nav><main><section>${
        tasks
          .map((t) => {
            const due = day(t.due),
              done = t.status === "completed",
              s = statuses.get(t.uid);
            const date =
              due === today
                ? "Heute"
                : due
                  ? new Date(due + "T12:00").toLocaleDateString("de-DE", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "";
            const time = t.due?.includes("T")
              ? new Date(t.due).toLocaleTimeString("de-DE", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "";
            return `<div class="row ${done ? "finished" : ""}"><input type="checkbox" aria-label="Erledigt: ${esc(t.summary)}" ${done ? "checked" : ""}><button class="task">${esc(t.summary)}${due ? `<small class="${due < today && !done ? "late" : ""}">${due < today && !done ? "Überfällig · " : ""}${date} ${time}</small>` : ""}</button><select aria-label="Status: ${esc(t.summary)}">${s ? "" : "<option disabled selected>Liste</option>"}${options(Object.fromEntries(keys.slice(1).map((k) => [k, labels[k]])), s)}</select></div>`;
          })
          .join("") || "<p>Keine Aufgaben in dieser Liste.</p>"
      }</section></main></ha-card>`;
    if (this.mini) {
      r.querySelector("nav").remove();
      r.querySelector("header button").remove();
      r.querySelector("ha-card").classList.add("mini");
      r.querySelector("h2").textContent = this.config.title || labels[this.tab];
    } else r.querySelector("nav").scrollLeft = scroll;
    if (!this.mini)
      r.querySelector("header button").onclick = () => {
        if (!this.editing) this.form();
      };
    r.querySelectorAll("nav button").forEach(
      (b) =>
        (b.onclick = () => {
          if (!this.editing) {
            this.tab = b.dataset.key;
            this.draw();
          }
        }),
    );
    r.querySelectorAll(".row").forEach((row, i) => {
      const t = tasks[i],
        id = this.ids[this.tab];
      row.querySelector("button").onclick = () => this.form(t);
      row.querySelector("input").onchange = (e) =>
        this.write(
          "todo",
          "update_item",
          {
            item: t.uid,
            status: e.target.checked ? "completed" : "needs_action",
          },
          id,
        );
      row.querySelector("select").onchange = (e) =>
        this.write(
          "mindwtr",
          "set_status",
          { uid: t.uid, status: e.target.value },
          id,
        );
    });
  }
}
class MindwtrEditor extends HTMLElement {
  constructor() {
    super();
    this.r = this.attachShadow({ mode: "open" });
  }
  setConfig(c) {
    this.c = c;
    this.render();
  }
  set hass(h) {
    this.h = h;
    this.render();
  }
  render() {
    if (!this.h || !this.c) return;
    const choices = Object.fromEntries(
      accounts(this.h).map(([name, a]) => [a.open, name]),
    );
    const sig = JSON.stringify([choices, this.c]);
    if (this.sig === sig) return;
    this.sig = sig;
    this.r.innerHTML = `<style>${style}</style><form><label>Verbindung<select name="entity">${options({ "": "Automatisch bei einer Verbindung", ...choices }, this.c.entity)}</select></label><label>Design<select name="design">${options({ classic: "Klassisch", m3: "Material 3" }, this.c.design)}</select></label><label>Ansicht<select name="view">${options({ full: "Alle Listen", mini: "Mini – eine Liste" }, this.c.view)}</select></label>${this.c.view === "mini" ? `<label>Liste<select name="list">${options(labels, this.c.list ?? "next")}</select></label><label>Maximale Anzahl<input required type="number" min="1" step="1" name="limit" value="${esc(this.c.limit ?? 3)}"></label>` : ""}<label>Titel<input name="title" value="${esc(this.c.title)}" placeholder="${this.c.view === "mini" ? "Listenname" : "Verbindungsname"}"></label></form>`;
    this.r.querySelector("form").onchange = (e) =>
      e.target.reportValidity() &&
      this.dispatchEvent(
        new CustomEvent("config-changed", {
          detail: {
            config: {
              ...this.c,
              [e.target.name]:
                e.target.name === "limit"
                  ? e.target.valueAsNumber
                  : e.target.value,
            },
          },
          bubbles: true,
          composed: true,
        }),
      );
  }
}
if (!customElements.get("mindwtr-card")) {
  customElements.define("mindwtr-card", MindwtrCard);
  customElements.define("mindwtr-card-editor", MindwtrEditor);
  (window.customCards ??= []).push({
    type: "mindwtr-card",
    name: "Mindwtr",
    description: "Aufgaben verwalten · Klassisch oder Material 3",
    preview: true,
  });
}
