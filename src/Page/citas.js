let cuentaBlockchain = null;
// Variable global

let CONTRATO_ABI = null;
let CONTRATO_DIRECCION = null; // Dirección del contrato desplegado

let NFT_ABI = null;
let NFT_DIRECCION = null;



window.addEventListener(
    'DOMContentLoaded',
    async () => {

        await conectarMetaMask();
        await cargarConfiguracionNFT();

        cargarCitas();
    }
);

async function cargarCitas() {

    try {

        const response =
            await axios.get(
                'http://localhost:3000/api/usuarios'
            );

        const citas = response.data;

        const tbody =
            document.getElementById('citasBody');

        tbody.innerHTML = '';

        citas.forEach(cita => {

            const row =
                document.createElement('tr');

            row.innerHTML = `
                <td>${cita.id}</td>
                <td>${cita.nombre}</td>
                <td>${cita.fecha}</td>
                <td>${cita.servicios}</td>
                <td>S/ ${cita.monto}</td>
                <td>${cita.estado}</td>

                <td>
                    <button
                        class="btn btn-primary btn-sm"
                        onclick="editar(${cita.id})">

                        EDITAR
                    </button>

                    <button
                        class="btn btn-warning btn-sm"
                        onclick="enviarBlockchain(${cita.id})">

                        Enviar a Blockchain
                    </button>

                    <button
                        class="btn btn-success btn-sm"
                        onclick="validarBlockchain(${cita.id})">

                        VALIDAR
                    </button>
                    <button class="btn btn-sm btn-outline-primary" onclick="mintNFT('${cita.id}')">MINT NFT</button>
                    <button class="btn btn-sm btn-outline-success" onclick="verificarNFT('${cita.id}')">VERIFICAR NFT</button>
                    <button class="btn btn-sm btn-outline-warning" onclick="generarPDF('${cita.id}')">GENERAR PDF</button>

                </td>
            `;

            tbody.appendChild(row);
        });

    } catch (error) {

        console.error(error);

        Swal.fire(
            'Error',
            'No se pudieron cargar las citas',
            'error'
        );
    }
}

function editar(id) {
    window.location.href = 'barberia.html?id=' + id;
}

async function enviarBlockchain(id) {

    if (!cuentaBlockchain) {

        Swal.fire(
            'Error',
            'Primero conecta MetaMask',
            'error'
        );

        return;
    }

    try {

        Swal.fire({
            title: 'Enviando a Blockchain...',
            didOpen: () => {
                Swal.showLoading();
            }
        });

        // Obtener configuración del contrato
        const configResponse =
            await axios.get(
                'http://localhost:3000/api/usuarios/contract-config'
            );

        const contratoABI = configResponse.data.abi;

        const contratoDireccion = configResponse.data.address;

        // Obtener la cita
        const citaResponse =
            await axios.get(
                `http://localhost:3000/api/usuarios/${id}`
            );

        const cita = citaResponse.data;

        // Crear instancia Web3
        const web3 = new Web3(window.ethereum);

        // Crear contrato
        const contrato = new web3.eth.Contract(contratoABI, contratoDireccion);


        const tx =
            await contrato.methods
                .createCita(
                    cita.id,
                    cita.nombre,
                    cita.correo,
                    cita.numero,
                    cita.fecha,
                    cita.servicios,
                    cita.monto.toString()
                )
                .send({
                    from: cuentaBlockchain
                });

        console.log(
            'Hash:',
            tx.transactionHash
        );


        await axios.put(
            `http://localhost:3000/api/usuarios/${id}/tx-hash`,
            {
                txHash:
                    tx.transactionHash
            }
        );

        Swal.fire(
            'Correcto',
            'Cita enviada a Blockchain',
            'success'
        );

        cargarCitas();

    } catch (error) {
        Swal.fire('Error', error.message, 'error');
    }
}

