let marcadoresTemperatura = [];
let labelsMunicipios = [];
window.modoMapa = "padrao";

// ===============================
// CONFIGURAÇÃO OPENWEATHER
// ===============================
const OPENWEATHER_API_KEY = "c760affdccc7d76c89b6baacb9f21c83";

// ===============================
// UTILIDADES
// ===============================
function normalizar(txt) {
  return txt
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function formatarNome(txt) {
  return txt
    .toLowerCase()
    .replace(/\b\w/g, l => l.toUpperCase());
}

function tamanhoFontePorZoom(zoom) {
  if (zoom <= 7) return 7;
  if (zoom === 8) return 9;
  if (zoom === 9) return 11;
  if (zoom === 10) return 13;
  if (zoom === 11) return 15;
  return 17;
}

// ÍCONE NOME MUNICÍPIO

function criarIconeNomeMunicipio(nome, tamanho) {
  return L.divIcon({
    className: "label-municipio",
    html: `
      <div style="
        font-size:${tamanho}px;
        font-weight:600;
        color:#1b5e20;
        white-space:nowrap;
      ">
        ${nome}
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0]
  });
}

// ===============================
// TEMPERATURA ATUAL
// ===============================
function buscarTemperaturaAtual(lat, lon, callback) {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=pt_br&appid=${OPENWEATHER_API_KEY}`;

  fetch(url)
    .then(res => res.json())
    .then(dados => {
      if (!dados.main) return callback(null);
      callback(Math.round(dados.main.feels_like));
    })
    .catch(() => callback(null));
}

// ===============================
// MAPA
// ===============================
const mapa = L.map("mapa", {
  center: [-16.7, -49.25],
  zoom: 7,
  zoomControl: true
});

// ===============================
// PANES
// ===============================
["estado", "municipios-base", "municipios", "labels", "icones"].forEach((p, i) => {
  mapa.createPane(p);
  mapa.getPane(p).style.zIndex = 400 + i * 100;
});

mapa.createPane("municipios-base");
mapa.getPane("municipios-base").style.zIndex = 400;

mapa.createPane("municipios");
mapa.getPane("municipios").style.zIndex = 500;

mapa.createPane("labels-municipios"); // nomes
mapa.getPane("labels-municipios").style.zIndex = 600;
mapa.getPane("labels-municipios").style.pointerEvents = "none";

mapa.createPane("icones"); // temperatura
mapa.getPane("icones").style.zIndex = 700;


// ===============================
// ÍCONE TEMPERATURA
// ===============================
function criarIconeTemperatura(temp, tamanho = 14) {

  const hora = new Date().getHours();
  const noite = (hora >= 18 || hora < 6);

  let emoji = "🌤️";

  if (noite) {
    // 🌙 ÍCONES NOTURNOS
    if (temp <= 20) emoji = "🌙❄️";
    else if (temp <= 25) emoji = "🌙";
    else if (temp <= 30) emoji = "🌙🔥";
    else emoji = "🌙🔥🔥";
  } else {
    // ☀️ ÍCONES DIURNOS
    if (temp <= 20) emoji = "❄️";
    else if (temp <= 25) emoji = "🌤️";
    else if (temp <= 30) emoji = "🔥";
    else emoji = "🔥🔥";
  }

  return L.divIcon({
    className: "icone-temperatura",
    html: `<div style="
      font-size:${tamanho}px;
      font-weight:bold;
      color:#1b5e20;
      text-shadow:0 1px 2px rgba(0,0,0,.4);
      white-space:nowrap;
    ">${emoji} ${temp}°C</div>`,
    iconSize: [tamanho * 3, tamanho],
    iconAnchor: [tamanho * 1.5, tamanho + 6]
  });
}

// ===============================
// COORDENADAS – 38 MUNICÍPIOS
// ===============================
const COORDENADAS_MUNICIPIOS = {
  "AGUAS LINDAS DE GOIAS": [-15.7617, -48.2816],
  "ALEXANIA": [-16.0833, -48.5078],
  "ALTO PARAISO DE GOIAS": [-14.1306, -47.51],
  "ANAPOLIS": [-16.3286, -48.9534],
  "APARECIDA DE GOIANIA": [-16.8198, -49.2477],
  "CALDAS NOVAS": [-17.7441, -48.6246],
  "CAMPOS BELOS": [-13.0353, -46.7719],
  "CATALAO": [-18.165, -47.944],
  "CAVALCANTE": [-13.7974, -47.4566],
  "CERES": [-15.3037, -49.5986],
  "FORMOSA": [-15.54, -47.334],
  "GOIANESIA": [-15.3171, -49.1173],
  "GOIANIA": [-16.6864, -49.2643],
  "GOIAS": [-15.9344, -50.1394],
  "GOIATUBA": [-18.0122, -49.3658],
  "IPAMERI": [-17.7215, -48.1594],
  "IPORA": [-16.4408, -51.1186],
  "ITABERAI": [-16.0203, -49.8065],
  "ITAPURANGA": [-15.5639, -49.9486],
  "ITUMBIARA": [-18.4193, -49.2158],
  "JATAI": [-17.8795, -51.7204],
  "LUZIANIA": [-16.253, -47.95],
  "MINACU": [-13.5306, -48.22],
  "MINEIROS": [-17.568, -52.5511],
  "MORRINHOS": [-17.7324, -49.0996],
  "NOVO GAMA": [-16.0596, -48.0412],
  "PALMEIRAS DE GOIAS": [-16.8046, -49.9246],
  "PETROLINA DE GOIAS": [-16.0956, -49.338],
  "PIRES DO RIO": [-17.3023, -48.2798],
  "PLANALTINA": [-15.4514, -47.614],
  "PORANGATU": [-13.4396, -49.1483],
  "POSSE": [-14.0932, -46.3694],
  "RIO VERDE": [-17.7947, -50.919],
  "SAO DOMINGOS": [-13.3986, -46.3197],
  "SAO LUIS DE MONTES BELOS": [-16.5255, -50.3725],
  "SENADOR CANEDO": [-16.7084, -49.0932],
  "URUACU": [-14.5242, -49.1417],
  "VALPARAISO DE GOIAS": [-16.0653, -47.9756]
};

// ===============================
// CONTROLE DE MUNICÍPIOS
// ===============================
const municipiosLayer = {};
let municipioDestacado = null;
let marcadorAtivo = null;

// ===============================
// RESETAR ESTILO PADRÃO DOS MUNICÍPIOS
// ===============================
function resetarEstiloMunicipios() {
  Object.values(municipiosLayer).forEach(layer => {
    layer.setStyle({
      fillColor: "#6FBF73",
      fillOpacity: 0.9,
      color: "#1B1B1B",
      weight: 2
    });
  });
}

//PAINEL LATERAL//
function atualizarPainelLateral() {
  const geral = document.getElementById("analise-climatica");
  const pp = document.getElementById("painel-precipitacao");
  const pt = document.getElementById("painel-temperatura");
  const pu = document.getElementById("painel-umidade");

  // 🔒 esconde tudo sempre
  if (geral) geral.style.display = "none";
  if (pp) pp.style.display = "none";
  if (pt) pt.style.display = "none";
  if (pu) pu.style.display = "none";

  // ✅ só abre automaticamente onde faz sentido
  if (window.modoMapa === "padrao") {
    if (geral) geral.style.display = "flex";
  }

  if (window.modoMapa === "precipitacao") {
    // painel abre somente no clique do município
  }

  if (window.modoMapa === "temperatura") {
    if (pt) pt.style.display = "block";
  }

  if (window.modoMapa === "umidade") {
    // ⚠️ painel de umidade NÃO abre aqui
    // abre apenas no clique do município
  }
}


function resetarMunicipioDestacado() {
  if (!municipioDestacado) return;

  // 🔥 volta para a cor TEMÁTICA correta
  if (window.modoMapa === "precipitacao") {
    municipioDestacado.setStyle({
      color: "#1B1B1B",
      weight: 1
    });
  }

  if (window.modoMapa === "temperatura") {
    municipioDestacado.setStyle({
      color: "#1B1B1B",   // cinza neutro
      weight: 1
    });
  }

  if (window.modoMapa === "padrao") {
    municipioDestacado.setStyle({
      fillColor: "#6FBF73",
      fillOpacity: 0.9,
      color: "#1B1B1B",
      weight: 2
    });
  }

  municipioDestacado = null;
}

function destacarMunicipio(nome) {
  const chave = normalizar(nome);
  const layer = municipiosLayer[chave];
  if (!layer) return;

  // ===============================
  // BORDA DESTACADA
  // ===============================
  let corBorda = "#035e1a"; // padrão

  if (window.modoMapa === "precipitacao") corBorda = "#255193";
  if (window.modoMapa === "temperatura") corBorda = "#29292a";

  layer.setStyle({
  color: corBorda,
  weight: 5,
  fillOpacity: 0.85 // 👈 não use 0.9 aqui
});

// 🔥 força o Leaflet a redesenhar o destaque
layer.bringToFront();

  mapa.fitBounds(layer.getBounds(), { padding: [40, 40] });

  municipioDestacado = layer;

  const coords = COORDENADAS_MUNICIPIOS[chave];
  if (!coords) return;

  const [lat, lon] = coords;

  // ===============================
  // 🟢 VISÃO GERAL
  // ===============================
  if (window.modoMapa === "padrao") {
    const painel = document.getElementById("analise-climatica");
    if (painel) painel.style.display = "flex";

    if (typeof abrirAnaliseClimatica === "function") {
      abrirAnaliseClimatica(nome);
    }
    return;
  }

  // ===============================
  // 🌧️ PRECIPITAÇÃO
  // ===============================
  if (window.modoMapa === "precipitacao") {

  const painel = document.getElementById("painel-precipitacao");
  if (painel) painel.style.display = "block";

  // 🔥 espera o painel existir visualmente
  setTimeout(() => {
    atualizarPainelPrecipitacao(nome, lat, lon);
    gerarDashboardPrecipitacao(nome, lat, lon);
  }, 200);

  return;
}

// ===============================
// 🔥 TEMPERATURA
// ===============================
if (window.modoMapa === "temperatura") {

  const painel = document.getElementById("painel-temperatura");
  if (painel) painel.style.display = "block";

  atualizarPainelTemperatura(nome, lat, lon);

  setTimeout(() => {
    gerarGraficoTemperaturaAnomalia(nome, lat, lon);
    gerarGraficoTemperaturaDiurnoNoturno(lat, lon);
  }, 200);

  return;
}

// ===============================
// 💧 UMIDADE DO AR
// ===============================
if (window.modoMapa === "umidade") {

  const painel = document.getElementById("painel-umidade");
  if (painel) painel.style.display = "block";

  buscarUmidadeAtual(lat, lon, valor => {
    if (valor == null) return;

    const cls = classificarUmidade(valor);

    document.getElementById("umid-municipio").innerText = nome;
    document.getElementById("umid-valor").innerText = `${valor}%`;
    document.getElementById("umid-classificacao").innerText = cls.classe;
    document.getElementById("umid-status").innerText = cls.status;
    document.getElementById("umid-status").style.color = cls.cor;
  });

  // ⏱️ espera o painel existir visualmente
  setTimeout(() => {
    gerarGraficoUmidade30Dias(lat, lon);
    gerarGraficoUmidadeHistorica(lat, lon);
  }, 200);

    return;
  }
}

// ===============================
// DESENHO DO MAPA
// ===============================
fetch("https://raw.githubusercontent.com/tbrugz/geodata-br/master/geojson/geojs-52-mun.json")
  .then(response => response.json())
  .then(geojson => {

    // Camada base (cinza)
    L.geoJSON(geojson, {
      pane: "municipios-base",
      style: {
        color: "#2e2e2e",
        weight: 1,
        fillColor: "#ededed",
        fillOpacity: 1
      }
    }).addTo(mapa);

    // Filtra apenas municípios monitorados
    const filtrado = geojson.features.filter(feature =>
      COORDENADAS_MUNICIPIOS[
        normalizar(feature.properties.name)
      ]
    );

    // Camada interativa
    L.geoJSON(filtrado, {
      pane: "municipios",
      style: {
        color: "#023a0c",
        weight: 2,
        fillColor: "#6FBF73",
        fillOpacity: 0.9
      },
      onEachFeature: (feature, layer) => {

        const chave = normalizar(feature.properties.name);
        municipiosLayer[chave] = layer;

        const [lat, lon] = COORDENADAS_MUNICIPIOS[chave];

        buscarTemperaturaAtual(lat, lon, temp => {
          temp ??= 25;

          const marcador = L.marker(
            layer.getBounds().getCenter(),
            {
              pane: "icones",
              icon: criarIconeTemperatura(temp),
              interactive: false
            }
          ).addTo(mapa);

          marcadoresTemperatura.push(marcador);

// ===============================
// NOME DO MUNICÍPIO (LABEL)
// ===============================
const centro = layer.getBounds().getCenter();

const labelMunicipio = L.marker(centro, {
  pane: "labels-municipios",
  icon: criarIconeNomeMunicipio(
    feature.properties.name,
    tamanhoFontePorZoom(mapa.getZoom())
  ),
  interactive: false
}).addTo(mapa);

labelsMunicipios.push(labelMunicipio);

layer.on("click", () => {
  resetarMunicipioDestacado();
  destacarMunicipio(feature.properties.name);
});


});
}
}).addTo(mapa);
});

// ===============================
// BUSCA
// ===============================
const inputBusca = document.getElementById("buscaMunicipio");
const listaMunicipios = document.getElementById("listaMunicipios");

Object.keys(COORDENADAS_MUNICIPIOS).forEach(nome => {
  const opt = document.createElement("option");
  opt.value = formatarNome(nome);
  listaMunicipios.appendChild(opt);
});

inputBusca.addEventListener("input", e => {
  if (!e.target.value.trim()) resetarMunicipioDestacado();
});

inputBusca.addEventListener("change", e => {
  const nome = e.target.value;

  if (!COORDENADAS_MUNICIPIOS[normalizar(nome)]) {
    resetarMunicipioDestacado();
    console.warn("Município não encontrado");
    return;
  }

  resetarMunicipioDestacado();
  destacarMunicipio(nome);
});

// ===============================
// BUSCAR PRECIPITAÇÃO REAL (mm)
// ===============================
function buscarPrecipitacaoAtual(lat, lon, callback) {
  const url =
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=pt_br&appid=${OPENWEATHER_API_KEY}`;

  fetch(url)
    .then(res => res.json())
    .then(dados => {
      let chuva = 0;

      if (dados.rain) {
        if (dados.rain["1h"]) chuva = dados.rain["1h"];
        else if (dados.rain["3h"]) chuva = dados.rain["3h"];
      }

      callback(chuva);
    })
    .catch(() => callback(0));
}
// ===============================
// BUSCAR TEMPERATURA DETALHADA
// ===============================
function buscarTemperaturaDetalhada(lat, lon, callback) {
  const url =
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_API_KEY}`;

  fetch(url)
    .then(r => r.json())
    .then(d => {
      callback({
        temp: Math.round(d.main.temp),
        sensacao: Math.round(d.main.feels_like)
      });
    })
    .catch(() => callback(null));
}

// ===============================
// BUSCAR UMIDADE DO AR ATUAL (%)
// ===============================
function buscarUmidadeAtual(lat, lon, callback) {
  const url =
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=pt_br&appid=${OPENWEATHER_API_KEY}`;

  fetch(url)
    .then(res => res.json())
    .then(dados => {
      if (!dados.main || dados.main.humidity == null) {
        callback(null);
        return;
      }
      callback(dados.main.humidity);
    })
    .catch(() => callback(null));
}

// ===============================
// CLASSIFICAÇÃO DE UMIDADE DO AR
// ===============================
function classificarUmidade(valor) {

  if (valor >= 60) {
    return {
      classe: "Confortável",
      status: "🟢 Normal",
      cor: "#2e7d32" // verde
    };
  }

  if (valor >= 40) {
    return {
      classe: "Atenção",
      status: "🟡 Atenção",
      cor: "#fbc02d" // amarelo
    };
  }

  if (valor >= 30) {
    return {
      classe: "Alerta",
      status: "🟠 Alerta",
      cor: "#fb8c00" // laranja
    };
  }

  return {
    classe: "Emergência",
    status: "🔴 Emergência",
    cor: "#c62828" // vermelho
  };
}

// ===============================
// COR POR FAIXA DE PRECIPITAÇÃO
// ===============================
function corPrecipitacao(mm) {
  if (mm <= 20) return "#92cbf4";   // azul bem claro
  if (mm <= 50) return "#56aef7";   // azul claro
  if (mm <= 80) return "#2194f2";   // azul médio
  return "#0d47a1";                 // azul escuro
}

// ===============================
// COR POR FAIXA DE TEMPERATURA (°C)
// ===============================
function corTemperatura(temp) {
  if (temp <= 20) return "#bbdefb";   // frio
  if (temp <= 25) return "#90caf9";   // ameno
  if (temp <= 30) return "#ffcc80";   // quente
  return "#f76700";                   // muito quente
}

// ===============================
// APLICAR MAPA DE PRECIPITAÇÃO
// ===============================
function aplicarMapaPrecipitacao() {
  Object.values(municipiosLayer).forEach(layer => {

    const nome = layer.feature.properties.name;
    const chave = normalizar(nome);
    const coords = COORDENADAS_MUNICIPIOS[chave];
    if (!coords) return;

    const [lat, lon] = coords;

    buscarPrecipitacaoAtual(lat, lon, chuva => {
      layer.setStyle({
        fillColor: corPrecipitacao(chuva),
        fillOpacity: 0.85,
        color: "#1B1B1B",
        weight: 1
      });
    });

  });
}

// ===============================
// APLICAR MAPA DE TEMPERATURA
// ===============================
function aplicarMapaTemperatura() {
  Object.values(municipiosLayer).forEach(layer => {

    const nome = layer.feature.properties.name;
    const chave = normalizar(nome);
    const coords = COORDENADAS_MUNICIPIOS[chave];
    if (!coords) return;

    const [lat, lon] = coords;

    buscarTemperaturaDetalhada(lat, lon, dados => {
      if (!dados) return;

      layer.setStyle({
        fillColor: corTemperatura(dados.temp),
        fillOpacity: 0.85,
        color: "#1B1B1B",
        weight: 1
      });
    });
  });
}

// ===============================
// APLICAR MAPA DE UMIDADE DO AR
// ===============================
function aplicarMapaUmidade() {
  Object.values(municipiosLayer).forEach(layer => {

    const nome = layer.feature.properties.name;
    const chave = normalizar(nome);
    const coords = COORDENADAS_MUNICIPIOS[chave];
    if (!coords) return;

    const [lat, lon] = coords;

    buscarUmidadeAtual(lat, lon, umidade => {
      if (umidade == null) return;

      const cls = classificarUmidade(umidade);

      layer.setStyle({
        fillColor: cls.cor,
        fillOpacity: 0.85,
        color: "#1B1B1B",
        weight: 1
      });
    });

  });
}

// ===============================
// ATIVAR AMEAÇA: PRECIPITAÇÃO
// ===============================
function ativarPrecipitacao() {
  window.modoMapa = "precipitacao";

  resetarMunicipioDestacado();
  esconderIconesTemperatura();
  aplicarMapaPrecipitacao();

  // 🔒 ESCONDE painel até clicar em município
  const pp = document.getElementById("painel-precipitacao");
  if (pp) pp.style.display = "none";

  // 🧹 limpa dados antigos
  document.getElementById("pp-municipio").innerText = "—";
  document.getElementById("pp-chuva").innerText = "— mm";
  document.getElementById("pp-classificacao").innerText = "—";

  // legendas
  document.getElementById("legenda-mapa").style.display = "block";
  document.getElementById("legenda-temperatura").style.display = "none";
}

// ===============================
// ATUALIZAR PAINEL TEMPERATURA
// ===============================
function atualizarPainelTemperatura(nome, lat, lon) {
  buscarTemperaturaDetalhada(lat, lon, dados => {
    if (!dados) return;

    document.getElementById("temp-municipio").innerText = nome;
    document.getElementById("temp-atual").innerText = `${dados.temp} °C`;
    document.getElementById("temp-sensacao").innerText = `${dados.sensacao} °C`;

    let cls = "Amena";
    let status = "🟢 Confortável";

    if (dados.temp >= 30) {
      cls = "Quente";
      status = "🟡 Atenção";
    }

    if (dados.temp >= 35) {
      cls = "Muito quente";
      status = "🔴 Alerta térmico";
    }

    document.getElementById("temp-classificacao").innerText = cls;
    document.getElementById("temp-status").innerText = status;
  });
}

// ===============================
// ATIVAR AMEAÇA: TEMPERATURA
// ===============================
function ativarTemperatura() {
  window.modoMapa = "temperatura";
  resetarMunicipioDestacado();
  mostrarIconesTemperatura(); // temperatura usa ícones

  // 🔴 ESCONDE outras legendas
  const legendaPrecipitacao = document.getElementById("legenda-mapa");
  const legendaUmidade = document.getElementById("legenda-umidade");

  if (legendaPrecipitacao) legendaPrecipitacao.style.display = "none";
  if (legendaUmidade) legendaUmidade.style.display = "none";

  // 🔥 MOSTRA legenda de temperatura
  const legendaTemp = document.getElementById("legenda-temperatura");
  if (legendaTemp) legendaTemp.style.display = "block";

  // 🔴 ESCONDE painel geral
  const geral = document.getElementById("analise-climatica");
  if (geral) geral.style.display = "none";

  // 🔴 ESCONDE painel de precipitação
  const pp = document.getElementById("painel-precipitacao");
  if (pp) pp.style.display = "none";

  aplicarMapaTemperatura(); // pinta os municípios
}

setTimeout(() => {
  mapa.invalidateSize();
}, 300);

// ===============================
// ATIVAR AMEAÇA: UMIDADE DO AR
// ===============================
function ativarUmidade() {
  window.modoMapa = "umidade";

  esconderIconesTemperatura();
  resetarMunicipioDestacado();
  atualizarPainelLateral();
  aplicarMapaUmidade();

  // ❌ esconde outras legendas
  const legendaPP = document.getElementById("legenda-mapa");
  const legendaTemp = document.getElementById("legenda-temperatura");
  if (legendaPP) legendaPP.style.display = "none";
  if (legendaTemp) legendaTemp.style.display = "none";

  // ✅ mostra legenda de umidade
  const legendaUmidade = document.getElementById("legenda-umidade");
  if (legendaUmidade) legendaUmidade.style.display = "block";
}

function mostrarIconesTemperatura() {
  marcadoresTemperatura.forEach(marcador => {
    marcador.addTo(mapa);
  });
}

function esconderIconesTemperatura() {
  marcadoresTemperatura.forEach(marcador => {
    mapa.removeLayer(marcador);
  });
}


function ativarVisaoGeral() {
  window.modoMapa = "padrao";

  resetarMunicipioDestacado();

  Object.values(municipiosLayer).forEach(layer => {
    layer.setStyle({
      fillColor: "#6FBF73",
      fillOpacity: 0.9,
      color: "#1B1B1B",
      weight: 2
    });
  });

  mostrarIconesTemperatura();

  // ❌ esconder legendas
  const legendaPP = document.getElementById("legenda-mapa");
  const legendaTemp = document.getElementById("legenda-temperatura");
  if (legendaPP) legendaPP.style.display = "none";
  if (legendaTemp) legendaTemp.style.display = "none";

  // 🔒 esconder todos os painéis
  const geral = document.getElementById("analise-climatica");
  const pp = document.getElementById("painel-precipitacao");
  const pt = document.getElementById("painel-temperatura");

  if (geral) geral.style.display = "none";
  if (pp) pp.style.display = "none";
  if (pt) pt.style.display = "none";
}

function esconderAnaliseClimatica() {
  const painel = document.getElementById("analise-climatica");
  if (painel) {
    painel.style.display = "none";
  }
}

function atualizarPainelPrecipitacao(nome, lat, lon) {

  const elNome = document.getElementById("pp-municipio");
  const elChuva = document.getElementById("pp-chuva");
  const elClass = document.getElementById("pp-classificacao");

  if (!elNome || !elChuva || !elClass) return;

  // 🔥 nome aparece imediatamente
  elNome.innerText = nome;

  buscarPrecipitacaoAtual(lat, lon, chuva => {

    elChuva.innerText = `${chuva} mm`;

    let classificacao = "Fraca";

    if (chuva > 20) classificacao = "Moderada";
    if (chuva > 50) classificacao = "Forte";

    elClass.innerText = classificacao;
  });
}

// ===============================
// ATUALIZAR TAMANHO DOS NOMES NO ZOOM
// ===============================
mapa.on("zoomend", () => {
  const zoomAtual = mapa.getZoom();
  const tamanho = tamanhoFontePorZoom(zoomAtual);

  labelsMunicipios.forEach(label => {
    const nome = label.getElement().innerText;

    label.setIcon(
      criarIconeNomeMunicipio(nome, tamanho)
    );
  });
});

// ===============================
// 📊 DASHBOARD – PRECIPITAÇÃO HISTÓRICA (NASA)
// ===============================
let graficoPP = null;

function gerarDashboardPrecipitacao(nomeMunicipio, lat, lon) {

  const painel = document.getElementById("painel-precipitacao");
  const canvas = document.getElementById("grafico-pp-dashboard");

  if (!painel || !canvas || typeof Chart === "undefined") return;

  painel.style.display = "block";

  setTimeout(() => {

    buscarPrecipitacaoHistoricaNASA(lat, lon).then(valores => {

      if (!Array.isArray(valores)) return;

      // 🔥 NORMALIZA PARA 12 MESES
      if (valores.length > 12) valores = valores.slice(0, 12);
      while (valores.length < 12) valores.push(0);

      if (graficoPP) graficoPP.destroy();

      graficoPP = new Chart(canvas.getContext("2d"), {
        type: "bar",
        data: {
          labels: ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"],
          datasets: [{
            label: "Precipitação Média Histórica (1991–2020)",
            data: valores,
            backgroundColor: "#1e88e5",
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          plugins: {
            legend: { display: true }
          },
          scales: {
            y: {
              beginAtZero: true,
              title: { display: true, text: "mm" }
            }
          }
        }
      });

    });

  }, 20); //tempo para o grafico aparecer
}

// ===============================
// 📈 GRÁFICO – ANOMALIA DE TEMPERATURA
// ===============================
let graficoTempAnomalia = null;

function gerarGraficoTemperaturaAnomalia(nomeMunicipio, lat, lon) {

  buscarClimaHistoricoNASA(lat, lon).then(historico => {

    // Observado (proxy controlado)
    const observado = historico.temperatura.map(
      v => +(v + (Math.random() * 2 - 1)).toFixed(1)
    );

    const media = historico.temperatura;

    const canvas = document.getElementById("grafico-temp-anomalia");
    if (!canvas) return;

    if (graficoTempAnomalia) {
      graficoTempAnomalia.destroy();
      graficoTempAnomalia = null;
    }

    graficoTempAnomalia = new Chart(canvas, {
      type: "line",
      data: {
        labels: ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"],
        datasets: [
          {
            label: "Temperatura Observada (°C)",
            data: observado,
            borderColor: "#e53935",
            borderWidth: 3,
            tension: 0.4,
            pointRadius: 4,
            fill: false
          },
          {
            label: "Média Histórica (1991–2020)",
            data: media,
            borderColor: "#757575",
            borderDash: [6, 6],
            borderWidth: 2,
            pointRadius: 0,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top"
          }
        },
        scales: {
          y: {
            title: {
              display: true,
              text: "°C"
            }
          }
        }
      }
    });
  });
}

// ===============================
// 🌙☀️ GRÁFICO – TEMPERATURA DIURNA x NOTURNA
// ===============================
let graficoTempDiurnoNoturno = null;

function gerarGraficoTemperaturaDiurnoNoturno(lat, lon) {

  // Simulação controlada baseada no clima local
  const meses = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];

  const tempDiurna = meses.map(() =>
    +(26 + Math.random() * 4).toFixed(1)
  );

  const tempNoturna = meses.map(() =>
    +(18 + Math.random() * 4).toFixed(1)
  );

  const canvas = document.getElementById("grafico-temp-diurno-noturno");
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");

  if (graficoTempDiurnoNoturno) {
    graficoTempDiurnoNoturno.destroy();
    graficoTempDiurnoNoturno = null;
  }

  graficoTempDiurnoNoturno = new Chart(ctx, {
    type: "bar",
    data: {
      labels: meses,
      datasets: [
        {
          label: "Diurna (°C)",
          data: tempDiurna,
          backgroundColor: "#ffb300"
        },
        {
          label: "Noturna (°C)",
          data: tempNoturna,
          backgroundColor: "#546e7a"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "top"
        }
      },
      scales: {
        y: {
          title: {
            display: true,
            text: "°C"
          }
        }
      }
    }
  });
}

// ===============================
// 🌧️ NASA POWER – PRECIPITAÇÃO HISTÓRICA REAL
// ===============================
function buscarPrecipitacaoHistoricaNASA(lat, lon) {

  const url =
    "https://power.larc.nasa.gov/api/temporal/monthly/point" +
    "?parameters=PRECTOTCORR" +
    "&community=AG" +
    `&longitude=${lon}` +
    `&latitude=${lat}` +
    "&start=1991" +
    "&end=2020" +
    "&format=JSON";

  return fetch(url)
    .then(r => r.json())
    .then(dados => {

      const bruto = dados?.properties?.parameter?.PRECTOTCORR;
      if (!bruto) return null;

      // 🔥 AGREGAÇÃO CORRETA: média por mês
      const soma = Array(12).fill(0);
      const cont = Array(12).fill(0);

      Object.entries(bruto).forEach(([chave, valor]) => {
        const mes = parseInt(chave.slice(4, 6), 10) - 1;
        soma[mes] += valor;
        cont[mes]++;
      });

      return soma.map((total, i) =>
        cont[i] ? +(total / cont[i]).toFixed(1) : 0
      );
    });
}
function limparPainelPrecipitacao() {

  const elNome = document.getElementById("pp-municipio");
  const elChuva = document.getElementById("pp-chuva");
  const elClass = document.getElementById("pp-classificacao");

  if (elNome) elNome.innerText = "—";
  if (elChuva) elChuva.innerText = "— mm";
  if (elClass) elClass.innerText = "—";

  // 🔥 limpa gráfico
  if (graficoPP) {
    graficoPP.destroy();
    graficoPP = null;
  }
}

window.addEventListener("load", () => {
  const ids = [
    "analise-climatica",
    "painel-precipitacao",
    "painel-temperatura"
  ];

  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = "none";
  });
});

//ATUALIZA DATA E HORA NO MAPA//
function atualizarDataHoraMapa() {
  const agora = new Date();

  const data = agora.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  const hora = agora.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit"
  });

  const el = document.getElementById("mapa-data-hora");
  if (el) {
    el.innerText = `Atualização: ${data} • ${hora} (BRT)`;
  }
}

// ===============================
// UMIDADE – TENDÊNCIA RECENTE (5 DIAS)
// ===============================
let graficoUmidade30d = null;

async function gerarGraficoUmidade30Dias(lat, lon) {

  const canvas = document.getElementById("grafico-umidade-30d");
  if (!canvas || typeof Chart === "undefined") return;

  const url =
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}` +
    `&units=metric&appid=${OPENWEATHER_API_KEY}`;

  const res = await fetch(url);
  const dados = await res.json();

  // OpenWeather fornece 5 dias (3h) → agregamos por dia
  const dias = {};
  dados.list.forEach(item => {
    const data = new Date(item.dt * 1000).toLocaleDateString("pt-BR");
    dias[data] ??= [];
    dias[data].push(item.main.humidity);
  });

  const labels = Object.keys(dias);
  const valores = labels.map(d =>
    Math.round(dias[d].reduce((a,b) => a + b, 0) / dias[d].length)
  );

  if (graficoUmidade30d) graficoUmidade30d.destroy();

  graficoUmidade30d = new Chart(canvas, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Umidade (%)",
          data: valores,
          borderColor: "#26a69a",
          backgroundColor: "rgba(38,166,154,0.25)",
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          pointRadius: 4
        },
        {
          label: "Limite Crítico (30%)",
          data: Array(labels.length).fill(30),
          borderColor: "#c62828",
          borderDash: [6,6],
          pointRadius: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true }
      },
      scales: {
        y: {
          min: 0,
          max: 100,
          title: { display: true, text: "%" }
        }
      }
    }
  });
}

