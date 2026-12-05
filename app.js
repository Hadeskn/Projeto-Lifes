const CHAVE_DADOS = "habitos_prototipo_v10";
const RAIO_CIRCULO = 36;
const CIRCUNFERENCIA_CIRCULO = 2 * Math.PI * RAIO_CIRCULO;
const RAIO_SEMANAL = 50;
const CIRCUNFERENCIA_SEMANAL = 2 * Math.PI * RAIO_SEMANAL;

const PESO_HABITO = 1;
const PESO_ROTINA = 2;

function obterDataISO(dataObj = new Date()) {
  const ano = dataObj.getFullYear();
  const mes = String(dataObj.getMonth() + 1).padStart(2, "0");
  const dia = String(dataObj.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function formatarDataBR(dataISO) {
  if (!dataISO || !dataISO.includes("-")) return dataISO || "";
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

function formatarDiaMes(dataISO) {
  if (!dataISO || !dataISO.includes("-")) return "";
  const [, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}`;
}

function converterDataBRParaISO(dataStr) {
  if (!dataStr) return null;
  if (dataStr.includes("-")) return dataStr;
  if (dataStr.includes("/")) {
    const [dia, mes, ano] = dataStr.split("/");
    if (dia && mes && ano) return `${ano}-${mes.padStart(2, "0")}-${dia.padStart(2, "0")}`;
  }
  return null;
}

function calcularDiasRestantes(dataISO) {
  if (!dataISO) return "";
  const alvo = new Date(`${dataISO}T12:00:00`);
  const hoje = new Date(`${obterDataISO()}T12:00:00`);
  const diffDias = Math.round((alvo - hoje) / (1000 * 60 * 60 * 24));
  if (diffDias > 0) return `Faltam ${diffDias} ${diffDias === 1 ? "dia" : "dias"}`;
  if (diffDias === 0) return "É hoje!";
  return `Prazo passou há ${Math.abs(diffDias)} ${Math.abs(diffDias) === 1 ? "dia" : "dias"}`;
}

function normalizarMoedasRotina(valor) {
  const n = Number(valor);
  if (!Number.isFinite(n)) return 5;
  return Math.max(3, Math.min(10, Math.round(n)));
}

function normalizarXpRotina(valor, moedasFallback = 5) {
  const n = Number(valor);
  if (!Number.isFinite(n) || n <= 0) {
    return Math.max(30, Math.min(300, normalizarMoedasRotina(moedasFallback) * 30));
  }
  return Math.max(30, Math.min(300, Math.round(n)));
}

function criarAtividadesExemploMesAtual() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");

  return [
    {
      id: 201,
      data: `${ano}-${mes}-04`,
      titulo: "Editar vídeo portfólio (30s motion)",
      moedas: 8,
      xp: 240,
      tipo: "Design / Vídeo",
      concluida: false
    },
    {
      id: 202,
      data: `${ano}-${mes}-04`,
      titulo: "Treino Peito e Ombro",
      moedas: 6,
      xp: 180,
      tipo: "Saúde / Treino",
      concluida: false
    },
    {
      id: 203,
      data: `${ano}-${mes}-05`,
      titulo: "Criar 2 peças de anúncio (Design)",
      moedas: 5,
      xp: 150,
      tipo: "Design / Vídeo",
      concluida: false
    }
  ];
}

const habitosIniciais = [
  { id: 1, nome: "Beber água (3L)", tipo: "Saúde", pontos: 2, status: "pendente" },
  { id: 2, nome: "Cardio (1h)", tipo: "Saúde", pontos: 3, status: "pendente" },
  { id: 3, nome: "Inglês (Duolingo)", tipo: "Estudos", pontos: 2, status: "pendente" },
  { id: 4, nome: "Treino de Mira", tipo: "Mira / Jogos", pontos: 1, status: "pendente" }
];

const itensLojaIniciais = [
  { id: 101, nome: "1 partida de CS", custo: 10 },
  { id: 102, nome: "1 partida de Valorant", custo: 10 },
  { id: 103, nome: "1 partida de LoL", custo: 10 },
  { id: 104, nome: "1 partida de Deadlock", custo: 10 },
  { id: 105, nome: "Doces", custo: 5 },
  { id: 106, nome: "1 hora de jogo diverso", custo: 20 }
];

const objetivosIniciais = [
  {
    id: 301,
    titulo: "Pegar +20 kg no supino",
    area: "Saúde / Treino",
    alvo: "+20 kg no ciclo",
    progresso: 20
  },
  {
    id: 302,
    titulo: "Montar portfólio de design e edição de vídeo",
    area: "Design / Vídeo",
    alvo: "5 peças completas",
    progresso: 35
  }
];

const metasIniciais = [
  {
    id: 401,
    titulo: "Montar meu PC gamer",
    dataAlvo: "2027-01-06",
    area: "Setup / Hardware",
    progresso: 40,
    concluida: false
  }
];

const areasPadrao = [
  "Design / Vídeo",
  "Estudos",
  "Saúde / Treino",
  "Mira / Jogos",
  "Disciplina",
  "Geral"
];

let habitoEditandoId = null;
let historicoEditandoIndex = null;
let dataSelecionadaISO = obterDataISO();
let mesCalendario = new Date().getMonth();
let anoCalendario = new Date().getFullYear();
let periodoFiltroDias = 7;
let timerAviso = null;

function normalizarPontos(valor) {
  const numero = Number(valor);
  if (numero <= 1) return 1;
  if (numero >= 3) return 3;
  return 2;
}

function formatarMoedas(valor) {
  const arredondado = Math.round(Number(valor || 0) * 10) / 10;
  const numStr = Number.isInteger(arredondado) ? String(arredondado) : arredondado.toFixed(1);
  return arredondado === 1 ? "1 moeda" : `${numStr} moedas`;
}

function formatarNumeroCurto(valor) {
  const arredondado = Math.round(Number(valor || 0) * 10) / 10;
  return Number.isInteger(arredondado) ? String(arredondado) : arredondado.toFixed(1);
}

function montarItensDiaSeAusente(dia) {
  if (Array.isArray(dia.itensDia) && dia.itensDia.length > 0) {
    return dia.itensDia;
  }

  const itens = [];
  if (Array.isArray(dia.feitos)) {
    dia.feitos.forEach((titulo) => {
      itens.push({ origem: "habito", titulo, moedas: 1, xp: 10, peso: PESO_HABITO, feito: true });
    });
  }
  if (Array.isArray(dia.naoFeitos)) {
    dia.naoFeitos.forEach((titulo) => {
      itens.push({ origem: "habito", titulo, moedas: 1, xp: 10, peso: PESO_HABITO, feito: false });
    });
  }
  return itens;
}

function carregarEstado() {
  const salvo =
    localStorage.getItem(CHAVE_DADOS) ||
    localStorage.getItem("habitos_prototipo_v9") ||
    localStorage.getItem("habitos_prototipo_v8") ||
    localStorage.getItem("habitos_prototipo_v7") ||
    localStorage.getItem("habitos_prototipo_v6") ||
    localStorage.getItem("habitos_prototipo_v5");

  if (salvo) {
    const parsed = JSON.parse(salvo);
    parsed.habitos = (parsed.habitos || []).map((h) => ({
      ...h,
      tipo: h.tipo || h.area || "Geral",
      pontos: normalizarPontos(h.pontos)
    }));
    parsed.bancoPontos = typeof parsed.bancoPontos === "number" ? parsed.bancoPontos : 0;
    parsed.xpTotal = typeof parsed.xpTotal === "number" ? parsed.xpTotal : 0;
    parsed.itensLoja = Array.isArray(parsed.itensLoja) && parsed.itensLoja.length
      ? parsed.itensLoja
      : itensLojaIniciais;
    parsed.compras = Array.isArray(parsed.compras) ? parsed.compras : [];
    parsed.historicoDias = (Array.isArray(parsed.historicoDias) ? parsed.historicoDias : []).map((d) => ({
      ...d,
      dataISO: d.dataISO || converterDataBRParaISO(d.data) || obterDataISO(),
      xpGanho: typeof d.xpGanho === "number" ? d.xpGanho : Math.round((d.pontosFeitos || 0) * 10),
      itensDia: montarItensDiaSeAusente(d)
    }));
    parsed.atividadesCalendario = (
      Array.isArray(parsed.atividadesCalendario)
        ? parsed.atividadesCalendario
        : criarAtividadesExemploMesAtual()
    ).map((a) => {
      const moedas = normalizarMoedasRotina(a.moedas ?? a.pontos ?? 5);
      const xp = normalizarXpRotina(a.xp, moedas);
      return {
        ...a,
        moedas,
        xp,
        tipo: a.tipo || "Geral"
      };
    });
    parsed.areasPersonalizadas = Array.isArray(parsed.areasPersonalizadas) && parsed.areasPersonalizadas.length
      ? parsed.areasPersonalizadas
      : areasPadrao;
    parsed.objetivos12Semanas = Array.isArray(parsed.objetivos12Semanas)
      ? parsed.objetivos12Semanas
      : objetivosIniciais;
    parsed.metasAnuais = Array.isArray(parsed.metasAnuais)
      ? parsed.metasAnuais
      : metasIniciais;
    parsed.dataRegistroISO = parsed.dataRegistroISO || obterDataISO();
    return parsed;
  }

  return {
    dataRegistroISO: obterDataISO(),
    habitos: habitosIniciais,
    bancoPontos: 0,
    xpTotal: 0,
    itensLoja: itensLojaIniciais,
    compras: [],
    historicoDias: [],
    atividadesCalendario: criarAtividadesExemploMesAtual(),
    areasPersonalizadas: areasPadrao,
    objetivos12Semanas: objetivosIniciais,
    metasAnuais: metasIniciais
  };
}

let estado = carregarEstado();

function salvarEstado() {
  localStorage.setItem(CHAVE_DADOS, JSON.stringify(estado));
}

function mostrarAviso(mensagem) {
  const el = document.getElementById("aviso-feedback");
  if (!el) return;
  el.textContent = mensagem;
  el.classList.remove("oculto");
  if (timerAviso) clearTimeout(timerAviso);
  timerAviso = setTimeout(() => {
    el.classList.add("oculto");
  }, 4500);
}

function renderizarOpcoesAreas(valorSelecionado = null) {
  const areas = estado.areasPersonalizadas || areasPadrao;
  const selects = [
    document.getElementById("ativ-tipo"),
    document.getElementById("select-tipo"),
    document.getElementById("edit-tipo")
  ];

  selects.forEach((sel) => {
    if (!sel) return;
    const atual = valorSelecionado || sel.value;
    sel.innerHTML = "";
    areas.forEach((area) => {
      const opt = document.createElement("option");
      opt.value = area;
      opt.textContent = area;
      sel.appendChild(opt);
    });
    if (atual && areas.includes(atual)) {
      sel.value = atual;
    }
  });
}

/* Cálculo junto de Hábitos (peso 1) e Rotina do dia (peso 2) */
function calcularResumoPontos() {
  const inputData = document.getElementById("input-data-finalizar");
  const dataRef = (inputData && inputData.value) || estado.dataRegistroISO || obterDataISO();

  const atividadesDoDia = estado.atividadesCalendario.filter((a) => a.data === dataRef);

  const pesoTotalHabitos = estado.habitos.length * PESO_HABITO;
  const pesoFeitoHabitos = estado.habitos.filter((h) => h.status === "fiz").length * PESO_HABITO;

  const pesoTotalRotina = atividadesDoDia.length * PESO_ROTINA;
  const pesoFeitoRotina = atividadesDoDia.filter((a) => a.concluida).length * PESO_ROTINA;

  const pesoTotal = pesoTotalHabitos + pesoTotalRotina;
  const pesoFeito = pesoFeitoHabitos + pesoFeitoRotina;

  const moedasHabitos = estado.habitos
    .filter((h) => h.status === "fiz")
    .reduce((acc, h) => acc + normalizarPontos(h.pontos), 0);
  const moedasRotina = atividadesDoDia
    .filter((a) => a.concluida)
    .reduce((acc, a) => acc + normalizarMoedasRotina(a.moedas), 0);

  const xpHabitos = estado.habitos
    .filter((h) => h.status === "fiz")
    .reduce((acc, h) => acc + normalizarPontos(h.pontos) * 10, 0);
  const xpRotina = atividadesDoDia
    .filter((a) => a.concluida)
    .reduce((acc, a) => acc + normalizarXpRotina(a.xp, a.moedas), 0);

  const moedasBrutasFeitas = moedasHabitos + moedasRotina;
  const xpGanho = xpHabitos + xpRotina;

  const percentual = pesoTotal === 0 ? 0 : Math.round((pesoFeito / pesoTotal) * 100);
  const abaixoDe70 = percentual < 70;
  const multiplicador = abaixoDe70 ? 0.5 : 1;
  const moedasRecompensadas = Math.round(moedasBrutasFeitas * multiplicador * 10) / 10;

  return {
    dataRef,
    atividadesDoDia,
    pesoFeito,
    pesoTotal,
    moedasBrutasFeitas,
    moedasRecompensadas,
    xpGanho,
    percentual,
    abaixoDe70
  };
}

function obterCorPorPercentual(percentual) {
  if (percentual <= 40) return "cor-vermelho";
  if (percentual <= 60) return "cor-amarelo";
  if (percentual < 100) return "cor-verde";
  return "cor-amarelo";
}

function inicializarCirculoProgresso() {
  const barra = document.getElementById("circulo-barra");
  if (barra) {
    barra.style.strokeDasharray = `${CIRCUNFERENCIA_CIRCULO}`;
    barra.style.strokeDashoffset = `${CIRCUNFERENCIA_CIRCULO}`;
  }

  const barraSemanal = document.getElementById("circulo-semanal-barra");
  if (barraSemanal) {
    barraSemanal.style.strokeDasharray = `${CIRCUNFERENCIA_SEMANAL}`;
    barraSemanal.style.strokeDashoffset = `${CIRCUNFERENCIA_SEMANAL}`;
  }
}

function atualizarCirculoProgresso(percentual) {
  const barra = document.getElementById("circulo-barra");
  if (!barra) return;

  const valorLimitado = Math.max(0, Math.min(100, percentual));
  const deslocamento =
    CIRCUNFERENCIA_CIRCULO - (valorLimitado / 100) * CIRCUNFERENCIA_CIRCULO;

  barra.style.strokeDashoffset = `${deslocamento}`;
  barra.classList.remove("cor-vermelho", "cor-amarelo", "cor-verde");
  barra.classList.add(obterCorPorPercentual(valorLimitado));
}

function filtrarDiasPorPeriodo(dias) {
  const hoje = new Date(`${obterDataISO()}T12:00:00`);
  const limite = new Date(hoje);
  limite.setDate(limite.getDate() - (dias - 1));

  return (estado.historicoDias || []).filter((item) => {
    const iso = item.dataISO || converterDataBRParaISO(item.data);
    if (!iso) return true;
    const dataItem = new Date(`${iso}T12:00:00`);
    return dataItem >= limite;
  });
}

function renderizarConsistenciaSemanal() {
  const diasSemana = filtrarDiasPorPeriodo(7);
  const resumoHoje = calcularResumoPontos();

  const registros = [...diasSemana];
  if (resumoHoje.pesoFeito > 0) {
    registros.push({
      percentual: resumoHoje.percentual
    });
  }

  let percentualSemanal = 0;
  if (registros.length > 0) {
    const somaPct = registros.reduce((acc, r) => acc + Number(r.percentual || 0), 0);
    percentualSemanal = Math.round(somaPct / registros.length);
  }

  const pctEl = document.getElementById("percentual-semanal");
  const detalheEl = document.getElementById("detalhe-semanal-dias");
  const barraSemanal = document.getElementById("circulo-semanal-barra");

  if (pctEl) pctEl.textContent = `${percentualSemanal}%`;
  if (detalheEl) {
    const qtd = registros.length;
    detalheEl.textContent = qtd === 1 ? "1 dia somado" : `${qtd} dias somados`;
  }

  if (barraSemanal) {
    const limitado = Math.max(0, Math.min(100, percentualSemanal));
    const offset = CIRCUNFERENCIA_SEMANAL - (limitado / 100) * CIRCUNFERENCIA_SEMANAL;
    barraSemanal.style.strokeDashoffset = `${offset}`;
    barraSemanal.classList.remove("cor-vermelho", "cor-amarelo", "cor-verde");
    barraSemanal.classList.add(obterCorPorPercentual(limitado));
  }
}

function renderizarGraficoEvolucao(diasFiltrados) {
  const svg = document.getElementById("grafico-evolucao");
  const labelsEl = document.getElementById("grafico-labels");
  if (!svg || !labelsEl) return;

  const ordenado = [...diasFiltrados].reverse().slice(-10);

  if (ordenado.length === 0) {
    svg.innerHTML = `
      <line x1="0" y1="115" x2="420" y2="115" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
      <text x="210" y="72" fill="#64748b" font-size="13" text-anchor="middle">
        Finalize dias para visualizar a evolução aqui
      </text>
    `;
    labelsEl.innerHTML = "";
    return;
  }

  const pontos = ordenado.map((item, idx) => {
    const x = ordenado.length === 1 ? 210 : 20 + (idx / (ordenado.length - 1)) * 380;
    const pct = Math.max(0, Math.min(100, Number(item.percentual || 0)));
    const y = 122 - (pct / 100) * 102;
    return { x, y, pct, data: item.data };
  });

  const polylinePts = pontos.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPts = `${pontos[0].x},128 ${polylinePts} ${pontos[pontos.length - 1].x},128`;

  const circulos = pontos
    .map(
      (p) =>
        `<circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#2dd4bf" stroke="#090c12" stroke-width="1.5" />`
    )
    .join("");

  svg.innerHTML = `
    <defs>
      <linearGradient id="gradArea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.32" />
        <stop offset="100%" stop-color="#2dd4bf" stop-opacity="0.0" />
      </linearGradient>
    </defs>
    <polygon points="${areaPts}" fill="url(#gradArea)" />
    <polyline fill="none" stroke="#2dd4bf" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" points="${polylinePts}" />
    ${circulos}
  `;

  labelsEl.innerHTML = ordenado
    .map((item) => `<span>${item.data.slice(0, 5)}</span>`)
    .join("");
}

function renderizarResumoPeriodo() {
  const diasFiltrados = filtrarDiasPorPeriodo(periodoFiltroDias);

  const xpSoma = diasFiltrados.reduce(
    (acc, d) => acc + Number(d.xpGanho ?? (d.pontosFeitos || 0) * 10),
    0
  );
  const moedasSoma = diasFiltrados.reduce((acc, d) => acc + Number(d.pontosGanhos || 0), 0);
  const diasPerfeitos = diasFiltrados.filter((d) => Number(d.percentual) === 100).length;
  const mediaConclusao = diasFiltrados.length
    ? Math.round(
        diasFiltrados.reduce((acc, d) => acc + Number(d.percentual || 0), 0) / diasFiltrados.length
      )
    : 0;

  document.getElementById("metrica-xp-valor").textContent = `${xpSoma}`;
  document.getElementById("metrica-conclusao-valor").textContent = `${mediaConclusao}%`;
  document.getElementById("metrica-moeda-valor").textContent = formatarNumeroCurto(moedasSoma);
  document.getElementById("metrica-perfeitos-valor").textContent = `${diasPerfeitos}`;

  const melhorTituloEl = document.getElementById("melhor-dia-titulo");
  const melhorDiaEl = document.getElementById("melhor-dia-texto");

  if (diasPerfeitos > 1) {
    melhorTituloEl.textContent = `Melhor dia ${diasPerfeitos}x`;
    melhorDiaEl.textContent = `Você teve ${diasPerfeitos} dias perfeitos (100%) neste período.`;
  } else if (diasFiltrados.length === 0) {
    melhorTituloEl.textContent = "Melhor dia";
    melhorDiaEl.textContent = "Nenhum dia finalizado neste período ainda.";
  } else {
    melhorTituloEl.textContent = "Melhor dia";
    const melhor = diasFiltrados.reduce((best, atual) => {
      const scoreAtual = Number(atual.percentual || 0) * 1000 + Number(atual.pontosGanhos || 0);
      const scoreBest = Number(best.percentual || 0) * 1000 + Number(best.pontosGanhos || 0);
      return scoreAtual > scoreBest ? atual : best;
    }, diasFiltrados[0]);

    const xpMelhor = melhor.xpGanho ?? (melhor.pontosFeitos || 0) * 10;
    melhorDiaEl.textContent =
      `${melhor.data} — ${melhor.percentual}% (${formatarMoedas(melhor.pontosGanhos)} • ${xpMelhor} XP)`;
  }

  renderizarGraficoEvolucao(diasFiltrados);
}

function renderizarBancoPontos() {
  const saldoTopo = document.getElementById("saldo-pontos");
  const saldoLoja = document.getElementById("saldo-loja");
  const textoSaldo = formatarMoedas(estado.bancoPontos);

  if (saldoTopo) saldoTopo.textContent = textoSaldo;
  if (saldoLoja) saldoLoja.textContent = textoSaldo;
}

/* Rotina do dia dentro da tela inicial de Hábitos */
function renderizarRotinaNaAbaHabitos() {
  const lista = document.getElementById("lista-rotina-habitos");
  if (!lista) return;

  const { dataRef, atividadesDoDia } = calcularResumoPontos();
  lista.innerHTML = "";

  if (!atividadesDoDia.length) {
    lista.innerHTML = `
      <li class="texto-suave">
        Nenhuma atividade na rotina para ${formatarDataBR(dataRef)}. Clique em <strong>+ Nova na rotina</strong> ou na aba <strong>Rotina</strong>.
      </li>
    `;
    return;
  }

  atividadesDoDia.forEach((ativ) => {
    const moedas = normalizarMoedasRotina(ativ.moedas);
    const xp = normalizarXpRotina(ativ.xp, moedas);
    const li = document.createElement("li");
    li.className = "item-habito";
    li.innerHTML = `
      <div class="info-habito">
        <span class="nome-habito">${ativ.titulo}</span>
        <div class="meta-tags">
          <span class="tag-tipo">${ativ.tipo}</span>
          <span class="badge badge-meta">Peso ${PESO_ROTINA}</span>
          <span class="tag-pontos">${formatarMoedas(moedas)}</span>
          <span class="tag-xp">${xp} XP</span>
        </div>
      </div>
      <div class="acoes-habito">
        <button
          type="button"
          class="btn-status ${ativ.concluida ? "ativo-fiz" : ""} btn-toggle-ativ-habitos"
          data-id="${ativ.id}"
        >
          ${ativ.concluida ? "Concluído" : "Concluir"}
        </button>
      </div>
    `;
    lista.appendChild(li);
  });
}

/* Histórico resumido bem simples: apenas data e porcentagem total, clicável */
function renderizarHistoricoDias() {
  const lista = document.getElementById("historico-dias");
  if (!lista) return;

  lista.innerHTML = "";

  if (!estado.historicoDias || estado.historicoDias.length === 0) {
    lista.innerHTML = `<li class="texto-suave">Nenhum dia finalizado ainda.</li>`;
    return;
  }

  estado.historicoDias.forEach((dia, idx) => {
    const pct = Number(dia.percentual || 0);
    const corClasse = obterCorPorPercentual(pct);

    const li = document.createElement("li");
    li.className = "item-historico-simples";
    li.dataset.index = String(idx);
    li.title = "Clique para ver, reconfigurar ou apagar este dia";

    li.innerHTML = `
      <span class="historico-data-texto">${dia.data}</span>
      <span class="historico-pct-pill ${corClasse}">${pct}%</span>
    `;

    lista.appendChild(li);
  });
}

function recalcularDiaHistorico(dia) {
  const itens = Array.isArray(dia.itensDia) ? dia.itensDia : [];

  const pesoTotal = itens.reduce((acc, it) => acc + Number(it.peso || PESO_HABITO), 0);
  const pesoFeito = itens
    .filter((it) => it.feito)
    .reduce((acc, it) => acc + Number(it.peso || PESO_HABITO), 0);

  const novoPercentual = pesoTotal === 0 ? 0 : Math.round((pesoFeito / pesoTotal) * 100);
  const mult = novoPercentual < 70 ? 0.5 : 1;

  const moedasBrutas = itens
    .filter((it) => it.feito)
    .reduce((acc, it) => acc + Number(it.moedas ?? it.pontos ?? 1), 0);

  const novasMoedas = Math.round(moedasBrutas * mult * 10) / 10;
  const novoXp = itens
    .filter((it) => it.feito)
    .reduce((acc, it) => acc + Number(it.xp ?? (it.moedas || 1) * 10), 0);

  const moedasAntigas = Number(dia.pontosGanhos || 0);
  const xpAntigo = Number(dia.xpGanho ?? (dia.pontosFeitos || 0) * 10);

  const diferencaMoedas = Math.round((novasMoedas - moedasAntigas) * 10) / 10;
  const diferencaXp = novoXp - xpAntigo;

  estado.bancoPontos = Math.max(0, Math.round((estado.bancoPontos + diferencaMoedas) * 10) / 10);
  estado.xpTotal = Math.max(0, (estado.xpTotal || 0) + diferencaXp);

  dia.percentual = novoPercentual;
  dia.pontosFeitos = moedasBrutas;
  dia.totalPontos = pesoTotal;
  dia.pontosGanhos = novasMoedas;
  dia.xpGanho = novoXp;
  dia.feitos = itens.filter((it) => it.feito).map((it) => it.titulo);
  dia.naoFeitos = itens.filter((it) => !it.feito).map((it) => it.titulo);
}

function apagarDiaHistorico(index) {
  const dia = estado.historicoDias[index];
  if (!dia) return;

  const moedasDia = Number(dia.pontosGanhos || 0);
  const xpDia = Number(dia.xpGanho ?? (dia.pontosFeitos || 0) * 10);

  estado.bancoPontos = Math.max(0, Math.round((estado.bancoPontos - moedasDia) * 10) / 10);
  estado.xpTotal = Math.max(0, (estado.xpTotal || 0) - xpDia);
  estado.historicoDias.splice(index, 1);

  fecharModalHistoricoDia();
  salvarEstado();
  renderizarHistoricoDias();
  renderizarBancoPontos();
  renderizarConsistenciaSemanal();
  renderizarResumoPeriodo();
  mostrarAviso(`Dia ${dia.data} apagado do histórico.`);
}

function renderizarModalHistoricoDia() {
  const lista = document.getElementById("lista-itens-historico-dia");
  const titulo = document.getElementById("titulo-modal-hist");
  const subtitulo = document.getElementById("subtitulo-modal-hist");
  if (!lista || historicoEditandoIndex === null) return;

  const dia = estado.historicoDias[historicoEditandoIndex];
  if (!dia) return;

  dia.itensDia = montarItensDiaSeAusente(dia);

  titulo.textContent = `Dia ${dia.data}`;
  subtitulo.textContent =
    `Total: ${dia.percentual}% • ${formatarMoedas(dia.pontosGanhos)} • ${dia.xpGanho || 0} XP`;

  lista.innerHTML = "";

  if (!dia.itensDia || dia.itensDia.length === 0) {
    lista.innerHTML = `
      <li class="texto-suave">
        Nenhum hábito ou atividade registrado neste dia. Você pode apagar este dia acima.
      </li>
    `;
    return;
  }

  dia.itensDia.forEach((item, itemIdx) => {
    const li = document.createElement("li");
    li.className = "item-atividade-modal";
    li.innerHTML = `
      <div class="info-habito">
        <span class="nome-habito">${item.titulo}</span>
        <div class="meta-tags">
          <span class="tag-tipo">${item.feito ? "Fez" : "Não fez"}</span>
        </div>
      </div>
      <div class="acoes-habito">
        <button
          type="button"
          class="btn-status ${item.feito ? "ativo-fiz" : "ativo-naofiz"} btn-toggle-hist-item"
          data-item-index="${itemIdx}"
        >
          ${item.feito ? "Fiz" : "Não fiz"}
        </button>
      </div>
    `;
    lista.appendChild(li);
  });
}

function abrirModalHistoricoDia(index) {
  if (!estado.historicoDias[index]) return;
  historicoEditandoIndex = index;
  renderizarModalHistoricoDia();
  document.getElementById("modal-historico-dia").classList.remove("oculto");
}

function fecharModalHistoricoDia() {
  historicoEditandoIndex = null;
  document.getElementById("modal-historico-dia").classList.add("oculto");
}

function renderizarHabitos() {
  const lista = document.getElementById("lista-habitos");
  const progressoEl = document.getElementById("progresso-hoje");
  const aviso70El = document.getElementById("regra-70-aviso");

  const { percentual, abaixoDe70 } = calcularResumoPontos();

  progressoEl.textContent = `${percentual}%`;

  if (abaixoDe70) {
    aviso70El.textContent = "Abaixo de 70%: ao finalizar o dia, você ganha 50% das moedas feitas.";
    aviso70El.className = "regra-70 penalidade";
  } else {
    aviso70El.textContent = "70% ou mais: ao finalizar o dia, você ganha 100% das moedas feitas.";
    aviso70El.className = "regra-70 bonus-ok";
  }

  atualizarCirculoProgresso(percentual);
  renderizarBancoPontos();
  renderizarConsistenciaSemanal();
  renderizarResumoPeriodo();
  renderizarRotinaNaAbaHabitos();

  lista.innerHTML = "";

  if (estado.habitos.length === 0) {
    lista.innerHTML = `<li class="texto-suave">Nenhum hábito cadastrado ainda. Adicione um acima.</li>`;
    return;
  }

  estado.habitos.forEach((habito) => {
    const pts = normalizarPontos(habito.pontos);
    const labelMoeda = pts === 1 ? "1 moeda" : `${pts} moedas`;
    const labelXp = `${pts * 10} XP`;

    const li = document.createElement("li");
    li.className = "item-habito";

    const classeFiz = habito.status === "fiz" ? "ativo-fiz" : "";
    const classeNaoFiz = habito.status === "naofiz" ? "ativo-naofiz" : "";

    li.innerHTML = `
      <div class="info-habito">
        <span class="nome-habito">${habito.nome}</span>
        <div class="meta-tags">
          <span class="tag-tipo">${habito.tipo}</span>
          <span class="badge badge-meta">Peso ${PESO_HABITO}</span>
          <span class="tag-pontos">${labelMoeda}</span>
          <span class="tag-xp">${labelXp}</span>
        </div>
      </div>
      <div class="acoes-habito">
        <button type="button" class="btn-status ${classeFiz}" data-id="${habito.id}" data-status="fiz">
          Fiz
        </button>
        <button type="button" class="btn-status ${classeNaoFiz}" data-id="${habito.id}" data-status="naofiz">
          Não fiz
        </button>
        <button type="button" class="btn-config" data-id="${habito.id}">
          Configurar
        </button>
        <button type="button" class="btn-excluir" data-id="${habito.id}" title="Excluir hábito">
          ✕
        </button>
      </div>
    `;

    lista.appendChild(li);
  });
}

function renderizarCalendario() {
  const grade = document.getElementById("grade-calendario");
  const tituloMes = document.getElementById("titulo-mes-ano");
  if (!grade || !tituloMes) return;

  const dataBase = new Date(anoCalendario, mesCalendario, 1);
  tituloMes.textContent = dataBase.toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric"
  });

  const primeiroDiaSemana = dataBase.getDay();
  const totalDiasMes = new Date(anoCalendario, mesCalendario + 1, 0).getDate();
  const hojeISO = obterDataISO();

  grade.innerHTML = "";

  for (let i = 0; i < primeiroDiaSemana; i++) {
    const vazio = document.createElement("div");
    vazio.className = "celula-dia vazio";
    grade.appendChild(vazio);
  }

  for (let dia = 1; dia <= totalDiasMes; dia++) {
    const mesStr = String(mesCalendario + 1).padStart(2, "0");
    const diaStr = String(dia).padStart(2, "0");
    const dataISO = `${anoCalendario}-${mesStr}-${diaStr}`;

    const celula = document.createElement("div");
    celula.className = "celula-dia";
    if (dataISO === dataSelecionadaISO) {
      celula.classList.add("selecionado");
    }
    celula.dataset.data = dataISO;

    const atividades = estado.atividadesCalendario.filter((a) => a.data === dataISO);
    const classeHoje = dataISO === hojeISO ? "hoje" : "";

    let htmlCards = "";
    atividades.forEach((ativ) => {
      const moedas = normalizarMoedasRotina(ativ.moedas);
      const xp = normalizarXpRotina(ativ.xp, moedas);
      const classeConcluida = ativ.concluida ? "concluida" : "";
      const textoStatus = ativ.concluida ? "☑ Concluído" : "☐ Pendente";
      const classeStatus = ativ.concluida ? "ok" : "";

      htmlCards += `
        <div class="mini-card-atividade ${classeConcluida}">
          <div class="mini-card-titulo">${ativ.titulo}</div>
          <div class="mini-card-tags">
            <span class="badge badge-meta">${moedas} moedas</span>
            <span class="badge badge-meta">${xp} XP</span>
          </div>
          <div class="mini-status ${classeStatus}">${textoStatus}</div>
          <div class="mini-card-tags">
            <span class="badge badge-meta">${ativ.tipo}</span>
          </div>
          <div class="mini-status">${formatarDiaMes(dataISO)}</div>
        </div>
      `;
    });

    celula.innerHTML = `
      <div class="topo-celula">
        <span class="numero-dia ${classeHoje}">${dia}</span>
      </div>
      <div class="mini-cards-dia">${htmlCards}</div>
    `;

    grade.appendChild(celula);
  }
}

