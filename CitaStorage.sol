// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract CitaStorage {
    struct Cita {
        uint id;
        string nombre;
        string correo;
        string numero;
        string fecha;
        string servicios;
        string monto;
    }

    mapping(uint => Cita) private citas;

    function createCita(
        uint _id,
        string memory _nombre,
        string memory _correo,
        string memory _numero,
        string memory _fecha,
        string memory _servicios,
        string memory _monto
    ) public {
        require(citas[_id].id == 0, "La cita ya existe");
        citas[_id] = Cita(_id, _nombre, _correo, _numero, _fecha, _servicios, _monto);
    }

    function getCita(uint _id) public view returns (Cita memory) {
        require(citas[_id].id != 0, "La cita no existe");
        return citas[_id];
    }
}
