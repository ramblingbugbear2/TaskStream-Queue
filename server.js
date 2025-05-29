// server.js  – Phase 1 minimal server
const express = require('express');
const path = require('path');
const queue = require('./queue')
const {v4: uuidv4} = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

/* -------- MIDDLEWARE -------- */
app.use(express.json());                                // parse JSON bodies
app.use(express.static(path.join(__dirname,'public')));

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


/* -------- START SERVER -------- */
app.listen(PORT, () => {
    console.log(`Express running: http://localhost:${PORT}`)
})