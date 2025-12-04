const express = require('express');
const fetch = require('node-fetch');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
app.use(express.urlencoded({ extended: true }));

const db = new sqlite3.Database('conversions.db');

db.run(`CREATE TABLE IF NOT EXISTS conversions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usd REAL,
    target TEXT,
    result REAL
);`);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views/index.html'));
});

app.post('/convert', async (req, res) => {
    const usd = parseFloat(req.body.usd);
    const target = req.body.target;

    const api = await fetch('https://open.er-api.com/v6/latest/USD');
    const data = await api.json();
    const rate = data.rates[target];
    const result = usd * rate;

    db.run("INSERT INTO conversions (usd, target, result) VALUES (?, ?, ?)",
        [usd, target, result]
    );

    res.redirect('/');
});

app.get('/history', (req, res) => {
    db.all("SELECT * FROM conversions ORDER BY id DESC", (err, rows) => {
        res.json(rows);
    });
});

app.listen(3000, () => console.log('Running on http://localhost:3000'));
