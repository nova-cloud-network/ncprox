const { ws } = require('./websocket');

function communicateWebsocket(type, payload) {
    const message = JSON.stringify({ type, payload });
    ws.clients.forEach((client) => {
        if (client.readyState === 1) { // WebSocket.OPEN
            client.send(message);
        }
    });
}

module.exports = { communicateWebsocket };