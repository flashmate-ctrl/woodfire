const cheerio = require('cheerio');
const { fetchWithRetry } = require('./fetcher');
const { detectCartPromotion } = require('./promotions');
const { getConfig } = require('../config');

const LEGO_KK_URL = 'https://www.kuantokusta.pt/p/11523687/harry-potter-mansao-dos-malfoy-76453';
const LEGO_AMAZON_URL = 'https://www.amazon.es/dp/B0DHSBVGW6';
const LEGO_OFFICIAL_URL = 'https://www.lego.com/pt-pt/product/malfoy-manor-76453';
const LEGO_ECI_URL = 'https://www.elcorteingles.pt/brinquedos/001097630174775-lego-harry-potter-mansao-dos-malfoy-76453/';
const LEGO_WORTEN_URL = 'https://www.worten.pt/search?query=lego+76453';
const LEGO_FNAC_URL = 'https://www.fnac.pt/SearchResult/SearchResult.aspx?Search=lego+76453';

const defaultLegoStores = [
  {
    id: 'kk_baby_prendas',
    name: 'Baby Prendas',
    seller: 'Baby Prendas (Loja Especializada de Brinquedos)',
    price: 134.10,
    previousPrice: 134.10,
    shippingCost: 0,
    isFreeShipping: true,
    shippingNote: 'Portes Grátis para Portugal Continental',
    inStock: true,
    categoryType: 'specialized',
    variantTitle: 'LEGO 76453 Mansão dos Malfoy (1601 pcs)',
    url: LEGO_KK_URL,
    logo: 'https://cdn.kuantokusta.pt/img/kk-logo.svg',
    lastChecked: null
  },
  {
    id: 'amazon_es',
    name: 'Amazon.es',
    seller: 'Amazon / Vendedor Oficial',
    price: 164.65,
    previousPrice: 164.65,
    shippingCost: 0,
    isFreeShipping: true,
    shippingNote: 'Grátis para Portugal (>35€ / Prime)',
    inStock: true,
    categoryType: 'marketplace',
    variantTitle: 'LEGO 76453 Mansão dos Malfoy (1601 pcs)',
    url: LEGO_AMAZON_URL,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/4/4a/Amazon_icon.svg',
    lastChecked: null
  },
  {
    id: 'kk_chipman',
    name: 'Chipman',
    seller: 'Chipman Informática & Brinquedos',
    price: 168.90,
    previousPrice: 168.90,
    shippingCost: 4.99,
    isFreeShipping: false,
    shippingNote: 'Envio CTT Expresso: 4.99 €',
    inStock: true,
    categoryType: 'specialized',
    variantTitle: 'LEGO 76453 Mansão dos Malfoy (1601 pcs)',
    url: LEGO_KK_URL,
    logo: null,
    lastChecked: null
  },
  {
    id: 'kk_bestelectronics',
    name: 'Bestelectronics',
    seller: 'Bestelectronics PT',
    price: 174.85,
    previousPrice: 174.85,
    shippingCost: 0,
    isFreeShipping: true,
    shippingNote: 'Portes Grátis para Portugal Continental',
    inStock: true,
    categoryType: 'specialized',
    variantTitle: 'LEGO 76453 Mansão dos Malfoy (1601 pcs)',
    url: LEGO_KK_URL,
    logo: null,
    lastChecked: null
  },
  {
    id: 'lego_oficial',
    name: 'LEGO Loja Oficial PT',
    seller: 'LEGO Official Store',
    price: 149.99,
    previousPrice: 149.99,
    shippingCost: 0,
    isFreeShipping: true,
    shippingNote: 'PVP Oficial • Grátis para Portugal (>50€)',
    inStock: true,
    categoryType: 'official',
    variantTitle: 'PVP Oficial LEGO (1601 pcs • 9 Minifiguras)',
    url: LEGO_OFFICIAL_URL,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/2/24/LEGO_logo.svg',
    lastChecked: null
  },
  {
    id: 'elcorteingles_pt',
    name: 'El Corte Inglés',
    seller: 'El Corte Inglés Portugal',
    price: 149.99,
    previousPrice: 149.99,
    shippingCost: 0,
    isFreeShipping: true,
    shippingNote: 'Grátis em loja / campanhas brinquedos',
    inStock: true,
    categoryType: 'retail',
    variantTitle: 'LEGO Harry Potter 76453 (Ref. 001097630174775)',
    url: LEGO_ECI_URL,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Logo_El_Corte_Ingl%C3%A9s.svg/1200px-Logo_El_Corte_Ingl%C3%A9s.svg.png',
    lastChecked: null
  },
  {
    id: 'worten_pt',
    name: 'Worten.pt',
    seller: 'Worten / Marketplace Oficial',
    price: 149.99,
    previousPrice: 149.99,
    shippingCost: 0,
    isFreeShipping: true,
    shippingNote: 'Grátis em loja / campanhas',
    inStock: true,
    categoryType: 'retail',
    variantTitle: 'LEGO Harry Potter Mansão dos Malfoy',
    url: LEGO_WORTEN_URL,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Worten_Logo.svg/1200px-Worten_Logo.svg.png',
    lastChecked: null
  },
  {
    id: 'fnac_pt',
    name: 'Fnac.pt',
    seller: 'Fnac Portugal',
    price: 149.99,
    previousPrice: 149.99,
    shippingCost: 0,
    isFreeShipping: true,
    shippingNote: 'Grátis Aderentes / Levantamento em loja',
    inStock: true,
    categoryType: 'retail',
    variantTitle: 'LEGO Harry Potter 76453',
    url: LEGO_FNAC_URL,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2e/Fnac_Logo.svg',
    lastChecked: null
  }
];

