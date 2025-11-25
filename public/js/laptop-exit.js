document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = '/index.html';
        return;
    }
    
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const tableBody = document.getElementById('devicesTableBody');
    
    let devices = [];
    
    // Load entered devices FROM LOCALSTORAGE
    function loadDevices() {
        try {
            devices = loadLaptopsFromLocalStorage();
            renderDevices(devices);
            console.log('📱 Laptops cargadas:', devices.length);
        } catch (error) {
            console.error('Error loading devices:', error);
            alert('Error al cargar los dispositivos');
        }
    }
    
    // Render devices table
    function renderDevices(deviceList) {
        tableBody.innerHTML = '';
        
        if (deviceList.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 20px; color: #666;">
                        No hay laptops registradas para salida
                    </td>
                </tr>
            `;
            return;
        }
        
        deviceList.forEach(device => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${device.brand || 'N/A'}</td>
                <td>${device.model || 'N/A'}</td>
                <td>${device.ownerName || device.owner?.name || 'N/A'}</td>
                <td>${device.ownerId || device.owner?.id || 'N/A'}</td>
                <td>
                    <button class="register-btn" data-device-id="${device.id}">
                        ✅ Registrar salida
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });
        
        // Add event listeners to buttons
        document.querySelectorAll('.register-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const deviceId = this.dataset.deviceId;
                registerExit(deviceId);
            });
        });
    }
    
    // Register device exit IN LOCALSTORAGE
    function registerExit(deviceId) {
        try {
            if (!deviceId) {
                alert('❌ Error: ID de dispositivo no válido');
                return;
            }
            
            // Buscar el dispositivo
            const device = devices.find(d => d.id === deviceId);
            if (!device) {
                alert('❌ Dispositivo no encontrado');
                return;
            }
            
            // Confirmar salida
            if (!confirm(`¿Confirmar salida de ${device.brand} ${device.model}?\nPropietario: ${device.ownerName || device.owner?.name}`)) {
                return;
            }
            
            // Actualizar en localStorage
            const success = updateLaptopExit(deviceId);
            
            if (success) {
                alert('✅ Salida registrada exitosamente');
                loadDevices(); // Recargar la lista
            } else {
                alert('❌ Error al registrar la salida');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('❌ Error al procesar la salida');
        }
    }
    
    // ✅ ACTUALIZAR SALIDA EN LOCALSTORAGE
    function updateLaptopExit(deviceId) {
        try {
            // 1. Actualizar el registro individual de laptop
            const laptopKey = `laptop-${deviceId}`;
            const laptopData = JSON.parse(localStorage.getItem(laptopKey));
            
            if (!laptopData) {
                console.error('❌ Laptop no encontrada:', laptopKey);
                return false;
            }
            
            // Actualizar datos de salida
            const updatedLaptop = {
                ...laptopData,
                checkoutAt: new Date().toISOString(),
                status: 'checked-out',
                exitTimestamp: new Date().toISOString()
            };
            
            localStorage.setItem(laptopKey, JSON.stringify(updatedLaptop));
            console.log('✅ Laptop actualizada:', updatedLaptop);
            
            // 2. Actualizar equipment-history
            updateEquipmentHistory(deviceId);
            
            return true;
            
        } catch (error) {
            console.error('❌ Error actualizando laptop:', error);
            return false;
        }
    }
    
    // ✅ FUNCIÓN PARA ACTUALIZAR EQUIPMENT-HISTORY
    function updateEquipmentHistory(deviceId) {
        try {
            // Obtener el equipment-history actual
            let equipmentHistory = JSON.parse(localStorage.getItem('equipment-history') || '[]');
            
            // Buscar el dispositivo y actualizarlo
            let deviceFound = false;
            
            equipmentHistory = equipmentHistory.map(device => {
                if (device.id === deviceId) {
                    deviceFound = true;
                    return {
                        ...device,
                        checkoutAt: new Date().toISOString(),
                        status: 'checked-out',
                        lastAction: 'SALIDA REGISTRADA',
                        lastActionDate: new Date().toLocaleDateString('es-ES'),
                        lastActionTime: new Date().toLocaleTimeString('es-ES'),
                        exitTimestamp: new Date().toISOString()
                    };
                }
                return device;
            });
            
            // Si no se encontró en equipment-history, agregarlo
            if (!deviceFound) {
                const laptopKey = `laptop-${deviceId}`;
                const laptopData = JSON.parse(localStorage.getItem(laptopKey));
                
                if (laptopData) {
                    const historyRecord = {
                        id: deviceId,
                        type: 'Laptop',
                        brand: laptopData.brand,
                        model: laptopData.model,
                        color: laptopData.color,
                        owner: {
                            name: laptopData.ownerName || laptopData.owner?.name,
                            id: laptopData.ownerId || laptopData.owner?.id
                        },
                        checkinAt: laptopData.checkinAt,
                        checkoutAt: new Date().toISOString(),
                        status: 'checked-out',
                        timestamp: laptopData.timestamp || new Date().toISOString(),
                        registrationDate: laptopData.registrationDate || new Date().toLocaleDateString('es-ES'),
                        registrationTime: laptopData.registrationTime || new Date().toLocaleTimeString('es-ES'),
                        lastAction: 'SALIDA REGISTRADA',
                        lastActionDate: new Date().toLocaleDateString('es-ES'),
                        lastActionTime: new Date().toLocaleTimeString('es-ES'),
                        exitTimestamp: new Date().toISOString()
                    };
                    
                    equipmentHistory.unshift(historyRecord);
                }
            }
            
            // Guardar en localStorage
            localStorage.setItem('equipment-history', JSON.stringify(equipmentHistory));
            
            console.log('✅ Equipment-history actualizado:', deviceId);
            
        } catch (error) {
            console.error('❌ Error actualizando equipment-history:', error);
        }
    }
    
    // ✅ CARGAR LAPTOPS DESDE LOCALSTORAGE
    function loadLaptopsFromLocalStorage() {
        try {
            const laptops = [];
            
            // Buscar todas las laptops en localStorage
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key.startsWith('laptop-')) {
                    try {
                        const laptop = JSON.parse(localStorage.getItem(key));
                        // Solo mostrar laptops que NO tengan salida registrada
                        if (!laptop.checkoutAt && laptop.status !== 'checked-out') {
                            laptops.push(laptop);
                        }
                    } catch (error) {
                        console.error('Error leyendo laptop:', key, error);
                    }
                }
            }
            
            return laptops;
        } catch (error) {
            console.error('Error cargando laptops:', error);
            return [];
        }
    }
    
    // Search functionality
    function searchDevices() {
        const searchTerm = searchInput.value.toLowerCase();
        const filteredDevices = devices.filter(device => 
            (device.brand && device.brand.toLowerCase().includes(searchTerm)) ||
            (device.model && device.model.toLowerCase().includes(searchTerm)) ||
            (device.ownerName && device.ownerName.toLowerCase().includes(searchTerm)) ||
            (device.owner?.name && device.owner.name.toLowerCase().includes(searchTerm)) ||
            (device.ownerId && device.ownerId.toLowerCase().includes(searchTerm)) ||
            (device.owner?.id && device.owner.id.toLowerCase().includes(searchTerm))
        );
        renderDevices(filteredDevices);
    }
    
    searchBtn.addEventListener('click', searchDevices);
    searchInput.addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            searchDevices();
        }
    });
    
    // Load devices on page load
    loadDevices();
});

function goBack() {
    window.location.href = '/dashboard.html';
}