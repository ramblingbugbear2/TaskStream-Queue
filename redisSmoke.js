const Redis = require('ioredis');
const r = new Redis();           // default 127.0.0.1:6379

r.set('phase0', 'passed')
  .then(() => r.get('phase0'))
  .then(val => {
    console.log('Redis says:', val);   // should print: passed
    process.exit(0);
  })
  .catch(err => {
    console.error('Redis error:', err);
    process.exit(1);
  });
