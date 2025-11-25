// Variables globales
let currentDevice = null;
let html5QrCode = null;
let exitPhotoData = null;
let currentImageData = null; // 🔥 NUEVA variable para guardar la imagen

document.addEventListener('DOMContentLoaded', function() {
    console.log("🔄 Iniciando aplicación de salida...");
    
    // Verificar autenticación
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'index.html';
        return;
    }

    // Inicializar escáner
    initQRScanner();
    initImageUpload();
});

function initImageUpload() {
    const qrImageInput = document.getElementById('qr-image');
    const imagePreview = document.getElementById('image-preview');

    qrImageInput.addEventListener('change', function(event) {
        const file = event.target.files[0];
        if (!file) return;

        // Validar que sea una imagen
        if (!file.type.match('image.*')) {
            showResult("❌ Por favor, seleccione un archivo de imagen (JPG, PNG, GIF)", "error");
            return;
        }

        console.log("📁 Archivo seleccionado:", file.name, file.type);

        // Mostrar preview
        const reader = new FileReader();
        reader.onload = function(e) {
            currentImageData = e.target.result; // 🔥 Guardar en variable global
            
            imagePreview.innerHTML = `
                <div class="preview-container">
                    <img src="${currentImageData}" alt="Vista previa del QR" class="image-preview">
                    <div class="preview-actions">
                        <button onclick="scanCurrentImage()" class="scan-btn">
                            🔍 Escanear desde imagen
                        </button>
                    </div>
                </div>
            `;
        };
        reader.readAsDataURL(file);
    });

    // Configurar foto de evidencia
    const exitPhotoInput = document.getElementById('exit-photo');
    exitPhotoInput.addEventListener('change', function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                exitPhotoData = e.target.result;
                console.log("📸 Foto de evidencia guardada");
            };
            reader.readAsDataURL(file);
        }
    });
}

// 🔥 NUEVA FUNCIÓN - Escanear la imagen actual
function scanCurrentImage() {
    if (!currentImageData) {
        showResult("❌ No hay imagen para escanear", "error");
        return;
    }
    
    console.log("🔄 Escaneando desde imagen...");
    showResult("🔍 Procesando imagen...", "info");
    
    if (!html5QrCode) {
        html5QrCode = new Html5Qrcode("qr-reader");
    }
    
    html5QrCode.scanFile(currentImageData, true)
        .then(decodedText => {
            console.log("✅ QR detectado:", decodedText);
            showResult("✅ QR detectado en la imagen", "success");
            processScannedQR(decodedText);
        })
        .catch(err => {
            console.error("❌ Error escaneando imagen:", err);
            
            // Mensajes más específicos
            if (err.message.includes('No QR code found')) {
                showResult("❌ No se encontró código QR en la imagen", "error");
            } else if (err.message.includes('No MultiFormat Readers')) {
                showResult("❌ No se pudo leer el código QR", "error");
            } else {
                showResult("❌ Error al procesar la imagen: " + err.message, "error");
            }
        });
}

// 🔥 FUNCIÓN ORIGINAL MODIFICADA (por si acaso)
function scanImageFromData(imageData) {
    console.log("🔄 Escaneando desde data URL...");
    showResult("🔍 Procesando imagen...", "info");

    if (!html5QrCode) {
        html5QrCode = new Html5Qrcode("qr-reader");
    }
    
    html5QrCode.scanFile(imageData, true)
        .then(decodedText => {
            console.log("✅ QR detectado:", decodedText);
            showResult("✅ QR detectado en la imagen", "success");
            processScannedQR(decodedText);
        })
        .catch(err => {
            console.error("❌ Error escaneando imagen:", err);
            showResult("❌ No se pudo leer el QR de la imagen", "error");
        });
}

