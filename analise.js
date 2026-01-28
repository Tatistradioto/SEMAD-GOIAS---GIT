// FUNÇÕES INMET
function slugMunicipio(nome) {
  return nome
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "-");
}

async function carregarDadosINMET(municipio) {
  const slug = slugMunicipio(municipio);
  const res = await fetch(`dados-inmet/${slug}.json`);

  if (!res.ok) {
    console.warn(`Dados INMET não encontrados para: ${municipio}`);
    return null;
  }

  return res.json();
}

// ===============================
// DADOS CLIMÁTICOS REAIS (BASE INMET / OPENWEATHER)
// ===============================

async function buscarClimaMensalReal(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&lang=pt_br&appid=${OPENWEATHER_API_KEY}`;

  const res = await fetch(url);
  const dados = await res.json();

  const meses = Array(12).fill(null).map(() => ({
    somaTemp: 0,
    qtd: 0,
    chuva: 0
  }));

  dados.list.forEach(item => {
    const data = new Date(item.dt * 1000);
    const mes = data.getMonth();

    meses[mes].somaTemp += item.main.temp;
    meses[mes].qtd += 1;
    meses[mes].chuva += item.rain ? item.rain["3h"] || 0 : 0;
  });

  return meses.map((m, i) => ({
    mes: i,
    tempMedia: m.qtd ? +(m.somaTemp / m.qtd).toFixed(1) : null,
    precipitacao: +m.chuva.toFixed(1)
  }));
}

console.log("✅ analise.js carregado");

// ===============================
// NASA POWER — DADOS HISTÓRICOS REAIS
// ===============================
async function buscarClimaHistoricoNASA(lat, lon) {

  const inicio = 1991;
  const fim = 2020;

  const url = `
https://power.larc.nasa.gov/api/temporal/monthly/point
?parameters=T2M,PRECTOTCORR
&community=AG
&longitude=${lon}
&latitude=${lat}
&start=${inicio}
&end=${fim}
&format=JSON`.replace(/\s+/g, "");

  const res = await fetch(url);
  const json = await res.json();

  const temp = json.properties.parameter.T2M;
  const chuva = json.properties.parameter.PRECTOTCORR;

  const temperatura = [];
  const precipitacao = [];

  for (let mes = 1; mes <= 12; mes++) {
    let somaTemp = 0;
    let somaChuva = 0;
    let qtd = 0;

    for (let ano = inicio; ano <= fim; ano++) {
      const chave = `${ano}${String(mes).padStart(2,"0")}`;
      if (temp[chave] != null) {
        somaTemp += temp[chave];
        somaChuva += chuva[chave];
        qtd++;
      }
    }

    temperatura.push(+(somaTemp / qtd).toFixed(1));
    precipitacao.push(+somaChuva.toFixed(0));
  }

  return { temperatura, precipitacao };
}

// ===============================
// MAPEAMENTO MUNICÍPIO → ESTAÇÃO INMET
// ===============================
const ESTACOES_INMET = {
  "GOIANIA": "A002",
  "ANAPOLIS": "A003",
  "RIO VERDE": "A005",
  "JATAI": "A006",
  "LUZIANIA": "A007",
  "FORMOSA": "A008",
  "CAVALCANTE": "A009"
  // depois expandimos para os 38
};
// ===============================
// BUSCAR DADOS HISTÓRICOS INMET
// ===============================
async function buscarDadosInmet(estacao) {

  const hoje = new Date();
  const ano = hoje.getFullYear();

  const inicio = `${ano}-01-01`;
  const fim = `${ano}-12-31`;

  const url =
    `https://apitempo.inmet.gov.br/estacao/diaria/${inicio}/${fim}/${estacao}`;

  const res = await fetch(url);
  return await res.json();
}
// ===============================
// PROCESSAR DADOS INMET PARA GRÁFICOS
// ===============================
function processarDadosInmet(dados) {

  const temperatura = Array(12).fill(null);
  const precipitacao = Array(12).fill(0);

  dados.forEach(registro => {
    const mes = new Date(registro.DT_MEDICAO).getMonth();

    if (registro.TEM_MAX)
      temperatura[mes] = parseFloat(registro.TEM_MAX);

    if (registro.CHUVA)
      precipitacao[mes] += parseFloat(registro.CHUVA);
  });

  return { temperatura, precipitacao };
}

