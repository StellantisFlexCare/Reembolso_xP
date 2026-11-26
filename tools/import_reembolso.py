"""Gera docs/assets/js/data.js a partir da planilha de códigos MPP (reembolso).

Planilha esperada: uma aba por MARCA (ex.: "Citroen", "Peugeot").
Cabeçalho de cada seção (pode haver mais de um por aba, p/ comerciais):

  <Versão/Motorização> | Modelo | COD VERSÃO | PN 10.000km ... PN 100.000km |
  Vlr 10.000km ... Vlr 100.000km | descrição | Caract.

  - col A  -> nome da versão/motorização (pode ter várias linhas = variantes)
  - col B  -> modelo (grupo). Em branco = herda o de cima (células mescladas)
  - col C  -> COD VERSÃO (pode ter várias linhas)
  - 10 col -> PN de cada revisão
  - 10 col -> Valor (R$) de cada revisão
  - col X  -> descrição

As quilometragens das revisões vêm do próprio cabeçalho (10.000km, 20.000km...),
então seções de veículos comerciais (20.000 em 20.000 km) são respeitadas.

Uso:
  python tools/import_reembolso.py "templates/Códigos MPP PSA _BR Gabriel (1).xlsx"
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
DATA_JS = ROOT / "docs" / "assets" / "js" / "data.js"

# Nome da aba -> nome de exibição da marca
BRAND_LABELS = {
    "citroen": "Citroën",
    "peugeot": "Peugeot",
}

PN_COLS = range(3, 13)      # D..M  (10 colunas de PN)
VLR_COLS = range(13, 23)    # N..W  (10 colunas de valor)
MODEL_COL = 1
COD_COL = 2
DESC_COL = 23


def slug(value):
    value = unicodedata.normalize("NFD", str(value))
    value = "".join(c for c in value if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "_", value.lower()).strip("_")


def clean_text(value):
    """Normaliza texto de célula: remove espaços invisíveis e junta linhas com ' / '."""
    if value is None:
        return ""
    text = str(value).replace("​", "").replace("﻿", "")
    parts = [p.strip() for p in re.split(r"[\r\n]+", text) if p.strip()]
    return " / ".join(parts)


def first_line(value):
    if value is None:
        return ""
    for part in re.split(r"[\r\n]+", str(value).replace("​", "")):
        if part.strip():
            return part.strip()
    return ""


def all_lines(value):
    if value is None:
        return []
    return [p.strip() for p in re.split(r"[\r\n]+", str(value).replace("​", "")) if p.strip()]


def parse_value(value):
    """Converte valor monetário (aceita 451,80 / 760.5 / 1.377,90) em float."""
    if value is None:
        return None
    if isinstance(value, (int, float)):
        return round(float(value), 2)
    s = str(value).replace("​", "").replace("R$", "").strip()
    if not s:
        return None
    if "," in s and "." in s:          # 1.377,90 -> milhar '.' decimal ','
        s = s.replace(".", "").replace(",", ".")
    elif "," in s:                      # 451,80
        s = s.replace(",", ".")
    try:
        return round(float(re.sub(r"[^\d.]", "", s)), 2)
    except ValueError:
        return None


def parse_pn(value):
    pn = clean_text(value).replace(" / ", " / ").strip()
    return pn or None


def is_header(row):
    c2 = clean_text(row[COD_COL]).upper() if len(row) > COD_COL else ""
    d = clean_text(row[3]).upper() if len(row) > 3 else ""
    return c2 == "COD VERSAO" or c2 == "COD VERSÃO".upper() or d.startswith("PN ")


def header_kms(row):
    kms = []
    for i in PN_COLS:
        cell = row[i] if i < len(row) else None
        digits = re.sub(r"\D", "", str(cell)) if cell else ""
        kms.append(int(digits) if digits else None)
    return kms


def km_label(km):
    return f"{km:,}".replace(",", ".") + " km"


def read_sheet(ws, brand_label):
    rows = list(ws.iter_rows(values_only=True))
    models = {}          # model -> list[version dict]
    order = []           # mantém ordem de aparição dos modelos
    kms = [None] * 10
    last_model = ""
    counter = 0

    for row in rows:
        row = list(row) + [None] * (25 - len(row))
        if not any(c not in (None, "") for c in row):
            continue
        if is_header(row):
            kms = header_kms(row)
            continue

        name = first_line(row[0])
        if not name:
            continue

        model = clean_text(row[MODEL_COL]) or last_model
        last_model = model

        revisions = []
        for idx, (pn_col, vlr_col) in enumerate(zip(PN_COLS, VLR_COLS)):
            pn = parse_pn(row[pn_col])
            value = parse_value(row[vlr_col])
            if pn is None and value is None:
                continue
            km = kms[idx]
            revisions.append({
                "km": km,
                "label": km_label(km) if km else f"Revisão {idx + 1}",
                "pn": pn,
                "value": value,
            })
        if not revisions:
            continue

        counter += 1
        version = {
            "id": f"{slug(brand_label)}_{counter:03d}",
            "name": name,
            "variants": all_lines(row[0]),
            "codVersao": clean_text(row[COD_COL]),
            "descricao": clean_text(row[DESC_COL]),
            "revisions": revisions,
        }
        if model not in models:
            models[model] = []
            order.append(model)
        models[model].append(version)

    return [{"model": m, "versions": models[m]} for m in order]


def render(data):
    lines = [
        "// GERADO por tools/import_reembolso.py — não edite à mão.",
        "//",
        "// Estrutura: lista de marcas; cada marca tem modelos; cada modelo tem",
        "// versões; cada versão tem as revisões de reembolso (km, pn, value).",
        "const REIMBURSEMENT_DATA = [",
    ]
    for i, brand in enumerate(data):
        lines.append("  {")
        lines.append(f'    brand: {json.dumps(brand["brand"], ensure_ascii=False)},')
        lines.append("    models: [")
        for model in brand["models"]:
            lines.append("      " + json.dumps(model, ensure_ascii=False) + ",")
        lines.append("    ]")
        lines.append("  }" + ("," if i < len(data) - 1 else ""))
    lines.append("];")
    lines.append("")
    return "\n".join(lines)


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(1)
    xlsx = sys.argv[1]
    wb = openpyxl.load_workbook(xlsx, data_only=True)

    data = []
    for sheet_name in wb.sheetnames:
        brand_label = BRAND_LABELS.get(slug(sheet_name), sheet_name)
        models = read_sheet(wb[sheet_name], brand_label)
        if models:
            data.append({"brand": brand_label, "models": models})

    DATA_JS.write_text(render(data), encoding="utf-8")

    total_versions = sum(len(m["versions"]) for b in data for m in b["models"])
    brands = ", ".join(b["brand"] for b in data)
    print(f"{total_versions} versões importadas ({brands}) -> {DATA_JS}")


if __name__ == "__main__":
    main()