// El resto del código se mantiene igual...
function initQRScanner() {
    if (typeof Html5Qrcode === 'undefined') {
        showResult("❌ Error: Librería QR no cargada", "error");
        return;
    }

    console.log("📷 Iniciando escáner...");
    showResult("🔍 Iniciando cámara...", "info");

    html5QrCode = new Html5Qrcode("qr-reader");

    const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
        focusMode: "continuous"
    };

    Html5Qrcode.getCameras()
        .then(cameras => {
            if (cameras && cameras.length > 0) {
                console.log("📸 Cámaras disponibles:", cameras);
                
                let cameraId = cameras[0].id;
                const rearCamera = cameras.find(cam => 
                    cam.label.toLowerCase().includes('back') || 
                    cam.label.toLowerCase().includes('rear') ||
                    cam.label.toLowerCase().includes('environment')
                );
                
                if (rearCamera) {
                    cameraId = rearCamera.id;
                    console.log("✅ Usando cámara trasera:", rearCamera.label);
                }

                return html5QrCode.start(
                    cameraId,
                    config,
                    onScanSuccess,
                    onScanFailure
                );
            } else {
                throw new Error("No se encontraron cámaras");
            }
        })
        .then(() => {
            console.log("✅ Escáner iniciado correctamente");
            showResult("✅ Cámara activa - Enfoca un código QR", "success");
        })
        .catch(err => {
            console.error("❌ Error iniciando escáner:", err);
            
            if (err.message.includes('NotAllowedError')) {
                showResult("❌ Permiso de cámara denegado", "error");
            } else if (err.message.includes('NotFoundError')) {
                showResult("❌ No se encontró cámara disponible", "error");
            } else {
                showResult("❌ Error de cámara: " + err.message, "error");
            }
        });
}

function onScanSuccess(decodedText, decodedResult) {
    console.log("✅ QR escaneado:", decodedText);
    
    // Detener el escáner inmediatamente
    if (html5QrCode) {
        html5QrCode.stop().then(() => {
            console.log("🛑 Escáner detenido");
        }).catch(console.error);
    }
    
    showResult("✅ CÓDIGO DETECTADO - Procesando...", "success");
    
    setTimeout(() => {
        processScannedQR(decodedText);
    }, 1000);
}

function onScanFailure(error) {
    // Error silencioso
    if (error && typeof error === 'string') {
        const silentErrors = [
            'No MultiFormat Readers',
            'NotFoundException', 
            'No QR code found'
        ];
        
        if (!silentErrors.some(silentError => error.includes(silentError))) {
            console.log("⚠️ Error de escaneo:", error);
        }
    }
}

function processScannedQR(decodedText) {
    showResult("🔍 Validando dispositivo...", "info");

    try {
        const qrData = JSON.parse(decodedText);
        console.log("📋 Datos del QR:", qrData);
        
        // Verificar formato
        if (qrData.type !== 'frequent-device' || !qrData.id || !qrData.serial) {
            showResult("❌ QR no válido para dispositivos frecuentes", "error");
            resumeScanner();
            return;
        }

        // Buscar dispositivo
        const device = findDevice(qrData.id, qrData.serial);
        
        if (!device) {
            showResult("❌ Dispositivo no encontrado", "error");
            resumeScanner();
            return;
        }

        if (device.checkoutAt) {
            showResult("❌ Este dispositivo ya tiene salida registrada", "error");
            resumeScanner();
            return;
        }

        // ✅ Éxito
        currentDevice = device;
        showDeviceInfo(device);
        showResult("✅ Dispositivo verificado correctamente", "success");
        
    } catch (error) {
        console.error("❌ Error procesando QR:", error);
        showResult("❌ Error leyendo QR", "error");
        resumeScanner();
    }
}

function showResult(message, type) {
    const resultContainer = document.getElementById("qr-result");
    resultContainer.innerHTML = `
        <div class="result-message ${type}">
            ${message}
        </div>
    `;
}

function findDevice(id, serial) {
    console.log("🔍 Buscando dispositivo:", { id, serial });
    
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        
        if (key.startsWith('frequent-device-')) {
            try {
                const device = JSON.parse(localStorage.getItem(key));
                
                if (device.id === id && device.serial === serial) {
                    console.log("✅ Dispositivo encontrado");
                    return device;
                }
            } catch (error) {
                console.error("❌ Error leyendo dispositivo:", error);
            }
        }
    }
    console.log("❌ Dispositivo no encontrado");
    return null;
}