async function conectarMetaMask() {

    console.log(
        'Intentando conectar MetaMask...'
    );

    if (!window.ethereum) {

        Swal.fire(
            'Error',
            'MetaMask no está instalado',
            'error'
        );

        return;
    }

    try {

        const accounts =
            await window.ethereum.request({
                method: 'eth_requestAccounts'
            });

        cuentaBlockchain =
            accounts[0];

        document.getElementById('cuentaConectada').textContent = cuentaBlockchain;

        window.ethereum.on(
            'accountsChanged',
            (accounts) => {

                cuentaBlockchain =
                    accounts[0];

                document.getElementById(
                    'cuentaConectada'
                ).textContent =
                    cuentaBlockchain;
            }
        );

    } catch (error) {

        console.error(
            'Error conectando MetaMask',
            error
        );
    }
}

async function validarBlockchain(id) {

    try {

        Swal.fire({
            title: 'Validando en Blockchain',
            didOpen: () => {
                Swal.showLoading();
            }
        });

        const response =
            await axios.get(
                `http://localhost:3000/api/usuarios/${id}/validar`
            );

        const resultado =
            response.data;

        Swal.close();

        if (resultado.valid) {

            Swal.fire({
                icon: 'success',
                title: 'Cita válida en Blockchain',
                html: `
                    <strong>Datos Blockchain:</strong><br>

                    ID: ${resultado.datosBlockchain.id}<br>
                    Nombre: ${resultado.datosBlockchain.nombre}<br>
                    Correo: ${resultado.datosBlockchain.correo}<br>
                    Número: ${resultado.datosBlockchain.numero}<br>
                    Fecha: ${resultado.datosBlockchain.fecha}<br>
                    Servicios: ${resultado.datosBlockchain.servicios}<br>
                    Monto: ${resultado.datosBlockchain.monto}<br><br>

                    <strong>Datos Base de Datos:</strong><br>

                    ID: ${resultado.datosDB.id}<br>
                    Nombre: ${resultado.datosDB.nombre}<br>
                    Correo: ${resultado.datosDB.correo}<br>
                    Número: ${resultado.datosDB.numero}<br>
                    Fecha: ${resultado.datosDB.fecha}<br>
                    Servicios: ${resultado.datosDB.servicios}<br>
                    Monto: ${resultado.datosDB.monto}<br>
                    Hash: ${resultado.datosDB.txHash}<br>
                `
            });

        } else {

            Swal.fire({
                icon: 'error',
                title: 'Cita NO válida en Blockchain',
                html: `
                    <strong>Datos Blockchain:</strong><br>

                    ID: ${resultado.datosBlockchain.id}<br>
                    Nombre: ${resultado.datosBlockchain.nombre}<br>
                    Correo: ${resultado.datosBlockchain.correo}<br>
                    Número: ${resultado.datosBlockchain.numero}<br>
                    Fecha: ${resultado.datosBlockchain.fecha}<br>
                    Servicios: ${resultado.datosBlockchain.servicios}<br>
                    Monto: ${resultado.datosBlockchain.monto}<br><br>

                    <strong>Datos Alterados:</strong><br>

                    ID: ${resultado.datosDB.id}<br>
                    Nombre: ${resultado.datosDB.nombre}<br>
                    Correo: ${resultado.datosDB.correo}<br>
                    Número: ${resultado.datosDB.numero}<br>
                    Fecha: ${resultado.datosDB.fecha}<br>
                    Servicios: ${resultado.datosDB.servicios}<br>
                    Monto: ${resultado.datosDB.monto}<br>
                    Hash: ${resultado.datosDB.txHash}<br>
                `
            });
        }

    } catch (error) {

        console.error(
            'Error validando blockchain',
            error
        );

        Swal.close();

        Swal.fire(
            'Error',
            error.message,
            'error'
        );
    }
}

async function cargarConfiguracionNFT() {
    try {
        const response = await axios.get('http://localhost:3000/api/usuarios/nft/config');
        NFT_ABI = response.data.abi;
        NFT_DIRECCION = response.data.address;
        console.log('Configuración del NFT cargada:', NFT_DIRECCION);
    } catch (error) {
        console.error('Error al cargar la configuración del NFT:', error);
        Swal.fire('Error', 'No se pudo cargar la configuración del NFT.', 'error');
    }
}

