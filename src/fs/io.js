const fs = require('fs');
const path = require('path');
const addEgressUsage = require('../usage/egress');

function bytesToGB(bytes) {
    const gb = bytes / 1_000_000_000; // decimal GB (better for billing)
    return Number(gb.toFixed(6));
}

function readFile(filePath) {
    return new Promise((resolve, reject) => {
        fs.stat(filePath, (err, stats) => {
            if (err) {
                return reject(err);
            }
            const fileSize = stats.size;
            const fileSizeGB = bytesToGB(fileSize);

            fs.readFile(filePath, 'utf8', (err, data) => {
                if (err) {
                    reject(err);
                } else {
                    addEgressUsage(fileSizeGB);
                    resolve({ data });
                }
            });
        });
    });
}

function writeFile(filePath, data) {
    return new Promise((resolve, reject) => {
        const dir = path.dirname(filePath);
        fs.mkdir(dir, { recursive: true }, (err) => {
            if (err) {
                return reject(err);
            }
            fs.writeFile(filePath, data, 'utf8', (err) => {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            });
        });
    });
}

module.exports = { readFile, writeFile, bytesToGB };