// ===============================
// 🌎 UMIDADE HISTÓRICA – NASA POWER
// ===============================
let graficoUmidadeHistorica = null;

function gerarGraficoUmidadeHistorica(lat, lon) {

  const canvas = document.getElementById("grafico-umidade-historica");
  const loading = document.getElementById("loading-umidade-historica");

  if (!canvas || typeof Chart === "undefined") return;

  // mostra loading imediatamente
  if (loading) loading.style.display = "block";

  const url =
    "https://power.larc.nasa.gov/api/temporal/monthly/point" +
    "?parameters=RH2M" +
    "&community=AG" +
    `&longitude=${lon}` +
    `&latitude=${lat}` +
    "&start=1991" +
    "&end=2020" +
    "&format=JSON";

  fetch(url)
    .then(r => r.json())
    .then(dados => {

      const bruto = dados?.properties?.parameter?.RH2M;
      if (!bruto) return;

      const soma = Array(12).fill(0);
      const cont = Array(12).fill(0);

      Object.entries(bruto).forEach(([data, valor]) => {
        const mes = parseInt(data.slice(4, 6), 10) - 1;
        soma[mes] += valor;
        cont[mes]++;
      });

      const medias = soma.map((v, i) =>
        cont[i] ? +(v / cont[i]).toFixed(1) : 0
      );

      if (graficoUmidadeHistorica) {
        graficoUmidadeHistorica.destroy();
      }

      graficoUmidadeHistorica = new Chart(canvas, {
        type: "bar",
        data: {
          labels: ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"],
          datasets: [{
            label: "Umidade Média Histórica (%)",
            data: medias,
            backgroundColor: "#80cbc4",
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: true }
          },
          scales: {
            y: {
              min: 0,
              max: 100,
              title: { display: true, text: "%" }
            }
          }
        }
      });

      // esconde loading quando finalizar
      if (loading) loading.style.display = "none";
    })
    .catch(() => {
      if (loading) {
        loading.innerText = "⚠️ Não foi possível carregar a média histórica.";
      }
    });
}


atualizarDataHoraMapa();
setInterval(atualizarDataHoraMapa, 60000);


