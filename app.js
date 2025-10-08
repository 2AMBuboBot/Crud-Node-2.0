const express = require("express");
const mysql = require("mysql2");
const app = express();

const con = mysql.createConnection({
    host:'localhost',
    user:'root',
    password:'n0m3l0',
    database:'5iv8'
});

con.connect((err) => {
    if (err) {
        console.error("Error de conexión:", err);
        process.exit(1);
    }
    console.log("Conectado a MySQL");
});

app.use(express.json());
app.use(express.urlencoded({ extended:true }));
app.use(express.static('public'));

// Agregar usuario
app.post('/agregarUsuario', (req, res) => {
    const { id, nombre } = req.body;
    if (!id || !nombre) return res.status(400).send("Faltan datos");

    
    const soloLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    if (!soloLetras.test(nombre)) {
        return res.status(400).send("El nombre solo puede contener letras y espacios");
    }
    
    
    con.query('INSERT INTO usuario (id_usuario, nombre) VALUES (?, ?)', 
        [id, nombre], 
        (err) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).send("Ese ID ya existe");
                }
                console.error("Error al insertar:", err);
                return res.status(500).send("Error al insertar");
            }
            res.send(`<h1>Usuario agregado</h1><p>ID: ${id}</p><p>Nombre: ${nombre}</p>`);
        }
    );
});

// Consultar usuarios
app.get('/obtenerUsuario', (req, res) => {
    con.query('SELECT * FROM usuario', (err, respuesta) => {
        if (err) {
            console.error("Error al obtener:", err);
            return res.status(500).send("Error al obtener usuarios");
        }
        let userHTML = respuesta.map(user => 
            `<tr><td>${user.id_usuario}</td><td>${user.nombre}</td></tr>`
        ).join('');

        res.send(`
            <h1>Lista de Usuarios</h1>
            <table border="1" cellpadding="5" cellspacing="0">
                <tr><th>ID</th><th>Nombre</th></tr>
                ${userHTML}
            </table>
            <br><a href="/">Volver</a>
        `);
    });
});

// Eliminar usuario
app.post('/borrarUsuario', (req, res) => {
    const { id } = req.body;
    if (!id) return res.status(400).send("Falta ID");

    con.query('DELETE FROM usuario WHERE id_usuario = ?', [id], (err, resultado) => {
        if (err) return res.status(500).send("Error al borrar");
        if (resultado.affectedRows === 0) return res.status(404).send("Usuario no encontrado");
        res.send(`Usuario con ID ${id} borrado correctamente`);
    });
});

// Editar usuario
app.post('/editarUsuario', (req, res) => {
    const { id, nombre } = req.body;
    if (!id || !nombre) return res.status(400).send("Faltan datos");

    const soloLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    if (!soloLetras.test(nombre)) {
        return res.status(400).send("El nombre solo puede contener letras y espacios");
    }

    con.query('UPDATE usuario SET nombre = ? WHERE id_usuario = ?', [nombre, id], (err, resultado) => {
        if (err) return res.status(500).send("Error al editar");
        if (resultado.affectedRows === 0) return res.status(404).send("Usuario no encontrado");
        res.send(`Usuario con ID ${id} actualizado correctamente a: ${nombre}`);
    });
});

app.listen(10000, () => {
    console.log("Servidor escuchando en http://localhost:10000");
});
