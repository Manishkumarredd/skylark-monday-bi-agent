/**
 * Monday.com Integration Service via GraphQL API v2 and Fallback Mock Board Provider
 * Supports read-only querying of Deals and Work Orders boards.
 */

import { MOCK_DEALS_BOARD, MOCK_WORK_ORDERS_BOARD } from './mockBoardsData.js';
import { normalizeDealsBoard, normalizeWorkOrdersBoard, computeDataQualityReport } from './messyDataParser.js';

const MONDAY_API_URL = 'https://api.monday.com/v2';

/**
 * Executes a GraphQL query against Monday.com API v2
 */
export async function executeMondayQuery(apiToken, query) {
  if (!apiToken) {
    throw new Error('Monday.com API Token is required');
  }

  const response = await fetch(MONDAY_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': apiToken,
      'API-Version': '2023-10'
    },
    body: JSON.stringify({ query })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Monday API HTTP Error ${response.status}: ${errorText}`);
  }

  const result = await response.json();
  if (result.errors && result.errors.length > 0) {
    throw new Error(`Monday GraphQL Error: ${result.errors[0].message}`);
  }

  return result.data;
}

/**
 * Fetches raw board items from live Monday.com board or fallback mock data
 */
export async function fetchMondayBoardData(apiToken = null, dealsBoardId = null, woBoardId = null) {
  let rawDeals = MOCK_DEALS_BOARD.items;
  let rawWorkOrders = MOCK_WORK_ORDERS_BOARD.items;
  let isLiveConnection = false;
  let connectionNotice = 'Operating on pre-loaded Monday.com board datasets (Messy Real-World Data).';

  if (apiToken && dealsBoardId && woBoardId) {
    try {
      const graphqlQuery = `
        query {
          boards(ids: [${dealsBoardId}, ${woBoardId}]) {
            id
            name
            columns { id title type }
            items_page(limit: 500) {
              items {
                id
                name
                column_values {
                  column { title }
                  text
                  value
                }
              }
            }
          }
        }
      `;
      
      const data = await executeMondayQuery(apiToken, graphqlQuery);
      if (data && data.boards && data.boards.length >= 2) {
        const dealsBoard = data.boards.find(b => String(b.id) === String(dealsBoardId)) || data.boards[0];
        const woBoard = data.boards.find(b => String(b.id) === String(woBoardId)) || data.boards[1];
        
        rawDeals = parseMondayBoardItems(dealsBoard);
        rawWorkOrders = parseMondayBoardItems(woBoard);
        isLiveConnection = true;
        connectionNotice = `Connected to Live Monday.com Boards: "${dealsBoard.name}" & "${woBoard.name}".`;
      }
    } catch (err) {
      console.warn('Live Monday API connection failed, switching to resilient mock boards:', err);
      connectionNotice = `Live Monday.com Connection Failed (${err.message}). Defaulted to offline resilient datasets.`;
    }
  }

  // Run through normalization & resiliency engine
  const dealsResult = normalizeDealsBoard(rawDeals);
  const woResult = normalizeWorkOrdersBoard(rawWorkOrders);
  const qualityReport = computeDataQualityReport(dealsResult, woResult);

  return {
    deals: dealsResult.items,
    workOrders: woResult.items,
    qualityReport,
    isLiveConnection,
    connectionNotice
  };
}

/**
 * Transforms GraphQL column_values array into key-value item object
 */
function parseMondayBoardItems(board) {
  if (!board || !board.items_page || !board.items_page.items) return [];
  
  return board.items_page.items.map(item => {
    const itemObj = { id: item.id, 'Deal Name': item.name, 'Deal name masked': item.name };
    if (item.column_values) {
      item.column_values.forEach(cv => {
        if (cv.column && cv.column.title) {
          itemObj[cv.column.title] = cv.text || '';
        }
      });
    }
    return itemObj;
  });
}
