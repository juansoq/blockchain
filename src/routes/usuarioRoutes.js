import express from 'express';
import UsuarioController from '../controllers/usuarioController.js';

const router = express.Router();

router.get('/', UsuarioController.getAll);
router.post('/', UsuarioController.create);
router.get('/contract-config', UsuarioController.getContractConfig);
router.get('/nft/config', UsuarioController.getNFTConfig);// No olvidar el orden de las rutas, esta debe ir antes de la ruta con :id
router.get('/nft/verify-complete/:usuarioId/:address',UsuarioController.verifyNFTComplete);// No olvidar el orden de las rutas, esta debe ir antes de la ruta con :id

router.get('/:id/validar', UsuarioController.validarBlockchain);

router.get('/:id', UsuarioController.getById);
router.put('/:id', UsuarioController.update);
router.delete('/:id', UsuarioController.delete);
router.put('/:id/tx-hash', UsuarioController.updateTxHash);
router.get('/:id/pdf', UsuarioController.generarPDF);


export default router;