async function scrapeLegoAmazon() {
  try {
    const res = await fetchWithRetry(LEGO_AMAZON_URL);
    if (!res.ok) throw new Error(`HTTP status ${res.status}`);

    const html = await res.text();
    const $ = cheerio.load(html);

    const isUnavailable = html.includes('Não disponível') ||
      html.includes('No disponible') ||
      html.includes('Currently unavailable') ||
      html.includes('Disponibilidad: No disponible');

    if (isUnavailable) {
      return { inStock: false, price: 164.65 };
    }

    let price = null;
    const priceBox = $('#corePriceDisplay_desktop_feature_div, #corePrice_feature_div, #price_inside_buybox').first();
    const priceText = priceBox.find('.a-price-whole').first().text().replace(/[^0-9]/g, '');
    const priceFraction = priceBox.find('.a-price-fraction').first().text().replace(/[^0-9]/g, '');

    if (priceText) {
      price = parseFloat(`${priceText}.${priceFraction || '00'}`);
    } else {
      const fallbackWhole = $('.a-price .a-price-whole').first().text().replace(/[^0-9]/g, '');
      const fallbackFraction = $('.a-price .a-price-fraction').first().text().replace(/[^0-9]/g, '');
      if (fallbackWhole) {
        price = parseFloat(`${fallbackWhole}.${fallbackFraction || '00'}`);
      }
    }

    if (!price || price < 50 || price > 300) {
      price = 164.65;
    }

    return {
      success: true,
      price,
      shippingCost: 0,
      isFreeShipping: true,
      shippingNote: 'Grátis para Portugal (>35€ / Prime)',
      inStock: true,
      url: LEGO_AMAZON_URL
    };
  } catch (err) {
    console.warn('⚠️ Erro ao verificar LEGO na Amazon.es:', err.message);
    return null;
  }
}