// ===============================
// NORMALIZA NOME (PADRÃO GLOBAL)
// ===============================
function normalizarNome(nome) {
  return nome
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

// ===============================
// FUNÇÃO PADRÃO DE DADOS (BASE)
// ===============================
function criarDadosPadrao({ populacao, risco }) {
  return {
    temperatura: [29,30,29,28,27,26,26,27,29,30,30,29],
    mediaHistorica: [26,26,25,24,23,23,24,25,26,27,26,25],
    precipitacao: [320,260,240,120,70,30,20,40,80,180,260,340],
    risco: {
      incendio: [95,90,85,80,75,95,100,98,96,92,88,94],
      tempestade: [35,40,45,38,30,20,18,22,28,35,40,45],
      deslizamento: [45,50,48,40,35,25,22,30,38,45,50,55]
    },
    resumo: {
      tempMedia: "28.6°C",
      chuvaTotal: "1.994 mm",
      nivelRisco: risco,
      populacao: populacao
    }
  };
}
// ===============================
// NASA POWER — CLIMATOLOGIA 1991–2020
// ===============================
async function buscarClimaHistoricoNASA(lat, lon) {

  const url =
    `https://power.larc.nasa.gov/api/temporal/climatology/point` +
    `?parameters=T2M,PRECTOTCORR` +
    `&community=RE` +
    `&longitude=${lon}` +
    `&latitude=${lat}` +
    `&format=JSON`;

  const res = await fetch(url);
  const json = await res.json();

  const dados = json.properties.parameter;

  const temperatura = [
    dados.T2M.JAN, dados.T2M.FEB, dados.T2M.MAR, dados.T2M.APR,
    dados.T2M.MAY, dados.T2M.JUN, dados.T2M.JUL, dados.T2M.AUG,
    dados.T2M.SEP, dados.T2M.OCT, dados.T2M.NOV, dados.T2M.DEC
  ];

  const precipitacao = [
    dados.PRECTOTCORR.JAN, dados.PRECTOTCORR.FEB, dados.PRECTOTCORR.MAR, dados.PRECTOTCORR.APR,
    dados.PRECTOTCORR.MAY, dados.PRECTOTCORR.JUN, dados.PRECTOTCORR.JUL, dados.PRECTOTCORR.AUG,
    dados.PRECTOTCORR.SEP, dados.PRECTOTCORR.OCT, dados.PRECTOTCORR.NOV, dados.PRECTOTCORR.DEC
  ];

  return {
    temperatura: temperatura.map(v => +v.toFixed(1)),
    precipitacao: precipitacao.map(v => +v.toFixed(0))
  };
}

// ===============================
// DADOS CLIMÁTICOS – 38 MUNICÍPIOS
// ===============================
const dadosClimaticos = {
  "AGUAS LINDAS DE GOIAS": criarDadosPadrao({ populacao: "225 mil", risco: "Alto" }),
  "ALEXANIA": criarDadosPadrao({ populacao: "27 mil", risco: "Médio" }),
  "ALTO PARAISO DE GOIAS": criarDadosPadrao({ populacao: "6,9 mil", risco: "Médio" }),
  "ANAPOLIS": criarDadosPadrao({ populacao: "391 mil", risco: "Alto" }),
  "APARECIDA DE GOIANIA": criarDadosPadrao({ populacao: "590 mil", risco: "Muito Alto" }),
  "CALDAS NOVAS": criarDadosPadrao({ populacao: "98 mil", risco: "Médio" }),
  "CAMPOS BELOS": criarDadosPadrao({ populacao: "18 mil", risco: "Médio" }),
  "CATALAO": criarDadosPadrao({ populacao: "120 mil", risco: "Alto" }),
  "CAVALCANTE": criarDadosPadrao({ populacao: "9,9 mil", risco: "Médio" }),
  "CERES": criarDadosPadrao({ populacao: "22 mil", risco: "Médio" }),
  "FORMOSA": criarDadosPadrao({ populacao: "121 mil", risco: "Alto" }),
  "GOIANESIA": criarDadosPadrao({ populacao: "71 mil", risco: "Médio" }),
  "GOIANIA": criarDadosPadrao({ populacao: "1,49 mi", risco: "Muito Alto" }),
  "GOIAS": criarDadosPadrao({ populacao: "23 mil", risco: "Médio" }),
  "GOIATUBA": criarDadosPadrao({ populacao: "34 mil", risco: "Médio" }),
  "IPAMERI": criarDadosPadrao({ populacao: "26 mil", risco: "Médio" }),
  "IPORA": criarDadosPadrao({ populacao: "31 mil", risco: "Médio" }),
  "ITABERAI": criarDadosPadrao({ populacao: "42 mil", risco: "Médio" }),
  "ITAPURANGA": criarDadosPadrao({ populacao: "27 mil", risco: "Médio" }),
  "ITUMBIARA": criarDadosPadrao({ populacao: "107 mil", risco: "Alto" }),
  "JATAI": criarDadosPadrao({ populacao: "105 mil", risco: "Alto" }),
  "LUZIANIA": criarDadosPadrao({ populacao: "211 mil", risco: "Alto" }),
  "MINACU": criarDadosPadrao({ populacao: "32 mil", risco: "Médio" }),
  "MINEIROS": criarDadosPadrao({ populacao: "68 mil", risco: "Médio" }),
  "MORRINHOS": criarDadosPadrao({ populacao: "46 mil", risco: "Médio" }),
  "NOVO GAMA": criarDadosPadrao({ populacao: "110 mil", risco: "Alto" }),
  "PALMEIRAS DE GOIAS": criarDadosPadrao({ populacao: "29 mil", risco: "Médio" }),
  "PETROLINA DE GOIAS": criarDadosPadrao({ populacao: "10 mil", risco: "Baixo" }),
  "PIRES DO RIO": criarDadosPadrao({ populacao: "31 mil", risco: "Médio" }),
  "PLANALTINA": criarDadosPadrao({ populacao: "101 mil", risco: "Alto" }),
  "PORANGATU": criarDadosPadrao({ populacao: "45 mil", risco: "Médio" }),
  "POSSE": criarDadosPadrao({ populacao: "33 mil", risco: "Médio" }),
  "RIO VERDE": criarDadosPadrao({ populacao: "225 mil", risco: "Muito Alto" }),
  "SAO DOMINGOS": criarDadosPadrao({ populacao: "11 mil", risco: "Baixo" }),
  "SAO LUIS DE MONTES BELOS": criarDadosPadrao({ populacao: "34 mil", risco: "Médio" }),
  "SENADOR CANEDO": criarDadosPadrao({ populacao: "118 mil", risco: "Alto" }),
  "URUACU": criarDadosPadrao({ populacao: "42 mil", risco: "Médio" }),
  "VALPARAISO DE GOIAS": criarDadosPadrao({ populacao: "211 mil", risco: "Alto" })
};

// ===============================
// ANÁLISE CLIMÁTICA — DADOS REAIS NASA
// ===============================
async function abrirAnaliseClimatica(nomeMunicipio) {

  // 🔴 só roda no mapa geral
  if (window.modoMapa !== "padrao") return;

  const chave = normalizarNome(nomeMunicipio);
  const base = dadosClimaticos[chave];
  if (!base) return;

  const painel = document.getElementById("analise-climatica");
  if (!painel) {
    console.error("Painel analise-climatica não encontrado");
    return;
  }

  // 👉 MOSTRA O PAINEL PRIMEIRO
  painel.style.display = "flex";

  // ⏳ força o navegador a calcular o layout
  await new Promise(r => setTimeout(r, 60));

  const titulo = document.getElementById("titulo-analise");
  if (titulo) {
    titulo.innerText = `📊 Análise Climática – ${nomeMunicipio}`;
  }

  const coords = COORDENADAS_MUNICIPIOS[chave];
  if (!coords) return;

  const [lat, lon] = coords;

  // 🌎 DADOS NASA
  const real = await buscarClimaHistoricoNASA(lat, lon);

  base.temperatura = real.temperatura;
  base.mediaHistorica = real.temperatura;
  base.precipitacao = real.precipitacao;

  const tempMediaAnual =
    real.temperatura.reduce((a, b) => a + b, 0) / 12;

  const chuvaTotal =
    real.precipitacao.reduce((a, b) => a + b, 0);

  document.getElementById("temp-media").innerText =
    tempMediaAnual.toFixed(1) + "°C";

  document.getElementById("chuva-total").innerText =
    chuvaTotal.toFixed(0) + " mm";

  document.getElementById("nivel-risco").innerText =
    base.resumo.nivelRisco;

  document.getElementById("populacao").innerText =
    base.resumo.populacao;

  gerarGraficoTemperatura(base);
  gerarGraficoPrecipitacao(base);

  const riscosCalculados = calcularRiscosClimaticos(base);
  base.risco = riscosCalculados;
  gerarGraficoRisco(base);
}


// ===============================
// FUNÇÕES DE APOIO – CÁLCULO DE RISCO
// ===============================

// Normaliza valores para escala 0–100
function normalizarValor(valor, min, max) {
  if (max === min) return 0;
  return Math.max(
    0,
    Math.min(100, ((valor - min) / (max - min)) * 100)
  );
}

// Calcula índices de risco a partir de dados reais
function calcularRiscosClimaticos(dados) {
  const chuva = dados.precipitacao;
  const temp = dados.temperatura;

  const minChuva = Math.min(...chuva);
  const maxChuva = Math.max(...chuva);
  const minTemp = Math.min(...temp);
  const maxTemp = Math.max(...temp);

  const incendio = [];
  const tempestade = [];
  const deslizamento = [];

  for (let i = 0; i < 12; i++) {
    const chuvaNorm = normalizarValor(chuva[i], minChuva, maxChuva);
    const tempNorm = normalizarValor(temp[i], minTemp, maxTemp);

    // 🔥 Incêndio: pouca chuva + calor
    incendio.push(
      Math.round((100 - chuvaNorm) * 0.6 + tempNorm * 0.4)
    );

    // 🌩️ Tempestade: chuva alta
    tempestade.push(
      Math.round(chuvaNorm)
    );

    // ⛰️ Deslizamento: chuva acumulada
    deslizamento.push(
      Math.round(chuvaNorm * 0.8)
    );
  }

  return { incendio, tempestade, deslizamento };
}

// ===============================
// GRÁFICOS (Chart.js)
// ===============================
let graficoTemp = null;
let graficoChuva = null;
let graficoRisco = null;


function destruirGraficos() {
  if (graficoTemp) {
    graficoTemp.destroy();
    graficoTemp = null;
  }

  if (graficoChuva) {
    graficoChuva.destroy();
    graficoChuva = null;
  }

  if (graficoRisco) {
    graficoRisco.destroy();
    graficoRisco = null;
  }

}

// 🌡️ Temperatura
function gerarGraficoTemperatura(dados) {

  const canvas = document.getElementById("grafico-temperatura");
  if (!canvas) {
    console.error("Canvas grafico-temperatura não encontrado");
    return;
  }

  if (graficoTemp) {
    graficoTemp.destroy();
    graficoTemp = null;
  }

  graficoTemp = new Chart(canvas, {
    type: "line",
    data: {
      labels: ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"],
      datasets: [
        {
          label: "Temperatura (°C)",
          data: dados.temperatura,
          borderColor: "#d32f2f",
          backgroundColor: "#d32f2f",
          borderWidth: 3,
          tension: 0.45,
          pointRadius: 6,
          pointHoverRadius: 7,
          pointBackgroundColor: "#ffffff",
          pointBorderColor: "#d32f2f",
          pointBorderWidth: 3,
          fill: false
        },
        {
          label: "Média Histórica",
          data: dados.mediaHistorica,
          borderColor: "#fb8c00",
          borderDash: [6, 6],
          borderWidth: 2,
          tension: 0.4,
          pointRadius: 0,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: "Temperatura Média Mensal (°C)",
          align: "start",
          font: {
            size: 18,
            weight: "600"
          }
        },
        legend: {
          position: "top",
          align: "end"
        }
      },
      scales: {
        x: {
          grid: {
            drawTicks: false,
            display: false
          }
        },
        y: {
          min: 18,
          max: 32,
          ticks: {
            stepSize: 1
          }
        }
      }
    }
  });
}

// 🌧️ Precipitação
function gerarGraficoPrecipitacao(dados) {

  const canvas = document.getElementById("grafico-precipitacao");
  if (!canvas) {
    console.error("Canvas grafico-precipitacao não encontrado");
    return;
  }

  if (graficoChuva) {
    graficoChuva.destroy();
    graficoChuva = null;
  }

  graficoChuva = new Chart(canvas, {
    type: "bar",
    data: {
      labels: ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"],
      datasets: [{
        label: "Precipitação (mm)",
        data: dados.precipitacao,
        backgroundColor: "#42A5F5",
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: "Precipitação Mensal (mm)",
          font: {
            size: 16,
            weight: "600"
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });
}


// 🔥 Índices de risco
function gerarGraficoRisco(dados) {
  if (graficoRisco) graficoRisco.destroy();

  graficoRisco = new Chart(
    document.getElementById("grafico-risco"),
    {
      type: "line",
      data: {
        labels: ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"],
        datasets: [
          {
            label: "Incêndio",
            data: dados.risco.incendio,
            backgroundColor: "rgba(229,57,53,0.45)",
            borderColor: "#E53935",
            fill: true,
            tension: 0.4
          },
          {
            label: "Tempestade",
            data: dados.risco.tempestade,
            backgroundColor: "rgba(255,193,7,0.45)",
            borderColor: "#FFC107",
            fill: true,
            tension: 0.4
          },
          {
            label: "Deslizamento",
            data: dados.risco.deslizamento,
            backgroundColor: "rgba(76,175,80,0.45)",
            borderColor: "#4CAF50",
            fill: true,
            tension: 0.4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
          title: {
            display: true,
            text: "Índices de Risco Climático (estimados)",
            align: "center",
            font: {
              size: 16,
              weight: "600"
            },
            padding: {
              bottom: 14
            }
          },

          legend: {
            position: "top",
            align: "center",
            labels: {
              boxWidth: 10,
              boxHeight: 10,
              padding: 12
            }
          }
        },

        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: {
              stepSize: 20
            }
          }
        }
      }
    }
  );
}

// ===============================
// 🌧️ GRÁFICO DE PRECIPITAÇÃO — INMET (JSON)
// ===============================
let graficoChuvaINMET = null;

async function atualizarGraficoPrecipitacaoINMET(nomeMunicipio) {
  const dados = await carregarDadosINMET(nomeMunicipio);

  // 🛡️ proteção
  if (!dados) {
    console.warn("Sem dados INMET para", nomeMunicipio);
    return;
  }

  const meses = [
    "Jan","Fev","Mar","Abr","Mai","Jun",
    "Jul","Ago","Set","Out","Nov","Dez"
  ];

  const observado = Object.values(dados.observado);
  const media = Object.values(dados.media_historica);
  const anomalia = observado.map((v, i) => v - media[i]);

  if (graficoChuvaINMET) graficoChuvaINMET.destroy();

  graficoChuvaINMET = new Chart(
    document.getElementById("grafico-precipitacao"),
    {
      type: "bar",
      data: {
        labels: meses,
        datasets: [
          {
            label: "Precipitação Observada (INMET)",
            data: observado,
            backgroundColor: "#1e88e5",
            borderRadius: 6,
            barPercentage: 0.6,
            categoryPercentage: 0.6
          },
          {
            type: "line",
            label: "Média Histórica (1991–2020)",
            data: media,
            borderColor: "#0d47a1",
            borderDash: [6, 4],
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.3,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
          title: {
            display: true,
            text: "Precipitação Mensal (mm)",
            align: "center",
            font: {
              size: 16,
              weight: "600"
            },
            padding: {
              top: 10,
              bottom: 16
            }
          },

          legend: {
            position: "bottom",
            align: "center",
            labels: {
              boxWidth: 14,
              boxHeight: 14,
              padding: 12
            }
          },

          tooltip: {
            callbacks: {
              afterBody: (ctx) => {
                const i = ctx[0].dataIndex;
                const a = anomalia[i];
                return `Anomalia: ${a > 0 ? "+" : ""}${a} mm`;
              }
            }
          }
        },

        scales: {
          x: {
            grid: {
              display: false
            }
          },
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: "mm"
            }
          }
        }
      }
    }
  );
}
