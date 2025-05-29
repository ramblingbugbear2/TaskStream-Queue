
console.log('👷 Worker booting…');

const queue = require('./queue');

queue.process(async (job) => {
  try {
    console.log('🔧  Processing job', job.id, job.data);
  } catch (err) {
    console.error('Job handler error:', err);
  }
});


// // worker.js  – picks jobs from Redis queue
// const queue = require('./queue');

// queue.process(async job => {
//   /*  This is where Phase 3 will spawn Python.
//       For now, we just log the job data. */
//   console.log('🛠️  Worker processing job', job.id, 'payload:', job.data);
// });