function renderizarListaModalDia() {
  const lista = document.getElementById("lista-atividades-dia");
  const titulo = document.getElementById("titulo-modal-dia");
  if (!lista || !titulo) return;

  titulo.textContent = `Rotina de ${formatarDataBR(dataSelecionadaISO)}`;
  const atividades = estado.atividadesCalendario.filter((a) => a.data === dataSelecionadaISO);

  lista.innerHTML = "";

  if (atividades.length === 0) {
    lista.innerHTML = `<li class="texto-suave">Nenhuma atividade cadastrada para este dia. Adicione acima.</li>`;
    return;
  }

  atividades.forEach((ativ) => {
    const moedas = normalizarMoedasRotina(ativ.moedas);
    const xp = normalizarXpRotina(ativ.xp, moedas);
    const classeFiz = ativ.concluida ? "ativo-fiz" : "";

    const li = document.createElement("li");
    li.className = "item-atividade-modal";
    li.innerHTML = `
      <div class="info-habito">
        <span class="nome-habito">${ativ.titulo}</span>
        <div class="meta-tags">
          <span class="tag-tipo">${ativ.tipo}</span>
          <span class="tag-pontos">${formatarMoedas(moedas)}</span>
          <span class="tag-xp">${xp} XP</span>
        </div>
      </div>
      <div class="acoes-habito">
        <button type="button" class="btn-status ${classeFiz} btn-toggle-ativ" data-id="${ativ.id}">
          ${ativ.concluida ? "Concluído" : "Concluir"}
        </button>
        <button type="button" class="btn-excluir btn-excluir-ativ" data-id="${ativ.id}" title="Excluir atividade">
          ✕
        </button>
      </div>
    `;
    lista.appendChild(li);
  });
}

