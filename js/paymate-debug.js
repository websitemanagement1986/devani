function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function apiQuery(path) {
  const key = getQueryParam('key');
  const url = key ? `${path}${path.includes('?') ? '&' : '?'}key=${encodeURIComponent(key)}` : path;
  return url;
}

function showOutput(data, err) {
  const el = document.getElementById('debug-output');
  if (!el) return;
  if (err) {
    el.textContent = `Error: ${err.message || err}`;
    return;
  }
  el.textContent = JSON.stringify(data, null, 2);
}

async function fetchJson(path) {
  const el = document.getElementById('debug-output');
  if (el) el.textContent = 'Loading…';
  const res = await fetch(apiQuery(path));
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
  }
  if (!res.ok) {
    throw new Error(data.error || data.message || `HTTP ${res.status}`);
  }
  return data;
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btn-collect')?.addEventListener('click', async () => {
    try {
      showOutput(await fetchJson('/api/paymate/debug'));
    } catch (e) {
      showOutput(null, e);
    }
  });

  document.getElementById('btn-tls')?.addEventListener('click', async () => {
    try {
      showOutput(await fetchJson('/api/paymate/tls-check'));
    } catch (e) {
      showOutput(null, e);
    }
  });

  document.getElementById('btn-ip')?.addEventListener('click', async () => {
    try {
      showOutput(await fetchJson('/api/paymate/debug-ip'));
    } catch (e) {
      showOutput(null, e);
    }
  });

  document.getElementById('btn-orders')?.addEventListener('click', async () => {
    try {
      showOutput(await fetchJson('/api/paymate/debug?mode=status_list'));
    } catch (e) {
      showOutput(null, e);
    }
  });

  document.getElementById('btn-status')?.addEventListener('click', async () => {
    const orderId = document.getElementById('order-id')?.value?.trim();
    if (!orderId) {
      showOutput(null, new Error('Enter an order ID'));
      return;
    }
    try {
      showOutput(await fetchJson(`/api/paymate/debug?orderId=${encodeURIComponent(orderId)}`));
    } catch (e) {
      showOutput(null, e);
    }
  });

  if (getQueryParam('auto') === 'collect') {
    document.getElementById('btn-collect')?.click();
  }
});
