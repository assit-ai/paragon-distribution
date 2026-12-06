'use strict';
const fs = require('fs');
const path = require('path');

const DEPOT_CANONICAL_NAMES = {
  ashulia02: 'Ashulia-Frozen',
  ashulia05: 'Ashulia-Frozen',
  ashulia: 'Ashulia-Frozen',
  ctg01: 'Chittagong',
  ctg02: 'Chittagong',
  ctg05: 'Chittagong',
  tejgaon01: 'Tejgaon',
  tejgaon02: 'Tejgaon',
  tejgaon03: 'Tejgaon',
  tejgaon04: 'Tejgaon',
  gazipur01: 'Gazipur',
  mohakhali02: 'Mohakhali',
  jessore01: 'Jessore',
  jessore02: 'Jessore',
  sylhet01: 'Sylhet',
  sylhet02: 'Sylhet',
  ditf05: 'DITF'
};

const DEFAULT_CONFIG = {
  Frozen: {
    name: '02. Frozen Foods',
    branch_id: 'B0002',
    item_group: 'CUT-Up-Part',
    group_id: '17',
    unit: 'Pkt',
    default_depot: 'ashulia02',
    depots: {
      tejgaon02: { name: '02. Frozen Foods Tejgaon Depot', godown_id: 'G206', ref_patterns: ['02.TG', '02. TEJGAON', '02.TG-FZ', '02 TG', 'TEJGAON'] },
      ctg02: { name: '02. Frozen Foods Chittagong Depot', godown_id: 'G7', ref_patterns: ['02.CTG', '02. CTG', '02 CTG', '02.CHITTAGONG', 'CHITTAGONG'] },
      ashulia02: { name: '02. Frozen Foods Factory Godown', godown_id: 'G5', ref_patterns: ['02. FROZEN FOOD', '02.FROZEN FOOD', '02 FACTORY', '02.FACTORY', '02.ASH', 'ASHULIA', 'EXPORT', 'CK FROZEN', 'CK FROZEN FOOD', '02.EXPORT', '02 EXPORT'] },
      mohakhali02: { name: '02. Frozen Foods HO Godown', godown_id: 'G6', ref_patterns: ['02.HO', '02. HO', '02 HO', '02.MHK', 'MOHAKHALI'] },
      jessore02: { name: '02. Frozen Foods Jessore Depot', godown_id: 'G256', ref_patterns: ['02 JD', '02.JD', '02.JESSORE', '02. JESSORE', 'JESSORE'] },
      sylhet02: { name: '02. Frozen Foods Sylhet Depot', godown_id: 'G167', ref_patterns: ['02.SYLHET', '02. SYLHET', '02 SYLHET', '02.SYL', 'SYLHET'] }
    }
  },
  Chicken: {
    name: '01. Process Chicken',
    branch_id: 'B0001',
    item_group: 'CUT-Up-Part',
    group_id: '17',
    unit: 'Kg',
    default_depot: 'gazipur01',
    depots: {
      tejgaon01: { name: '01. Process Tejgaon Depot', godown_id: 'G205', ref_patterns: ['01.TG', '01. TEJGAON', '01 TG', '01.TEJGAON', '01TG'] },
      ctg01: { name: '01. Process Chittagong Depot', godown_id: 'G4', ref_patterns: ['01.CTG', '01. CTG', '01 CTG', '01.CHITTAGONG', '01CTG'] },
      gazipur01: { name: '01. Process Factory Godown', godown_id: 'G2', ref_patterns: ['01 FACTORY', '01.FACTORY', '01.GAZIPUR', 'GAZIPUR', 'FACTORY'] },
      jessore01: { name: '01. Process Jessore Depot', godown_id: 'G255', ref_patterns: ['01 JD', '01.JD', '01.JESSORE', '01JD'] },
      sylhet01: { name: '01. Process Sylhet Depot', godown_id: 'G166', ref_patterns: ['01.SYLHET', '01. SYLHET', '01 SYLHET', '01SYL', '01.SYL'] }
    }
  },
  Egg: {
    name: '03. Branded Eggs',
    branch_id: 'B0003',
    item_group: 'PACKED EGGS',
    group_id: '35',
    unit: 'Pcs',
    default_depot: 'tejgaon03',
    egg_mode: true,
    depots: {
      tejgaon03: {
        name: '03. Branded Egg HO Godown',
        godown_id: 'G9',
        additional_godowns: [{ name: '03. Branded Egg Tejgaon Depot', godown_id: 'G207' }],
        ref_patterns: ['03HO', '003.HO', '03.HO', '03. HO', '03 HO', '003HO', '03.TG', '03TG', '03. TEJGAON', '03 TEJGAON']
      }
    }
  },
  Tea: {
    name: '04. Tea',
    branch_id: 'B0004',
    item_group: 'TEA',
    group_id: '18',
    unit: 'Kg',
    default_depot: 'tejgaon04',
    depots: {
      tejgaon04: { name: '04. Tea Tejgaon Depot', godown_id: 'G208', ref_patterns: ['04.TG', '04 TG', '04.TEJGAON', '04 TEJGAON', '04.TEA', 'TEA'] }
    }
  },
  'Dry Food': {
    name: '05. Dry Foods',
    branch_id: 'B0005',
    item_group: 'CUT-Up-Part',
    group_id: '17',
    unit: 'Pkt',
    default_depot: 'ashulia05',
    exclude_sweets_savory: true,
    depots: {
      ashulia05: { name: '05. Dry Food Factory Godown', godown_id: 'G_DF_FAC', ref_patterns: ['05.FAC', '05.ASH', 'ASHULIA', 'FACTORY', '05 FACTORY', '05.FACTORY', '05.DF'] },
      ctg05: { name: '05. Dry Food Chittagong Depot', godown_id: 'G_DF_CTG', ref_patterns: ['05.CTG', '05 CTG', '05.CHITTAGONG', 'CHITTAGONG'] },
      ditf05: { name: '05. Dry Food DITF Depot', godown_id: 'G_DF_DITF', ref_patterns: ['05.DITF', '05 DITF', 'DITF'] }
    }
  },
  'Sweets & Savory': {
    name: '05. Dry Foods',
    branch_id: 'B0005',
    item_group: 'CUT-Up-Part',
    group_id: '17',
    unit: 'Pkt',
    default_depot: 'ashulia05',
    only_sweets_savory: true,
    depots: {
      ashulia05: { name: '05. Dry Food Factory Godown', godown_id: 'G_DF_FAC', ref_patterns: ['05.FAC', '05.ASH', 'ASHULIA', 'FACTORY', '05 FACTORY', '05.FACTORY', '05.DF'] },
      ctg05: { name: '05. Dry Food Chittagong Depot', godown_id: 'G_DF_CTG', ref_patterns: ['05.CTG', '05 CTG', '05.CHITTAGONG', 'CHITTAGONG'] },
      ditf05: { name: '05. Dry Food DITF Depot', godown_id: 'G_DF_DITF', ref_patterns: ['05.DITF', '05 DITF', 'DITF'] }
    }
  }
};