function abrirModalDia(dataISO) {
  dataSelecionadaISO = dataISO;
  document.getElementById("ativ-data").value = dataISO;
  document.getElementById("box-nova-area").classList.add("oculto");
  renderizarOpcoesAreas();
  renderizarCalendario();
  renderizarListaModalDia();
  document.getElementById("modal-dia").classList.remove("oculto");
}

function fecharModalDia() {
  document.getElementById("modal-dia").classList.add("oculto");
}

/* Aba Objetivos (Ciclo de 12 semanas) */
function renderizarObjetivos() {
  const lista = document.getElementById("lista-objetivos");
  if (!lista) return;

  lista.innerHTML = "";

  if (!estado.objetivos12Semanas || estado.objetivos12Semanas.length === 0) {
    lista.innerHTML = `<li class="texto-suave">Nenhum objetivo no ciclo de 12 semanas ainda.</li>`;
    return;
  }

  estado.objetivos12Semanas.forEach((obj) => {
    const pct = Math.max(0, Math.min(100, Number(obj.progresso || 0)));
    const li = document.createElement("li");
    li.className = "item-habito";
    li.innerHTML = `
      <div class="info-habito">
        <span class="nome-habito">${obj.titulo}</span>
        <div class="meta-tags">
          <span class="tag-tipo">${obj.area}</span>
          ${obj.alvo ? `<span class="badge badge-meta">${obj.alvo}</span>` : ""}
          <span class="tag-xp">${pct}% do ciclo</span>
        </div>
        <div class="barra-progresso-meta">
          <div class="barra-progresso-meta-fill" style="width: ${pct}%;"></div>
        </div>
      </div>
      <div class="acoes-habito">
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value="${pct}"
          class="input-range-meta"
          data-id="${obj.id}"
          aria-label="Progresso do objetivo"
        />
        <button type="button" class="btn-excluir btn-excluir-objetivo" data-id="${obj.id}" title="Excluir objetivo">
          ✕
        </button>
      </div>
    `;
    lista.appendChild(li);
  });
}

