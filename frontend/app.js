const api = "http://localhost:3000/api";

document.addEventListener('DOMContentLoaded', () => {
    init();
    document.getElementById('form-cliente').addEventListener('submit', handleCliente);
    document.getElementById('form-alquiler').addEventListener('submit', handleAlquiler);
});

async function init() {
    loadActivos();
    fillSelects();
    loadMultas();
    loadInventario();
}

async function loadActivos() {
    const res = await fetch(`${api}/alquileres-activos`);
    const data = await res.json();
    document.getElementById('lista-activos').innerHTML = data.map(a => `
        <tr>
            <td>${a.nombre_cliente}</td>
            <td>${a.titulo_pelicula}</td>
            <td>${new Date(a.fecha_fin).toLocaleDateString()}</td>
            <td><button onclick="processDev(${a.id_alquiler}, ${a.cliente_id}, '${a.fecha_fin}')" class="btn-table">Recibir</button></td>
        </tr>
    `).join('');
}

async function processDev(id, cId, fFin) {
    const res = await fetch(`${api}/devoluciones`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({alquiler_id: id, cliente_id: cId, fecha_fin_pactada: fFin})
    });
    const r = await res.json();
    alert(r.status === 'retraso' ? `Multa generada: $${r.multa}` : "Devolución exitosa");
    init();
}

async function fillSelects() {
    const [c, p, g] = await Promise.all([
        fetch(`${api}/clientes`).then(r => r.json()),
        fetch(`${api}/peliculas`).then(r => r.json()),
        fetch(`${api}/generos`).then(r => r.json())
    ]);

    document.getElementById('sel-cliente').innerHTML = c.map(i => `<option value="${i.id_cliente}">${i.nombre_cliente}</option>`).join('');
    document.getElementById('sel-pelicula').innerHTML = p.map(i => `<option value="${i.id_pelicula}">${i.titulo_pelicula}</option>`).join('');
    document.getElementById('sel-gen-modal').innerHTML = g.map(i => `<option value="${i.id_genero}">${i.nombre_genero}</option>`).join('');
}

async function handleCliente(e) {
    e.preventDefault();
    await fetch(`${api}/clientes`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({nombre: document.getElementById('nom-cli').value, telefono: document.getElementById('tel-cli').value})
    });
    e.target.reset();
    init();
}

async function handleAlquiler(e) {
    e.preventDefault();
    await fetch(`${api}/alquileres`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            cliente_id: document.getElementById('sel-cliente').value,
            pelicula_id: document.getElementById('sel-pelicula').value,
            fecha_inicio: document.getElementById('f-ini').value,
            fecha_fin: document.getElementById('f-fin').value
        })
    });
    e.target.reset();
    init();
}

async function saveGen() {
    const nombre = document.getElementById('new-gen-name').value;
    await fetch(`${api}/generos`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({nombre})
    });
    document.getElementById('new-gen-name').value = "";
    fillSelects();
}

async function savePeli() {
    await fetch(`${api}/peliculas`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            titulo: document.getElementById('new-peli-title').value,
            genero_id: document.getElementById('sel-gen-modal').value
        })
    });
    document.getElementById('modalPeli').style.display = "none";
    init();
}

async function loadMultas() {
    const res = await fetch(`${api}/multas`);
    const data = await res.json();
    document.getElementById('lista-multas').innerHTML = data.map(m => `<li>${m.nombre_cliente}: <b>$${m.valor_multa}</b></li>`).join('');
}

async function loadInventario() {
    const res = await fetch(`${api}/peliculas`);
    const data = await res.json();
    document.getElementById('lista-inventario').innerHTML = data.map(p => `<li>${p.titulo_pelicula} <small>(${p.nombre_genero})</small></li>`).join('');
}

// Modal Logic
const modal = document.getElementById("modalPeli");
document.getElementById("openModal").onclick = () => modal.style.display = "block";
document.querySelector(".close").onclick = () => modal.style.display = "none";