async function scrapeLegoKuantoKusta(customCampaigns = []) {
  try {
    const res = await fetchWithRetry(LEGO_KK_URL);
    if (!res.ok) throw new Error(`HTTP status ${res.status}`);

    const html = await res.text();
    const nextDataMatch = html.match(/<script id="__NEXT_DATA__" type="application\/json">([^<]+)<\/script>/);
    if (!nextDataMatch) throw new Error('__NEXT_DATA__ não encontrado');

    const json = JSON.parse(nextDataMatch[1]);
    const product = json.props?.pageProps?.basePage?.product;
    if (!product || !product.offers) return [];

    const now = new Date().toISOString();
    const offers = product.offers.map(o => {
      const storeName = o.storeName || o.merchant?.name || o.merchantName || 'Loja Parceira';
      const storeSlug = o.storeSlug || storeName.toLowerCase().replace(/[^a-z0-9]/g, '_');
      const basePrice = parseFloat(o.price);
      const shippingPrice = typeof o.shipping?.minimumPrice === 'number' ? o.shipping.minimumPrice : 0;
      const isFree = shippingPrice === 0 || o.shipping?.isFree === true || o.filters?.isFreeShipping === true;

      const promo = detectCartPromotion({
        html,
        price: basePrice,
        storeKey: storeSlug,
        customCampaigns
      });

      const effectivePrice = promo ? promo.effectivePrice : basePrice;

      // Identify store category
      let categoryType = 'specialized';
      const lowerName = storeName.toLowerCase();
      if (lowerName.includes('amazon') || lowerName.includes('worten') || lowerName.includes('fnac') || lowerName.includes('el corte')) {
        categoryType = 'retail';
      }

      return {
        id: `kk_${storeSlug}`,
        name: storeName,
        seller: `${storeName} (via KuantoKusta)`,
        price: effectivePrice,
        originalPrice: promo ? basePrice : null,
        cartPromo: promo || null,
        previousPrice: effectivePrice,
        shippingCost: isFree ? 0 : shippingPrice,
        isFreeShipping: isFree,
        shippingNote: promo
          ? `${promo.badgeText} • ${isFree ? 'Portes Grátis' : `Portes ${shippingPrice} €`}`
          : (isFree ? 'Portes Grátis para Portugal' : `Envio: ${shippingPrice.toFixed(2)} €`),
        inStock: o.inStock !== false,
        categoryType,
        variantTitle: 'LEGO 76453 Mansão dos Malfoy (1601 pcs)',
        url: LEGO_KK_URL,
        logo: o.logo || null,
        lastChecked: now
      };
    });

    return offers;
  } catch (err) {
    console.warn('⚠️ Erro ao verificar LEGO no KuantoKusta:', err.message);
    return [];
  }
}

async function scrapeLegoMalfoy() {
  console.log('🏰 [LEGO Mansão dos Malfoy] A verificar cotações no KuantoKusta, Amazon e lojas especializadas...');
  const config = getConfig();
  const customCampaigns = config.customCampaigns || [];

  const [amazonRes, kkOffers] = await Promise.all([
    scrapeLegoAmazon(),
    scrapeLegoKuantoKusta(customCampaigns)
  ]);

  const storesMap = new Map();
  defaultLegoStores.forEach(s => storesMap.set(s.id, { ...s }));

  if (amazonRes && amazonRes.price) {
    const existing = storesMap.get('amazon_es') || {};
    storesMap.set('amazon_es', {
      ...existing,
      id: 'amazon_es',
      name: 'Amazon.es',
      seller: 'Amazon / Vendedor Oficial',
      price: amazonRes.price,
      shippingCost: amazonRes.shippingCost || 0,
      isFreeShipping: amazonRes.isFreeShipping ?? true,
      shippingNote: amazonRes.shippingNote || 'Grátis para Portugal (>35€ / Prime)',
      inStock: amazonRes.inStock ?? true,
      categoryType: 'marketplace',
      variantTitle: 'LEGO 76453 Mansão dos Malfoy (1601 pcs)',
      url: LEGO_AMAZON_URL,
      logo: 'https://upload.wikimedia.org/wikipedia/commons/4/4a/Amazon_icon.svg',
      lastChecked: new Date().toISOString()
    });
  }

  if (kkOffers && kkOffers.length > 0) {
    kkOffers.forEach(offer => {
      storesMap.set(offer.id, offer);
    });
  }

  const finalStores = Array.from(storesMap.values()).sort((a, b) => a.price - b.price);

  return {
    success: true,
    stores: finalStores
  };
}

module.exports = {
  scrapeLegoMalfoy,
  defaultLegoStores,
  LEGO_KK_URL,
  LEGO_AMAZON_URL,
  LEGO_OFFICIAL_URL
};
