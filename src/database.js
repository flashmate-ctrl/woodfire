const fs = require('fs');
const path = require('path');
const { defaultSwitchStores } = require('./scrapers/switch2');
const { defaultDryerStores } = require('./scrapers/dryers');
const { defaultDecoStores } = require('./scrapers/deco');
const { defaultDiskStores } = require('./scrapers/disks');
const { defaultLegoStores } = require('./scrapers/lego');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'database.json');
const HISTORY_PATH = path.join(DATA_DIR, 'history_6m.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

const defaultNinjaStores = [
  {
    id: 'amazon_es',
    name: 'Amazon.es',
    seller: 'Amazon',
    price: 456.42,
    previousPrice: 456.42,
    shippingCost: 0,
    isFreeShipping: true,
    shippingNote: 'Grátis para Portugal (>35€ / Prime)',
    inStock: true,
    url: 'https://www.amazon.es/dp/B0CXDTMM28',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/4/4a/Amazon_icon.svg',
    lastChecked: null
  },
  {
    id: 'worten_pt',
    name: 'Worten.pt',
    seller: 'Worten / Marketplace Oficial',
    price: 448.30,
    previousPrice: 448.30,
    shippingCost: 0,
    isFreeShipping: true,
    shippingNote: 'Grátis em loja / campanhas',
    inStock: true,
    url: 'https://www.worten.pt/produtos/grelhador-ninja-og901eu-1700-w-preto-8022830',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Worten_Logo.svg/1200px-Worten_Logo.svg.png',
    lastChecked: null
  },
  {
    id: 'pccomponentes_pt',
    name: 'PcComponentes.pt',
    seller: 'PcComponentes',
    price: 441.30,
    previousPrice: 441.30,
    shippingCost: 0,
    isFreeShipping: true,
    shippingNote: 'Envio para Portugal Continental',
    inStock: true,
    url: 'https://www.pccomponentes.pt/barbecue-ninja-woodfire-pro-connect-xl-og901eu-eletrica-sensor-digital-app-1700w',
    logo: 'https://cdn.pccomponentes.com/img/logos/logo-pccomponentes.svg',
    lastChecked: null
  },
  {
    id: 'ninjakitchen_pt',
    name: 'Ninja Kitchen Portugal',
    seller: 'Ninja Oficial (Riverint)',
    price: 449.99,
    previousPrice: 449.99,
    shippingCost: 0,
    isFreeShipping: true,
    shippingNote: 'Grátis para Portugal (>50€)',
    inStock: true,
    url: 'https://ninjakitchen.pt/produtos/grelhador-eletrico-de-exterior-e-fumador-ninja-woodfire-pro-connect-xl-og901eu-zidOG901EU',
    logo: 'https://ninjakitchen.pt/on/demandware.static/-/Sites-ninja-pt-Library/default/dw769584d4/images/logo.svg',
    lastChecked: null
  },
  {
    id: 'kuantokusta_best',
    name: 'Hipermercado (via KuantoKusta)',
    seller: 'Hipermercado / Parceiro Certificado',
    price: 380.95,
    previousPrice: 380.95,
    shippingCost: 0,
    isFreeShipping: true,
    shippingNote: 'Portes Grátis para Portugal',
    inStock: true,
    url: 'https://www.kuantokusta.pt/p/11427572/ninja-og901eu-eletrico-de-exterior-fritadeira-soleo',
    logo: 'https://cdn.kuantokusta.pt/img/kk-logo.svg',
    lastChecked: null
  },
  {
    id: 'castro_electronica',
    name: 'Castro Electrónica',
    seller: 'Castro Electrónica PT',
    price: 388.49,
    previousPrice: 388.49,
    shippingCost: 0,
    isFreeShipping: true,
    shippingNote: 'Grátis para Portugal Continental',
    inStock: true,
    url: 'https://www.castroelectronica.pt/pt/product/grelhador-eletrico-de-exterior-ninja-woodfire-pro-connect-xl-1700w-preto-og901eu',
    logo: null,
    lastChecked: null
  }
];

function buildInitialProducts() {
  return {
    'hard-drives': {
      id: 'hard-drives',
      name: 'Discos Rígidos Externos & Armazenamento (Foco 5TB)',
      shortName: 'Discos Rígidos (5TB / 4-8TB)',
      badge: 'ARMAZENAMENTO HDD',
      emoji: '💾',
      icon: 'fa-solid fa-hard-drive',
      category: 'Armazenamento & Discos Rígidos Externos (Foco 5TB)',
      targetPrice: 120.00,
      officialRrp: 179.99,
      imageUrl: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=600&q=80',
      description: 'Vigilância contínua de cotações para discos rígidos externos de 5TB (sweet spot preferencial) e grandes capacidades (4TB, 6TB, 8TB). Cálculo dinâmico de custo por Terabyte (€/TB) e deteção de campanhas/descontos no carrinho.',
      specs: [
        'Foco Principal: Discos externos de 5TB (WD My Passport, Elements, Seagate Expansion/Basic, One Touch)',
        'Grandes Capacidades: Vigilância de 4TB, 6TB e 8TB para máxima flexibilidade',
        'Métrica de Valor: Rácio Preço por Terabyte (€/TB) calculado em tempo real',
        'Preço-Alvo Preferencial: < 120.00 € para 5TB (< 24.00 €/TB)',
        'Formatos: Discos portáteis de 2.5" (alimentados por USB) e desktop de 3.5"'
      ],
      filterVariants: [
        { id: 'all', label: 'Todas as Ofertas' },
        { id: '5tb', label: 'Foco 5 TB (Preferencial)' },
        { id: '4tb', label: '4 TB' },
        { id: '6tb_plus', label: '6 TB / 8 TB' },
        { id: 'free', label: 'Portes Grátis' }
      ],
      stores: defaultDiskStores,
      stats: {
        currentLowestPrice: 166.46,
        currentLowestStore: 'Amazon.es (Seagate 5TB)',
        historicalLowestPrice: 119.99,
        historicalHighestPrice: 199.99,
        sixMonthsAveragePrice: 168.50
      },
      lastScanTime: null
    },
    'nintendo-switch-2': {
      id: 'nintendo-switch-2',
      name: 'Nintendo Switch 2 (Consola & Bundles)',
      shortName: 'Nintendo Switch 2',
      badge: 'NEXT-GEN',
      emoji: '🎮',
      icon: 'fa-solid fa-gamepad',
      category: 'Consola de Jogos de Próxima Geração',
      targetPrice: 429.99,
      officialRrp: 449.99,
      imageUrl: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=600&q=80',
      description: 'Consola híbrida Nintendo Switch 2 de 256GB. Vigilância de cotações da Consola Base e dos principais Bundles com jogos e acessórios em Portugal.',
      specs: [
        'Ecrã de alta definição com HDR',
        'Armazenamento de 256 GB ultra-rápido',
        'Suporte 4K em modo Dock TV',
        'Comandos Joy-Con magnéticos redesenhados',
        'Compatibilidade retroativa de jogos'
      ],
      filterVariants: [
        { id: 'all', label: 'Todas as Versões' },
        { id: 'base', label: 'Consola Base' },
        { id: 'bundle', label: 'Bundles / Packs com Jogos' }
      ],
      stores: defaultSwitchStores,
      stats: {
        currentLowestPrice: 448.50,
        currentLowestStore: 'PcComponentes.pt',
        historicalLowestPrice: 439.90,
        historicalHighestPrice: 499.00,
        sixMonthsAveragePrice: 456.20
      },
      lastScanTime: null
    },
    'dryer-bosch-siemens': {
      id: 'dryer-bosch-siemens',
      name: 'Máquinas de Secar Roupa Bosch Série 8 & Siemens Equivalente (≥ 9Kg)',
      shortName: 'Secador Bosch S8 / Siemens 9Kg',
      badge: 'SÉRIE 8 • 9KG',
      emoji: '🧺',
      icon: 'fa-solid fa-shirt',
      category: 'Grandes Eletrodomésticos • Bomba de Calor ≥ 9Kg',
      targetPrice: 550.00,
      maxBudget: 700.00,
      officialRrp: 699.99,
      imageUrl: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=600&q=80',
      description: 'Vigilância restrita a máquinas de secar topo de gama Bosch Série 8 e Siemens equivalente (iQ700 / iQ800), com capacidade mínima de 9 Kg e preço abaixo de 700 €.',
      specs: [
        'Gama Superior: Bosch Série 8 / Siemens iQ700 ou iQ800',
        'Capacidade Mínima: 9 Kg (tambor amplo para grandes cargas)',
        'Tecnologia de Bomba de Calor com sensores AutoDry',
        'Filtro anti-gamas inferiores (excluídas Série 2/4/6 e iQ300/500)',
        'Orçamento garantido abaixo de 700 € com portes'
      ],
      filterVariants: [
        { id: 'all', label: 'Todas S8/iQ700 (< 700€)' },
        { id: 'bosch', label: 'Bosch (Série 8)' },
        { id: 'siemens', label: 'Siemens (iQ700/800)' },
        { id: 'classA', label: 'Classe A (Máx. Eficiência)' }
      ],
      stores: defaultDryerStores,
      stats: {
        currentLowestPrice: 689.00,
        currentLowestStore: 'El Corte Inglés Outlet',
        historicalLowestPrice: 525.26,
        historicalHighestPrice: 659.10,
        sixMonthsAveragePrice: 598.50
      },
      lastScanTime: null
    },
    'tplink-deco-x50': {
      id: 'tplink-deco-x50',
      name: 'TP-Link Deco X50 / X55 Whole Mesh Wi-Fi 6 AX3000 (Pack de 2)',
      shortName: 'TP-Link Deco X50 / X55 (Pack 2)',
      badge: 'WI-FI 6 MESH',
      emoji: '📡',
      icon: 'fa-solid fa-wifi',
      category: 'Redes & Conectividade • Wi-Fi 6 Mesh Gigabit',
      targetPrice: 130.00,
      officialRrp: 219.99,
      imageUrl: 'https://s1.kuantokusta.pt/img_upload/produtos_informatica/920953_3_tp-link-router-wireless-ax3000-deco-x50-whole-mesh-dual-band-wifi-6-gigabit-pack2-decox50-2-pack.jpg',
      description: 'Sistema Wi-Fi 6 Mesh TP-Link Deco X50 e Deco X55 Dual-Band AX3000 (Pack de 2 unidades). Modelos 100% idênticos em especificações técnicas: 3 portas Gigabit por unidade, roaming AI inteligente, canais de 160 MHz e cobertura até 420 m² com teto de compra < 130 €.',
      specs: [
        'Modelos equivalentes monitorizados: Deco X50 & Deco X55 (Pack 2)',
        'Tecnologia Wi-Fi 6 Dual-Band AX3000 (2402 Mbps em 5GHz + 574 Mbps em 2.4GHz)',
        'Pack de 2 unidades para cobertura até 420 m²',
        '3 Portas Gigabit por unidade com deteção automática WAN/LAN',
        'Roaming AI inteligente com perfil de rede único e gestão via App Deco'
      ],
      filterVariants: [
        { id: 'all', label: 'Todas as Ofertas (< 130€)' },
        { id: 'x50', label: 'Deco X50' },
        { id: 'x55', label: 'Deco X55' },
        { id: 'free', label: 'Portes Grátis' }
      ],
      stores: defaultDecoStores,
      stats: {
        currentLowestPrice: 154.90,
        currentLowestStore: 'You Get (Deco X55)',
        historicalLowestPrice: 149.99,
        historicalHighestPrice: 219.99,
        sixMonthsAveragePrice: 178.50
      },
      lastScanTime: null
    },
    'lego-malfoy-manor': {
      id: 'lego-malfoy-manor',
      name: 'LEGO Harry Potter - Mansão dos Malfoy (76453)',
      shortName: 'LEGO Mansão Malfoy (76453)',
      badge: 'LEGO HARRY POTTER',
      emoji: '🏰',
      icon: 'fa-solid fa-dungeon',
      category: 'Brinquedos & Colecionismo • LEGO Harry Potter (1601 Peças)',
      targetPrice: 130.00,
      officialRrp: 149.99,
      imageUrl: 'https://s1.kuantokusta.pt/img_upload/produtos_brinquedos/11523687_3_lego-harry-potter-mansao-dos-malfoy-76453.jpg',
      description: 'Edifício de colecionador LEGO Harry Potter 76453 com 1601 peças e 9 minifiguras (Harry, Voldemort, Dobby, Narcissa, Bellatrix, Draco, Lúcio, etc.). Vigilância alargada em lojas especializadas de brinquedos, retalhistas oficiais e marketplaces com teto de 130 €.',
      specs: [
        '1.601 peças com interior detalhado (sala de estar, quarto do Draco, sótão e cave com cela)',
        '9 Minifiguras: Harry Potter, Voldemort, Dobby, Narcissa Malfoy, Bellatrix Lestrange, Draco, Lúcio, Hermione, Ron e figura da Nagini',
        'Função cénica interativa de queda do candelabro e entrada imponente',
        'Preço de Venda Recomendado Oficial (PVP): 149,99 €',
        'Preço-Alvo Definido: < 130,00 € (com portes grátis para Portugal)'
      ],
      filterVariants: [
        { id: 'all', label: 'Todas as Lojas' },
        { id: 'specialized', label: 'Lojas Especializadas de Brinquedos' },
        { id: 'retail', label: 'Grandes Superfícies / Oficiais' },
        { id: 'free', label: 'Portes Grátis' }
      ],
      stores: defaultLegoStores,
      stats: {
        currentLowestPrice: 134.10,
        currentLowestStore: 'Baby Prendas',
        historicalLowestPrice: 134.10,
        historicalHighestPrice: 164.65,
        sixMonthsAveragePrice: 148.50
      },
      lastScanTime: null
    }
  };
}

function getDatabase() {
  ensureDataDir();
  let db;

  if (!fs.existsSync(DB_PATH)) {
    db = {
      activeProductId: 'hard-drives',
      products: buildInitialProducts(),
      checksLog: [],
      alertsHistory: [],
      lastScanTime: null,
      lastDailyHeartbeatDate: null,
      dailyHeartbeatsHistory: []
    };
    saveDatabase(db);
  } else {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      db = JSON.parse(raw);
    } catch (e) {
      console.error('Erro ao ler database.json:', e.message);
      db = { products: buildInitialProducts(), checksLog: [], alertsHistory: [] };
    }
  }

  // Ensure products structure exists
  if (!db.products) {
    db.products = buildInitialProducts();
  } else {
    // Ensure all products are populated
    const initial = buildInitialProducts();
    for (const [key, prod] of Object.entries(initial)) {
      if (!db.products[key]) {
        db.products[key] = prod;
      }
    }
  }

  // Backward compatibility getters for legacy code
  const mainProd = db.products['hard-drives'] || db.products['ninja-woodfire'] || {};
  db.product = mainProd;
  db.stores = mainProd.stores || defaultDiskStores;
  db.stats = mainProd.stats || {};

  return db;
}

