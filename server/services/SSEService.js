class SSEService {
  constructor() {
    this.clients = [];
  }

  addClient(res) {
    const clientId = Date.now();
    const newClient = { id: clientId, res };
    this.clients.push(newClient);
    console.log(`[SSE] Client Dashboard kết nối: ${clientId}`);
    return clientId;
  }

  removeClient(clientId) {
    console.log(`[SSE] Client Dashboard ngắt kết nối: ${clientId}`);
    this.clients = this.clients.filter(c => c.id !== clientId);
  }

  broadcast(type, data) {
    this.clients.forEach(client => {
      client.res.write(`data: ${JSON.stringify({ type, data, timestamp: Date.now() })}\n\n`);
    });
  }
}

module.exports = new SSEService();
