// ===============================
// MAIN.JS – CONTROLE GERAL DO SISTEMA
// GOIÁS RESILIENTE | SEMAD
// ===============================

// ===============================
// NORMALIZA TEXTO (PADRÃO GLOBAL)
// ===============================
function normalizarTexto(txt) {
  return txt
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

// ===============================
// ESTADO GLOBAL DO SISTEMA
// ===============================
let municipioSelecionado = null;

// ===============================
// EVENTO: CLIQUE NO MUNICÍPIO
// (chamado pelo mapa.js)
// ===============================
function selecionarMunicipio(nomeMunicipio) {
  municipioSelecionado = normalizarTexto(nomeMunicipio);

  // Atualiza título do painel (se existir)
  const el = document.getElementById("info-municipio");
  if (el) el.innerText = nomeMunicipio;

  // Abre análise climática
  if (typeof abrirAnaliseClimatica === "function") {
    abrirAnaliseClimatica(nomeMunicipio);
  }
}

// ===============================
// FILTROS DO PAINEL LATERAL
// (estrutura pronta)
// ===============================
document.querySelectorAll(".btn[data-filtro]").forEach(btn => {
  btn.addEventListener("click", () => {

    // UI
    document.querySelectorAll(".btn").forEach(b =>
      b.classList.remove("ativo")
    );
    btn.classList.add("ativo");

    const filtro = btn.dataset.filtro;

    aplicarFiltroMapa(filtro);
  });
});

// ===============================
// APLICA FILTRO NO MAPA
// (placeholder lógico)
// ===============================
function aplicarFiltroMapa(filtro) {
  console.log("Filtro selecionado:", filtro);

  /*
    Aqui você pode futuramente:
    - mudar cor dos municípios
    - exibir camadas temáticas
    - ativar riscos específicos
    - integrar dados reais
  */
}

// ===============================
// RESET (SE NECESSÁRIO)
// ===============================
function resetarAnalise() {
  municipioSelecionado = null;

  const secao = document.getElementById("analise-climatica");
  if (secao) secao.style.display = "none";
}
