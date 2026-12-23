const el = (id) => document.getElementById(id);
const escapeText = (t) =>
  String(t)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const fields = [
  ["name", "Sistema"],
  ["owner", "Responsável"],
  ["area", "Área"],
  ["model", "Modelo ou fornecedor"],
  ["purpose", "Finalidade", "text"],
  ["source", "Origem e categorias dos dados", "text"],
  ...dims.map(([label, ...options], i) => ["d" + i, label, options]),
  ["risk", "ARA · Risco e causa", "text"],
  ["control", "ARA · Controle e teste", "text"],
  ["residual", "ARA · Risco residual", "text"],
  ["people", "AIES · Pessoas afetadas e possíveis impactos", "text"],
  ["benefit", "AIES · Benefícios e alternativas", "text"],
  ["appeal", "AIES · Canal de contestação e reparação", "text"],
  [
    "decision",
    "Decisão",
    ["Em análise", "Aprovar", "Aprovar com condições", "Suspender", "Rejeitar"],
  ],
  ["approver", "Quem decidiu"],
  ["why", "Justificativa e evidências", "text"],
  ["action", "Ação de acompanhamento", "text"],
  ["lead", "Responsável pela ação"],
  ["due", "Prazo da ação", "date"],
  ["status", "Situação", ["Pendente", "Em andamento", "Concluída"]],
  ["review", "Próxima revisão", "date"],
  ["metric", "Indicador, limite e frequência", "text"],
  ["monitor", "Último resultado e providências", "text"],
];
const tabs = ["Ver", "Pesar", "ARA e AIES", "Agir"],
  bounds = [0, 6, 12, 18, fields.length];
const key = "vpa-0.1",
  form = el("form");
let rows = [],
  demo = false,
  current = -1,
  step = 0;
function sample(a) {
  return Object.fromEntries(fields.map(([k], i) => [k, a[i] ?? ""]));
}
const samples = [
  sample([
    "Triagem de currículos",
    "Equipe de RH",
    "Pessoas",
    "Modelo de teste",
    "Ordenar candidaturas para revisão humana",
    "Currículos sintéticos",
    1,
    2,
    1,
    1,
    1,
    1,
    "Viés de seleção causado pelo histórico de contratações",
    "Comparar taxas de seleção com e sem ordenação",
    "Pode persistir viés por região",
    "Candidatos podem perder oportunidades",
    "Reduzir tempo de revisão. Alternativa manual por dois avaliadores",
    "Revisão independente pelo RH",
    "Suspender",
    "Comitê de IA",
    "Aguardar resultado do teste de viés",
    "Executar teste em ambiente isolado",
    "Qualidade",
    "2027-01-15",
    "Em andamento",
    "2027-01-20",
    "Diferença entre taxas de seleção acima de 5 p.p. por lote",
    "Teste ainda pendente",
  ]),
  sample([
    "Assistente de atendimento",
    "Operações",
    "Suporte",
    "Simulador",
    "Sugerir respostas",
    "Chamados simulados",
    0,
    1,
    0,
    2,
    0,
    1,
  ]),
  sample([
    "Resumo de boletins",
    "Comunicação",
    "Conteúdo",
    "Simulador",
    "Resumir notícias",
    "Boletins públicos",
    0,
    0,
    0,
    1,
    0,
    0,
  ]),
];
function valid(data) {
  return (
    Array.isArray(data) &&
    data.every(
      (r) =>
        r &&
        fields.every(([k, , type], i) => {
          const v = r[k];
          return i >= 6 && i < 12
            ? Number.isInteger(v) && v >= 0 && v <= 2
            : typeof v === "string" &&
                v.length <= 2500 &&
                (i > 1 || v.trim()) &&
                (!Array.isArray(type) || type.includes(v)) &&
                (type !== "date" || !v || /^\d{4}-\d{2}-\d{2}$/.test(v));
        }),
    )
  );
}
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    if (!valid(data)) throw Error();
    rows = data;
  } catch {
    alert("Não foi possível carregar os dados locais. Confira o backup.");
  }
}
load();
function save(data) {
  if (!valid(data)) return alert("Confira os campos e as seis notas.");
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    alert("Armazenamento indisponível. Baixe o backup antes de sair.");
  }
  rows = data;
  demo = false;
  render();
  return true;
}
const all = () => (demo ? samples : rows);
const result = (r) => assess(dims.map((_, i) => r["d" + i]));
const date = (v) => (v ? v.split("-").reverse().join("/") : "Sem data");
const today = () => new Date().toLocaleDateString("sv-SE");
function visibleRows() {
  return all()
    .map((r, i) => ({ r, i, ...result(r) }))
    .filter(
      ({ r, priority }) =>
        (!el("filter").value || priority === el("filter").value) &&
        [r.name, r.owner, r.area]
          .join(" ")
          .toLowerCase()
          .includes(el("query").value.trim().toLowerCase()),
    );
}
function reset() {
  el("filter").value = el("query").value = "";
  render();
}
el("demo").onclick = () => {
  demo = !demo;
  reset();
};
function render() {
  const a = all();
  el("demo").textContent = demo ? "Voltar ao inventário" : "Ver exemplos";
  el("info").textContent = demo
    ? "Demonstração com dados fictícios. Ao salvar, você cria uma cópia no inventário."
    : "";
  el("stats").innerHTML = [
    "Sistemas",
    "Prioridade alta",
    "Ações abertas",
    "Revisões vencidas",
  ]
    .map(
      (s, i) =>
        "<div>" +
        s +
        "<b>" +
        [
          a.length,
          a.filter((r) => result(r).priority === "Alta").length,
          a.filter((r) => r.action && r.status !== "Concluída").length,
          a.filter((r) => r.review && r.review < today()).length,
        ][i] +
        "</b></div>",
    )
    .join("");
  const items = visibleRows();
  el("list").innerHTML = items.length
    ? "<table><thead><tr><th>Sistema / Área</th><th>Responsável</th><th>Prioridade</th><th>Decisão</th><th>Revisão</th><th></th></tr></thead><tbody>" +
      items
        .map(
          ({ r, i, score, priority }) =>
            "<tr><td>" +
            escapeText(r.name) +
            "<span>" +
            escapeText(r.area) +
            "</span></td><td>" +
            escapeText(r.owner) +
            '</td><td><b class="badge ' +
            priority +
            '">' +
            priority +
            " · " +
            score +
            "</b></td><td>" +
            (r.decision || "Em análise") +
            "</td><td>" +
            date(r.review) +
            '</td><td><button onclick="edit(' +
            i +
            ')">Abrir</button></td></tr>',
        )
        .join("") +
      "</tbody></table>"
    : a.length
      ? '<div style="padding:32px">Nenhum resultado. <button onclick="reset()">Limpar filtros</button></div>'
      : '<div style="padding:38px;text-align:center"><h2>Comece pelo primeiro sistema</h2><p>Registre a finalidade, avalie os riscos e defina quem acompanha a decisão.</p><button onclick="el(\'demo\').click()">Explorar 3 exemplos →</button></div>';
}
el("steps").innerHTML = tabs
  .map(
    (name, i) =>
      '<button type="button" onclick="go(' + i + ')">' + name + "</button>",
  )
  .join("");
