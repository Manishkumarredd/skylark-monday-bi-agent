/**
 * Messy Data Resiliency & Normalization Engine for Monday.com Boards
 * Handles inconsistent date formats, missing fields, messy currencies, and sector alignment.
 */

// Sector Mapping & Taxonomy Rules
const SECTOR_GROUPS = {
  'Energy': ['energy', 'powerline', 'renewables', 'solar', 'oil & gas', 'power', 'utilities', 'spectra + dmo'],
  'Mining & Heavy Industry': ['mining', 'metals', 'excavation', 'quarry'],
  'Infrastructure & Transport': ['infrastructure', 'railways', 'highways', 'construction', 'roads'],
  'Agriculture': ['agriculture', 'farming', 'forestry'],
  'Defense & Survey': ['tender', 'dsp', 'hardware', 'pure service', 'service + spectra', 'others']
};

/**
 * Normalizes currency string or raw number to float
 */
export function parseCurrency(val) {
  if (val === null || val === undefined || val === '') return { num: 0, isMissing: true };
  const str = String(val).trim().replace(/,/g, '').replace(/₹|\$/g, '');
  if (str === '' || str.toLowerCase() === 'null' || str.toLowerCase() === 'none') {
    return { num: 0, isMissing: true };
  }
  
  let multiplier = 1;
  let numStr = str;
  if (str.toLowerCase().endsWith('k')) {
    multiplier = 1000;
    numStr = str.slice(0, -1);
  } else if (str.toLowerCase().endsWith('m')) {
    multiplier = 1000000;
    numStr = str.slice(0, -1);
  }
  
  const parsed = parseFloat(numStr);
  if (isNaN(parsed)) return { num: 0, isMissing: true };
  return { num: parsed * multiplier, isMissing: false };
}

/**
 * Formats raw number into clean INR/USD currency
 */
export function formatMoney(val) {
  if (val === null || val === undefined || isNaN(val)) return '₹0';
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
}

/**
 * Normalizes date into standard YYYY-MM-DD and Quarter string
 */
export function parseDate(dateVal) {
  if (!dateVal || dateVal === 'null' || dateVal === 'None') {
    return { iso: null, quarter: 'Unspecified', year: null, isMissing: true };
  }
  const cleanStr = String(dateVal).split(' ')[0].trim();
  const d = new Date(cleanStr);
  if (isNaN(d.getTime())) {
    return { iso: null, quarter: 'Unspecified', year: null, isMissing: true };
  }
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const quarterNum = Math.ceil(month / 3);
  const quarter = `Q${quarterNum} ${year}`;
  const iso = d.toISOString().split('T')[0];
  return { iso, quarter, year, month, isMissing: false };
}

/**
 * Maps messy raw sector name into standardized sector taxonomy
 */
export function normalizeSector(rawSector) {
  if (!rawSector || rawSector.trim() === '') return 'Uncategorized';
  const clean = rawSector.trim().toLowerCase();
  
  for (const [group, keywords] of Object.entries(SECTOR_GROUPS)) {
    if (keywords.some(k => clean.includes(k))) {
      return group;
    }
  }
  return rawSector.trim() || 'Others';
}

/**
 * Sanitizes and enriches raw Deals board data
 */
export function normalizeDealsBoard(rawItems) {
  let missingValuesCount = 0;
  let totalFieldsCount = 0;
  
  const normalized = rawItems.map((item, idx) => {
    const valueData = parseCurrency(item['Masked Deal value']);
    const closeDateData = parseDate(item['Close Date (A)'] || item['Tentative Close Date']);
    const createdDateData = parseDate(item['Created Date']);
    const sector = normalizeSector(item['Sector/service']);
    
    // Count field missingness for health score
    ['Deal Name', 'Owner code', 'Client Code', 'Deal Status', 'Masked Deal value', 'Sector/service', 'Created Date'].forEach(col => {
      totalFieldsCount++;
      if (!item[col] || item[col] === '') missingValuesCount++;
    });
    
    return {
      id: item.id || `deal_${idx}`,
      dealName: item['Deal Name'] || 'Unnamed Deal',
      ownerCode: item['Owner code'] || 'Unassigned',
      clientCode: item['Client Code'] || 'Unknown Client',
      status: item['Deal Status'] || 'Open',
      closureProbability: item['Closure Probability'] || 'Medium',
      value: valueData.num,
      valueIsMissing: valueData.isMissing,
      closeDate: closeDateData.iso,
      closeQuarter: closeDateData.quarter,
      tentativeCloseDate: parseDate(item['Tentative Close Date']).iso,
      stage: item['Deal Stage'] || 'General Pipeline',
      productDeal: item['Product deal'] || 'Standard Drone Service',
      rawSector: item['Sector/service'] || 'Unspecified',
      sector: sector,
      createdDate: createdDateData.iso,
      createdQuarter: createdDateData.quarter,
      raw: item
    };
  });
  
  return { items: normalized, missingCount: missingValuesCount, totalFields: totalFieldsCount };
}

