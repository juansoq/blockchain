import UsuarioService from '../services/usuarioService.js';
import UsuarioNFTService from '../services/usuarioNFTService.js';
import { CONTRATO_ABI, CONTRATO_DIRECCION,NFT_ABI, NFT_DIRECCION } from '../config/config.js';


const UsuarioController = {
    getAll: async (req, res) => {
        console.log('UsuarioController - Obteniendo todos los usuarios');
        const usuarios = await UsuarioService.getAll();
        res.json(usuarios);
    },

    getById: async (req, res) => {
        console.log('UsuarioController - Obteniendo usuarios por ID');
        const usuario = await UsuarioService.getById(req.params.id);
        res.json(usuario);
    },
    create: async (req, res) => {
        console.log('UsuarioController - Creando Usuario');
        const usuario = await UsuarioService.create(req.body);
        res.json(usuario);
    },
    update: async (req, res) => {
        console.log('UsuarioController - Actualizando Usuario');
        const usuario = await UsuarioService.update(req.params.id, req.body);
        res.json(usuario);
    },
    delete: async (req, res) => {
        console.log('UsuarioController - Eliminando Usuario');
        const result = await UsuarioService.delete(req.params.id);
        res.json(result);
    },
    updateTxHash: async (req, res) => {
        console.log(`UsuarioController - Actualizando usuario ID: ${req.params.id} con hash: ${req.body.txHash}`);
        const { txHash } = req.body;

        const result =
            await UsuarioService.updateTxHash(
                req.params.id,
                txHash
            );

        res.json(result);
    },
    getContractConfig: async (req, res) => {

        res.json({
            abi: CONTRATO_ABI,
            address: CONTRATO_DIRECCION
        });
    },
    validarBlockchain: async (req, res) => {

        console.log(
            `UsuarioController - Validando cita ID: ${req.params.id}`
        );

        try {

            const result =
                await UsuarioService.validarBlockchain(
                    req.params.id
                );

            res.json(result);

        } catch (error) {

            console.error(
                'Error validando blockchain',
                error
            );

            res.status(500).json({
                error:
                    'Error validando blockchain'
            });
        }
    },
    getNFTConfig: async (req, res) => {
        console.log('UsuarioController - Obteniendo configuración del contrato NFT');
        res.json({
            abi: NFT_ABI,
            address: NFT_DIRECCION,
        });
    },
    verifyNFTComplete: async (req, res) => {
        console.log(`UsuarioController - Verificando NFT completo para usuario con ID: ${req.params.usuarioId} y dirección: ${req.params.address}`);
        try {
            const result = await UsuarioNFTService.verifyNFTComplete(req.params.usuarioId, req.params.address);
            res.json(result);
        } catch (error) {
            console.error('Error al verificar el NFT completo:', error);
            res.status(500).json({ error: error.message });
        }
    },
    generarPDF: async (req, res) =>{
        console.log(`FacturaController - Generando PDF para usuario con ID: ${req.params.id}`);
        try{
            const result = await UsuarioService.generarPDF(req.params.id);
            res.json(result);
        }catch (error){
            console.error('Error al generar el PDF:', error);
            res.status(500).json({ error: error.message });
        }
    }
}

export default UsuarioController;