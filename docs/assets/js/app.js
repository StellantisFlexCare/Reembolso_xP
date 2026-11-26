// ---------- Identidade visual / textos vindos do APP_CONFIG ----------
function applyBranding() {
  const cfg = APP_CONFIG;
  document.title = cfg.pageTitle;
  document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach(l => { l.href = cfg.favicon; });

  const logo = document.getElementById('brandLogo');
  logo.src = cfg.logo.src;
  logo.alt = cfg.logo.alt;

  document.getElementById('appTitle').innerHTML =
    `${cfg.appTitleMain || cfg.pageTitle}` +
    (cfg.appTitleSub ? `<span class="block text-[10px] font-semibold text-emerald-300 tracking-wide">${cfg.appTitleSub}</span>` : '');
  document.getElementById('introTitle').textContent = cfg.introTitle;
  document.getElementById('introSubtitle').textContent = cfg.introSubtitle;
  document.getElementById('benefitsTitle').textContent = cfg.benefitsTitle;
  document.getElementById('benefitsList').innerHTML = cfg.benefits.map(b => `
    <div class="flex items-center gap-1.5 bg-white/80 p-2 rounded-lg border border-brand-100/50">
      <i class="fa-solid ${b.icon} text-emerald-600"></i>
      <span>${b.text}</span>
    </div>`).join('');

  // Cores usadas pelo style.css
  const root = document.documentElement.style;
  root.setProperty('--brand-600', cfg.colors.brand600);
  root.setProperty('--brand-800', cfg.colors.brand800);
  root.setProperty('--brand-900', cfg.colors.brand900);

  // Aviso de início de funcionamento
  const launchNotice = document.getElementById('launchNotice');
  if (!cfg.launchDate) {
    launchNotice.classList.add('hidden');
    return;
  }
  const launchDateLabel = new Intl.DateTimeFormat('pt-BR').format(cfg.launchDate);
  const started = new Date() >= cfg.launchDate;
  document.getElementById('launchNoticeText').textContent = started
    ? `O consultor está em funcionamento desde ${launchDateLabel}.`
    : `O consultor estará em funcionamento a partir do dia ${launchDateLabel}.`;
  if (started) {
    launchNotice.classList.replace('border-amber-200', 'border-emerald-200');
    launchNotice.classList.replace('bg-amber-50', 'bg-emerald-50');
    launchNotice.classList.replace('text-amber-900', 'text-emerald-900');
    launchNotice.querySelector('i').classList.replace('text-amber-600', 'text-emerald-600');
  }
}

document.addEventListener('DOMContentLoaded', applyBranding);

function openInfoModal() {
  alert(APP_CONFIG.infoText);
}

// ---------- Toast ----------
function showToast(msg, type = 'success') {
  const toast = document.getElementById('toast');
  document.getElementById('toastMessage').textContent = msg;
  const toastIcon = document.getElementById('toastIcon');
  if (type === 'warn') {
    toastIcon.className = 'fa-solid fa-triangle-exclamation text-amber-400';
  } else if (type === 'info') {
    toastIcon.className = 'fa-solid fa-info-circle text-blue-400';
  } else {
    toastIcon.className = 'fa-solid fa-circle-check text-emerald-400';
  }
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3000);
}
