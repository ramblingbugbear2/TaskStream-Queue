/* global Terminal, FitAddon */
const term = new Terminal({ theme:{background:'#111',foreground:'#ddd'}, convertEol:true });
const fit  = new FitAddon.FitAddon();
term.loadAddon(fit);
term.open(document.getElementById('term'));
fit.fit();

let ws;

function connect(jobId){
  if (ws) ws.close();
  ws = new WebSocket(`ws://${location.host}`);
  ws.onopen    = () => {
    term.writeln(`\r\n[WS] Subscribing to job ${jobId} ...`);
    ws.send(JSON.stringify({ type:'subscribe', jobId }));
  };
  ws.onmessage = (e) => term.writeln(e.data);
  ws.onclose   = () => term.writeln('\r\n[WS] disconnected.');
}

document.getElementById('startBtn').onclick = async () => {
  const res = await fetch('/start-job', { method:'POST', headers:{'Content-Type':'application/json'}, body:'{}' });
  const data = await res.json();
  document.getElementById('jobInput').value = data.jobId;
  connect(data.jobId);
};

document.getElementById('watchBtn').onclick = () => {
  const id = document.getElementById('jobInput').value.trim();
  if (id) connect(id);
};

window.addEventListener('resize', () => fit.fit());
term.writeln('Ready. Start a new job or enter an existing Job ID and click Watch.');