function showDeviceInfo(device) {
    const deviceInfoSection = document.getElementById('device-info');
    const deviceDetails = document.getElementById('device-details');
    
    deviceDetails.innerHTML = `
        <div class="device-card verified">
            <h3>${device.name}</h3>
            <div class="device-details-grid">
                <div class="detail-item">
                    <strong>Serial:</strong>
                    <span>${device.serial}</span>
                </div>
                <div class="detail-item">
                    <strong>Propietario:</strong>
                    <span>${device.owner.name || device.owner}</span>
                </div>
                <div class="detail-item">
                    <strong>ID:</strong>
                    <span class="device-id">${device.id}</span>
                </div>
                <div class="detail-item">
                    <strong>Entrada registrada:</strong>
                    <span>${new Date(device.checkinAt).toLocaleDateString('es-ES')}</span>
                </div>
            </div>
        </div>
    `;
    
    deviceInfoSection.style.display = 'block';
    deviceInfoSection.scrollIntoView({ behavior: 'smooth' });
    
    document.getElementById('exit-form').addEventListener('submit', handleExitForm);
}

function handleExitForm(event) {
    event.preventDefault();
    
    const authorizedBy = document.getElementById('authorized-by').value.trim();
    const exitReason = document.getElementById('exit-reason').value;
    const observations = document.getElementById('observations').value.trim();
    
    if (!authorizedBy || !exitReason) {
        showMessage("Complete todos los campos obligatorios", "error");
        return;
    }
    
    registerExit(authorizedBy, exitReason, observations);
}

function registerExit(authorizedBy, exitReason, observations) {
    try {
        const exitTimestamp = new Date().toISOString();
        const deviceKey = `frequent-device-${currentDevice.id}`;
        
        // Actualizar dispositivo individual
        const updatedDevice = {
            ...currentDevice,
            checkoutAt: exitTimestamp,
            status: 'checked-out',
            exitData: {
                authorizedBy,
                exitReason,
                observations,
                exitTimestamp: exitTimestamp,
                exitPhoto: exitPhotoData
            }
        };
        
        // 1. Guardar dispositivo actualizado
        localStorage.setItem(deviceKey, JSON.stringify(updatedDevice));
        console.log("✅ Dispositivo actualizado en localStorage");
        
        // 2. Guardar en historial de salidas específico
        saveToExitHistory(updatedDevice);
        
        // 3. ACTUALIZAR EQUIPMENT-HISTORY
        updateEquipmentHistory(updatedDevice);
        
        showMessage(`
            ✅ Salida registrada exitosamente
            Dispositivo: ${currentDevice.name}
            Serial: ${currentDevice.serial}
            Autorizado por: ${authorizedBy}
            Hora: ${new Date().toLocaleString('es-ES')}
        `, "success");
        
        resetInterface();
        
    } catch (error) {
        console.error("❌ Error registrando salida:", error);
        showMessage("❌ Error al registrar la salida", "error");
    }
}

