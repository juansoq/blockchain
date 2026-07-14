// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts@4.9.6/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts@4.9.6/access/Ownable.sol";

contract CitaNFT is ERC721, Ownable {

    uint256 private _tokenIdCounter;

    error NFTYaExiste(uint citaId);
    error DireccionInvalida();
    error CampoRequerido(string campo);
    error TokenNoExiste(uint256 tokenId);

    struct Metadata {
        uint citaId;
        string nombre;
        string servicio;
        string monto;
        string hash;
        uint timestamp;
    }

    mapping(uint256 => Metadata) public metadataNFT;
    mapping(uint256 => uint256) public citaToTokenId;

    event NFTMinted(
        uint256 indexed tokenId,
        uint citaId,
        address indexed to
    );

    constructor() ERC721("CitaNFT", "CNFT") {
        _tokenIdCounter = 1;
    }

    function mintCitaNFT(
        uint citaId,
        string memory nombre,
        string memory servicio,
        string memory monto,
        string memory hash,
        address to
    ) public returns (uint256) {

        if (citaToTokenId[citaId] != 0)
            revert NFTYaExiste(citaId);

        if (to == address(0))
            revert DireccionInvalida();

        if (bytes(nombre).length == 0)
            revert CampoRequerido("nombre");

        if (bytes(servicio).length == 0)
            revert CampoRequerido("servicio");

        if (bytes(monto).length == 0)
            revert CampoRequerido("monto");

        uint256 tokenId = _tokenIdCounter++;

        _safeMint(to, tokenId);

        metadataNFT[tokenId] = Metadata({
            citaId: citaId,
            nombre: nombre,
            servicio: servicio,
            monto: monto,
            hash: hash,
            timestamp: block.timestamp
        });

        citaToTokenId[citaId] = tokenId;

        emit NFTMinted(tokenId, citaId, to);

        return tokenId;
    }

    function getMetadata(
        uint256 tokenId
    ) public view returns (Metadata memory) {

        if (_ownerOf(tokenId) == address(0))
            revert TokenNoExiste(tokenId);

        return metadataNFT[tokenId];
    }

    function getTokenId(
        uint citaId
    ) public view returns (uint256) {

        return citaToTokenId[citaId];
    }

}