const WebSocket = require('ws');
const { handler } = require('./handler');

const ws = new WebSocket.Server({ port: 49257 });

ws.on('connection', (socket) => {
  console.log('Client connected');
  socket.on('message', (message) => {
    console.log('Received message:', message);
    handler(message, socket);
  });

  socket.on('close', () => {
    console.log('Client disconnected');
  });

  socket.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

console.log('WebSocket server started on port 49257');

module.exports = { ws };
