const express = require('express');
const { MongoClient } = require('mongodb');

const app = express();
app.use(express.urlencoded({ extended: true }));

const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017';
const client = new MongoClient(mongoUrl);
let notes;

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

app.get('/', async (req, res) => {
  const all = await notes.find().sort({ _id: -1 }).toArray();
  const items = all.map((n) => `<li>${escapeHtml(n.text)}</li>`).join('');
  res.send(`<!DOCTYPE html>
<html>
<head><title>Notes App</title></head>
<body>
  <h1>Notes App</h1>
  <form id="note-form" method="POST" action="/add">
    <input id="note-input" name="text" required>
    <button id="add-btn" type="submit">Add</button>
  </form>
  <ul id="notes">${items}</ul>
</body>
</html>`);
});

app.post('/add', async (req, res) => {
  const text = (req.body.text || '').trim();
  if (text) {
    await notes.insertOne({ text, createdAt: new Date() });
  }
  res.redirect('/');
});

app.get('/health', async (req, res) => {
  try {
    await client.db('notesdb').command({ ping: 1 });
    res.send('ok');
  } catch {
    res.status(500).send('db error');
  }
});

async function start() {
  for (let i = 1; i <= 20; i++) {
    try {
      await client.connect();
      break;
    } catch {
      console.log(`Waiting for database (${i}/20)...`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  notes = client.db('notesdb').collection('notes');
  app.listen(3000, () => console.log('App running on port 3000'));
}

start();