function go(i) {
  step = i;
  tabs.forEach((_, j) => {
    el("steps").children[j].className = i === j ? "active" : "";
    el("fields").children[j].hidden = i !== j;
  });
  el("back").hidden = !i;
  el("next").hidden = i === 3;
  el("modal").scrollTop = 0;
}
el("next").onclick = () => go(step + 1);
el("back").onclick = () => go(step - 1);
function edit(i = -1) {
  current = demo ? -1 : i;
  const r = all()[i] || {};
  el("title").textContent = i < 0 ? "Novo sistema" : r.name;
  el("remove").hidden = current < 0;
  el("fields").innerHTML = tabs
    .map(
      (_, j) =>
        "<div>" +
        fields
          .slice(bounds[j], bounds[j + 1])
          .map(([k, label, type], n) => {
            const props =
              ' name="' +
              k +
              '" ' +
              ((j === 0 && n < 2) || j === 1 ? "required " : "") +
              ' maxlength="2500"';
            return (
              '<label class="' +
              (type === "text" ? "wide" : "") +
              '">' +
              label +
              ((j === 0 && n < 2) || j === 1 ? " *" : "") +
              (Array.isArray(type)
                ? "<select" +
                  props +
                  ">" +
                  (j === 1 ? '<option value="">Selecione</option>' : "") +
                  type
                    .map(
                      (v, l) =>
                        '<option value="' +
                        (j === 1 ? l : v) +
                        '">' +
                        (j === 1 ? l + " · " : "") +
                        v +
                        "</option>",
                    )
                    .join("") +
                  "</select>"
                : type === "text"
                  ? '<textarea rows="2"' + props + "></textarea>"
                  : '<input type="' + (type || "text") + '"' + props + ">") +
              "</label>"
            );
          })
          .join("") +
        "</div>",
    )
    .join("");
  fields.forEach(([k]) => {
    if (r[k] !== undefined) form.elements.namedItem(k).value = r[k];
  });
  go(0);
  preview();
  el("modal").showModal();
}
function preview() {
  const v = dims.map((_, i) => form.elements.namedItem("d" + i).value);
  if (v.includes("")) {
    el("result").textContent =
      "Para salvar, preencha sistema, responsável e as seis dimensões em Pesar.";
    return;
  }
  const { score, priority, flags } = assess(v.map(Number));
  el("result").textContent =
    "Prioridade " +
    priority.toLowerCase() +
    " · " +
    score +
    "/12 · Triagem experimental" +
    (flags.length ? " · Atenção a " + flags.join(", ") : "");
}
form.oninput = preview;
form.noValidate = true;
form.onsubmit = (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  for (let i = 0; i < fields.length; i++) {
    const [k] = fields[i];
    data[k] = data[k].trim();
    if ((i < 2 || (i >= 6 && i < 12)) && !data[k]) {
      go(i < 2 ? 0 : 1);
      form.elements.namedItem(k).focus();
      return;
    }
    if (i >= 6 && i < 12) data[k] = Number(data[k]);
  }
  if (data.decision !== "Em análise" && (!data.why || !data.approver)) {
    go(3);
    return alert("Informe quem decidiu e a justificativa.");
  }
  const copy = rows.slice();
  copy[current < 0 ? copy.length : current] = data;
  if (save(copy)) {
    reset();
    el("modal").close();
  }
};
el("remove").onclick = () => {
  if (current >= 0 && confirm("Excluir este sistema do inventário?")) {
    save(rows.filter((_, i) => i !== current));
    el("modal").close();
  }
};
function download(name, body, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function backup() {
  download(
    "vpa-" + today() + ".json",
    JSON.stringify(rows, null, 2),
    "application/json",
  );
}
el("file").onchange = async (e) => {
  try {
    const data = JSON.parse(await e.target.files[0].text());
    if (!valid(data)) throw Error();
    if (confirm("Adicionar " + data.length + " sistemas ao inventário?")) {
      save(rows.concat(data.map((r) => sample(fields.map(([k]) => r[k])))));
      reset();
    }
  } catch {
    alert("Arquivo inválido. Use um backup VPA.");
  }
  e.target.value = "";
};
function tableData() {
  return [
    ["Prioridade", "Nota", "Gatilhos", ...fields.map((f) => f[1])],
    ...visibleRows().map(({ r, priority, score, flags }) => [
      priority,
      score,
      flags.join(", "),
      ...fields.map(([k, , options], i) =>
        i >= 6 && i < 12 ? r[k] + " · " + options[r[k]] : r[k],
      ),
    ]),
  ];
}
function report() {
  const [head, ...data] = tableData();
  if (!data.length) return alert("Nenhum sistema para exportar.");
  el("print").innerHTML = data
    .map(
      (row) =>
        "<div><small>VPA · TRIAGEM EXPERIMENTAL · " +
        date(today()) +
        (demo ? " · EXEMPLO" : "") +
        "</small><h2>" +
        escapeText(row[3]) +
        "</h2>" +
        head
          .map(
            (h, i) =>
              "<p><b>" +
              h +
              "</b> — " +
              escapeText(row[i] || (row[i] === 0 ? "0" : "Sem registro")) +
              "</p>",
          )
          .join("") +
        "</div>",
    )
    .join("");
  window.print();
}
render();
function xlsx() {
  const data = tableData();
  if (data.length < 2) return alert("Nenhum sistema para exportar.");
  const ns = "http://schemas.openxmlformats.org/",
    main = ns + "spreadsheetml/2006/main",
    rel = ns + "officeDocument/2006/relationships";
  const link = (type, path) =>
    '<Relationships xmlns="' +
    ns +
    'package/2006/relationships"><Relationship Id="rId1" Type="' +
    rel +
    "/" +
    type +
    '" Target="' +
    path +
    '"/></Relationships>';
  const rowsXml = data
    .map(
      (row, i) =>
        '<row r="' +
        (i + 1) +
        '">' +
        row
          .map((v) =>
            typeof v === "number"
              ? "<c><v>" + v + "</v></c>"
              : '<c t="inlineStr"><is><t xml:space="preserve">' +
                escapeText(v).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "") +
                "</t></is></c>",
          )
          .join("") +
        "</row>",
    )
    .join("");
  const files = {
    "[Content_Types].xml":
      '<Types xmlns="' +
      ns +
      'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    "_rels/.rels": link("officeDocument", "xl/workbook.xml"),
    "xl/workbook.xml":
      '<workbook xmlns="' +
      main +
      '" xmlns:r="' +
      rel +
      '"><sheets><sheet name="' +
      (demo ? "Exemplos" : "Inventário") +
      '" sheetId="1" r:id="rId1"/></sheets></workbook>',
    "xl/_rels/workbook.xml.rels": link("worksheet", "worksheets/sheet1.xml"),
    "xl/worksheets/sheet1.xml":
      '<worksheet xmlns="' +
      main +
      '"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="31" width="33" customWidth="1"/></cols><sheetData>' +
      rowsXml +
      '</sheetData><autoFilter ref="A1:AE' +
      data.length +
      '"/></worksheet>',
  };
  download(
    "VPA-" + (demo ? "exemplos" : "inventario") + ".xlsx",
    fflate.zipSync(
      Object.fromEntries(
        Object.entries(files).map(([k, v]) => [k, fflate.strToU8(v)]),
      ),
    ),
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  );
}