async function mintNFT(id) {

    if (!cuentaBlockchain) {
        Swal.fire('Error', 'Primero debes conectar MetaMask', 'error');
        return;
    }

    if (!NFT_ABI || !NFT_DIRECCION) {
        Swal.fire('Error', 'La configuración del contrato NFT no está cargada.', 'error');
        return;
    }

    try {

        Swal.fire({
            title: 'Minteando NFT...',
            didOpen: () => {
                Swal.showLoading();
            }
        });

        const response = await axios.get(
            'http://localhost:3000/api/usuarios/' + id
        );

        const cita = response.data;

        const web3 = new Web3(window.ethereum);

        const contratoNFT = new web3.eth.Contract(
            NFT_ABI,
            NFT_DIRECCION
        );


        // Generar hash único de la cita
        const hash = web3.utils.soliditySha3(
            { t: 'uint256', v: cita.id },
            { t: 'string', v: cita.nombre },
            { t: 'string', v: cita.servicios },
            { t: 'string', v: cita.monto.toString() }
        );

        const tx = await contratoNFT.methods
            .mintCitaNFT(
                cita.id,
                cita.nombre,
                cita.servicios,
                cita.monto.toString(),
                hash,
                cuentaBlockchain
            )
            .send({
                from: cuentaBlockchain
            });

        Swal.close();

        Swal.fire(
            'Éxito',
            'NFT creado correctamente.\n\nHash:\n' + tx.transactionHash,
            'success'
        );

    } catch (error) {

        console.error(error);

        Swal.close();

        Swal.fire(
            'Error',
            error.message,
            'error'
        );
    }
}

async function verificarNFT(id) {

    try {

        Swal.fire({
            title: 'Verificando NFT...',
            didOpen: () => {
                Swal.showLoading();
            }
        });

        const response = await axios.get(
            `http://localhost:3000/api/usuarios/nft/verify-complete/${id}/${cuentaBlockchain}`
        );

        const result = response.data;

        Swal.close();

        if (result.hasNFT) {

            Swal.fire({
                icon: result.ownership.isOwner ? 'success' : 'warning',
                title: result.ownership.isOwner
                    ? 'NFT encontrado (Te pertenece)'
                    : 'NFT encontrado (No te pertenece)',

                html: `
                    <strong>Token ID:</strong> ${result.tokenId}<br>
                    <strong>Cita ID:</strong> ${result.metadata.citaId}<br>
                    <strong>Nombre:</strong> ${result.metadata.nombre}<br>
                    <strong>Servicio:</strong> ${result.metadata.servicio}<br>
                    <strong>Monto:</strong> ${result.metadata.monto}<br>
                    <strong>Hash:</strong> ${result.metadata.hash}<br>
                    <strong>Fecha:</strong> ${new Date(result.metadata.timestamp * 1000).toLocaleString()}<br><br>

                    <strong>Propietario:</strong> ${result.ownership.owner}<br>
                    <strong>Tu cuenta:</strong> ${cuentaBlockchain}<br>
                    <strong>¿Te pertenece?:</strong> ${result.ownership.isOwner ? 'Sí' : 'No'}
                `
            });

        } else {

            Swal.fire(
                'Información',
                'No existe un NFT para esta cita.',
                'info'
            );

        }

    } catch (error) {

        console.error(error);

        Swal.close();

        Swal.fire('Error', error.message, 'error');
    }
}

async function generarPDF(id) {

    try {

        Swal.fire({
            title: 'Generando PDF y subiendo a IPFS...',
            didOpen: () => {
                Swal.showLoading();
            }
        });

        const response = await axios.get(
            `http://localhost:3000/api/usuarios/${id}/pdf`
        );

        const result = response.data;
        console.log('Respuesta del backend:', result);

        Swal.close();

        if (result.ipfsHash) {

            Swal.fire({
                icon: 'success',
                    title: 'PDF generado correctamente',
                    html:
                        'IPFS Hash: ' + result.ipfsHash + '<br>' +
                        'IPFS URL: <a href="' + result.ipfsUrl + '" target="_blank">' + result.ipfsUrl + '</a><br><br>' +
                        '<button class="btn btn-primary me-2" onclick="window.location.href=\'' + result.ipfsUrl + '\'">Ver PDF en IPFS</button>'

            });

        } else {

            Swal.fire({
                icon: 'warning',
                title: 'PDF generado',
                text: 'El PDF se creó, pero no se pudo subir a IPFS.'
            });

        }

    } catch (error) {

        console.error(error);

        Swal.close();

        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.message
        });

    }

}