let SWEETS_CACHE = null;
function getSweetsSavoryItems() {
  if (SWEETS_CACHE) return SWEETS_CACHE;
  const set = new Set();
  try {
    const p = path.join(__dirname, 'sweets_savory_items.json');
    if (fs.existsSync(p)) {
      const arr = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (Array.isArray(arr)) arr.forEach(x => { if (typeof x === 'string') set.add(x.trim()); });
    }
  } catch (e) {}
  SWEETS_CACHE = set;
  return set;
}

function isSweetsOrSavory(itemName) {
  const clean = String(itemName || '').trim();
  if (!clean) return false;
  if (getSweetsSavoryItems().has(clean)) return true;
  const low = clean.toLowerCase();
  if (['toast', 'bread', 'cake', 'cookie', 'biscuit', 'sauce', 'atta', 'tea bag', 'puffed rice', 'shemai'].some(k => low.includes(k))) {
    return false;
  }
  return [
    'jamun', 'jaam', 'mohon', 'laddu', 'shondesh', 'sandesh', 'roshgolla', 'rasgulla',
    'curd', 'balushai', 'baklava', 'aflatun', 'chom chom', 'chomchom', 'chana', 'sagor',
    'patties', 'roll', 'burger', 'sandwich', 'nimki', 'chanachur', 'dal bhaja', 'fried peas'
  ].some(k => low.includes(k));
}