/* Aba Metas (com data alvo / ano) */
function renderizarMetas() {
  const lista = document.getElementById("lista-metas");
  if (!lista) return;

  lista.innerHTML = "";

  if (!estado.metasAnuais || estado.metasAnuais.length === 0) {
    lista.innerHTML = `<li class="texto-suave">Nenhuma meta cadastrada ainda.</li>`;
    return;
  }

  estado.metasAnuais.forEach((meta) => {
    const pct = meta.concluida ? 100 : Math.max(0, Math.min(100, Number(meta.progresso || 0)));
    const prazoTexto = calcularDiasRestantes(meta.dataAlvo);

    const li = document.createElement("li");
    li.className = "item-habito";
    li.innerHTML = `
      <div class="info-habito">
        <span class="nome-habito">${meta.titulo}</span>
        <div class="meta-tags">
          <span class="tag-tipo">${meta.area}</span>
          <span class="tag-pontos">Data: ${formatarDataBR(meta.dataAlvo)}</span>
          <span class="badge badge-meta">${prazoTexto}</span>
          <span class="tag-xp">${pct}%</span>
        </div>
        <div class="barra-progresso-meta">
          <div class="barra-progresso-meta-fill" style="width: ${pct}%;"></div>
        </div>
      </div>
      <div class="acoes-habito">
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value="${pct}"
          class="input-range-meta"
          data-id="${meta.id}"
          aria-label="Progresso da meta"
        />
        <button
          type="button"
          class="btn-status ${meta.concluida ? "ativo-fiz" : ""} btn-concluir-meta"
          data-id="${meta.id}"
        >
          ${meta.concluida ? "Concluída" : "Concluir"}
        </button>
        <button type="button" class="btn-excluir btn-excluir-meta" data-id="${meta.id}" title="Excluir meta">
          ✕
        </button>
      </div>
    `;
    lista.appendChild(li);
  });
}

