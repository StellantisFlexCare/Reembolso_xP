// =====================================================================
// CONFIGURAÇÃO DO CONSULTOR DE REEMBOLSO (MPP)
// Identidade (nome, textos, cores, logo) fica aqui. A lógica
// (simulation.js / app.js) não precisa mudar.
// =====================================================================
window.APP_CONFIG = {
  // Identidade
  productName: 'Reembolso Revisão FlexCare',
  pageTitle: 'Reembolso Revisão Peugeot/Citroën FlexCare', // aba do navegador
  appTitleMain: 'Reembolso Revisão',                       // 1ª linha do cabeçalho
  appTitleSub: 'Peugeot/Citroën FlexCare',                 // 2ª linha do cabeçalho
  logo: { src: 'assets/img/Stellantis-Emblem.png', alt: 'Stellantis' },
  favicon: 'assets/img/favicon.png',

  // Card de introdução
  introTitle: 'Consulta de Reembolso por Revisão',
  introSubtitle: 'Selecione marca, modelo e revisão para ver o valor e o PN',

  // Texto do botão (i) do cabeçalho
  infoText: 'Reembolso Revisão Peugeot/Citroën FlexCare.\n\nSelecione a marca, o modelo/versão e a revisão desejada. O app mostra o valor de reembolso e o código do PN (MPPREV) correspondente àquela revisão.',

  // Bloco "Destaques" (ícones Font Awesome)
  benefitsTitle: 'Como funciona',
  benefits: [
    { icon: 'fa-list-check', text: 'Marca → modelo → revisão' },
    { icon: 'fa-barcode', text: 'PN (MPPREV) da revisão' },
    { icon: 'fa-sack-dollar', text: 'Valor de reembolso' },
    { icon: 'fa-copy', text: 'Copie o PN com 1 toque' }
  ],

  // Aviso de início de funcionamento (null para esconder). Mês começa em 0.
  launchDate: null, // ex.: new Date(2026, 11, 1)

  // Cores (Tailwind "brand" + CSS)
  colors: {
    brand50: '#eef6ff',
    brand100: '#d9ebff',
    brand600: '#0052a3',
    brand800: '#003366',
    brand900: '#002244'
  }
};
