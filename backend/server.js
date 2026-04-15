const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'rentapeliculas'
});

app.use(cors());
app.use(express.json());

app.get('/api/peliculas', (req, res) => {
    const sql = `SELECT p.id_pelicula, p.titulo_pelicula, g.nombre_genero 
                 FROM pelicula p LEFT JOIN genero g ON p.genero_id = g.id_genero`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

app.get('/api/clientes', (req, res) => {
    db.query('SELECT id_cliente, nombre_cliente FROM cliente', (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

app.get('/api/generos', (req, res) => {
    db.query('SELECT * FROM genero', (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

app.get('/api/alquileres-activos', (req, res) => {
    const sql = `SELECT a.id_alquiler, c.nombre_cliente, p.titulo_pelicula, a.fecha_fin, a.cliente_id
                 FROM alquiler a
                 JOIN cliente c ON a.cliente_id = c.id_cliente
                 JOIN pelicula p ON a.pelicula_id = p.id_pelicula
                 WHERE a.id_alquiler NOT IN (SELECT alquiler_id FROM devolucion)`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

app.get('/api/multas', (req, res) => {
    const sql = `SELECT m.id_multa, c.nombre_cliente, m.valor_multa, d.fecha_devolucion
                 FROM multa m
                 JOIN cliente c ON m.cliente_id = c.id_cliente
                 JOIN devolucion d ON m.devolucion_id = d.id_devolucion
                 ORDER BY d.fecha_devolucion DESC`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

app.post('/api/clientes', (req, res) => {
    const { nombre, telefono } = req.body;
    db.query('INSERT INTO cliente (nombre_cliente, telefono_cliente) VALUES (?, ?)', [nombre, telefono], (err, result) => {
        if (err) return res.status(500).send(err);
        res.status(201).json({ id: result.insertId });
    });
});

app.post('/api/generos', (req, res) => {
    db.query('INSERT INTO genero (nombre_genero) VALUES (?)', [req.body.nombre], (err, result) => {
        if (err) return res.status(500).send(err);
        res.status(201).json({ id: result.insertId });
    });
});

app.post('/api/peliculas', (req, res) => {
    const { titulo, genero_id } = req.body;
    db.query('INSERT INTO pelicula (titulo_pelicula, genero_id) VALUES (?, ?)', [titulo, genero_id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.status(201).json({ id: result.insertId });
    });
});

app.post('/api/alquileres', (req, res) => {
    const { cliente_id, pelicula_id, fecha_inicio, fecha_fin } = req.body;
    db.query('INSERT INTO alquiler (cliente_id, pelicula_id, fecha_inicio, fecha_fin) VALUES (?, ?, ?, ?)', 
    [cliente_id, pelicula_id, fecha_inicio, fecha_fin], (err, result) => {
        if (err) return res.status(500).send(err);
        res.status(201).json({ id: result.insertId });
    });
});

app.post('/api/devoluciones', (req, res) => {
    const { alquiler_id, cliente_id, fecha_fin_pactada } = req.body;
    const hoy = new Date().toISOString().split('T')[0];

    db.query('INSERT INTO devolucion (alquiler_id, fecha_devolucion) VALUES (?, ?)', [alquiler_id, hoy], (err, result) => {
        if (err) return res.status(500).send(err);
        
        const devId = result.insertId;
        const pactada = new Date(fecha_fin_pactada);
        const real = new Date(hoy);

        if (real > pactada) {
            const dias = Math.ceil(Math.abs(real - pactada) / (1000 * 60 * 60 * 24));
            const multa = dias * 5000;
            db.query('INSERT INTO multa (cliente_id, devolucion_id, valor_multa) VALUES (?, ?, ?)', 
            [cliente_id, devId, multa], () => {
                res.json({ status: 'retraso', multa });
            });
        } else {
            res.json({ status: 'ok' });
        }
    });
});

app.listen(3000, () => console.log('Servidor Activo: Port 3000'));