function renderizarLoja() {
  const listaLoja = document.getElementById("lista-loja");
  const listaCompras = document.getElementById("historico-compras");
  renderizarBancoPontos();

  listaLoja.innerHTML = "";

  if (!estado.itensLoja.length) {
    listaLoja.innerHTML = `<li class="texto-suave">Nenhum item cadastrado na loja.</li>`;
  } else {
    estado.itensLoja.forEach((item) => {
      const podeComprar = estado.bancoPontos >= item.custo;
      const li = document.createElement("li");
      li.className = "item-loja";
      li.innerHTML = `
        <div class="info-habito">
          <span class="nome-habito">${item.nome}</span>
          <div class="meta-tags">
            <span class="tag-pontos">${formatarMoedas(item.custo)}</span>
          </div>
        </div>
        <div class="acoes-habito">
          <button
            type="button"
            class="btn-comprar"
            data-id="${item.id}"
            ${podeComprar ? "" : "disabled"}
          >
            Comprar (${item.custo})
          </button>
          <button
            type="button"
            class="btn-excluir btn-excluir-loja"
            data-id="${item.id}"
            title="Remover item da loja"
          >
            ✕
          </button>
        </div>
      `;
      listaLoja.appendChild(li);
    });
  }

  listaCompras.innerHTML = "";
  if (!estado.compras.length) {
    listaCompras.innerHTML = `<li class="texto-suave">Nenhuma recompensa comprada ainda.</li>`;
  } else {
    estado.compras.slice(0, 10).forEach((compra) => {
      const li = document.createElement("li");
      li.className = "item-compra";
      li.innerHTML = `
        <span><strong>${compra.nome}</strong> (${compra.data})</span>
        <span class="tag-pontos">-${formatarMoedas(compra.custo)}</span>
      `;
      listaCompras.appendChild(li);
    });
  }
}

