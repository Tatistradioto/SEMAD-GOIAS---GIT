const AMEACAS = {
  precipitacao: {
    nome: "Precipitação",
    grupo: "climatica",
    icone: "🌧️"
  },
  temperatura: {
    nome: "Temperatura",
    grupo: "climatica",
    icone: "🔥"
  },
  umidade: {
    nome: "Umidade Relativa do Ar",
    grupo: "climatica",
    icone: "💧"
  },
  chuvas_intensas: {
    nome: "Chuvas Intensas",
    grupo: "climatica",
    icone: "🌧️"
  },
  temporal: {
    nome: "Temporal",
    grupo: "climatica",
    icone: "⛈️"
  },
  raio: {
    nome: "Raio",
    grupo: "climatica",
    icone: "⚡"
  },
  vendaval: {
    nome: "Vendaval",
    grupo: "climatica",
    icone: "🌬️"
  },

  inundacao: {
    nome: "Perigo de Inundação",
    grupo: "hidrologica",
    icone: "🌊"
  },
  deslizamento: {
    nome: "Risco de Deslizamento",
    grupo: "hidrologica",
    icone: "⛰️"
  },
  erosao: {
    nome: "Suscetibilidade de Erosão",
    grupo: "hidrologica",
    icone: "🪨"
  },
  erodibilidade: {
    nome: "Índice de Erodibilidade",
    grupo: "hidrologica",
    icone: "📉"
  },

  incendio: {
    nome: "Incêndios",
    grupo: "ambiental",
    icone: "🔥"
  },
  doencas: {
    nome: "Doenças Respiratórias",
    grupo: "saude",
    icone: "🫁"
  },
  epidemias: {
    nome: "Epidemias e Infestações Biológicas",
    grupo: "saude",
    icone: "🦠"
  }
};

// ===============================
// CONTROLE DE AMEAÇAS
// ===============================
let ameacaAtiva = null;

function ativarAmeaca(nome) {

  if (!AMEACAS[nome]) {
    console.warn("Ameaça não registrada:", nome);
    return;
  }

  ameacaAtiva = nome;
  console.log("⚠️ Ameaça ativa:", AMEACAS[nome].nome);

  // sempre volta para o estado base
  ativarVisaoGeral();

switch (nome) {

  case "precipitacao":
    ativarPrecipitacao(); // mapa.js
    break;

  case "temperatura":
    ativarTemperatura(); // mapa.js
    break;

  case "umidade":
    ativarUmidade(); // mapa.js
    break;

  default:
    console.warn("Ameaça ainda não implementada:", nome);
}
}