function updateEquipmentHistory(device) {
    try {
        let equipmentHistory = JSON.parse(localStorage.getItem('equipment-history') || '[]');
        console.log("📊 Equipment-history antes de actualizar:", equipmentHistory.length, "dispositivos");
        
        let deviceFound = false;
        
        equipmentHistory = equipmentHistory.map(historyDevice => {
            if (historyDevice.id === device.id) {
                deviceFound = true;
                console.log("✅ Actualizando dispositivo en equipment-history:", device.id);
                
                return {
                    ...historyDevice,
                    checkoutAt: device.checkoutAt,
                    status: 'checked-out',
                    exitData: device.exitData,
                    lastAction: 'SALIDA REGISTRADA',
                    lastActionDate: new Date().toLocaleDateString('es-ES'),
                    lastActionTime: new Date().toLocaleTimeString('es-ES')
                };
            }
            return historyDevice;
        });
        
        if (!deviceFound) {
            console.log("➕ Agregando nuevo dispositivo a equipment-history:", device.id);
            
            const historyDevice = {
                id: device.id,
                name: device.name,
                serial: device.serial,
                owner: device.owner,
                brand: device.brand || "Dispositivo Frecuente",
                model: device.model || device.name,
                type: "Dispositivo Frecuente",
                checkinAt: device.checkinAt,
                checkoutAt: device.checkoutAt,
                status: 'checked-out',
                exitData: device.exitData,
                timestamp: device.timestamp,
                registrationDate: device.registrationDate,
                registrationTime: device.registrationTime,
                lastAction: 'SALIDA REGISTRADA',
                lastActionDate: new Date().toLocaleDateString('es-ES'),
                lastActionTime: new Date().toLocaleTimeString('es-ES')
            };
            
            equipmentHistory.push(historyDevice);
        }
        
        localStorage.setItem('equipment-history', JSON.stringify(equipmentHistory));
        console.log("✅ Equipment-history actualizado:", equipmentHistory.length, "dispositivos");
        
    } catch (error) {
        console.error("❌ Error actualizando equipment-history:", error);
    }
}

function saveToExitHistory(device) {
    try {
        let exitHistory = JSON.parse(localStorage.getItem('frequent-exits-history') || '[]');
        
        const exitRecord = {
            deviceId: device.id,
            deviceName: device.name,
            deviceSerial: device.serial,
            deviceOwner: device.owner.name || device.owner,
            authorizedBy: device.exitData.authorizedBy,
            exitReason: device.exitData.exitReason,
            observations: device.exitData.observations,
            exitTimestamp: device.exitData.exitTimestamp,
            exitDate: new Date().toLocaleDateString('es-ES'),
            exitTime: new Date().toLocaleTimeString('es-ES'),
            exitPhoto: device.exitData.exitPhoto,
            checkinAt: device.checkinAt,
            status: 'SALIDA REGISTRADA'
        };
        
        exitHistory.unshift(exitRecord);
        localStorage.setItem('frequent-exits-history', JSON.stringify(exitHistory));
        
        console.log("✅ Salida guardada en historial específico");
        
    } catch (error) {
        console.error("❌ Error guardando en historial de salidas:", error);
    }
}

// Funciones para pestañas
function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
}

function resumeScanner() {
    setTimeout(() => {
        if (html5QrCode) {
            html5QrCode.resume();
        }
    }, 3000);
}

function resetInterface() {
    document.getElementById('exit-form').reset();
    document.getElementById('device-info').style.display = 'none';
    document.getElementById('qr-result').innerHTML = 'Esperando escaneo de QR...';
    document.getElementById('image-preview').innerHTML = '';
    document.getElementById('qr-image').value = '';
    currentImageData = null;
    exitPhotoData = null;
    currentDevice = null;
    resumeScanner();
}

function cancelExit() {
    showMessage("Salida cancelada", "info");
    resetInterface();
}

function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';
    
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 5000);
}

function goBack() {
    if (html5QrCode) {
        html5QrCode.stop().catch(console.error);
    }
    window.location.href = 'dashboard.html';
}

function testWithSampleQR() {
    console.log("🧪 Probando con QR de ejemplo...");
    
    const testDevice = {
        id: 'test-device-001',
        serial: 'TEST123456',
        name: 'Dispositivo de Prueba',
        owner: { name: 'Usuario Demo' },
        checkinAt: new Date().toISOString(),
        checkoutAt: null,
        status: 'checked-in'
    };
    
    localStorage.setItem('frequent-device-test-device-001', JSON.stringify(testDevice));
    
    const sampleQRData = {
        type: 'frequent-device',
        id: 'test-device-001',
        serial: 'TEST123456'
    };
    
    const sampleQRString = JSON.stringify(sampleQRData);
    
    showResult("🧪 Probando con código de ejemplo...", "info");
    
    setTimeout(() => {
        processScannedQR(sampleQRString);
    }, 1000);
}