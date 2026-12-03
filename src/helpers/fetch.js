const API_URL = process.env.REACT_APP_URL_ALL_CRYPTOS;
const API_KEY = process.env.REACT_APP_COINCAP_API_KEY;
const API_CACHE_DURATION = 60 * 1000;
const responseCache = new Map();
const pendingRequests = new Map();

const requestJson = async url => {
  const cached = responseCache.get(url);
  if (cached && Date.now() - cached.cachedAt < API_CACHE_DURATION) {
    return cached.data;
  }

  if (pendingRequests.has(url)) {
    return pendingRequests.get(url);
  }

  const request = (async () => {
    const result = await fetch(url);
    if (!result.ok) {
      const retryAfter = result.headers.get("Retry-After");
      const retryMessage = result.status === 429 && retryAfter
        ? ` Retry after ${retryAfter} seconds.`
        : "";
      throw new Error(`CoinCap request failed with status ${result.status}.${retryMessage}`);
    }

    const data = await result.json();
    responseCache.set(url, { data, cachedAt: Date.now() });
    return data;
  })();

  pendingRequests.set(url, request);
  try {
    return await request;
  } finally {
    pendingRequests.delete(url);
  }
};

const fetchAllCryptos = async () => {
  if (!API_URL) {
    throw new Error("REACT_APP_URL_ALL_CRYPTOS is not configured");
  }

  const data = await requestJson(`${API_URL}?apiKey=${API_KEY}`);
  if (!Array.isArray(data.data)) {
    throw new Error("CoinCap response did not contain a cryptocurrency list");
  }

  return data;
};

const fetchHistory = async (id, interval) => {
  const data = await requestJson(`${API_URL}/${id}/history?interval=${interval}&apiKey=${API_KEY}`);
  if (!Array.isArray(data.data)) {
    throw new Error("CoinCap response did not contain price history");
  }

  return data;
};

const fetchCrypto = async id => {
  const data = await requestJson(`${API_URL}/${id}?apiKey=${API_KEY}`);
  if (!data.data || typeof data.data.priceUsd === "undefined") {
    throw new Error("CoinCap response did not contain a cryptocurrency price");
  }

  return data;
};

export { fetchAllCryptos, fetchCrypto, fetchHistory };
