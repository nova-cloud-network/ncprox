const { spawn, execSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const { bytesToGB } = require('../fs/io');
const { addEgressUsageNotPayed } = require('../usage/egress');

function getLinuxIO(pid) {
    const data = fs.readFileSync(`/proc/${pid}/io`, 'utf8');

    const result = {};
    data.split('\n').forEach(line => {
        const [key, value] = line.split(':');
        if (key && value) {
            result[key.trim()] = parseInt(value.trim());
        }
    });

    return {
        readBytes: result.read_bytes || 0,
        writeBytes: result.write_bytes || 0
    };
}

function getWindowsIO(pid) {
    try {
        const output = execSync(
            `powershell -Command "Get-Process -Id ${pid} | Select-Object IOReadBytes,IOWriteBytes | ConvertTo-Json"`
        );

        const data = JSON.parse(output.toString());

        return {
            readBytes: data.IOReadBytes || 0,
            writeBytes: data.IOWriteBytes || 0
        };
    } catch {
        return { readBytes: 0, writeBytes: 0 };
    }
}

function getIO(pid) {
    const platform = os.platform();

    if (platform === 'linux') return getLinuxIO(pid);
    if (platform === 'win32') return getWindowsIO(pid);

    return { readBytes: 0, writeBytes: 0 };
}

async function runAndMeasure(cmd, args = []) {
    const child = spawn(cmd, args, { shell: true });

    let startIO = getIO(child.pid);

    return new Promise((resolve, reject) => {
        child.on('exit', () => {
            let endIO = getIO(child.pid);
            const readGB = bytesToGB(endIO.readBytes - startIO.readBytes);
            const writeGB = bytesToGB(endIO.writeBytes - startIO.writeBytes);
            resolve({
                readBytes: endIO.readBytes - startIO.readBytes,
                writeBytes: endIO.writeBytes - startIO.writeBytes
            });
        });

        child.on('error', reject);
    });
}

export { runAndMeasure };