// =====================================================================
// LÓGICA DA CONSULTA DE REEMBOLSO
// Fluxo: Marca -> Modelo/Versão -> Revisão -> mostra Valor + PN.
// Dados em data.js (REIMBURSEMENT_DATA, gerado por tools/import_reembolso.py).
// =====================================================================

// Índice plano: id da versão -> { brand, model, version }
const VERSION_INDEX = {};
REIMBURSEMENT_DATA.forEach(brand => {
  brand.models.forEach(model => {
    model.versions.forEach(version => {
      VERSION_INDEX[version.id] = { brand: brand.brand, model: model.model, version };
    });
  });
});

// Formatação monetária BRL
function formatCurrency(val) {
  return Number(val).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Foto do modelo: assets/img/models/<marca>-<modelo>.webp (minúsculas, sem acento, hífens).
// Alguns modelos reaproveitam a foto do modelo-base (elétricos, variações de carroceria).
const MODEL_IMAGE_ALIAS = {
  'citroen-e-jumpy': 'citroen-jumpy',
  'citroen-jumper-x250': 'citroen-jumper',
  'peugeot-partner': 'peugeot-partner-rapid',
  'peugeot-2008e': 'peugeot-2008',
  'peugeot-208e': 'peugeot-208',
  'peugeot-e-expert': 'peugeot-expert'
};

function getModelImage(brand, model) {
  const slug = value => String(value)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const key = `${slug(brand)}-${slug(model)}`;
  return `assets/img/models/${MODEL_IMAGE_ALIAS[key] || key}.webp`;
}

// Inicialização
window.addEventListener('DOMContentLoaded', () => {
  populateBrandOptions();
  onBrandChange();
});

// ---------- Passo 1: marca ----------
function populateBrandOptions() {
  const brandSelect = document.getElementById('brandSelect');
  brandSelect.innerHTML = '';

  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Selecione uma marca';
  placeholder.disabled = true;
  placeholder.selected = true;
  brandSelect.appendChild(placeholder);

  REIMBURSEMENT_DATA.forEach(brand => {
    const option = document.createElement('option');
    option.value = brand.brand;
    option.textContent = brand.brand.toUpperCase();
    brandSelect.appendChild(option);
  });
  brandSelect.value = '';
}

// ---------- Passo 2: modelo/versão (agrupado por modelo) ----------
function onBrandChange() {
  const selectedBrand = document.getElementById('brandSelect').value;
  const modelSelect = document.getElementById('modelSelect');
  modelSelect.innerHTML = '';

  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = selectedBrand ? 'Selecione o modelo / versão' : 'Selecione primeiro uma marca';
  placeholder.disabled = true;
  placeholder.selected = true;
  modelSelect.appendChild(placeholder);
  modelSelect.disabled = !selectedBrand;

  const brand = REIMBURSEMENT_DATA.find(b => b.brand === selectedBrand);
  if (brand) {
    brand.models.forEach(model => {
      const group = document.createElement('optgroup');
      group.label = model.model.toUpperCase();
      model.versions.forEach(version => {
        const opt = document.createElement('option');
        opt.value = version.id;
        opt.textContent = version.name;
        group.appendChild(opt);
      });
      modelSelect.appendChild(group);
    });
  }

  modelSelect.value = '';
  onModelChange();
}

// ---------- Passo 3: revisão ----------
function getSelectedVersion() {
  const id = document.getElementById('modelSelect').value;
  return VERSION_INDEX[id] || null;
}

function onModelChange() {
  const entry = getSelectedVersion();
  const revisionSelect = document.getElementById('revisionSelect');
  revisionSelect.innerHTML = '';

  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.disabled = true;
  placeholder.selected = true;

  if (!entry) {
    placeholder.textContent = 'Selecione primeiro um modelo';
    revisionSelect.appendChild(placeholder);
    revisionSelect.disabled = true;
    onRevisionChange();
    return;
  }

  placeholder.textContent = 'Selecione a revisão';
  revisionSelect.appendChild(placeholder);
  revisionSelect.disabled = false;

  entry.version.revisions.forEach((rev, index) => {
    const opt = document.createElement('option');
    opt.value = String(index);
    opt.textContent = `${index + 1}ª Revisão`;
    revisionSelect.appendChild(opt);
  });

  revisionSelect.value = '';
  onRevisionChange();
}

// ---------- Passo 4: resultado (valor + PN) ----------
function onRevisionChange() {
  const entry = getSelectedVersion();
  const revisionSelect = document.getElementById('revisionSelect');
  const resultCard = document.getElementById('resultCard');
  const emptyState = document.getElementById('emptyState');

  const index = parseInt(revisionSelect.value, 10);
  const revision = entry && !Number.isNaN(index) ? entry.version.revisions[index] : null;

  if (!entry || !revision) {
    resultCard.classList.add('hidden');
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  resultCard.classList.remove('hidden');

  // Foto do modelo (esconde o bloco se a imagem não existir)
  const photoWrap = document.getElementById('resultPhotoWrap');
  const photo = document.getElementById('resultPhoto');
  photoWrap.classList.remove('hidden');
  photo.onerror = () => photoWrap.classList.add('hidden');
  photo.src = getModelImage(entry.brand, entry.model);
  photo.alt = `${entry.brand} ${entry.model}`;

  // Cabeçalho do resultado
  document.getElementById('resultVehicle').textContent = entry.version.name;
  document.getElementById('resultBrandModel').textContent = `${entry.brand} · ${entry.model}`;
  document.getElementById('resultRevision').textContent = `${index + 1}ª Revisão`;

  // Valor
  const valueEl = document.getElementById('resultValue');
  if (revision.value == null) {
    valueEl.textContent = 'Valor não informado';
    valueEl.classList.add('text-slate-400', 'text-lg');
    valueEl.classList.remove('text-brand-800', 'text-3xl');
  } else {
    valueEl.textContent = formatCurrency(revision.value);
    valueEl.classList.add('text-brand-800', 'text-3xl');
    valueEl.classList.remove('text-slate-400', 'text-lg');
  }

  // PN
  const pnEl = document.getElementById('resultPn');
  const copyBtn = document.getElementById('copyPnBtn');
  if (revision.pn) {
    pnEl.textContent = revision.pn;
    copyBtn.classList.remove('hidden');
    copyBtn.dataset.pn = revision.pn;
  } else {
    pnEl.textContent = '—';
    copyBtn.classList.add('hidden');
  }

  // Detalhes complementares
  setDetail('resultCod', entry.version.codVersao);
  setDetail('resultDesc', entry.version.descricao);

  // Variantes (nomes comerciais adicionais)
  const variantsWrap = document.getElementById('resultVariantsWrap');
  const variantsEl = document.getElementById('resultVariants');
  const extras = (entry.version.variants || []).filter(v => v && v !== entry.version.name);
  if (extras.length) {
    variantsEl.textContent = extras.join(' · ');
    variantsWrap.classList.remove('hidden');
  } else {
    variantsWrap.classList.add('hidden');
  }
}

function setDetail(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value && value.trim() ? value : '—';
}

function copyPn() {
  const btn = document.getElementById('copyPnBtn');
  const pn = btn.dataset.pn;
  if (!pn) return;
  navigator.clipboard?.writeText(pn).then(
    () => showToast(`PN ${pn} copiado!`, 'success'),
    () => showToast('Não foi possível copiar o PN.', 'warn')
  );
}
