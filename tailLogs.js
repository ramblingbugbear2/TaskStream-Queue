const Redis = require('ioredis');
const jobId = process.argv[2];
if (!jobId) {
  console.error('Usage: node tailLogs.js <jobId>');
  process.exit(1);
}
const sub = new Redis();
const channel = `logs:${jobId}`;
sub.subscribe(channel);
console.log(`📡 Subscribed to ${channel}`);
sub.on('message', (_ch, msg) => console.log(msg));
