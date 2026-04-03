const { communicateWebsocket } = require('../lib/websocket');

function addEgressUsage(gb) {
    communicateWebsocket('AddEgress', { gb });
}

function addEgressUsageNotPayed(gb) {
    communicateWebsocket('AddEgressNotPayed', { gb });
}

module.exports = { addEgressUsage, addEgressUsageNotPayed };