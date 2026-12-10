
const ECOG = [
  { value: "", label: "Selecciona…" , desc: "" },
  { value: "0", label: "0 Asintomático, actividad normal", desc: "Asintomático, actividad normal" },
  { value: "1", label: "1 Sintomático, puede deambular", desc: "Sintomático, puede deambular" },
  { value: "2", label: "2 Encamado <50% día, asistencia mínima", desc: "Encamado <50% día, asistencia mínima" },
  { value: "3", label: "3 Encamado >50% día, asistencia notable", desc: "Encamado >50% día, asistencia notable" },
  { value: "4", label: "4 Encamado todo el día, gravemente limitado", desc: "Encamado todo el día, gravemente limitado" },
  { value: "5", label: "5 Fallecido", desc: "Fallecido" },
];

const STORAGE_KEY = "sanare_nota_v1";

function $(sel, root=document){ return root.querySelector(sel); }
function $all(sel, root=document){ return Array.from(root.querySelectorAll(sel)); }

function loadState(){
  try{ return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
  catch(e){ return {}; }
}
function saveState(state){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function ensureStateShape(state){
  state.meta ??= {};
  state.text ??= {};
  state.ingreso ??= {};
  state.egreso ??= {};
  return state;
}

function bindTopFields(state){
  const map = {
    alergias: ["meta","alergias"],
    fecha: ["meta","fecha"],
    folio: ["meta","folio"],
    nombre: ["meta","nombre"],
    edad: ["meta","edad"],
    sexo: ["meta","sexo"],
    diagnostico: ["meta","diagnostico"],
    sintomas: ["text","sintomas"],
    hallazgos: ["text","hallazgos"],
    esquema: ["text","esquema"],
    intencion: ["text","intencion"],
    cicloDia: ["text","cicloDia"],
    proxima: ["text","proxima"],
    reporte: ["text","reporte"],
	    pronostico: ["text","pronostico"],
    realizo: ["text","realizo"],
  };

  Object.entries(map).forEach(([id, path])=>{
    const el = document.getElementById(id);
    if(!el) return;
    const [a,b] = path;
    // Compatibilidad: antes existía meta.seguro, ahora es meta.fecha
    if(id === "fecha"){
      el.value = state.meta?.fecha ?? state.meta?.seguro ?? "";
    } else {
      el.value = state[a]?.[b] ?? "";
    }
    el.addEventListener("input", ()=>{
      state[a] ??= {};
      state[a][b] = el.value;
      saveState(state);
    });
  });
}

function downloadWord(){
  // Genera un .doc (HTML compatible con Word) para edición.
  const v = (id)=> (document.getElementById(id)?.value ?? "").trim();
  const vit = (scope,key)=>{
    const el = document.querySelector(`[data-scope="${scope}"][data-key="${key}"]`);
    return (el?.value ?? "").trim();
  };

  const nombre = v("nombre") || "nota";
  const safeName = nombre.replace(/[^a-z0-9\-_ ]/gi, "").trim().replace(/\s+/g,"_") || "nota";
  const filename = `Nota_Evolucion_${safeName}.doc`;

  const html = `<!doctype html>
  <html><head><meta charset="utf-8">
  <title>Nota de evolución</title>
  <style>
    body{font-family:Arial,Helvetica,sans-serif; color:#111;}
    h1{margin:0 0 4px; font-size:18px;}
    .meta{margin:0 0 12px; font-size:12px; color:#444;}
    .box{border:1px solid #ddd; padding:10px; margin:10px 0; border-radius:8px;}
    .lbl{font-size:11px; letter-spacing:.08em; text-transform:uppercase; color:#666; margin-bottom:4px;}
    .row{display:flex; gap:10px; flex-wrap:wrap;}
    .col{flex:1; min-width:220px;}
    table{width:100%; border-collapse:collapse; font-size:12px;}
    th,td{border:1px solid #ddd; padding:6px; text-align:left; vertical-align:top;}
    th{background:#f5f5f5;}
    .muted{color:#666; font-size:11px;}
    .pre{white-space:pre-wrap;}
  </style></head>
  <body>
    <h1>Nota de evolución</h1>
    <div class="meta">Sanaré • Centro oncológico y alta especialidad</div>

    <div class="box">
      <div class="row">
        <div class="col"><div class="lbl">Alergias</div><div>${escapeHtml(v("alergias"))}</div></div>
        <div class="col"><div class="lbl">Fecha</div><div>${escapeHtml(v("fecha"))}</div></div>
        <div class="col"><div class="lbl">No. expediente</div><div>${escapeHtml(v("folio"))}</div></div>
      </div>
      <div style="height:10px"></div>
      <div class="row">
        <div class="col" style="flex:2"><div class="lbl">Nombre</div><div>${escapeHtml(v("nombre"))}</div></div>
        <div class="col"><div class="lbl">Edad</div><div>${escapeHtml(v("edad"))}</div></div>
        <div class="col"><div class="lbl">Sexo</div><div>${escapeHtml(v("sexo"))}</div></div>
      </div>
      <div style="height:10px"></div>
      <div><div class="lbl">Diagnóstico</div><div>${escapeHtml(v("diagnostico"))}</div></div>
    </div>

    <div class="box">
      <div class="lbl">Ingreso (signos vitales)</div>
      <table>
        <thead><tr>
          <th>Fecha</th><th>Hora</th><th>Peso</th><th>Talla</th><th>TA</th><th>FC</th><th>FR</th><th>SatO2</th><th>Temp</th><th>ECOG</th>
        </tr></thead>
        <tbody><tr>
          <td>${escapeHtml(vit("ingreso","fecha"))}</td>
          <td>${escapeHtml(vit("ingreso","hora"))}</td>
          <td>${escapeHtml(vit("ingreso","peso"))}</td>
          <td>${escapeHtml(vit("ingreso","talla"))}</td>
          <td>${escapeHtml(vit("ingreso","ta"))}</td>
          <td>${escapeHtml(vit("ingreso","fc"))}</td>
          <td>${escapeHtml(vit("ingreso","fr"))}</td>
          <td>${escapeHtml(vit("ingreso","sato2"))}</td>
          <td>${escapeHtml(vit("ingreso","temp"))}</td>
          <td>${escapeHtml(vit("ingreso","ecog"))}</td>
        </tr></tbody>
      </table>
      <div style="height:10px"></div>
      <div class="lbl">Egreso (signos vitales)</div>
      <table>
        <thead><tr>
          <th>Fecha</th><th>Hora</th><th>Peso</th><th>Talla</th><th>TA</th><th>FC</th><th>FR</th><th>SatO2</th><th>Temp</th><th>ECOG</th>
        </tr></thead>
        <tbody><tr>
          <td>${escapeHtml(vit("egreso","fecha"))}</td>
          <td>${escapeHtml(vit("egreso","hora"))}</td>
          <td>${escapeHtml(vit("egreso","peso"))}</td>
          <td>${escapeHtml(vit("egreso","talla"))}</td>
          <td>${escapeHtml(vit("egreso","ta"))}</td>
          <td>${escapeHtml(vit("egreso","fc"))}</td>
          <td>${escapeHtml(vit("egreso","fr"))}</td>
          <td>${escapeHtml(vit("egreso","sato2"))}</td>
          <td>${escapeHtml(vit("egreso","temp"))}</td>
          <td>${escapeHtml(vit("egreso","ecog"))}</td>
        </tr></tbody>
      </table>
      <div class="muted" style="margin-top:6px">Nota: ECOG se exporta como el valor seleccionado (0-5).</div>
    </div>

    <div class="box">
      <div class="row">
        <div class="col"><div class="lbl">Síntomas al interrogatorio dirigido</div><div class="pre">${escapeHtml(v("sintomas"))}</div></div>
        <div class="col"><div class="lbl">Hallazgos de la exploración física</div><div class="pre">${escapeHtml(v("hallazgos"))}</div></div>
      </div>
    </div>

    <div class="box">
      <div class="row">
        <div class="col"><div class="lbl">Esquema de tratamiento</div><div>${escapeHtml(v("esquema"))}</div></div>
        <div class="col"><div class="lbl">Próxima cita</div><div>${escapeHtml(v("proxima"))}</div></div>
      </div>
      <div style="height:10px"></div>
      <div class="row">
        <div class="col"><div class="lbl">Intención</div><div>${escapeHtml(v("intencion"))}</div></div>
        <div class="col"><div class="lbl">Ciclo / Día</div><div>${escapeHtml(v("cicloDia"))}</div></div>
      </div>
    </div>

	    <div class="box">
	      <div class="lbl">Reporte / Notas</div>
	      <div class="pre">${escapeHtml(v("reporte"))}</div>
	      <div style="height:10px"></div>
	      <div class="lbl">Pronóstico</div>
	      <div>${escapeHtml(v("pronostico"))}</div>
	      <div style="height:10px"></div>
	      <div class="lbl">Quién realizó</div>
	      <div>${escapeHtml(v("realizo"))}</div>
	    </div>
  </body></html>`;

  const blob = new Blob([html], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 1500);
}

function escapeHtml(str){
  return String(str ?? "")
    .replace(/&/g,"&amp;")
    .replace(/</g,"&lt;")
    .replace(/>/g,"&gt;")
    .replace(/\"/g,"&quot;")
    .replace(/'/g,"&#039;");
}

function populateEcogSelects(){
  $all(".ecogSelect").forEach(sel=>{
    sel.innerHTML = "";
    ECOG.forEach(item=>{
      const opt = document.createElement("option");
      opt.value = item.value;
      // Opciones: solo número (la explicación se muestra en popover)
      opt.textContent = item.value === "" ? item.label : item.label;
      sel.appendChild(opt);
    });
  });
}



function renderEcogPopover(scope, value){
  const pop = document.getElementById(`ecogPopover_${scope}`);
  if(!pop) return;
  const v = String(value ?? "");
  const items = ECOG.filter(x=>x.value!=="");
  const rows = items.map(it=>{
    const active = it.value===v ? "active" : "";
    return `<li class="ecogItem ${active}"><div class="n">${it.value}</div><div class="d">${it.desc}</div></li>`;
  }).join("");
  pop.innerHTML = `<div class="ttl">ECOG:</div><ul class="ecogList">${rows}</ul>`;
}

function showEcogPopover(scope){
  const pop = document.getElementById(`ecogPopover_${scope}`);
  if(!pop) return;
  pop.classList.add("show");
  pop.setAttribute("aria-hidden","false");
}

function hideEcogPopover(scope){
  const pop = document.getElementById(`ecogPopover_${scope}`);
  if(!pop) return;
  pop.classList.remove("show");
  pop.setAttribute("aria-hidden","true");
}

function bindVitals(state){
  $all("input[data-scope], select[data-scope]").forEach(el=>{
    const scope = el.dataset.scope;
    const key = el.dataset.key;
    el.value = state[scope]?.[key] ?? "";
    if(el.tagName === "SELECT" && key === "ecog"){
    }
    el.addEventListener("input", ()=>{
      state[scope] ??= {};
      state[scope][key] = el.value;
      saveState(state);
      if(el.tagName === "SELECT" && key === "ecog"){
        }
    });
    el.addEventListener("change", ()=>{
      state[scope] ??= {};
      state[scope][key] = el.value;
      saveState(state);
      if(el.tagName === "SELECT" && key === "ecog"){
        }
    });
  });
}

function bindPrint(){
  const printableFields = $all(".wrap input, .wrap select, .wrap textarea").map(control=>{
    const value = document.createElement("span");
    value.className = "printValue";
    control.after(value);
    function updateValue(){
      const captured = control.value;
      const empty = captured.trim() === "";
      const date = control.type === "date" && /^(\d{4,})-(\d{2})-(\d{2})$/.exec(captured);
      let text = captured;
      if(empty) text = control.dataset.scope ? "—" : "Sin capturar";
      else if(date) text = `${date[3]}/${date[2]}/${date[1]}`;
      else if(control.matches(".ecogSelect")) text = control.selectedOptions[0]?.label ?? captured;
      value.textContent = text;
      value.classList.toggle("printValue--empty", empty);
    }

    control.addEventListener("input", updateValue);
    control.addEventListener("change", updateValue);
    updateValue();
    return updateValue;
  });
  document.body.classList.add("printReady");

  const updatePrintValues = ()=>printableFields.forEach(updateValue=>updateValue());
  const printStyles = $("#printStyles");
  const page = $(".printPage");
  const sheet = $(".printSheet");

  window.addEventListener("beforeprint", ()=>{
    updatePrintValues();
    // The browser can fire beforeprint before it activates print media.
    printStyles.media = "all";
    try {
      const padding = getComputedStyle(page);
      const available = page.clientHeight - parseFloat(padding.paddingTop) - parseFloat(padding.paddingBottom);
      sheet.style.removeProperty("--print-scale");
      if(sheet.getBoundingClientRect().height > available){
        let lower = 0;
        let upper = 1;
        for(let step = 0; step < 12; step++){
          const candidate = (lower + upper) / 2;
          sheet.style.setProperty("--print-scale", candidate);
          if(sheet.getBoundingClientRect().height <= available) lower = candidate;
          else upper = candidate;
        }
        sheet.style.setProperty("--print-scale", lower || upper);
      }
    } finally {
      printStyles.media = "print";
    }
  });
  window.addEventListener("afterprint", ()=>sheet.style.removeProperty("--print-scale"));
  $("#btnPrint").addEventListener("click", ()=>{
    updatePrintValues();
    window.print();
  });
}

function bindActions(){
  const wordBtn = $("#btnWord");
  if(wordBtn){
    wordBtn.addEventListener("click", downloadWord);
  }
  $("#btnReset").addEventListener("click", ()=>{
    if(!confirm("¿Seguro que deseas limpiar todos los datos guardados en este navegador?")) return;
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  });
}

(function init(){
  let state = ensureStateShape(loadState());
  populateEcogSelects();
  bindTopFields(state);
  bindVitals(state);
  bindPrint();
  bindActions();

  // ECOG popovers (se actualizan al seleccionar)
  renderEcogPopover("ingreso", state.ingreso.ecog ?? "");
  renderEcogPopover("egreso", state.egreso.ecog ?? "");
})();


document.addEventListener("click", (e)=>{
  const t = e.target;
  // si haces click dentro del wrapper, no ocultes
  if(t && (t.closest && t.closest(".ecogWrap"))) return;
  hideEcogPopover("ingreso");
  hideEcogPopover("egreso");
});
