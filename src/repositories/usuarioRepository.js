import connection from '../config/database.js';

const UsuarioRepository = {
    findAll: async () => {
        console.log('UsuarioRepository - Obteniendo todos los usuarios');
        const [results] = await connection.promise().query('SELECT * FROM usuarios');
        return results;
    },
    insert: async (data) => {
        console.log('UsuarioRepository - Insertando usuario: ' + JSON.stringify(data));
        const { nombre, correo, numero, fecha, servicios, monto } = data;
        const [result] = await connection.promise().query(
            'INSERT INTO usuarios (nombre, correo, numero, fecha, servicios, monto) VALUES (?, ?, ?, ?, ?,?)',
            [nombre, correo, numero, fecha, servicios, monto]
        );
        return { id: result.insertId, nombre, correo, numero, fecha, servicios, monto };
    },
    findById: async (id) => {
        console.log('UsuarioRepository - Obteniendo usuario por ID: ' + id);
        const [results] = await connection.promise().query('SELECT * FROM usuarios WHERE id = ?', [id]);
        return results[0];
    },
    update: async (id, data) => {
        console.log('UsuarioRepository - Actualizando usuario ID: ' + id + ' con datos: ' + JSON.stringify(data));
        const { nombre, correo, numero, fecha, servicios, monto } = data;
        await connection.promise().query(
            'UPDATE usuarios SET nombre = ?, correo = ?, numero = ?, fecha = ?, servicios = ?, monto=? WHERE id = ?',
            [nombre, correo, numero, fecha, servicios, monto, id]
        );
        return { id, nombre, correo, numero, fecha, servicios, monto };
    },
    delete: async (id) => {
        console.log('UsuarioRepository - Eliminando usuario ID: ' + id);
        await connection.promise().query('DELETE FROM usuarios WHERE id = ?', [id]);
    },
    
    updateTxHash: async (id, hash) => {
        console.log('FacturaRepository - Actualizando  factura ID: ' + id + ' con hash: ' + hash);
        await connection.promise().query(

            'UPDATE usuarios SET tx_hash_block = ?, estado = ? WHERE id = ?',
            [hash, 'ENVIADA', id]
        );
    },
    updateIpfsHash: async (id, ipfsHash) => {
        console.log('UsuarioRepository - Actualizando usuario ID: ' + id + ' con hash de IPFS: ' + ipfsHash);
        await connection.promise().query(
            'UPDATE usuarios SET ipfs_hash = ? WHERE id = ?',
            [ipfsHash, id]
        );
    }
};

export default UsuarioRepository;