/**
 * Sanitizes and enriches raw Work Orders board data
 */
export function normalizeWorkOrdersBoard(rawItems) {
  let missingValuesCount = 0;
  let totalFieldsCount = 0;

  const normalized = rawItems.map((item, idx) => {
    const dealName = item['Deal name masked'] || item['Col_0'] || 'Unmapped WO';
    const amountData = parseCurrency(item['Amount in Rupees (Excl of GST) (Masked)'] || item['Col_17']);
    const billedData = parseCurrency(item['Billed Value in Rupees (Excl of GST.) (Masked)'] || item['Col_19']);
    const collectedData = parseCurrency(item['Collected Amount in Rupees (Incl of GST.) (Masked)'] || item['Col_21']);
    
    const deliveryDate = parseDate(item['Data Delivery Date'] || item['Col_6']);
    const poDate = parseDate(item['Date of PO/LOI'] || item['Col_7']);
    const probableStart = parseDate(item['Probable Start Date'] || item['Col_9']);
    const probableEnd = parseDate(item['Probable End Date'] || item['Col_10']);
    
    const sector = normalizeSector(item['Sector'] || item['Col_12']);
    const execStatus = item['Execution Status'] || item['Col_5'] || 'Pending';
    
    ['Deal name masked', 'Execution Status', 'Sector', 'Amount in Rupees (Excl of GST) (Masked)'].forEach(col => {
      totalFieldsCount++;
      if (!item[col] || item[col] === '') missingValuesCount++;
    });
    
    return {
      id: item.id || `wo_${idx}`,
      dealName,
      customerCode: item['Customer Name Code'] || item['Col_1'] || 'Unknown Customer',
      serialNo: item['Serial #'] || item['Col_2'] || `WO-${idx+1}`,
      natureOfWork: item['Nature of Work'] || item['Col_3'] || 'One-time',
      executionStatus: execStatus,
      deliveryDate: deliveryDate.iso,
      poDate: poDate.iso,
      probableStart: probableStart.iso,
      probableEnd: probableEnd.iso,
      quarter: deliveryDate.quarter !== 'Unspecified' ? deliveryDate.quarter : (probableEnd.quarter !== 'Unspecified' ? probableEnd.quarter : 'Current Quarter'),
      ownerCode: item['BD/KAM Personnel code'] || item['Col_11'] || 'Operations Team',
      sector,
      typeOfWork: item['Type of Work'] || item['Col_13'] || 'Drone Analytics',
      hasSoftware: item['Is any Skylark software platform part of the client deliverables in this deal?'] || item['Col_14'] || 'No',
      amount: amountData.num,
      billed: billedData.num,
      collected: collectedData.num,
      woStatus: item['WO Status (billed)'] || item['Col_34'] || execStatus,
      raw: item
    };
  });
  
  return { items: normalized, missingCount: missingValuesCount, totalFields: totalFieldsCount };
}

/**
 * Calculates overall Data Resilience & Health Index (%) + explicit warnings
 */
export function computeDataQualityReport(dealsResult, woResult) {
  const totalMissing = dealsResult.missingCount + woResult.missingCount;
  const totalFields = dealsResult.totalFields + woResult.totalFields;
  const qualityScore = Math.max(0, Math.min(100, ((totalFields - totalMissing) / totalFields) * 100)).toFixed(1);

  const warnings = [];
  
  // Deals specific caveats
  const unvaluedDeals = dealsResult.items.filter(d => d.valueIsMissing || d.value === 0).length;
  if (unvaluedDeals > 0) {
    warnings.push(`${unvaluedDeals} open deals have missing/unformatted deal values (assumed ₹0 for conservative pipeline estimates).`);
  }
  
  const missingCloseDates = dealsResult.items.filter(d => !d.closeDate && d.status === 'Open').length;
  if (missingCloseDates > 0) {
    warnings.push(`${missingCloseDates} open deals lack exact completion dates; fallback used tentative estimates.`);
  }

  // Work orders specific caveats
  const unmappedWOs = woResult.items.filter(w => !w.probableEnd).length;
  if (unmappedWOs > 0) {
    warnings.push(`${unmappedWOs} work orders do not specify probable completion dates, impacting delay metrics.`);
  }

  const uncollected = woResult.items.filter(w => w.amount > 0 && w.collected === 0).length;
  if (uncollected > 0) {
    warnings.push(`${uncollected} executed work orders have zero recorded collections in Monday.com.`);
  }

  return {
    score: parseFloat(qualityScore),
    totalDeals: dealsResult.items.length,
    totalWorkOrders: woResult.items.length,
    warnings,
    isHealthy: qualityScore > 75
  };
}
