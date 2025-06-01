const Redis = require('ioredis');
const r = new Redis();           

r.set('phase0', 'passed')
  .then(() => r.get('phase0'))
  .then(val => {
    console.log('Redis says:', val);
    process.exit(0);
  })
  .catch(err => {
    console.error('Redis error:', err);
    process.exit(1);
  });
