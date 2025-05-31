// server.js  – Phase 1 minimal server
const express = require('express');
const http =require('http');
const { WebSocketServer } = require('ws');
const path = require('path');
const queue = require('./queue')
const {v4: uuidv4} = require('uuid');
const Redis = require('ioredis');

const app = express();
const PORT = process.env.PORT || 3000;

/* -------- MIDDLEWARE -------- */
app.use(express.json());                                // parse JSON bodies
// server.js
app.use('/node_modules', express.static(path.join(__dirname, 'node_modules')));
app.use(express.static(path.join(__dirname, 'public')));


const server = http.createServer(app);
const wss = new WebSocketServer({server});

/* -------- ROUTES -------- */
app.get('/hello', (req,res) => {
    res.json({ greeting: 'world', time: new Date().toISOString() });
});

/* ---------------- POST /start-job ---------------- */
app.post('/start-job', async (req, res) => {
  try {
    const jobId = uuidv4();
    // whatever JSON the client sent is accessible as req.body
    const payload = { ...req.body, jobId };

    await queue.add(payload, {
      attempts: 3,          // retry up to 3× on failure
      removeOnComplete: true,
      removeOnFail: true
    });

    res.status(202).json({
      message: 'Job accepted',
      jobId
    });
  } catch (err) {
    console.error('Add-job error:', err);
    res.status(500).json({ error: 'Failed to queue job' });
  }
});

/* -------- WebSocket connection handler -------- */

wss.on('connection', (socket) => {
  console.log(' WS client Connected');

  let subClient = null; // redis subscriber for this socket

  socket.on('message', async (buf) => {
    try {
      const msg = JSON.parse(buf.toString());
      if(msg.type === 'subscribe' && msg.jobId) {
      const chan = `logs:${msg.jobId}`;

      // clean prior subscription if user switches job
      if(subClient) {
        await subClient.unsubscribe(); 
        subClient.quit();
      }

      subClient = new Redis();
      await subClient.subscribe(chan);
      console.log(` WS subscriber ${chan}`);

      subClient.on('message', (_c,line) => {
        if( socket.readyState === socket.OPEN) socket.send(line);
      });
    }
  } catch (err) {
    console.log('WS message error', err);
    socket.send('[SYSTEM ERROR] Bad message format')
  }});

  socket.on('close', () => {
    console.log('WS client disconnected');
    if(subClient) subClient.quit();
  });
});


/* -------- START SERVER -------- */
// app.listen(PORT, () => {
//     console.log(`Express running: http://localhost:${PORT}`)
// })

server.listen(PORT, () => {
  console.log(`✅  HTTP & WS running on http://localhost:${PORT}`);
});
