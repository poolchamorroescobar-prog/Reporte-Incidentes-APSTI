// ** script.js - Lógica Final con Push Notifications y Corrección de Ruta **

// CLAVES DE CONEXIÓN DE SUPABASE
const SUPABASE_URL = 'https://cezmxoncgiicrapujxae.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNlem14b25jZ2lpY3JhcHVqeGFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3NDczMjEsImV4cCI6MjA3OTMyMzMyMX0.asqazKX1gypLh4-a8lRvSW9xNOz7-H_5VhCU-5Ii_jQ';

// Inicialización de Supabase 
const { createClient } = window.supabase;
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY); 

document.addEventListener('DOMContentLoaded', function() {
    
    // 1. Elementos del HTML
    const botonUbicacion = document.getElementById('obtenerUbicacion');
    const campoLatitud = document.getElementById('latitud');
    const campoLongitud = document.getElementById('longitud');
    const mensajeUbicacion = document.getElementById('mensaje_ubicacion');
    const campoUbicacionManual = document.getElementById('ubicacion_manual');
    const sonidoAlarma = document.getElementById('sonidoAlarma');
    const formulario = document.getElementById('formulario-reporte'); 
    const botonEnviar = document.getElementById('submit-button'); 
    const darkModeToggle = document.getElementById('toggle-dark-mode');
    const exportarBoton = document.getElementById('exportar-excel');
    const pushButton = document.getElementById('activar-push');

    // ** CORRECCIÓN CRÍTICA DE RUTA PARA EL SERVICE WORKER **
    // Esto asegura que el navegador encuentre el archivo de notificación en la subcarpeta de GitHub.
    if (navigator.serviceWorker) {
        navigator.serviceWorker.register('/Reporte-Incidentes-APSTI/firebase-messaging-sw.js')
            .then(registration => {
                console.log('Service Worker de Notificaciones registrado con éxito:', registration);
            })
            .catch(error => {
                console.error('Fallo el registro del Service Worker:', error);
            });
    }

    // Reproducir la alarma al cargar
    if (sonidoAlarma) {
        sonidoAlarma.volume = 0.3; 
        sonidoAlarma.play().catch(e => console.log("Alarma bloqueada al inicio:", e));
    }
    
    // ======================================================
    // C. LÓGICA DE MODO OSCURO
    // ======================================================
    
    // Cargar la preferencia guardada
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
        darkModeToggle.textContent = '☀️';
    }

    darkModeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        
        if (document.body.classList.contains('dark-mode')) {
            localStorage.setItem('theme', 'dark');
            darkModeToggle.textContent = '☀️';
        } else {
            localStorage.setItem('theme', 'light');
            darkModeToggle.textContent = '🌙';
        }
    });

    // ======================================================
    // A. LÓGICA DE GEOLOCALIZACIÓN Y GEOCODIFICACIÓN
    // ======================================================
    
    botonUbicacion.addEventListener('click', () => {
        if (navigator.geolocation) {
            mensajeUbicacion.textContent = "Buscando ubicación y convirtiendo a dirección...";
            campoUbicacionManual.value = ""; 
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;
                    campoLatitud.value = lat;
                    campoLongitud.value = lon;
                    obtenerDireccion(lat, lon);
                },
                (error) => {
                    mensajeUbicacion.textContent = "❌ Error: No se pudo obtener la ubicación. Por favor, escriba la dirección.";
                },
                { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
            );
        } else {
            mensajeUbicacion.textContent = "Tu navegador no soporta la función de Geolocalización.";
        }
    });

    function obtenerDireccion(lat, lon) {
        const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`;
        fetch(url)
            .then(response => response.json()) 
            .then(data => {
                if (data.display_name) {
                    const direccionCompleta = data.display_name;
                    campoUbicacionManual.value = direccionCompleta;
                    mensajeUbicacion.textContent = `✅ Dirección capturada.`;
                    botonUbicacion.disabled = true;
                    botonUbicacion.textContent = "Dirección Capturada";
                } else {
                    mensajeUbicacion.textContent = "⚠️ Coordenadas obtenidas, pero la dirección es desconocida.";
                }
            })
            .catch(error => {
                mensajeUbicacion.textContent = "❌ Error al conectar con el servicio de direcciones.";
            });
    }

    // ======================================================
    // B. LÓGICA DE ENVÍO DEL FORMULARIO A SUPABASE
    // ======================================================
    
    formulario.addEventListener('submit', async (e) => {
        e.preventDefault(); 
        
        const dataReporte = {
            tipo_incidente: formulario.querySelector('#tipo_incidente').value,
            fecha_hora: formulario.querySelector('#fecha_hora').value,
            ubicacion_manual: formulario.querySelector('#ubicacion_manual').value,
            latitud: formulario.querySelector('#latitud').value,
            longitud: formulario.querySelector('#longitud').value,
            descripcion: formulario.querySelector('#descripcion').value,
            timestamp_envio: new Date().toISOString()
        };

        try {
            botonEnviar.textContent = 'Enviando...'; 
            
            const { error } = await supabase
                .from('incidentes')
                .insert([dataReporte]);
            
            if (error) {
                throw error; 
            }
            
            alert("✅ Reporte enviado con éxito. ¡Gracias!");
            formulario.reset(); 
            botonUbicacion.disabled = false;
            botonUbicacion.textContent = '📍 Obtener mi Dirección Actual';

        } catch (error) {
            alert("❌ Error al enviar el reporte. Por favor, revisa la consola para ver el detalle.");
            console.error("Error al añadir documento: ", error);
        } finally {
            botonEnviar.textContent = 'Enviar Reporte de Alerta';
        }
    });
    
    // ======================================================
    // D. LÓGICA DE EXPORTACIÓN A EXCEL (CSV)
    // ======================================================

    exportarBoton.addEventListener('click', async () => {
        exportarBoton.textContent = 'Descargando...';
        
        try {
            const { data, error } = await supabase
                .from('incidentes')
                .select('*') 
                .order('timestamp_envio', { ascending: false }); 
            
            if (error) throw error;

            if (data.length === 0) {
                alert("No hay datos para exportar.");
                return;
            }

            const headers = Object.keys(data[0]);
            
            // Convertir a formato CSV
            const csv = [
                headers.join(';'),
                ...data.map(row => headers.map(fieldName => {
                    return JSON.stringify(row[fieldName]).replace(/"/g, "").replace(/\n/g, "\\n");
                }).join(';'))
            ].join('\n');

            // Crear el archivo para descargar
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.setAttribute('href', url);
            a.setAttribute('download', `Reportes_Incidentes_${new Date().toISOString().slice(0, 10)}.csv`);
            a.click();
            
            alert(`✅ Exportación completada. Se descargaron ${data.length} registros.`);

        } catch (error) {
            alert("❌ Error al exportar: " + error.message);
            console.error(error);
        } finally {
            exportarBoton.textContent = '⬇️ Exportar Todos los Reportes a Excel (CSV)';
        }
    });

    // ======================================================
    // E. LÓGICA DE NOTIFICACIONES PUSH (FCM) - OBTENER TOKEN
    // ======================================================
    
    // Configuración de Firebase (Tus claves)
    const firebaseConfig = {
        apiKey: "AIzaSyDqObKp-GmkpR0wP4yBIMQTuDujoz0r2SM", 
        authDomain: "alertasapsti-web.firebaseapp.com",
        projectId: "alertasapsti-web",
        storageBucket: "alertasapsti-web.firebasestorage.app",
        messagingSenderId: "366687195390",
        appId: "1:366687195390:web:0e74bfbbf95b6a838655af"
    };
    const VAPID_KEY = "BPJSlmf0nojBqmaC7EGnGdKZ8qOmxK1ZyRv5lrM7aMVAKafy_gpqLnvpb3UwYx90nV8UkMGo8N0itd6Lynw8xkw"; 

    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    const messaging = firebase.messaging();

    function getToken() {
        messaging.requestPermission().then(function() {
            return messaging.getToken({ vapidKey: VAPID_KEY });
        }).then(function(token) {
            console.log('Token FCM del Dispositivo:', token);
            alert("✅ Notificaciones activadas. Tu token es: " + token);
            
            supabase.from('tokens').insert([{ user_token: token }]).then(({ error }) => {
                if (error) console.error("Error guardando token en Supabase:", error);
            });


        }).catch(function(error) {
            console.error('Error al obtener el token de notificación:', error);
            alert("❌ Error de Notificación: Debes permitir las notificaciones.");
        });
    }

    // ASIGNAR LA FUNCIÓN AL NUEVO BOTÓN
    if (pushButton) {
        pushButton.addEventListener('click', getToken);
    }

}); // Cierre del DOMContentLoaded