function trocarAba(novaAba) {
  document.querySelectorAll(".aba-btn").forEach((btn) => {
    btn.classList.toggle("ativa", btn.dataset.aba === novaAba);
  });

  document.getElementById("aba-habitos").classList.toggle("ativa", novaAba === "habitos");
  document.getElementById("aba-rotina").classList.toggle("ativa", novaAba === "rotina");
  document.getElementById("aba-objetivos").classList.toggle("ativa", novaAba === "objetivos");
  document.getElementById("aba-metas").classList.toggle("ativa", novaAba === "metas");
  document.getElementById("aba-loja").classList.toggle("ativa", novaAba === "loja");

  if (novaAba === "rotina") renderizarCalendario();
  if (novaAba === "objetivos") renderizarObjetivos();
  if (novaAba === "metas") renderizarMetas();
  if (novaAba === "loja") renderizarLoja();
}

function abrirModalConfig(id) {
  const habito = estado.habitos.find((h) => h.id === id);
  if (!habito) return;

  habitoEditandoId = id;
  renderizarOpcoesAreas(habito.tipo);
  document.getElementById("edit-nome").value = habito.nome;
  document.getElementById("edit-tipo").value = habito.tipo;
  document.getElementById("edit-pontos").value = String(normalizarPontos(habito.pontos));

  document.getElementById("modal-config").classList.remove("oculto");
  document.getElementById("edit-nome").focus();
}

function fecharModalConfig() {
  habitoEditandoId = null;
  document.getElementById("modal-config").classList.add("oculto");
}

function renderizarTudo() {
  const inputData = document.getElementById("input-data-finalizar");
  if (inputData && !inputData.value) {
    inputData.value = estado.dataRegistroISO || obterDataISO();
  }
  const inputMetaData = document.getElementById("input-meta-data");
  if (inputMetaData && !inputMetaData.value) {
    inputMetaData.value = "2027-01-06";
  }
  renderizarOpcoesAreas();
  renderizarHabitos();
  renderizarHistoricoDias();
  renderizarCalendario();
  renderizarObjetivos();
  renderizarMetas();
  renderizarLoja();
}

/* Atalhos da seção Rotina dentro da aba Hábitos */
document.getElementById("btn-abrir-modal-rotina-hoje").addEventListener("click", () => {
  const { dataRef } = calcularResumoPontos();
  abrirModalDia(dataRef);
});

document.getElementById("btn-ir-aba-rotina").addEventListener("click", () => {
  trocarAba("rotina");
});

document.getElementById("lista-rotina-habitos").addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-toggle-ativ-habitos");
  if (!btn) return;
  const ativ = estado.atividadesCalendario.find((a) => a.id === Number(btn.dataset.id));
  if (!ativ) return;
  ativ.concluida = !ativ.concluida;
  salvarEstado();
  renderizarHabitos();
  renderizarCalendario();
});

/* Configurar nova área / tipo dentro do modal de Rotina */
document.getElementById("btn-toggle-nova-area").addEventListener("click", () => {
  const box = document.getElementById("box-nova-area");
  box.classList.toggle("oculto");
  if (!box.classList.contains("oculto")) {
    document.getElementById("input-nova-area").focus();
  }
});

document.getElementById("btn-salvar-nova-area").addEventListener("click", () => {
  const input = document.getElementById("input-nova-area");
  const novaArea = input.value.trim();
  if (!novaArea) return;

  if (!estado.areasPersonalizadas.includes(novaArea)) {
    estado.areasPersonalizadas.push(novaArea);
    salvarEstado();
  }

  renderizarOpcoesAreas(novaArea);
  document.getElementById("ativ-tipo").value = novaArea;
  input.value = "";
  document.getElementById("box-nova-area").classList.add("oculto");
});