function cleanNum(val) {
  if (val == null) return 0.0;
  const s = String(val).replace(/,/g, '').trim();
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0.0;
}

function stripTags(html) {
  return String(html || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').trim();
}

function matchDepotFromRef(refStr, depotsDict, defaultDepot) {
  const r = String(refStr || '').toUpperCase().trim();
  if (!r) return defaultDepot || null;
  const cleanR = r.replace(/[^A-Z0-9]/g, '');

  for (const [code, conf] of Object.entries(depotsDict)) {
    for (const pat of conf.ref_patterns || []) {
      if (r.includes(pat.toUpperCase())) return code;
    }
  }
  for (const [code, conf] of Object.entries(depotsDict)) {
    for (const pat of conf.ref_patterns || []) {
      const cleanPat = pat.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (cleanPat && (cleanR.includes(cleanPat) || cleanPat.includes(cleanR))) return code;
    }
  }
  for (const code of Object.keys(depotsDict)) {
    if (cleanR.includes(code.toUpperCase())) return code;
  }
  return defaultDepot || null;
}

function buildConfigsWithDbMappings(dbRows = []) {
  const cfg = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  for (const row of dbRows) {
    if (!cfg[row.category]) continue;
    const patterns = Array.isArray(row.ref_patterns)
      ? row.ref_patterns
      : String(row.ref_patterns || '').split(',').map(x => x.trim()).filter(Boolean);
    const existing = cfg[row.category].depots[row.depot_code] || {};
    cfg[row.category].depots[row.depot_code] = {
      ...existing,
      name: row.godown_name || existing.name || row.depot_name,
      godown_id: row.godown_id || existing.godown_id,
      ref_patterns: patterns.length ? patterns : (existing.ref_patterns || [])
    };
  }
  return cfg;
}

class PoloxyNodeClient {
  constructor(baseUrl, username, password) {
    this.baseUrl = String(baseUrl || 'http://erp.paragon.com.bd').trim().replace(/\/+$/, '');
    this.username = String(username || '').trim();
    this.password = String(password || '').trim();
    this.cookies = new Map();
    this.userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36';
  }

  _collectCookies(res) {
    let setCookies = [];
    if (typeof res.headers.getSetCookie === 'function') {
      setCookies = res.headers.getSetCookie();
    } else {
      const raw = res.headers.get('set-cookie');
      if (raw) setCookies = raw.split(/,(?=[^;]+?=)/);
    }
    for (const c of setCookies) {
      const firstPart = c.split(';')[0].trim();
      const eqIdx = firstPart.indexOf('=');
      if (eqIdx > 0) {
        const name = firstPart.slice(0, eqIdx).trim();
        const val = firstPart.slice(eqIdx + 1).trim();
        this.cookies.set(name, val);
      }
    }
  }

  _cookieHeader() {
    return Array.from(this.cookies.entries()).map(([k, v]) => `${k}=${v}`).join('; ');
  }

  async request(url, { method = 'GET', form = null, referer = null, timeoutMs = 30000 } = {}) {
    let currentUrl = url;
    let currentMethod = method;
    let currentForm = form;
    let currentReferer = referer;

    for (let hop = 0; hop < 8; hop++) {
      const headers = {
        'User-Agent': this.userAgent,
        'Origin': this.baseUrl
      };
      const cookieStr = this._cookieHeader();
      if (cookieStr) headers['Cookie'] = cookieStr;
      if (currentReferer) headers['Referer'] = currentReferer;

      const opts = {
        method: currentMethod,
        headers,
        redirect: 'manual',
        signal: AbortSignal.timeout(timeoutMs)
      };

      if (currentForm && currentMethod === 'POST') {
        headers['Content-Type'] = 'application/x-www-form-urlencoded';
        opts.body = new URLSearchParams(currentForm).toString();
      }

      const res = await fetch(currentUrl, opts);
      this._collectCookies(res);

      if ([301, 302, 303, 307, 308].includes(res.status)) {
        const loc = res.headers.get('location');
        if (!loc) {
          return { status: res.status, url: currentUrl, text: await res.text() };
        }
        currentUrl = new URL(loc, currentUrl).toString();
        if (res.status === 301 || res.status === 302 || res.status === 303) {
          currentMethod = 'GET';
          currentForm = null;
        }
        continue;
      }

      const text = await res.text();
      return { status: res.status, url: currentUrl, text };
    }
    throw new Error('Too many redirects from Poloxy ERP');
  }

  _extractHiddenInputs(html) {
    const inputs = {};
    const re = /<input\s+[^>]*type=['"]hidden['"][^>]*>/gi;
    const matches = html.match(re) || [];
    for (const tag of matches) {
      const nameM = tag.match(/name=['"]([^'"]+)['"]/i);
      const valM = tag.match(/value=['"]([^'"]*)['"]/i);
      if (nameM) inputs[nameM[1]] = valM ? valM[1] : '';
    }
    return inputs;
  }

  async authenticate() {
    const loginRes = await this.request(`${this.baseUrl}/POLOXY/NewLogin`, {
      method: 'POST',
      form: { uname: this.username, pwd: this.password },
      referer: `${this.baseUrl}/POLOXY/jsp/login.jsp`,
      timeoutMs: 25000
    });
    if (loginRes.url.includes('login.jsp') && loginRes.text.includes('Invalid')) {
      throw new Error('Poloxy ERP login rejected! Please verify ERP username & password.');
    }

    const setCtxUrl = `${this.baseUrl}/POLOXY/SetContext`;
    const r2 = await this.request(setCtxUrl, {
      method: 'POST',
      form: { module_id: '10' },
      referer: `${this.baseUrl}/POLOXY/jsp/welcome.jsp`,
      timeoutMs: 25000
    });
    const inputs1 = this._extractHiddenInputs(r2.text);

    const r3 = await this.request(`${this.baseUrl}/PROCESSINGC/GetContext`, {
      method: 'POST',
      form: inputs1,
      referer: setCtxUrl,
      timeoutMs: 25000
    });
    const inputs2 = this._extractHiddenInputs(r3.text);

    await this.request(`${this.baseUrl}/COMMON/SessionTraveller`, {
      method: 'POST',
      form: inputs2,
      referer: r3.url,
      timeoutMs: 25000
    });

    try {
      await this.request(`${this.baseUrl}/COMMON/r_jsp/godownitemstockreport.jsp`, { timeoutMs: 15000 });
    } catch (e) {}
    return true;
  }

  async fetchSalesOrders(catConf, startDateStr, endDateStr) {
    const depotsDict = catConf.depots;
    const defaultDepot = catConf.default_depot;
    const isEgg = Boolean(catConf.egg_mode);
    const unit = catConf.unit || 'Qty';

    const res = await this.request(`${this.baseUrl}/COMMON/dt_sale_order_status_report`, {
      method: 'POST',
      form: {
        branch_name: catConf.name,
        hidden_branch_id: catConf.branch_id,
        customer_name: '',
        hidd_customer_id: '',
        start_date: startDateStr,
        end_date: endDateStr,
        max1: 'null'
      },
      referer: `${this.baseUrl}/COMMON/SaleCommission_r_jsp/dt_sale_order_status_report.jsp`,
      timeoutMs: 45000
    });

    const ordersByDepot = {};
    const deliveredByDepot = {};
    const pendingByDepot = {};
    const deliveryAmountByDepot = {};
    const totalSosByDepot = {};
    const pendingSosByDepot = {};
    const pendingSoNumbersByDepot = {};
    const soSeen = {};
    const pendingSoSeen = {};

    for (const k of Object.keys(depotsDict)) {
      ordersByDepot[k] = 0;
      deliveredByDepot[k] = 0;
      pendingByDepot[k] = 0;
      deliveryAmountByDepot[k] = 0;
      totalSosByDepot[k] = 0;
      pendingSosByDepot[k] = 0;
      pendingSoNumbersByDepot[k] = [];
      soSeen[k] = new Set();
      pendingSoSeen[k] = new Set();
    }

    const trs = res.text.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi) || [];
    for (const tr of trs) {
      const cellMatches = tr.match(/<t[dh][^>]*>[\s\S]*?<\/t[dh]>/gi) || [];
      if (cellMatches.length < 30) continue;
      const cells = cellMatches.map(c => stripTags(c));
      if (cells[0] === 'Sr.No.' || cells[0].includes('Internet Explorer')) continue;

      const soNo = cells[3] || '';
      const refNo = cells[4] || '';
      const itemName = cells[7] || '';

      if (catConf.only_sweets_savory && !isSweetsOrSavory(itemName)) continue;
      if (catConf.exclude_sweets_savory && isSweetsOrSavory(itemName)) continue;

      const rate = cleanNum(cells[9]);
      const soPri = cleanNum(cells[10]);
      const soSec = cleanNum(cells[11]);
      const dnVal = cleanNum(cells[29]);
      const status = cells[30] || '';

      const depot = matchDepotFromRef(refNo, depotsDict, defaultDepot);
      if (!depot || !depotsDict[depot]) continue;

      let targetSo = 0;
      let deliv = 0;
      let pnd = 0;

      if (unit === 'Kg') {
        targetSo = soSec;
        if (status === 'Complete' || (targetSo > 0 && dnVal >= targetSo)) {
          deliv = targetSo;
          pnd = 0;
        } else if (dnVal > 0 && targetSo > 0) {
          deliv = Math.min(targetSo, dnVal);
          pnd = Math.max(0, targetSo - deliv);
        } else {
          deliv = 0;
          pnd = targetSo;
        }
      } else if (isEgg) {
        const lowerItem = itemName.toLowerCase();
        const mult = (lowerItem.includes('12 pcs') || lowerItem.includes('12-pack') || lowerItem.includes('12pcs') || lowerItem.includes('12 pkt')) ? 12.0 : 1.0;
        targetSo = (soSec > 0 ? soSec : soPri) * mult;
        if (status === 'Complete' || (soSec > 0 && dnVal >= soSec)) {
          deliv = targetSo;
          pnd = 0;
        } else if (dnVal > 0 && soSec > 0) {
          const ratio = Math.min(1.0, dnVal / soSec);
          deliv = targetSo * ratio;
          pnd = targetSo * (1.0 - ratio);
        } else {
          deliv = 0;
          pnd = targetSo;
        }
      } else {
        targetSo = soPri;
        if (status === 'Complete' || (soSec > 0 && dnVal >= soSec)) {
          deliv = targetSo;
          pnd = 0;
        } else if (dnVal > 0 && soSec > 0) {
          const ratio = Math.min(1.0, dnVal / soSec);
          deliv = targetSo * ratio;
          pnd = targetSo * (1.0 - ratio);
        } else {
          deliv = 0;
          pnd = targetSo;
        }
      }

      ordersByDepot[depot] += targetSo;
      deliveredByDepot[depot] += deliv;
      pendingByDepot[depot] += pnd;
      deliveryAmountByDepot[depot] += deliv * rate;

      if (soNo) soSeen[depot].add(soNo);
      if (pnd > 0 && soNo && !pendingSoSeen[depot].has(soNo)) {
        pendingSoSeen[depot].add(soNo);
        pendingSoNumbersByDepot[depot].push(soNo);
      }
    }

    for (const d of Object.keys(depotsDict)) {
      totalSosByDepot[d] = soSeen[d].size;
      pendingSosByDepot[d] = pendingSoSeen[d].size;
    }

    return {
      ordersByDepot,
      deliveredByDepot,
      pendingByDepot,
      deliveryAmountByDepot,
      totalSosByDepot,
      pendingSosByDepot,
      pendingSoNumbersByDepot
    };
  }

  async fetchDeliveryNotes(catConf, startDateStr, endDateStr) {
    const res = await this.request(`${this.baseUrl}/COMMON/Ag_consignee_deliverynote_rpt`, {
      method: 'POST',
      form: {
        Orderwise: 'Deliverywise',
        chk1: 'ShowDetails',
        data_fm_sale_branch: catConf.name,
        fm_sale_branch: catConf.branch_id,
        fm_sale_start_dt: startDateStr,
        fm_sale_end_dt: endDateStr,
        fromm: startDateStr,
        too: endDateStr,
        max1: 'null',
        fm_sale_dummy: 'null'
      },
      referer: `${this.baseUrl}/COMMON/r_jsp/ag_consignee_deliverynote_report.jsp`,
      timeoutMs: 30000
    });

    const html = res.text;
    let startIdx = html.indexOf('rowData =[');
    let prefixLen = 10;
    if (startIdx === -1) {
      startIdx = html.indexOf('rowData = [');
      prefixLen = 11;
    }
    if (startIdx === -1) return [];
    const endIdx = html.indexOf('];', startIdx);
    if (endIdx === -1) return [];
    const rawJson = html.slice(startIdx + prefixLen, endIdx).trim();
    if (!rawJson) return [];
    try {
      return JSON.parse(`[${rawJson}]`);
    } catch (e) {
      return [];
    }
  }

  async fetchGodownStockSingle(godownName, godownId, itemGroup, groupId, dateStr, catConf, timeoutMs = 42000) {
    const res = await this.request(`${this.baseUrl}/COMMON/GodownItemStockReport`, {
      method: 'POST',
      form: {
        item_godown_stock_radio: 'Godownwise',
        item_stock_chk: '1',
        data_gdstock_godown: godownName,
        gdstock_godown: godownId,
        stock_type: '0',
        data_cstock_item_grp: itemGroup,
        cstock_item_grp: groupId,
        data_cstock_category_name: '',
        category_id: '',
        data_cstock_item_name: '',
        cstock_item_name: '',
        fromm: '01/10/2022',
        too: '31/12/2027',
        cstock_dummy: 'null',
        cstock_start_dt: dateStr,
        cstock_end_dt: dateStr,
        max1: 'null'
      },
      referer: `${this.baseUrl}/COMMON/r_jsp/godownitemstockreport.jsp`,
      timeoutMs
    });

    let totalStock = 0.0;
    const isEgg = Boolean(catConf.egg_mode);
    const onlySw = Boolean(catConf.only_sweets_savory);
    const exclSw = Boolean(catConf.exclude_sweets_savory);

    const trs = res.text.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi) || [];
    for (const tr of trs) {
      const cellMatches = tr.match(/<t[dh][^>]*>[\s\S]*?<\/t[dh]>/gi) || [];
      if (cellMatches.length < 13) continue;
      const cells = cellMatches.map(c => stripTags(c));
      const code = cells[0] || '';
      const name = cells[1] || '';
      const closingQty = cleanNum(cells[12]);
      if (!code || ['item code', 'total', 'type', 'quantity'].some(w => code.toLowerCase().includes(w))) continue;
      if (onlySw && !isSweetsOrSavory(name)) continue;
      if (exclSw && isSweetsOrSavory(name)) continue;

      if (isEgg) {
        const low = name.toLowerCase();
        if (low.includes('12 pcs') || low.includes('12-pack') || low.includes('12pcs') || low.includes('12 pkt') || low.includes('12p')) {
          totalStock += closingQty * 12.0;
        } else {
          totalStock += closingQty;
        }
      } else {
        totalStock += closingQty;
      }
    }
    return totalStock;
  }

  async fetchDepotStock(depotConf, catConf, dateStr, timeoutMs = 42000) {
    let total = await this.fetchGodownStockSingle(
      depotConf.name, depotConf.godown_id, catConf.item_group, catConf.group_id, dateStr, catConf, timeoutMs
    );
    for (const addG of depotConf.additional_godowns || []) {
      total += await this.fetchGodownStockSingle(
        addG.name, addG.godown_id, catConf.item_group, catConf.group_id, dateStr, catConf, timeoutMs
      );
    }
    return total;
  }
}

module.exports = {
  DEPOT_CANONICAL_NAMES,
  DEFAULT_CONFIG,
  PoloxyNodeClient,
  buildConfigsWithDbMappings,
  matchDepotFromRef,
  cleanNum
};
