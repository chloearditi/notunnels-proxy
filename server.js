const express = require('express');
const cors    = require('cors');
const fetch   = require('node-fetch');

const app  = express();
const PORT = process.env.PORT || 3000;
const KEY  = process.env.HERE_KEY;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'NoTunnels proxy running' });
});

app.get('/geocode', async (req, res) => {
  const q = req.query.q;
  if (!q) return res.status(400).json({ error: 'Missing query' });
  try {
    const url = `https://geocode.search.hereapi.com/v1/geocode?q=${encodeURIComponent(q)}&limit=6&lang=en-US&apiKey=${KEY}`;
    const r = await fetch(url);
    const data = await r.json();
    res.json(data);
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/route', async (req, res) => {
  const { oLat, oLng, dLat, dLng, avoid } = req.query;
  if (!oLat || !oLng || !dLat || !dLng)
    return res.status(400).json({ error: 'Missing coordinates' });
  try {
    const avoidParam = avoid === 'true' ? '&avoid[features]=tunnel' : '';
    const url = `https://router.hereapi.com/v8/routes?origin=${oLat},${oLng}&destination=${dLat},${dLng}&transportMode=car&return=polyline,instructions,summary&lang=en-US&apiKey=${KEY}${avoidParam}`;
    const r = await fetch(url);
    const data = await r.json();
    res.json(data);
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => console.log(`NoTunnels proxy on port ${PORT}`));
