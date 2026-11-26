# Reembolso Revisão Peugeot/Citroën FlexCare

App de consulta dos códigos MPP (reembolso de revisões) da PSA (Citroën e Peugeot).
O usuário escolhe **marca → modelo/versão → revisão** e vê o **valor do reembolso** e o **código PN** (MPPREV) daquela revisão.

Site estático: HTML, JavaScript puro e Tailwind via CDN. Não tem build nem dependências.

## Jornada

1. **Marca** (`Citroën` ou `Peugeot`)
2. **Modelo / Versão** (agrupado por modelo)
3. **Revisão de reembolso** (10.000 km, 20.000 km… — nos comerciais, de 20.000 em 20.000 km)
4. Resultado imediato: **valor do reembolso** + **PN**, com COD Versão e descrição. Botão para **copiar o PN**.

## Estrutura

```
docs/                       Site publicado (GitHub Pages lê desta pasta)
├── index.html              Página única
└── assets/
    ├── css/style.css       Estilo; cores vêm de variáveis CSS
    ├── img/
    │   ├── favicon.png
    │   └── Stellantis-Emblem.png
    └── js/
        ├── config.js       ★ Identidade: nome, textos, cores
        ├── data.js         ◆ Dados de reembolso (GERADO — não editar à mão)
        ├── simulation.js   Seleção (marca/modelo/revisão) e resultado
        └── app.js          Branding, modal de info e toast
templates/
└── Códigos MPP PSA ...xlsx Planilha de origem (uma aba por marca)
tools/
└── import_reembolso.py     Gera data.js a partir da planilha
```

★ = edite para ajustar identidade. ◆ = regenerado pelo importador.

## Rodar localmente

```
cd docs
python -m http.server 8000
```

Acesse http://localhost:8000.

## Atualizar os dados

A planilha tem **uma aba por marca** (`Citroen`, `Peugeot`). Em cada aba:

```
Versão/Motorização | Modelo | COD VERSÃO | PN 10.000km … PN 100.000km | Vlr 10.000km … Vlr 100.000km | descrição
```

- Coluna **Modelo** em branco = herda a de cima (células mescladas).
- As quilometragens vêm do próprio cabeçalho, então seções de comerciais (20.000 em 20.000 km) são respeitadas.
- Versões com várias linhas no nome viram `variants` (nomes comerciais que compartilham os mesmos PNs).

Para regenerar `docs/assets/js/data.js`:

```
python tools/import_reembolso.py "templates/Códigos MPP PSA _BR Gabriel (1).xlsx"
```

Requer `pip install openpyxl`.

Formato gerado:

```js
const REIMBURSEMENT_DATA = [
  { brand: "Citroën", models: [
    { model: "Basalt", versions: [
      { id: "citroen_001", name: "BASALT 1.0 MY25", variants: [...], codVersao: "...", descricao: "...",
        revisions: [ { km: 10000, label: "10.000 km", pn: "MPPREV0181", value: 451.8 }, ... ] }
    ]}
  ]}
];
```

> `value: null` = valor não informado na planilha (o app mostra "Valor não informado").

## Observações sobre a planilha atual

Pontos a conferir na origem (importados fielmente, sem correção automática):

- `C3 1.6 EC5` → revisão de 100.000 km veio como `112410` (provável erro de digitação; deveria ser `1.124,10`).
- `Novo C3 1.0T MY27` → tem PNs mas está sem valores (colunas de valor vazias).
