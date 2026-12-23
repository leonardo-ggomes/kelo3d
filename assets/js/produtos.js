/**
 * Kelo3D — Vitrine de Produtos (produtos.js)
 * Gerencia: Pré-Order, filtros por categoria, busca, ordenação,
 * fallback de imagem, modal de detalhes e integração Shopee / Instagram.
 */

(() => {
  'use strict';

  /* ── Configuração das Plataformas de Venda ─────────────────
   * Em cada produto de PRODUCTS, escolha:
   *   marketplace: 'shopee' | 'mercadolivre'
   *   marketplaceUrl: 'https://...'  (opcional; se vazio, usa o link da loja abaixo)
   * Se você colar um link do Mercado Livre ou da Shopee em marketplaceUrl,
   * a marca e o ícone também mudam automaticamente.
   * ─────────────────────────────────────────────────────────── */
  const KELO_IG_HANDLE = 'kelo.3d';
  const DEFAULT_STORE_CHANNEL = 'shopee'; // 'shopee' | 'mercadolivre'

  const MARKETPLACES = {
    shopee: {
      id: 'shopee',
      name: 'Shopee',
      storeUrl: 'https://shopee.com.br/shop/652432318',
      displayUrl: 'shopee.com.br/shop/652432318',
      ctaLabel: 'Comprar na Shopee',
      btnClass: 'btn-shopee-solid',
      iconBtnClass: 'btn-card-icon--shopee',
      headlinePre: 'Nossa curadoria também está pronta para envio na',
      description: 'Finalize seu pedido com cálculo de frete imediato, cupons da plataforma e toda a praticidade da Compra Garantida. Cada peça sai do nosso estúdio em São Paulo embalada sob medida.',
      pillars: [
        { num: '01', icon: 'truck', title: 'Postagem em até 2 dias úteis', text: 'Peças em estoque embaladas com proteção reforçada e código de rastreamento automático.' },
        { num: '02', icon: 'shield', title: 'Compra Garantida & Pagamento Flexível', text: 'Pague no PIX ou parcele no cartão com a proteção oficial da Shopee até a entrega em suas mãos.' },
        { num: '03', icon: 'tag', title: 'Cupons e Frete Calculado na Hora', text: 'Aproveite cupons de frete grátis disponíveis na sua conta Shopee direto no carrinho.' },
      ],
    },
    mercadolivre: {
      id: 'mercadolivre',
      name: 'Mercado Livre',
      storeUrl: 'https://lista.mercadolivre.com.br/_CustId_188179304?item_id=MLB8204150812&category_id=MLB388338&seller_id=188179304&client=recoview-selleritems&recos_listing=true#origin=upp&component=sellerData&typeSeller=classic',
      displayUrl: 'mercadolivre.com.br',
      ctaLabel: 'Comprar no Mercado Livre',
      btnClass: 'btn-ml-solid',
      iconBtnClass: 'btn-card-icon--ml',
      headlinePre: 'Nossa curadoria também está pronta para envio no',
      description: 'Compre com a agilidade do Mercado Envios, proteção total do Mercado Pago e entrega rápida para todo o Brasil direto do nosso estúdio em São Paulo.',
      pillars: [
        { num: '01', icon: 'truck', title: 'Mercado Envios para todo o Brasil', text: 'Envio ágil com embalagem reforçada e acompanhamento completo pelo app do Mercado Livre.' },
        { num: '02', icon: 'shield', title: 'Compra Garantida pelo Mercado Pago', text: 'PIX, boleto ou parcelamento no cartão com segurança do pagamento até o recebimento.' },
        { num: '03', icon: 'tag', title: 'Frete rápido e benefícios Meli+', text: 'Calcule o prazo na hora e aproveite condições especiais de frete da sua conta.' },
      ],
    },
  };

  const KELO_SHOPEE_URL = MARKETPLACES.shopee.storeUrl;
  const KELO_ML_URL = MARKETPLACES.mercadolivre.storeUrl;

  /* ── Próximo Lançamento (Pré-Order) ─────────────────────────
   * Produto ainda não produzido: fica fora da vitrine e serve
   * para medir interesse. Edite os dados fixos abaixo à vontade.
   * stages[].status: 'done' | 'current' | (vazio = próxima etapa)
   * ─────────────────────────────────────────────────────────── */
  const PREORDER = {
    name: 'PawLock',
    tagline: 'Acessório compacto, esportivo e multifuncional para passeios com animais.',
    launchWindow: 'Pré-Order · Em breve',
    imageBase: 'assets/images/optimized/preorder/pawlock',
    imageFallback: 'assets/images/optimized/preorder/pawlock-960.jpg',
    estimatedPrice: 60.00,
    interestCount: 128,
    highlights: [
      { icon: 'layers', text: 'Material: PETG' },
      { icon: 'ruler', text: '95 × 44 mm' },
      { icon: 'spark', text: 'Edição de estreia' },
    ],
    features: [
      { title: 'Tampa preta rosqueável', detail: 'reposição prática do rolo de saquinhos' },
      { title: 'Abertura frontal', detail: 'controle da saída dos saquinhos' },
      { title: 'Gancho laranja', detail: 'transporte do saquinho utilizado' },
      { title: 'Tampa lateral laranja', detail: 'pequeno compartimento auxiliar' },
      { title: 'Fixação dupla', detail: 'estabilidade na guia durante o passeio' },
    ],
    stages: [
      { label: 'Design', status: 'done' },
      { label: 'Protótipo', status: 'done' },
      { label: 'Testes', status: 'current' },
      { label: 'Lançamento' },
    ],
  };

  /* ── Catálogo de Produtos ─────────────────────────────────
   * `photos` = nome da pasta em assets/images/PNG|JPG.
   * As fotos otimizadas vêm de assets/js/product-images.js
   * (gerado por: python tools/optimize_images.py).
   * Preços, medidas e textos são provisórios: ajuste à vontade.
   * ─────────────────────────────────────────────────────────── */
  const PRODUCTS = [
    {
      id: 'copo-rosa',
      name: 'Porta Lata Rosa com Alça',
      photos: 'Copo-rosa',
      category: 'utilidades',
      categoryLabel: 'Utilidades',
      status: 'new',
      statusLabel: 'Novo',
      price: 69.90,
      material: 'PLA rosa e verde menta',
      dimensions: '14 × 8,3 cm (altura × diâmetro)',
      resolution: '0.2mm',
      featuredOrder: 1,
      releaseOrder: 8,
      description: 'Porta-lata com design moderno em anéis, alça curva e delicado chaveiro de flor. Não acompanha canudo.',
      marketplace: 'mercadolivre',
      marketplaceUrl: 'https://www.mercadolivre.com.br/porta-lata-rosa-com-alca/up/MLBU6388802261',
    },
    {
      id: 'polvo-articulado',
      name: 'Chabeiro de Polvo Articulado',
      photos: 'Polvo',
      category: 'brinquedos',
      categoryLabel: 'Brinquedos',
      status: 'new',
      statusLabel: 'Novo',
      price: 12.90,
      material: 'PLA laranja',
      dimensions: '4 × 2,5 cm (altura × diâmetro)',
      resolution: '0.2mm',
      featuredOrder: 2,
      releaseOrder: 7,
      description: 'Tentáculos articulados que se movem e enrolam. Divertido na mesa e na mão.',
      marketplace: 'mercadolivre',
      marketplaceUrl: 'https://www.mercadolivre.com.br/chaveiro-polvo-articulado-modelo-decorativo/up/MLBU6498545156?pdp_filters=item_id:MLB8226265810',
    },
    {
      id: 'mini-jesus',
      name: 'Mini Jesus Sentado',
      photos: 'Mini-Jesus',
      category: 'miniaturas',
      categoryLabel: 'Miniaturas',
      status: 'ready',
      statusLabel: 'Pronta entrega',
      price: 25.00,
      material: 'PLA colorido',
      dimensions: '2 x 2 x 3,5 cm',
      resolution: '0.2mm',
      featuredOrder: 3,
      releaseOrder: 5,
      description: 'Miniatura sentada para enfeitar amplificador, estante ou monitor. Dois tons de pele.',
      marketplace: 'mercadolivre',
      marketplaceUrl: 'https://www.mercadolivre.com.br/miniatura-de-jesus-sentado-decorativo/up/MLBU6455898142',
    },
    {
      id: 'calendario-porta-lapis',
      name: 'Calendário com Porta-Lápis',
      photos: 'Calendario',
      category: 'organizacao',
      categoryLabel: 'Organização',
      status: 'ready',
      statusLabel: 'Pronta entrega',
      price: 62,
      material: 'PLA verde menta e cinza',
      dimensions: '11 × 20 X 6,5 cm (A x C x L)',
      resolution: '0.2mm',
      featuredOrder: 4,
      releaseOrder: 4,
      description: 'Calendário perpétuo com plaquinhas de dia e mês e porta-lápis vazado orgânico.',
      marketplace: 'mercadolivre',
      marketplaceUrl: 'https://www.mercadolivre.com.br/calendario-com-portalapis-para-mesa-cor-verde/up/MLBU6388759819',
    },
    {
      id: 'soldado-chibi',
      name: 'Chaveiro Stormtrooper Articulado',
      photos: 'Soldado',
      category: 'miniaturas',
      categoryLabel: 'Miniaturas',
      status: 'ready',
      statusLabel: 'Pronta entrega',
      price: 15.90,
      material: 'PLA branco e preto',
      dimensions: '6 × 4 cm (altura x largura)',
      resolution: '0.2mm',
      featuredOrder: 5,
      releaseOrder: 3,
      description: 'Chaveiro articulado em estilo chibi com detalhes do capacete e armadura bem definidos.',
      marketplace: 'mercadolivre',
      marketplaceUrl: 'https://produto.mercadolivre.com.br/MLB-8226369560-chaveiro-stormtrooper-articulado-branco-_JM',
    },
    {
      id: 'porta-palhetas',
      name: 'Porta-Palhetas Amplificador',
      photos: 'Porta-palhetas',
      category: 'organizacao',
      categoryLabel: 'Organização',
      status: 'ready',
      statusLabel: 'Pronta entrega',
      price: 25.90,
      material: 'PLA preto',
      dimensions: '5 × 6,7 X 4,2 cm (A x C x L)',
      resolution: '0.2mm',
      featuredOrder: 6,
      releaseOrder: 2,
      description: 'Mini amplificador com 9 compartimentos para palhetas. Presente certeiro para músicos.',
      marketplace: 'shopee',
      marketplaceUrl: KELO_SHOPEE_URL,
    },
    {
      id: 'copo-laranja',
      name: 'Porta Lata Laranja com Alça',
      photos: 'Copo-laranja',
      category: 'utilidades',
      categoryLabel: 'Utilidades',
      status: 'ready',
      statusLabel: 'Pronta entrega',
      price: 69.90,
      material: 'PLA laranja',
      dimensions: '14 × 8,3 cm (altura × diâmetro)',
      resolution: '0.2mm',
      featuredOrder: 7,
      releaseOrder: 6,
      description: 'Porta-lata com design moderno em anéis, alça curva e delicado chaveiro de flor. Não acompanha canudo.',
      marketplace: 'shopee',
      marketplaceUrl: KELO_SHOPEE_URL,
    },
    {
      id: 'sorvete-kawaii',
      name: 'Clicker Sorvete Kawaii',
      photos: 'Sorvete',
      category: 'decoracao',
      categoryLabel: 'Decoração',
      status: 'new',
      statusLabel: 'Novo',
      price: 15.00,
      material: 'PLA rosa e creme',
      dimensions: '4,5 × 2,8 cm (altura × diâmetro)',
      resolution: '0.2mm',
      featuredOrder: 8,
      releaseOrder: 9,
      description: 'Cliker antiestresse estilo casquinha sorridente com cobertura em espiral. Um mimo fofo para a mesa.',
      marketplace: 'shopee',
      marketplaceUrl: KELO_SHOPEE_URL,
    },
  ];

  const CATEGORY_GROUPS = [
    {
      label: 'Coleção',
      items: [
        { key: 'all', label: 'Todos' },
      ],
    },
    {
      label: 'Categorias',
      items: [
        { key: 'utilidades', label: 'Utilidades' },
        { key: 'organizacao', label: 'Organização' },
        { key: 'miniaturas', label: 'Miniaturas' },
        { key: 'brinquedos', label: 'Brinquedos' },
        { key: 'decoracao', label: 'Decoração' },
      ],
    },
  ];

  /* ── SVG Icons (Zero Emojis) ────────────────────────────── */
  const ICONS = {
    cube: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
    clock: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    layers: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    ruler: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/></svg>`,
    eye: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
    arrowRight: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
    spark: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    shopee: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path fill="currentColor" d="M19.5 7h-2.6A4.9 4.9 0 0 0 12 2.5 4.9 4.9 0 0 0 7.1 7H4.5a1 1 0 0 0-1 .92l-1 12.5A2.5 2.5 0 0 0 5 23h14a2.5 2.5 0 0 0 2.5-2.58l-1-12.5a1 1 0 0 0-1-.92ZM12 4.3A3.1 3.1 0 0 1 15.1 7H8.9A3.1 3.1 0 0 1 12 4.3Zm.18 14.95c-1.82 0-3.16-.73-3.78-1.45a.7.7 0 0 1 .06-.99.72.72 0 0 1 .99.06c.45.5 1.43 1.03 2.74 1.03 1.45 0 2.25-.66 2.25-1.56 0-.84-.62-1.26-2.28-1.66-2.06-.5-3.4-1.2-3.4-2.85 0-1.6 1.33-2.75 3.31-2.75 1.48 0 2.58.47 3.24 1.07a.7.7 0 0 1 .05.99.71.71 0 0 1-1 .04c-.47-.42-1.25-.75-2.29-.75-1.19 0-1.91.57-1.91 1.35 0 .78.64 1.15 2.24 1.54 2.13.52 3.44 1.24 3.44 2.98 0 1.72-1.43 2.95-3.66 2.95Z"/></svg>`,
    mercadolivre: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="12" rx="10" ry="7.2"/><path d="M5.5 12.2l3.1-2.5a2 2 0 0 1 2.5 0l.9.75.9-.75a2 2 0 0 1 2.5 0l3.1 2.5"/><path d="M8.5 12.8l2.2 1.8a1.4 1.4 0 0 0 1.8 0l3-2.4"/></svg>`,
    arrowUpRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>`,
    tag: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`,
    instagram: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`,
    check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
    bell: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    users: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    truck: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`,
    shield: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    image: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  };

  /* ── Helpers ────────────────────────────────────────────── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const formatPrice = value =>
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const openInstagramOrder = product => {
    const isPreorder = product.status === 'preorder';
    const text = isPreorder
      ? `Olá, Kelo3D! Gostaria de reservar o lançamento em Pré-Order "${product.name}" (${formatPrice(product.price)}).`
      : `Olá, Kelo3D! Vi o produto "${product.name}" (${formatPrice(product.price)}) no site e gostaria de fazer um pedido.`;
    window.open(
      `https://ig.me/m/${KELO_IG_HANDLE}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  /* ── Fallback de Imagem ─────────────────────────────────── */
  function createFallbackNode(productName) {
    const el = document.createElement('div');
    el.className = 'img-fallback';
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', `Imagem ilustrativa indisponível para ${productName}`);
    el.innerHTML = `
      <span class="img-fallback-icon">${ICONS.cube}</span>
      <span class="img-fallback-title">${productName}</span>
      <span class="img-fallback-sub">Kelo3D · Foto em atualização</span>
    `;
    return el;
  }

  function bindImageFallback(img, productName) {
    if (!img) return;
    const applyFallback = () => {
      const target = img.closest('picture') || img;
      if (!target.parentElement) return;
      target.replaceWith(createFallbackNode(productName));
    };
    if (!img.getAttribute('src')) {
      applyFallback();
      return;
    }
    img.addEventListener('error', applyFallback, { once: true });
    if (img.complete && img.naturalWidth === 0) {
      applyFallback();
    }
  }

  /* ── Imagens Otimizadas (WebP + srcset + fallback JPG) ──── */
  const IMAGE_MANIFEST = window.KELO_IMAGES || {};

  const photosOf = product => IMAGE_MANIFEST[product.photos] || [];

  function pictureHTML(photo, alt, { sizes = '100vw', cls = '', loading = 'lazy', priority = false } = {}) {
    if (!photo) return `<img src="" alt="${alt}" class="${cls}" />`;
    const srcset = photo.widths.map(w => `${photo.base}-${w}.webp ${w}w`).join(', ');
    const height = Math.round(960 / (photo.ratio || 1));
    return `
      <picture>
        <source type="image/webp" srcset="${srcset}" sizes="${sizes}" />
        <img src="${photo.fallback}" alt="${alt}" class="${cls}" width="960" height="${height}"
          loading="${loading}" decoding="async" ${priority ? 'fetchpriority="high"' : ''} />
      </picture>
    `;
  }

  function bindAllFallbacks(root, productName) {
    $$('img', root).forEach(img => bindImageFallback(img, productName));
  }

  /* ── Helper de Plataforma (Shopee / Mercado Livre) ──────── */
  function resolveMarketplace(product) {
    const rawUrl = (product.marketplaceUrl || product.shopeeUrl || '').trim();
    let key = product.marketplace;

    if (/mercadolivre|mercadolibre|meli\.la/i.test(rawUrl)) {
      key = 'mercadolivre';
    } else if (/shopee\./i.test(rawUrl)) {
      key = 'shopee';
    }

    const platform = MARKETPLACES[key] || MARKETPLACES.shopee;
    return {
      ...platform,
      url: rawUrl || platform.storeUrl,
      icon: ICONS[platform.id] || ICONS.shopee,
    };
  }

  /* ── Sincroniza Links das Lojas ─────────────────────────── */
  $$('.js-shopee-link').forEach(link => {
    link.setAttribute('href', KELO_SHOPEE_URL);
  });
  $$('.js-ml-link').forEach(link => {
    link.setAttribute('href', KELO_ML_URL);
  });

  /* ── Render: Canais Oficiais (Shopee & Mercado Livre) ───── */
  let activeStoreChannel = MARKETPLACES[DEFAULT_STORE_CHANNEL] ? DEFAULT_STORE_CHANNEL : 'shopee';

  function renderStoreChannels() {
    const section = $('#shopee');
    const container = $('#store-channels');
    const watermark = $('#store-watermark');
    if (!section || !container) return;

    const channel = MARKETPLACES[activeStoreChannel] || MARKETPLACES.shopee;
    section.dataset.platform = channel.id;

    if (watermark) {
      watermark.innerHTML = ICONS[channel.id] || ICONS.shopee;
      const wmSvg = watermark.querySelector('svg');
      if (wmSvg) {
        wmSvg.removeAttribute('width');
        wmSvg.removeAttribute('height');
      }
    }

    const tabsMarkup = Object.values(MARKETPLACES).map(mp => {
      const isActive = mp.id === channel.id;
      return `
        <button type="button" class="channel-tab${isActive ? ' active' : ''}" data-channel="${mp.id}"
          role="tab" aria-selected="${isActive}">
          ${ICONS[mp.id]}
          <span>${mp.name}</span>
        </button>
      `;
    }).join('');

    const pillarsMarkup = channel.pillars.map(p => `
      <li class="shopee-pillar">
        <span class="pillar-index" aria-hidden="true">${p.num}</span>
        <div class="pillar-content">
          <h3>${p.title}</h3>
          <p>${p.text}</p>
        </div>
        <span class="pillar-icon" aria-hidden="true">${ICONS[p.icon] || ICONS.check}</span>
      </li>
    `).join('');

    container.innerHTML = `
      <div class="channel-tabs" role="tablist" aria-label="Escolha o canal oficial de compra">
        ${tabsMarkup}
      </div>

      <div class="shopee-editorial">
        <div class="shopee-editorial-lead">
          <div class="shopee-lockup">
            ${ICONS[channel.id]}
            <span class="shopee-lockup-name">${channel.name}</span>
            <span class="shopee-lockup-sep" aria-hidden="true">/</span>
            <span class="shopee-lockup-sub">Canal Oficial Kelo3D</span>
          </div>

          <h2 class="shopee-editorial-title" id="shopee-title">
            ${channel.headlinePre} <span>${channel.name}</span>.
          </h2>

          <p class="shopee-editorial-desc">${channel.description}</p>

          <div class="shopee-editorial-actions">
            <a href="${channel.storeUrl}" target="_blank" rel="noopener noreferrer"
              class="btn ${channel.btnClass} btn-large" id="shopee-main-cta">
              Acessar loja ${channel.name}
              ${ICONS.arrowUpRight}
            </a>
            <a href="${channel.storeUrl}" target="_blank" rel="noopener noreferrer"
              class="shopee-url-link">
              ${channel.displayUrl}
            </a>
          </div>
        </div>

        <ol class="shopee-pillars" role="list" aria-label="Benefícios da compra na ${channel.name}">
          ${pillarsMarkup}
        </ol>
      </div>
    `;

    $$('.channel-tab', container).forEach(tab => {
      tab.addEventListener('click', () => {
        activeStoreChannel = tab.dataset.channel;
        renderStoreChannels();
      });
    });
  }

  /* ── Estado da Vitrine ──────────────────────────────────── */
  const state = {
    category: 'all',
    search: '',
    sort: 'featured',
  };

  /* ── Render: Próximo Lançamento (Teaser + Etapas · Lista via DM) ── */
  function renderPreorderSection() {
    const container = $('#preorder-spotlight');
    if (!container) return;

    const p = PREORDER;
    const currentIndex = p.stages.findIndex(s => s.status === 'current');
    const progress = currentIndex < 0 ? 0 : currentIndex / (p.stages.length - 1);

    const stagesMarkup = p.stages.map((stage, i) => {
      const state = stage.status || 'next';
      const marker = state === 'done' ? ICONS.check : `<span class="stage-num">${String(i + 1).padStart(2, '0')}</span>`;
      return `
        <li class="launch-stage launch-stage--${state}" ${state === 'current' ? 'aria-current="step"' : ''}>
          <span class="stage-marker" aria-hidden="true">${marker}</span>
          <span class="stage-label">${stage.label}</span>
        </li>
      `;
    }).join('');

    const highlightsMarkup = p.highlights.map(h => `
      <li class="launch-highlight">
        <span class="launch-highlight-icon" aria-hidden="true">${ICONS[h.icon] || ICONS.check}</span>
        <span>${h.text}</span>
      </li>
    `).join('');

    const featuresMarkup = (p.features || []).map(f => `
      <li class="launch-feature">
        <span class="launch-feature-dot" aria-hidden="true"></span>
        <span><strong>${f.title}:</strong> ${f.detail}</span>
      </li>
    `).join('');

    const imageMarkup = p.imageBase
      ? `
        <picture>
          <source type="image/webp" srcset="${p.imageBase}-480.webp 480w, ${p.imageBase}-960.webp 960w"
            sizes="(max-width: 1024px) 94vw, 540px" />
          <img src="${p.imageFallback}" alt="${p.name} — prévia do próximo lançamento Kelo3D"
            width="960" height="960" loading="lazy" decoding="async" />
        </picture>
      `
      : `<img src="${p.image}" alt="${p.name} — prévia do próximo lançamento Kelo3D" loading="lazy" />`;

    container.innerHTML = `
      <div class="launch-copy">
        <div class="launch-eyebrow">
          <span class="preorder-pulse" aria-hidden="true"></span>
          <span>Próximo lançamento</span>
          <span class="launch-eyebrow-sep" aria-hidden="true">/</span>
          <span class="launch-eyebrow-date">${p.launchWindow}</span>
        </div>

        <h2 class="launch-title" id="preorder-title">${p.name}</h2>
        <p class="launch-tagline">${p.tagline}</p>

        <ul class="launch-highlights" role="list">${highlightsMarkup}</ul>

        ${featuresMarkup ? `<ul class="launch-features" role="list">${featuresMarkup}</ul>` : ''}

        <div class="launch-progress" aria-label="Etapa atual do desenvolvimento">
          <div class="launch-progress-head">
            <span class="launch-progress-label">Desenvolvimento</span>
            <span class="launch-progress-current">${p.stages[currentIndex]?.label || ''}</span>
          </div>
          <ol class="launch-stages" role="list" style="--progress:${progress}">
            ${stagesMarkup}
          </ol>
        </div>

        <div class="launch-cta-row">
          <button type="button" class="btn btn-primary launch-cta" id="preorder-ig-btn">
            ${ICONS.bell}
            Quero ser avisado
          </button>
          <div class="launch-social-proof">
            ${ICONS.users}
            <span><strong>${p.interestCount}</strong> na lista de espera</span>
          </div>
        </div>

        <p class="launch-note">
          ${ICONS.instagram}
          <span>Você entra na lista pelo nosso Direct. Sem compromisso de compra.</span>
        </p>
      </div>

      <div class="launch-visual">
        <div class="launch-frame">
          ${imageMarkup}
          <span class="launch-frame-label">Prévia do protótipo</span>
          <div class="launch-price-tag">
            <span class="launch-price-caption">Preço previsto</span>
            <span class="launch-price-value">${formatPrice(p.estimatedPrice)}</span>
          </div>
        </div>
      </div>
    `;

    bindImageFallback(container.querySelector('img'), p.name);

    $('#preorder-ig-btn', container)?.addEventListener('click', () => {
      const text = `Olá, Kelo3D! Quero entrar na lista de espera da "${p.name}" e ser avisado(a) no lançamento.`;
      window.open(
        `https://ig.me/m/${KELO_IG_HANDLE}?text=${encodeURIComponent(text)}`,
        '_blank',
        'noopener,noreferrer'
      );
    });
  }

  /* ── Render: Segmentos Agrupados com Contagem Minimalista ─ */
  function getCategoryCount(key) {
    if (key === 'all') return PRODUCTS.length;
    if (key === 'preorder') return PRODUCTS.filter(p => p.status === 'preorder').length;
    return PRODUCTS.filter(p => p.category === key).length;
  }

  function renderCategoryFilters() {
    const wrap = $('#category-filters');
    if (!wrap) return;
    wrap.innerHTML = '';

    const row = document.createElement('div');
    row.className = 'filter-group-row';

    CATEGORY_GROUPS.forEach((group, groupIndex) => {
      if (groupIndex > 0) {
        const divider = document.createElement('span');
        divider.className = 'filter-group-divider';
        divider.setAttribute('aria-hidden', 'true');
        row.appendChild(divider);
      }

      const groupEl = document.createElement('div');
      groupEl.className = 'filter-group';
      groupEl.setAttribute('role', 'group');
      groupEl.setAttribute('aria-label', group.label);

      const labelEl = document.createElement('span');
      labelEl.className = 'filter-group-label';
      labelEl.textContent = group.label;
      groupEl.appendChild(labelEl);

      group.items.forEach(cat => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `filter-btn${state.category === cat.key ? ' active' : ''}`;
        btn.dataset.category = cat.key;
        btn.setAttribute('aria-pressed', String(state.category === cat.key));
        btn.innerHTML = `
          <span>${cat.label}</span>
          <span class="filter-count">${getCategoryCount(cat.key)}</span>
        `;
        btn.addEventListener('click', () => {
          state.category = cat.key;
          renderCategoryFilters();
          renderStoreGrid();
        });
        groupEl.appendChild(btn);
      });

      row.appendChild(groupEl);
    });

    wrap.appendChild(row);
  }

  /* ── Filtragem e Ordenação ──────────────────────────────── */
  function getFilteredAndSortedProducts() {
    const query = state.search.trim().toLowerCase();

    const filtered = PRODUCTS.filter(p => {
      const matchCategory =
        state.category === 'all' ||
        (state.category === 'preorder' ? p.status === 'preorder' : p.category === state.category);

      if (!matchCategory) return false;
      if (!query) return true;

      const haystack = `${p.name} ${p.categoryLabel} ${p.material} ${p.description} ${p.statusLabel}`.toLowerCase();
      return haystack.includes(query);
    });

    const sorted = [...filtered];
    switch (state.sort) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        sorted.sort((a, b) => b.releaseOrder - a.releaseOrder);
        break;
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
        break;
      case 'featured':
      default:
        sorted.sort((a, b) => a.featuredOrder - b.featuredOrder);
        break;
    }

    return sorted;
  }

  /* ── Render: Grid da Vitrine ────────────────────────────── */
  function getBadgeClass(status) {
    if (status === 'preorder') return 'store-badge store-badge--preorder';
    if (status === 'new') return 'store-badge store-badge--new';
    return 'store-badge store-badge--ready';
  }

  function renderStoreGrid() {
    const grid = $('#store-grid');
    const emptyState = $('#empty-state');
    const countEl = $('#results-count');
    if (!grid) return;

    const items = getFilteredAndSortedProducts();

    if (countEl) {
      const label = items.length === 1 ? 'produto' : 'produtos';
      countEl.innerHTML = `Mostrando <strong>${items.length}</strong> ${label}`;
    }

    grid.innerHTML = '';

    if (items.length === 0) {
      grid.hidden = true;
      if (emptyState) emptyState.hidden = false;
      return;
    }

    grid.hidden = false;
    if (emptyState) emptyState.hidden = true;

    items.forEach((product, index) => {
      const card = document.createElement('article');
      card.className = 'store-card';
      card.dataset.category = product.category;

      const photos = photosOf(product);
      const mp = resolveMarketplace(product);
      const ctaLabel = product.status === 'preorder' ? 'Reservar' : 'Pedir agora';
      const cardSizes = '(max-width: 768px) 92vw, (max-width: 1024px) 46vw, 380px';
      const mainPic = pictureHTML(photos[0], `${product.name} — Kelo3D`, {
        sizes: cardSizes,
        cls: 'store-card-img',
        loading: index < 3 ? 'eager' : 'lazy',
        priority: index === 0,
      });
      const altPic = photos[1]
        ? pictureHTML(photos[1], '', { sizes: cardSizes, cls: 'store-card-img store-card-img--alt' })
        : '';
      const photoCount = photos.length > 1
        ? `<span class="store-card-count" aria-label="${photos.length} fotos">${ICONS.image} ${photos.length}</span>`
        : '';

      card.innerHTML = `
        <div class="store-card-media${photos[1] ? ' has-alt' : ''}">
          <span class="${getBadgeClass(product.status)}">
            ${product.status === 'preorder' ? ICONS.spark : ''} ${product.statusLabel}
          </span>
          <button type="button" class="store-card-quick js-quick-view" aria-label="Ver detalhes de ${product.name}">
            ${ICONS.eye}
          </button>
          ${mainPic}
          ${altPic}
          ${photoCount}
        </div>

        <div class="store-card-body">
          <span class="store-card-cat">${product.categoryLabel}</span>
          <h3 class="store-card-title">${product.name}</h3>
          <p class="store-card-desc">${product.description}</p>

          <div class="store-card-specs">
            <span class="store-card-spec">${ICONS.layers} ${product.material}</span>
            <span class="store-card-spec">${ICONS.ruler} ${product.resolution}</span>
          </div>

          <div class="store-card-footer">
            <span class="store-price">${formatPrice(product.price)}</span>
            <div class="store-card-actions">
              <a href="${mp.url}" target="_blank" rel="noopener noreferrer"
                class="btn-card btn-card-icon ${mp.iconBtnClass}" aria-label="${mp.ctaLabel}: ${product.name}" title="${mp.ctaLabel}">
                ${mp.icon}
              </a>
              <button type="button" class="btn-card btn-card-primary js-order-btn">
                ${ctaLabel}
                ${ICONS.arrowRight}
              </button>
            </div>
          </div>
        </div>
      `;

      bindAllFallbacks(card, product.name);

      card.querySelector('.js-quick-view')?.addEventListener('click', () => openModal(product));
      card.querySelector('.store-card-media')?.addEventListener('click', e => {
        if (!e.target.closest('button')) openModal(product);
      });
      card.querySelector('.js-order-btn')?.addEventListener('click', () => {
        openInstagramOrder(product);
      });

      grid.appendChild(card);
    });
  }

  /* ── Quick-View Modal ───────────────────────────────────── */
  const modal = $('#product-modal');
  const modalMedia = $('#modal-media');
  const modalBody = $('#modal-body');
  const modalClose = $('#modal-close');

  function openModal(product) {
    if (!modal || !modalMedia || !modalBody) return;

    const isPreorder = product.status === 'preorder';
    const photos = photosOf(product);
    const modalSizes = '(max-width: 768px) 96vw, 450px';

    const thumbsMarkup = photos.length > 1
      ? `<div class="modal-thumbs" role="tablist" aria-label="Fotos do produto">
          ${photos.map((ph, i) => `
            <button type="button" class="modal-thumb${i === 0 ? ' active' : ''}" data-index="${i}"
              role="tab" aria-selected="${i === 0}" aria-label="Foto ${i + 1} de ${photos.length}">
              <img src="${ph.base}-480.webp" alt="" width="48" height="48" loading="lazy" decoding="async" />
            </button>`).join('')}
        </div>`
      : '';

    modalMedia.innerHTML = `
      <div class="modal-main-photo">
        ${pictureHTML(photos[0], `${product.name} — Kelo3D`, { sizes: modalSizes, loading: 'eager', priority: true })}
      </div>
      <span class="modal-media-status">
        <span class="modal-status-dot" aria-hidden="true"></span>
        ${product.statusLabel}
      </span>
      ${thumbsMarkup}
    `;
    bindAllFallbacks(modalMedia.querySelector('.modal-main-photo'), product.name);

    $$('.modal-thumb', modalMedia).forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.index);
        const holder = $('.modal-main-photo', modalMedia);
        holder.innerHTML = pictureHTML(photos[i], `${product.name} — foto ${i + 1}`, { sizes: modalSizes, loading: 'eager' });
        bindAllFallbacks(holder, product.name);
        $$('.modal-thumb', modalMedia).forEach(t => {
          const on = t === btn;
          t.classList.toggle('active', on);
          t.setAttribute('aria-selected', String(on));
        });
      });
    });

    const shippingValue = isPreorder ? 'Lista de interesse' : 'Até 2 dias úteis';
    const paymentHint = isPreorder ? 'Estimativa de lançamento' : 'PIX ou cartão';
    const mp = resolveMarketplace(product);

    const actionsMarkup = isPreorder
      ? `
        <button type="button" class="btn btn-primary modal-btn-primary js-modal-ig">
          ${ICONS.bell}
          Entrar na lista · Instagram
        </button>
        <a href="${mp.url}" target="_blank" rel="noopener noreferrer" class="modal-btn-secondary">
          ${mp.icon}
          ${mp.name}
        </a>
      `
      : `
        <a href="${mp.url}" target="_blank" rel="noopener noreferrer" class="btn ${mp.btnClass} modal-btn-primary">
          ${mp.icon}
          ${mp.ctaLabel}
        </a>
        <button type="button" class="modal-btn-secondary js-modal-ig">
          ${ICONS.instagram}
          Instagram
        </button>
      `;

    modalBody.innerHTML = `
      <div class="modal-scroll">
        <div class="modal-head">
          <span class="modal-cat">${product.categoryLabel}</span>
          <h3 class="modal-title" id="modal-title">${product.name}</h3>
          <div class="modal-price-row">
            <span class="modal-price">${formatPrice(product.price)}</span>
            <span class="modal-payment-hint">${paymentHint}</span>
          </div>
        </div>

        <p class="modal-desc">${product.description}</p>

        <div class="modal-specs-grid">
          <div class="modal-spec-item">
            <span class="modal-spec-icon">${ICONS.layers}</span>
            <div class="modal-spec-text">
              <span class="modal-spec-label">Material</span>
              <span class="modal-spec-value">${product.material}</span>
            </div>
          </div>
          <div class="modal-spec-item">
            <span class="modal-spec-icon">${ICONS.ruler}</span>
            <div class="modal-spec-text">
              <span class="modal-spec-label">Dimensões</span>
              <span class="modal-spec-value">${product.dimensions}</span>
            </div>
          </div>
          <div class="modal-spec-item">
            <span class="modal-spec-icon">${ICONS.check}</span>
            <div class="modal-spec-text">
              <span class="modal-spec-label">Precisão</span>
              <span class="modal-spec-value">${product.resolution} HD</span>
            </div>
          </div>
          <div class="modal-spec-item">
            <span class="modal-spec-icon">${ICONS.truck}</span>
            <div class="modal-spec-text">
              <span class="modal-spec-label">Envio</span>
              <span class="modal-spec-value">${shippingValue}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-footer">
        <div class="modal-actions">
          ${actionsMarkup}
        </div>
        <p class="modal-trust">
          ${ICONS.shield}
          <span>Envio rastreado para todo o Brasil · São Paulo, SP</span>
        </p>
      </div>
    `;

    modalBody.querySelector('.js-modal-ig')?.addEventListener('click', () => {
      openInstagramOrder(product);
    });

    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('open'));
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => {
      modal.hidden = true;
    }, 220);
  }

  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', e => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });

  /* ── Eventos de Busca, Ordenação Custom e Reset ─────────── */
  const searchInput = $('#product-search');
  const searchClear = $('#search-clear');
  const resetBtn    = $('#reset-filters-btn');

  const sortDropdown = $('#sort-dropdown');
  const sortBtn      = $('#sort-dropdown-btn');
  const sortMenu     = $('#sort-dropdown-menu');
  const sortLabel    = $('#sort-current-label');
  const sortOptions  = $$('.sort-option', sortDropdown || document);

  function closeSortMenu() {
    if (!sortMenu || sortMenu.hidden) return;
    sortMenu.classList.remove('open');
    sortBtn?.setAttribute('aria-expanded', 'false');
    setTimeout(() => {
      if (sortBtn?.getAttribute('aria-expanded') === 'false') {
        sortMenu.hidden = true;
      }
    }, 160);
  }

  function openSortMenu() {
    if (!sortMenu) return;
    sortMenu.hidden = false;
    sortBtn?.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => sortMenu.classList.add('open'));
  }

  function setSortValue(value) {
    state.sort = value;
    sortOptions.forEach(opt => {
      const isSelected = opt.dataset.value === value;
      opt.classList.toggle('active', isSelected);
      opt.setAttribute('aria-selected', String(isSelected));
      if (isSelected && sortLabel) {
        sortLabel.textContent = opt.querySelector('span')?.textContent || 'Destaques';
      }
    });
  }

  sortBtn?.addEventListener('click', e => {
    e.stopPropagation();
    const isOpen = sortBtn.getAttribute('aria-expanded') === 'true';
    if (isOpen) closeSortMenu();
    else openSortMenu();
  });

  sortOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      setSortValue(opt.dataset.value);
      renderStoreGrid();
      closeSortMenu();
    });
  });

  document.addEventListener('click', e => {
    if (sortMenu && !sortMenu.hidden && !sortDropdown?.contains(e.target)) {
      closeSortMenu();
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSortMenu();
  });

  searchInput?.addEventListener('input', e => {
    state.search = e.target.value;
    if (searchClear) searchClear.hidden = state.search.length === 0;
    renderStoreGrid();
  });

  searchClear?.addEventListener('click', () => {
    state.search = '';
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
    }
    searchClear.hidden = true;
    renderStoreGrid();
  });

  resetBtn?.addEventListener('click', () => {
    state.category = 'all';
    state.search = '';
    setSortValue('featured');
    if (searchInput) searchInput.value = '';
    if (searchClear) searchClear.hidden = true;
    renderCategoryFilters();
    renderStoreGrid();
  });

  /* ── Dropdown "Lojas" no Header ─────────────────────────── */
  const storesBtn  = $('#stores-dropdown-btn');
  const storesMenu = $('#stores-dropdown-menu');

  function closeStoresMenu() {
    if (!storesMenu || storesMenu.hidden) return;
    storesMenu.classList.remove('open');
    storesBtn?.setAttribute('aria-expanded', 'false');
    setTimeout(() => {
      if (storesBtn?.getAttribute('aria-expanded') === 'false') {
        storesMenu.hidden = true;
      }
    }, 180);
  }

  function openStoresMenu() {
    if (!storesMenu) return;
    storesMenu.hidden = false;
    storesBtn?.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => storesMenu.classList.add('open'));
  }

  storesBtn?.addEventListener('click', e => {
    e.stopPropagation();
    const isOpen = storesBtn.getAttribute('aria-expanded') === 'true';
    if (isOpen) closeStoresMenu();
    else openStoresMenu();
  });

  document.addEventListener('click', e => {
    if (storesMenu && !storesMenu.hidden && !$('#stores-dropdown')?.contains(e.target)) {
      closeStoresMenu();
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeStoresMenu();
  });

  /* ── Init ───────────────────────────────────────────────── */
  renderPreorderSection();
  renderCategoryFilters();
  renderStoreGrid();
  renderStoreChannels();
})();