/* Filtros de período */
document.querySelectorAll(".btn-periodo").forEach((btn) => {
  btn.addEventListener("click", () => {
    periodoFiltroDias = Number(btn.dataset.dias) || 7;
    document.querySelectorAll(".btn-periodo").forEach((b) => {
      b.classList.toggle("ativo", b === btn);
    });
    renderizarResumoPeriodo();
  });
});

/* Clicar em um dia no histórico resumido para reconfigurar ou apagar */
document.getElementById("historico-dias").addEventListener("click", (e) => {
  const item = e.target.closest(".item-historico-simples");
  if (!item) return;
  abrirModalHistoricoDia(Number(item.dataset.index));
});

document.getElementById("lista-itens-historico-dia").addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-toggle-hist-item");
  if (!btn || historicoEditandoIndex === null) return;

  const dia = estado.historicoDias[historicoEditandoIndex];
  if (!dia) return;

  dia.itensDia = montarItensDiaSeAusente(dia);
  const itemIdx = Number(btn.dataset.itemIndex);
  const alvo = dia.itensDia[itemIdx];
  if (!alvo) return;

  alvo.feito = !alvo.feito;
  recalcularDiaHistorico(dia);
  salvarEstado();
  renderizarModalHistoricoDia();
  renderizarHistoricoDias();
  renderizarBancoPontos();
  renderizarConsistenciaSemanal();
  renderizarResumoPeriodo();
});

document.getElementById("btn-apagar-dia-hist").addEventListener("click", () => {
  if (historicoEditandoIndex === null) return;
  apagarDiaHistorico(historicoEditandoIndex);
});

document.getElementById("btn-fechar-modal-hist").addEventListener("click", fecharModalHistoricoDia);

document.getElementById("modal-historico-dia").addEventListener("click", (e) => {
  if (e.target.id === "modal-historico-dia") fecharModalHistoricoDia();
});

/* Eventos da aba Objetivos (12 semanas) */
document.getElementById("form-objetivo").addEventListener("submit", (e) => {
  e.preventDefault();
  const inputTitulo = document.getElementById("input-objetivo-titulo");
  const selectArea = document.getElementById("input-objetivo-area");
  const inputAlvo = document.getElementById("input-objetivo-alvo");

  const titulo = inputTitulo.value.trim();
  if (!titulo) return;

  estado.objetivos12Semanas.unshift({
    id: Date.now(),
    titulo,
    area: selectArea.value,
    alvo: inputAlvo.value.trim(),
    progresso: 0
  });

  inputTitulo.value = "";
  inputAlvo.value = "";
  salvarEstado();
  renderizarObjetivos();
});

document.getElementById("lista-objetivos").addEventListener("input", (e) => {
  const range = e.target.closest(".input-range-meta");
  if (!range) return;
  const obj = estado.objetivos12Semanas.find((o) => o.id === Number(range.dataset.id));
  if (!obj) return;
  obj.progresso = Number(range.value);
  salvarEstado();
  renderizarObjetivos();
});

document.getElementById("lista-objetivos").addEventListener("click", (e) => {
  const btnDel = e.target.closest(".btn-excluir-objetivo");
  if (!btnDel) return;
  estado.objetivos12Semanas = estado.objetivos12Semanas.filter(
    (o) => o.id !== Number(btnDel.dataset.id)
  );
  salvarEstado();
  renderizarObjetivos();
});

/* Eventos da aba Metas */
document.getElementById("form-meta").addEventListener("submit", (e) => {
  e.preventDefault();
  const inputTitulo = document.getElementById("input-meta-titulo");
  const inputData = document.getElementById("input-meta-data");
  const selectArea = document.getElementById("input-meta-area");

  const titulo = inputTitulo.value.trim();
  const dataAlvo = inputData.value;
  if (!titulo || !dataAlvo) return;

  estado.metasAnuais.unshift({
    id: Date.now(),
    titulo,
    dataAlvo,
    area: selectArea.value,
    progresso: 0,
    concluida: false
  });

  inputTitulo.value = "";
  salvarEstado();
  renderizarMetas();
});

document.getElementById("lista-metas").addEventListener("input", (e) => {
  const range = e.target.closest(".input-range-meta");
  if (!range) return;
  const meta = estado.metasAnuais.find((m) => m.id === Number(range.dataset.id));
  if (!meta) return;
  meta.progresso = Number(range.value);
  meta.concluida = meta.progresso === 100;
  salvarEstado();
  renderizarMetas();
});

document.getElementById("lista-metas").addEventListener("click", (e) => {
  const btnConcluir = e.target.closest(".btn-concluir-meta");
  if (btnConcluir) {
    const meta = estado.metasAnuais.find((m) => m.id === Number(btnConcluir.dataset.id));
    if (!meta) return;
    meta.concluida = !meta.concluida;
    meta.progresso = meta.concluida ? 100 : meta.progresso;
    salvarEstado();
    renderizarMetas();
    return;
  }

  const btnDel = e.target.closest(".btn-excluir-meta");
  if (btnDel) {
    estado.metasAnuais = estado.metasAnuais.filter((m) => m.id !== Number(btnDel.dataset.id));
    salvarEstado();
    renderizarMetas();
  }
});

document.querySelectorAll(".aba-btn").forEach((btn) => {
  btn.addEventListener("click", () => trocarAba(btn.dataset.aba));
});

const inputDataFinalizar = document.getElementById("input-data-finalizar");
if (inputDataFinalizar) {
  inputDataFinalizar.addEventListener("change", () => {
    estado.dataRegistroISO = inputDataFinalizar.value || obterDataISO();
    salvarEstado();
    renderizarHabitos();
  });
}

document.getElementById("form-habito").addEventListener("submit", (e) => {
  e.preventDefault();
  const inputNome = document.getElementById("input-nome");
  const selectTipo = document.getElementById("select-tipo");
  const selectPontos = document.getElementById("select-pontos");

  const nome = inputNome.value.trim();
  if (!nome) return;

  estado.habitos.push({
    id: Date.now(),
    nome,
    tipo: selectTipo.value,
    pontos: normalizarPontos(selectPontos.value),
    status: "pendente"
  });

  inputNome.value = "";
  salvarEstado();
  renderizarHabitos();
});

document.getElementById("lista-habitos").addEventListener("click", (e) => {
  const btnStatus = e.target.closest(".btn-status");
  if (btnStatus) {
    const id = Number(btnStatus.dataset.id);
    const novoStatus = btnStatus.dataset.status;
    const habito = estado.habitos.find((h) => h.id === id);
    if (!habito) return;

    habito.status = habito.status === novoStatus ? "pendente" : novoStatus;
    salvarEstado();
    renderizarHabitos();
    return;
  }

  const btnConfig = e.target.closest(".btn-config");
  if (btnConfig) {
    abrirModalConfig(Number(btnConfig.dataset.id));
    return;
  }

  const btnExcluir = e.target.closest(".btn-excluir");
  if (btnExcluir) {
    const id = Number(btnExcluir.dataset.id);
    estado.habitos = estado.habitos.filter((h) => h.id !== id);
    salvarEstado();
    renderizarHabitos();
  }
});

document.getElementById("form-editar-habito").addEventListener("submit", (e) => {
  e.preventDefault();
  if (habitoEditandoId === null) return;

  const habito = estado.habitos.find((h) => h.id === habitoEditandoId);
  if (!habito) return;

  const novoNome = document.getElementById("edit-nome").value.trim();
  if (!novoNome) return;

  habito.nome = novoNome;
  habito.tipo = document.getElementById("edit-tipo").value;
  habito.pontos = normalizarPontos(document.getElementById("edit-pontos").value);

  salvarEstado();
  fecharModalConfig();
  renderizarHabitos();
});

