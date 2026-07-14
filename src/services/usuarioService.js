import UsuarioRepository from '../repositories/usuarioRepository.js';
import Web3 from 'web3';
import { CONTRATO_ABI, CONTRATO_DIRECCION, GANACHE_URL } from '../config/config.js';
import UsuarioPdfService from './usuarioPdfService.js';


//inicializar web3 y el contrato con ganache
const web3 = new Web3(GANACHE_URL);
const contrato = new web3.eth.Contract(CONTRATO_ABI, CONTRATO_DIRECCION);


const UsuarioService = {
    getAll: async () => {
        console.log("Obteniendo todos los usuarios");
        return await UsuarioRepository.findAll();
    },


    getById: async (id) => {
        console.log("Obteniendo usuarios por ID" + id);
        return await UsuarioRepository.findById(id);

    },

    create: async (data) => {
        console.log("Creando nuevo usuario con datos:" + JSON.stringify(data));

        return await UsuarioRepository.insert(data);
    },

    update: async (id, data) => {
        console.log("Actualizando usuario ID: " + id + " con datos: " + JSON.stringify(data));
        return await UsuarioRepository.update(id, data);
    },
    delete: async (id) => {
        console.log("Eliminando usuario ID: " + id);
        return await UsuarioRepository.delete(id);
    },
    updateTxHash: async (id, hash) => {
        console.log("Actualizando txHash para usuario ID: " + id);
        return await UsuarioRepository.updateTxHash(id, hash);
    },
    validarBlockchain: async (id) => {

        try {

            const citaDB =await UsuarioRepository.findById(id);

            const citaBlockchain = await contrato.methods.getCita(id).call();

            const idCoincide = citaDB.id.toString() === citaBlockchain.id.toString();

            const nombreCoincide = citaDB.nombre === citaBlockchain.nombre;

            const correoCoincide = citaDB.correo === citaBlockchain.correo;

            const numeroCoincide = citaDB.numero === citaBlockchain.numero;

            const fechaCoincide = citaDB.fecha === citaBlockchain.fecha;

            const serviciosCoincide = citaDB.servicios === citaBlockchain.servicios;

            const montoCoincide = citaDB.monto.toString() === citaBlockchain.monto.toString();

            const tieneHash =citaDB.tx_hash_block !== null;

            return {

                valid:
                    idCoincide &&
                    nombreCoincide &&
                    correoCoincide &&
                    numeroCoincide &&
                    fechaCoincide &&
                    serviciosCoincide &&
                    montoCoincide &&
                    tieneHash,

                datosDB: {

                    id: citaDB.id,
                    nombre: citaDB.nombre,
                    correo: citaDB.correo,
                    numero: citaDB.numero,
                    fecha: citaDB.fecha,
                    servicios: citaDB.servicios,
                    monto: citaDB.monto,
                    txHash: citaDB.tx_hash_block
                },

                datosBlockchain: {

                    id:
                        citaBlockchain.id.toString(),

                    nombre:
                        citaBlockchain.nombre,

                    correo:
                        citaBlockchain.correo,

                    numero:
                        citaBlockchain.numero,

                    fecha:
                        citaBlockchain.fecha,

                    servicios:
                        citaBlockchain.servicios,

                    monto:
                        citaBlockchain.monto
                }
            };

        } catch (error) {

            throw new Error(
                error.message
            );
        }
    },
    generarPDF: async (id) => {
        console.log(`UsuarioService - Generando PDF para usuario con ID: ${id}`);
        try{
            const usuariosDB = await UsuarioRepository.findById(id);
            if (!usuariosDB){
                throw new Error('Usuario no encontrado');
            }
            //implementacion pára generar PDF usando la libreria pdfkit
            const usuarioPdfService = new UsuarioPdfService();
            const resultado = await usuarioPdfService.generarUsuarioPDF(usuariosDB);
            return resultado;
        }catch (error){
            console.log('Error al generar el PDF: ',error);
            throw new Error('Error al generar el PDF: ' + error.message);
        }
    },
}

export default UsuarioService;