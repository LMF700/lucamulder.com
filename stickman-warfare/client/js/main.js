const statusEl = document.getElementById('server-status');

async function checkServer() {
  try {
    const response = await fetch('/api/health', { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const health = await response.json();
    statusEl.textContent = `Connected to server (status: ${health.status}, uptime: ${health.uptime}s)`;
    statusEl.dataset.state = 'ok';
  } catch (error) {
    statusEl.textContent = `Could not reach the server: ${error.message}`;
    statusEl.dataset.state = 'error';
    console.error('Health check failed:', error);
  }
}

checkServer();