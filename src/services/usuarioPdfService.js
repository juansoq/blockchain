import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { create } from 'kubo-rpc-client';
import { IPFS_URL, IPFS_GATEWAY } from '../config/ipfs-config.js';
import UsuarioRepository from '../repositories/usuarioRepository.js';

class UsuarioPdfService {

    generarUsuarioPDF(usuario) {

        return new Promise((resolve, reject) => {

            try {

                // Hash de Blockchain 
                const hashHex = usuario.tx_hash_block || 'Pendiente';

                const usuarioId = usuario.id || usuario.nombre;

                // Crear directorio si no existe
                const pdfDir = path.join(process.cwd(), 'pdfs');

                if (!fs.existsSync(pdfDir)) {
                    fs.mkdirSync(pdfDir, { recursive: true });
                }

                // Ruta del PDF
                const filePath = path.join(
                    pdfDir,
                    `usuario_${usuarioId}.pdf`
                );

                const stream = fs.createWriteStream(filePath);

                // Crear PDF
                const doc = new PDFDocument();

                doc.pipe(stream);

                doc.fontSize(20).text('USUARIO DIGITAL', {
                    align: 'center'
                });

                doc.moveDown();

                doc.fontSize(14).text(`ID: ${usuario.id}`);
                doc.text(`Nombre: ${usuario.nombre}`);
                doc.text(`Monto: ${usuario.monto}`);
                doc.text(`Estado: ${usuario.estado}`);

                doc.moveDown();

                doc
                    .fontSize(7)
                    .fillColor('gray')
                    .text(
                        `Hash Blockchain: ${hashHex}`,
                        {
                            align: 'left'
                        }
                    );

                doc.end();

                stream.on('finish', async () => {

                    console.log(`PDF generado: ${filePath}`);

                    try {

                        // Subir PDF a IPFS
                        const ipfs = create({
                            url: IPFS_URL
                        });

                        const file = fs.readFileSync(filePath);

                        const result = await ipfs.add(file);

                        const ipfsHash = result.cid.toString();

                        const ipfsUrl =
                            `${IPFS_GATEWAY}/${ipfsHash}`;

                        console.log(
                            `Archivo subido a IPFS: ${ipfsHash}`
                        );

                        console.log(
                            `URL IPFS: ${ipfsUrl}`
                        );

                        // Guardar hash en BD
                        if (usuario.id) {

                            await UsuarioRepository.updateIpfsHash(
                                usuario.id,
                                
                                ipfsHash
                                
                            );

                            console.log(
                                `Hash IPFS guardado para usuario ${usuario.id}`
                            );
                        }

                        resolve({
                            filePath,
                            ipfsHash,
                            ipfsUrl
                        });

                    } catch (ipfsError) {

                        console.error(
                            'Error al subir a IPFS:',
                            ipfsError
                        );

                        resolve({
                            filePath,
                            ipfsHash: null,
                            ipfsUrl: null
                        });

                    }

                });

                stream.on('error', reject);

            } catch (error) {

                console.error(
                    'UsuarioPdfService:',
                    error
                );

                reject(error);

            }

        });

    }

}

export default UsuarioPdfService;