function saveDatabase(data) {
  ensureDataDir();
  // Clean circular or cloned references before saving
  const toSave = {
    activeProductId: data.activeProductId || 'hard-drives',
    products: data.products,
    checksLog: data.checksLog || [],
    alertsHistory: data.alertsHistory || [],
    lastScanTime: data.lastScanTime || null,
    lastDailyHeartbeatDate: data.lastDailyHeartbeatDate || null,
    dailyHeartbeatsHistory: data.dailyHeartbeatsHistory || [],
    lastTelegramTestTimestamp: data.lastTelegramTestTimestamp || null
  };
  fs.writeFileSync(DB_PATH, JSON.stringify(toSave, null, 2), 'utf8');
}

function get6MonthHistory(productId = 'hard-drives') {
  ensureDataDir();
  if (fs.existsSync(HISTORY_PATH)) {
    try {
      const raw = JSON.parse(fs.readFileSync(HISTORY_PATH, 'utf8'));
      if (raw.products && raw.products[productId]) {
        return raw.products[productId];
      }
      return raw;
    } catch (e) {
      console.error('Erro ao ler history_6m.json:', e.message);
    }
  }
  return null;
}

function save6MonthHistory(historyData) {
  ensureDataDir();
  fs.writeFileSync(HISTORY_PATH, JSON.stringify(historyData, null, 2), 'utf8');
}

module.exports = {
  getDatabase,
  saveDatabase,
  get6MonthHistory,
  save6MonthHistory,
  defaultDiskStores,
  defaultNinjaStores,
  defaultStores: defaultDiskStores
};
