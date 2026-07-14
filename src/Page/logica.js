let id = null;

const checkboxes = document.querySelectorAll('.checkbox-item input[type="checkbox"]');

const precios = {
    "Corte de cabello": 20,
    "Arreglo de barba": 15,
    "Corte + Barba": 30,
    "Afeitado clásico": 18
};

function actualizarPrecio() {

    let total = 0;

    const seleccionados = document.querySelectorAll(
        '.checkboxes input[type="checkbox"]:checked'
    );

    seleccionados.forEach(servicio => {
        total += precios[servicio.value];
    });

    document.getElementById('monto').value =
        total > 0 ? `S/ ${total}` : '';
}

checkboxes.forEach(cb => {
    cb.addEventListener('change', () => {

        cb.closest('.checkbox-item')
            .classList.toggle('seleccionado', cb.checked);

        actualizarPrecio();
    });
});

const hoy = new Date().toISOString().split('T')[0];
document.getElementById('fecha').setAttribute('min', hoy);

window.addEventListener(
    'DOMContentLoaded',
    async () => {

        const urlParams =
            new URLSearchParams(
                window.location.search
            );

        id = urlParams.get('id');

        if (id) {

            await cargarUsuario(id);
        }
    }
);

document.getElementById('formCita').addEventListener('submit', async (e) => {
    e.preventDefault();

    const serviciosSeleccionados = [...checkboxes]
        .filter(cb => cb.checked)
        .map(cb => cb.value)
        .join(', ');

    if (!serviciosSeleccionados) {
        mostrarMensaje(
            'Por favor selecciona al menos un servicio.',
            'error'
        );
        return;
    }

    const datos = {
        nombre: document.getElementById('nombre').value.trim(),
        correo: document.getElementById('correo').value.trim(),
        numero: document.getElementById('numero').value.trim(),
        fecha: document.getElementById('fecha').value,
        servicios: serviciosSeleccionados,
        monto: parseFloat(document.getElementById('monto').value.replace('S/ ', ''))
    };

    const btn = document.getElementById('btnEnviar');

    btn.disabled = true;
    btn.textContent = 'Enviando...';

    try {

        const url = id
            ? `http://localhost:3000/api/usuarios/${id}`
            : 'http://localhost:3000/api/usuarios';

        const method = id
            ? 'PUT'
            : 'POST';

        const res = await fetch(
            url,
            {
                method,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(datos)
            }
        );

        if (res.ok) {

            mostrarMensaje(
                ' Tu cita ha sido agendada exitosamente. .',
                
            );

            setTimeout(() => {
                window.location.href = 'citas.html';
            }, 1000);

            document.getElementById('monto').value = '';

            checkboxes.forEach(cb =>
                cb.closest('.checkbox-item')
                    .classList.remove('seleccionado')
            );

        } else {

            mostrarMensaje(
                'Hubo un error al agendar tu cita. Intenta de nuevo.',
                'error'
            );
        }

    } catch (err) {

        mostrarMensaje(
            'No se pudo conectar con el servidor. Verifica que esté corriendo.',
            'error'
        );

    } finally {

        btn.disabled = false;
        btn.textContent = 'Reservar Cita';
    }
});

function mostrarMensaje(texto, tipo) {

    const msg = document.getElementById('mensaje');

    msg.textContent = texto;
    msg.className = `mensaje ${tipo}`;
    msg.style.display = 'block';

    setTimeout(() => {
        msg.style.display = 'none';
    }, 5000);
};


async function cargarUsuario(id) {

    try {

        const response =
            await fetch(
                `http://localhost:3000/api/usuarios/${id}`
            );

        const usuario = await response.json();

        document.getElementById('nombre').value = usuario.nombre;

        document.getElementById('correo').value = usuario.correo;

        document.getElementById('numero').value = usuario.numero;

        document.getElementById('fecha').value = usuario.fecha;

        const servicios = usuario.servicios.split(',');

        checkboxes.forEach(cb => {

            if (
                servicios.includes(
                    cb.value
                )
            ) {

                cb.checked = true;

                cb.closest('.checkbox-item')
                    .classList.add(
                        'seleccionado'
                    );
            }
        });

        document.getElementById('monto').value =`S/ ${usuario.monto}`;

    } catch (error) {

        console.error('Error cargando usuario',error);
    }
};