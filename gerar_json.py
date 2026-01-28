import requests
import json
import os
import unicodedata

# ===============================
# FUNÇÃO PARA GERAR SLUG
# ===============================
def slug(nome):
    return unicodedata.normalize("NFD", nome)\
        .encode("ascii", "ignore")\
        .decode("utf-8")\
        .lower()\
        .replace(" ", "-")

# ===============================
# LISTA DE MUNICÍPIOS (POUCOS!)
# ===============================
municipios = {
    "Águas Lindas de Goiás": (-15.7617, -48.2816),
    "Alexânia": (-16.0833, -48.5078),
    "Alto Paraíso de Goiás": (-14.1306, -47.5100),
    "Anápolis": (-16.3286, -48.9534),
    "Aparecida de Goiânia": (-16.8198, -49.2477),
    "Caldas Novas": (-17.7441, -48.6246),
    "Campos Belos": (-13.0353, -46.7719),
    "Catalão": (-18.1650, -47.9440),
    "Cavalcante": (-13.7974, -47.4566),
    "Ceres": (-15.3037, -49.5986),
    "Formosa": (-15.5400, -47.3340),
    "Goianésia": (-15.3171, -49.1173),
    "Goiânia": (-16.6864, -49.2643),
    "Goiás": (-15.9344, -50.1394),
    "Goiatuba": (-18.0122, -49.3658),
    "Ipameri": (-17.7215, -48.1594),
    "Iporá": (-16.4408, -51.1186),
    "Itaberaí": (-16.0203, -49.8065),
    "Itapuranga": (-15.5639, -49.9486),
    "Itumbiara": (-18.4193, -49.2158),
    "Jataí": (-17.8795, -51.7204),
    "Luziânia": (-16.2530, -47.9500),
    "Minaçu": (-13.5306, -48.2200),
    "Mineiros": (-17.5680, -52.5511),
    "Morrinhos": (-17.7324, -49.0996),
    "Novo Gama": (-16.0596, -48.0412),
    "Palmeiras de Goiás": (-16.8046, -49.9246),
    "Petrolina de Goiás": (-16.0956, -49.3380),
    "Pires do Rio": (-17.3023, -48.2798),
    "Planaltina": (-15.4514, -47.6140),
    "Porangatu": (-13.4396, -49.1483),
    "Posse": (-14.0932, -46.3694),
    "Rio Verde": (-17.7947, -50.9190),
    "São Domingos": (-13.3986, -46.3197),
    "São Luís de Montes Belos": (-16.5255, -50.3725),
    "Senador Canedo": (-16.7084, -49.0932),
    "Uruaçu": (-14.5242, -49.1417),
    "Valparaíso de Goiás": (-16.0653, -47.9756)
}

# ===============================
# CRIA A PASTA SE NÃO EXISTIR
# ===============================
os.makedirs("dados-inmet", exist_ok=True)

# ===============================
# PROCESSA CADA MUNICÍPIO
# ===============================
for municipio, (lat, lon) in municipios.items():
    print(f"Gerando dados para {municipio}...")

    url = (
        "https://power.larc.nasa.gov/api/temporal/climatology/point"
        "?parameters=PRECTOTCORR"
        "&community=RE"
        f"&latitude={lat}"
        f"&longitude={lon}"
        "&format=JSON"
    )

    res = requests.get(url)
    dados = res.json()

    chuva = dados["properties"]["parameter"]["PRECTOTCORR"]

    media_historica = {
        "jan": round(chuva["JAN"]),
        "fev": round(chuva["FEB"]),
        "mar": round(chuva["MAR"]),
        "abr": round(chuva["APR"]),
        "mai": round(chuva["MAY"]),
        "jun": round(chuva["JUN"]),
        "jul": round(chuva["JUL"]),
        "ago": round(chuva["AUG"]),
        "set": round(chuva["SEP"]),
        "out": round(chuva["OCT"]),
        "nov": round(chuva["NOV"]),
        "dez": round(chuva["DEC"]),
    }

    json_final = {
        "municipio": municipio,
        "uf": "GO",
        "fonte": "NASA POWER",
        "normal_climatologica": "1991-2020",
        "media_historica": media_historica,
        "observado": media_historica
    }

    nome_arquivo = f"dados-inmet/{slug(municipio)}.json"

    with open(nome_arquivo, "w", encoding="utf-8") as f:
        json.dump(json_final, f, ensure_ascii=False, indent=2)

    print(f"✔ {nome_arquivo} criado")

print("✅ Concluído!")
