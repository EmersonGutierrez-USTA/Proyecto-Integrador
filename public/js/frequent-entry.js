// Selección del formulario
const form = document.getElementById("frequent-form");
const qrContainer = document.getElementById("qr-container");

// Verificar autenticación
if (localStorage.getItem('isLoggedIn') !== 'true') {
    window.location.href = 'index.html';
}

// Para limpiar QR previo
function clearQR() {
    qrContainer.innerHTML = "";
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    // Obtener datos del formulario
    const name = document.getElementById("device-name").value.trim();
    const serial = document.getElementById("device-serial").value.trim();
    const owner = document.getElementById("device-owner").value.trim();

    // Validar campos
    if (!name || !serial || !owner) {
        alert("Por favor, complete todos los campos");
        return;
    }

    // Crear ID único
    const id = crypto.randomUUID();

    // Crear objeto para almacenar (COMPATIBLE CON EQUIPMENT-HISTORY)
    const deviceData = {
        id,
        name,
        serial,
        owner: {
            name: owner,
            id: "N/A" // Puedes agregar un campo para documento si lo necesitas
        },
        brand: "Dispositivo Frecuente", // Para compatibilidad
        model: name, // Para compatibilidad
        type: "Dispositivo Frecuente",
        checkinAt: new Date().toISOString(),
        checkoutAt: null,
        status: 'checked-in',
        timestamp: Date.now(),
        registrationDate: new Date().toLocaleDateString('es-ES'),
        registrationTime: new Date().toLocaleTimeString('es-ES')
    };

    // Guardar en localStorage (MISMA ESTRUCTURA QUE EQUIPMENT-HISTORY)
    localStorage.setItem(`frequent-device-${id}`, JSON.stringify(deviceData));
    
    // GUARDAR EN LA LISTA GENERAL PARA EQUIPMENT-HISTORY
    saveToEquipmentHistory(deviceData);

    // Generar el texto que irá dentro del QR
    const qrText = JSON.stringify({
        id,
        serial,
        type: 'frequent-device'
    });

    // Limpiar QR previo
    clearQR();

    // Crear el QR
    new QRCode(qrContainer, {
        text: qrText,
        width: 200,
        height: 200,
        colorDark: "#000000",
        colorLight: "#ffffff"
    });

    // Agregar información del dispositivo debajo del QR
    const infoDiv = document.createElement('div');
    infoDiv.className = 'qr-info';
    infoDiv.innerHTML = `
        <p><strong>${name}</strong></p>
        <p>Serial: ${serial}</p>
        <p>Propietario: ${owner}</p>
        <p>ID: ${id}</p>
        <small>Registrado: ${new Date().toLocaleDateString('es-ES')}</small>
    `;
    qrContainer.appendChild(infoDiv);

    alert("Dispositivo registrado correctamente. QR generado y guardado en historial.");

    // Opcional: Limpiar formulario
    // form.reset();
});

// FUNCIÓN PARA GUARDAR EN EQUIPMENT-HISTORY
function saveToEquipmentHistory(deviceData) {
    try {
        // Obtener el historial actual o crear uno nuevo
        let equipmentHistory = JSON.parse(localStorage.getItem('equipment-history') || '[]');
        
        // Agregar el nuevo dispositivo al historial
        equipmentHistory.push(deviceData);
        
        // Guardar el historial actualizado
        localStorage.setItem('equipment-history', JSON.stringify(equipmentHistory));
        
        console.log("✅ Dispositivo guardado en equipment-history");
        console.log("Total en historial:", equipmentHistory.length);
        
    } catch (error) {
        console.error("❌ Error guardando en equipment-history:", error);
    }
}

// Función para volver al dashboard
function goBack() {
    window.location.href = 'dashboard.html';
}