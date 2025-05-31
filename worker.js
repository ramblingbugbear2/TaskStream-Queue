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

// ---------- NEW: extra event listeners ----------
queue.on('waiting', jobId => console.log('⏳ Job', jobId, 'waiting'));
queue.on('active',  (job) => console.log('🚀 Job', job.id, 'active'));
queue.on('failed',  (job, err) => console.log('💥 Job', job.id, 'failed:', err.message));
queue.on('completed', job => console.log('✅ Job', job.id, 'done'));
// -------------------------------------------------

queue.process(async (job) => {
  try {
    console.log('🔧  Processing job', job.id, job.data);
    // (in Phase-3/4 a call to runPython() goes here)
  } catch (err) {
    console.error('Job handler error:', err);
    throw err;                 // let Bull mark it as failed
  }
});
