// worker.js
console.log('👷 Worker booting…');

// ---------- NEW: quick Redis ping -------------
const Redis = require('ioredis');
const ping  = new Redis();              // 127.0.0.1:6379

ping.ping()
  .then(() => {
    console.log('✅  Worker can ping Redis');
    ping.quit();
  })
  .catch(err => {
    console.error('❌  Worker cannot reach Redis:', err.message);
    process.exit(1);
  });
// ----------------------------------------------

const queue = require('./queue');
const runPython = require('./spawnPython');

// ---------- NEW: extra event listeners ----------
queue.on('waiting', jobId => console.log('⏳ Job', jobId, 'waiting'));
queue.on('active',  (job) => console.log('🚀 Job', job.id, 'active'));
queue.on('failed',  (job, err) => console.log('💥 Job', job.id, 'failed:', err.message));
queue.on('completed', job => console.log('✅ Job', job.id, 'done'));
// -------------------------------------------------

queue.process(async (job) => {
  const { jobId, ...payload } = job.data;
  console.log('🚀 Received job', jobId);

  try {
    await runPython(jobId, payload);
    console.log('✅ Job', jobId, 'completed');
  } catch (err) {
    console.error('❌ Job', jobId, 'failed:', err.message);
    throw err;           // lets Bull retry if attempts >1
  }
});
