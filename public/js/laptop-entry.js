document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = '/index.html';
        return;
    }
    
    const form = document.getElementById('laptopEntryForm');
    const photoInput = document.getElementById('photo');
    const photoPreview = document.getElementById('photoPreview');
    
    // Handle photo preview
    photoInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                photoPreview.innerHTML = `<img src="${e.target.result}" style="max-width: 100px; max-height: 100px; border-radius: 8px;" alt="Preview">`;
            };
            reader.readAsDataURL(file);
        }
    });
    
    // Handle form submission - CORREGIDO: función async
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        try {
            // Obtener datos del formulario
            const formData = {
                brand: document.getElementById('brand').value,
                model: document.getElementById('model').value,
                color: document.getElementById('color').value,
                ownerName: document.getElementById('ownerName').value,
                ownerId: document.getElementById('ownerId').value,
                photo: photoInput.files[0] ? await getImageData(photoInput.files[0]) : null
            };
            
            // Validar campos obligatorios
            if (!formData.brand || !formData.model || !formData.ownerName || !formData.ownerId) {
                alert('❌ Complete todos los campos obligatorios');
                return;
            }
            
            // Guardar en localStorage
            const savedDevice = saveLaptopToLocalStorage(formData);
            
            alert('✅ Entrada de laptop registrada exitosamente');
            form.reset();
            photoPreview.innerHTML = `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 2v6H7V2h2zm0 8v12H7V10h2zm4-8v6h-2V2h2zm0 8v12h-2V10h2zm4-8v6h-2V2h2zm0 8v12h-2V10h2z" fill="currentColor"/>
            </svg>`;
            
        } catch (error) {
            console.error('Error:', error);
            alert('❌ Error al registrar la entrada: ' + error.message);
        }
    });
    
    // Convertir imagen a Base64
    function getImageData(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                resolve(e.target.result);
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }
});

// ✅ GUARDAR LAPTOP EN LOCALSTORAGE
function saveLaptopToLocalStorage(formData) {
    try {
        // Generar ID único
        const laptopId = `laptop-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        // Crear objeto laptop
        const laptopData = {
            id: laptopId,
            brand: formData.brand,
            model: formData.model,
            color: formData.color,
            ownerName: formData.ownerName,
            ownerId: formData.ownerId,
            photo: formData.photo,
            checkinAt: new Date().toISOString(),
            checkoutAt: null,
            status: 'checked-in',
            type: 'Laptop',
            timestamp: new Date().toISOString(),
            registrationDate: new Date().toLocaleDateString('es-ES'),
            registrationTime: new Date().toLocaleTimeString('es-ES')
        };
        
        // Guardar en laptops individuales
        localStorage.setItem(`laptop-${laptopId}`, JSON.stringify(laptopData));
        
        // Guardar en equipment-history
        saveToEquipmentHistory(laptopData);
        
        console.log('✅ Laptop guardada en localStorage:', laptopData);
        return laptopData;
        
    } catch (error) {
        console.error('❌ Error guardando laptop:', error);
        throw error;
    }
}

// ✅ FUNCIÓN MEJORADA PARA GUARDAR EN EQUIPMENT-HISTORY
function saveToEquipmentHistory(device) {
    try {
        // Obtener el equipment-history actual o crear uno nuevo
        let equipmentHistory = JSON.parse(localStorage.getItem('equipment-history') || '[]');
        
        // ESTRUCTURA UNIFICADA para laptops
        const historyRecord = {
            id: device.id,
            type: 'Laptop', // Tipo claro
            brand: device.brand,
            model: device.model,
            color: device.color,
            ownerName: device.ownerName, // ownerName directo
            ownerId: device.ownerId,
            serial: device.serial || `LAP-${device.id}`, // Serial para búsqueda
            checkinAt: device.checkinAt,
            checkoutAt: null,
            status: 'checked-in',
            photo: device.photo,
            timestamp: device.timestamp,
            registrationDate: device.registrationDate,
            registrationTime: device.registrationTime,
            lastAction: 'ENTRADA REGISTRADA',
            lastActionDate: new Date().toLocaleDateString('es-ES'),
            lastActionTime: new Date().toLocaleTimeString('es-ES')
        };
        
        // Agregar al historial
        equipmentHistory.unshift(historyRecord);
        
        // Guardar en localStorage
        localStorage.setItem('equipment-history', JSON.stringify(equipmentHistory));
        
        console.log('✅ Laptop guardada en equipment-history:', historyRecord);
        
    } catch (error) {
        console.error('❌ Error guardando en equipment-history:', error);
    }
}

function goBack() {
    window.location.href = '/dashboard.html';
}