document.getElementById("btn-cancelar-edicao").addEventListener("click", fecharModalConfig);

document.getElementById("modal-config").addEventListener("click", (e) => {
  if (e.target.id === "modal-config") fecharModalConfig();
});

/* Eventos do Calendário */
document.getElementById("btn-mes-anterior").addEventListener("click", () => {
  mesCalendario -= 1;
  if (mesCalendario < 0) {
    mesCalendario = 11;
    anoCalendario -= 1;
  }
  renderizarCalendario();
});

document.getElementById("btn-mes-proximo").addEventListener("click", () => {
  mesCalendario += 1;
  if (mesCalendario > 11) {
    mesCalendario = 0;
    anoCalendario += 1;
  }
  renderizarCalendario();
});

document.getElementById("btn-nova-atividade-cal").addEventListener("click", () => {
  abrirModalDia(dataSelecionadaISO || obterDataISO());
});

document.getElementById("grade-calendario").addEventListener("click", (e) => {
  const celula = e.target.closest(".celula-dia");
  if (!celula || celula.classList.contains("vazio")) return;
  abrirModalDia(celula.dataset.data);
});

document.getElementById("btn-fechar-modal-dia").addEventListener("click", fecharModalDia);

document.getElementById("modal-dia").addEventListener("click", (e) => {
  if (e.target.id === "modal-dia") fecharModalDia();
});

document.getElementById("form-atividade-dia").addEventListener("submit", (e) => {
  e.preventDefault();
  const titulo = document.getElementById("ativ-titulo").value.trim();
  const data = document.getElementById("ativ-data").value || dataSelecionadaISO;
  const moedas = normalizarMoedasRotina(document.getElementById("ativ-moedas").value);
  const xp = normalizarXpRotina(document.getElementById("ativ-xp").value, moedas);
  const tipo = document.getElementById("ativ-tipo").value;

  if (!titulo || !data) return;

  estado.atividadesCalendario.push({
    id: Date.now(),
    data,
    titulo,
    moedas,
    xp,
    tipo,
    concluida: false
  });

  dataSelecionadaISO = data;
  document.getElementById("ativ-titulo").value = "";
  salvarEstado();
  renderizarCalendario();
  renderizarListaModalDia();
  renderizarHabitos();
});

document.getElementById("lista-atividades-dia").addEventListener("click", (e) => {
  const btnToggle = e.target.closest(".btn-toggle-ativ");
  if (btnToggle) {
    const id = Number(btnToggle.dataset.id);
    const ativ = estado.atividadesCalendario.find((a) => a.id === id);
    if (!ativ) return;
    ativ.concluida = !ativ.concluida;
    salvarEstado();
    renderizarCalendario();
    renderizarListaModalDia();
    renderizarHabitos();
    return;
  }

  const btnExcluir = e.target.closest(".btn-excluir-ativ");
  if (btnExcluir) {
    const id = Number(btnExcluir.dataset.id);
    estado.atividadesCalendario = estado.atividadesCalendario.filter((a) => a.id !== id);
    salvarEstado();
    renderizarCalendario();
    renderizarListaModalDia();
    renderizarHabitos();
  }
});

/* Eventos da Loja */
document.getElementById("form-item-loja").addEventListener("submit", (e) => {
  e.preventDefault();
  const inputNome = document.getElementById("input-nome-loja");
  const inputCusto = document.getElementById("input-custo-loja");

  const nome = inputNome.value.trim();
  const custo = Math.max(1, Math.floor(Number(inputCusto.value) || 1));
  if (!nome) return;

  estado.itensLoja.push({
    id: Date.now(),
    nome,
    custo
  });

  inputNome.value = "";
  inputCusto.value = "10";
  salvarEstado();
  renderizarLoja();
});

document.getElementById("lista-loja").addEventListener("click", (e) => {
  const btnComprar = e.target.closest(".btn-comprar");
  if (btnComprar) {
    const id = Number(btnComprar.dataset.id);
    const item = estado.itensLoja.find((i) => i.id === id);
    if (!item || estado.bancoPontos < item.custo) return;

    estado.bancoPontos = Math.round((estado.bancoPontos - item.custo) * 10) / 10;
    estado.compras.unshift({
      id: Date.now(),
      nome: item.nome,
      custo: item.custo,
      data: formatarDataBR(obterDataISO())
    });

    salvarEstado();
    renderizarLoja();
    mostrarAviso(`Compra realizada: ${item.nome} (-${formatarMoedas(item.custo)}).`);
    return;
  }

  const btnExcluir = e.target.closest(".btn-excluir-loja");
  if (btnExcluir) {
    const id = Number(btnExcluir.dataset.id);
    estado.itensLoja = estado.itensLoja.filter((i) => i.id !== id);
    salvarEstado();
    renderizarLoja();
  }
});

/* Finalizar dia */
document.getElementById("btn-finalizar-dia").addEventListener("click", () => {
  const inputData = document.getElementById("input-data-finalizar");
  const dataEscolhidaISO = (inputData && inputData.value) || obterDataISO();

  const {
    atividadesDoDia,
    pesoFeito,
    pesoTotal,
    moedasRecompensadas,
    xpGanho,
    percentual
  } = calcularResumoPontos();

  estado.bancoPontos = Math.round((estado.bancoPontos + moedasRecompensadas) * 10) / 10;
  estado.xpTotal = (estado.xpTotal || 0) + xpGanho;

  const itensHabitos = estado.habitos.map((h) => {
    const pts = normalizarPontos(h.pontos);
    return {
      origem: "habito",
      titulo: h.nome,
      moedas: pts,
      xp: pts * 10,
      peso: PESO_HABITO,
      feito: h.status === "fiz"
    };
  });

  const itensRotina = atividadesDoDia.map((a) => {
    const moedas = normalizarMoedasRotina(a.moedas);
    const xp = normalizarXpRotina(a.xp, moedas);
    return {
      origem: "rotina",
      titulo: a.titulo,
      moedas,
      xp,
      peso: PESO_ROTINA,
      feito: Boolean(a.concluida)
    };
  });

  const itensDia = [...itensHabitos, ...itensRotina];
  const feitos = itensDia.filter((it) => it.feito).map((it) => it.titulo);
  const naoFeitos = itensDia.filter((it) => !it.feito).map((it) => it.titulo);

  const resumoDia = {
    dataISO: dataEscolhidaISO,
    data: formatarDataBR(dataEscolhidaISO),
    percentual,
    pontosFeitos: pesoFeito,
    pontosGanhos: moedasRecompensadas,
    xpGanho,
    totalPontos: pesoTotal,
    feitos,
    naoFeitos,
    itensDia
  };

  estado.historicoDias.unshift(resumoDia);

  estado.habitos = estado.habitos.map((h) => ({
    ...h,
    status: "pendente"
  }));

  const proximaData = new Date(`${dataEscolhidaISO}T12:00:00`);
  proximaData.setDate(proximaData.getDate() + 1);
  const proximaISO = obterDataISO(proximaData);

  estado.dataRegistroISO = proximaISO;
  if (inputData) inputData.value = proximaISO;

  salvarEstado();
  renderizarTudo();
  mostrarAviso(
    `Dia ${resumoDia.data} finalizado (${percentual}%)! +${formatarMoedas(moedasRecompensadas)} e +${xpGanho} XP adicionados.`
  );
});

inicializarCirculoProgresso();
renderizarTudo();