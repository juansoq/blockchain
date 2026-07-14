// usuarioNFTService.js
import Web3 from 'web3';
import { NFT_ABI, NFT_DIRECCION, GANACHE_URL } from '../config/config.js';

const web3 = new Web3(GANACHE_URL);
const contratoNFT = new web3.eth.Contract(NFT_ABI, NFT_DIRECCION);
console.log("=================================");
console.log("NFT_DIRECCION:", NFT_DIRECCION);
console.log("Contrato:", contratoNFT.options.address);
console.log("Ganache:", GANACHE_URL);
console.log("=================================");

const UsuarioNFTService = {

    verifyNFTComplete: async (usuarioId, address) => {

        console.log(
            'Verificando NFT completo para la cita:',
            usuarioId,
            'Dirección:',
            address
        );

        try {
            console.log("usuarioId recibido:", usuarioId);
            console.log("address recibida:", address);
            console.log("Llamando a getTokenId...");
            const tokenId =
                await contratoNFT.methods
                    .getTokenId(usuarioId)
                    .call();
            console.log("tokenId:", tokenId);
            if (tokenId === '0') {

                return {
                    hasNFT: false,
                    tokenId: 0,
                    metadata: null,
                    ownership: null
                };

            }

            const metadata =
                await contratoNFT.methods
                    .getMetadata(tokenId)
                    .call();

            const owner =
                await contratoNFT.methods
                    .ownerOf(tokenId)
                    .call();

            const isOwner =
                owner.toLowerCase() ===
                address.toLowerCase();

            return {

                hasNFT: true,

                tokenId: tokenId.toString(),

                metadata: {
                    citaId: metadata.citaId.toString(),
                    nombre: metadata.nombre,
                    servicio: metadata.servicio,
                    monto: metadata.monto,
                    hash: metadata.hash,
                    timestamp: metadata.timestamp.toString()

                },

                ownership: {
                    owner,
                    isOwner
                }

            };

        } catch (error) {

            console.error(
                'Error al verificar NFT:',
                error
            );

            throw new Error(error.message);

        }

    }

};

export default UsuarioNFTService;