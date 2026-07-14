CREATE TABLE IF NOT EXISTS usuarios(
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL,
    numero VARCHAR(20) NOT NULL,
    fecha VARCHAR(50) NOT NULL,
    servicios TEXT NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    estado VARCHAR(20) DEFAULT 'PENDIENTE',
    tx_hash_block VARCHAR(255),
    ipfs_hash VARCHAR(255)
);

