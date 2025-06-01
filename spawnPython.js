// spawnPython.js  – run a Python script & stream logs
const { spawn } = require('child_process');
const Redis     = require('ioredis');
const redisPub  = new Redis();               // New publisher client

/**
 * Runs python_script.py for a given jobId.
 * Publishes each log line to Redis channel "logs:<jobId>".
 * Resolves on exit code 0; rejects otherwise.
 */
module.exports = function runPython(jobId, payload = {}) {
  return new Promise((resolve, reject) => {
    // The Redis Pub/Sub channel name for this job’s logs
    const channel = `logs:${jobId}`;

    // Spawn the Python process; pass jobId and JSON‐stringified payload as args
    // PYTHONUNBUFFERED=1 ensures no buffering on Python’s side
    const py = spawn(
      'python',
      ['python_script.py', jobId, JSON.stringify(payload)],
      { env: { PYTHONUNBUFFERED: '1', ...process.env } }
    );

    // Helper to publish a message to Redis with a tag prefix
    const pub = (tag, buf) => {
      const line = buf.toString().trim();
      if (line.length > 0) {
        redisPub.publish(channel, `[${tag}] ${line}`);
      }
    };

    // Whenever Python writes to stdout, publish with tag “OUT”
    py.stdout.on('data', (d) => pub('OUT', d));

    // Whenever Python writes to stderr, publish with tag “ERR”
    py.stderr.on('data', (d) => pub('ERR', d));

    // When Python exits (with some exit code), publish an "EXIT" message
    py.on('close', (code) => {
      pub('EXIT', `Process exited with code ${code}`);
      if (code === 0) {
        resolve();               // job succeeded
      } else {
        reject(new Error(`Python exit ${code}`)); // job failed
      }
    });

    // If the spawn itself errors (executable not found, etc.), publish and reject
    py.on('error', (err) => {
      pub('ERR', err.message);
      reject(err);
    });
  });
};
