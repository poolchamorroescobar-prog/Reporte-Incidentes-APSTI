// ** alertas-script.js - Lógica de escucha en tiempo real y Alarma **

// CLAVES DIRECTAS
const SUPABASE_URL = 'https://cezmxoncgiicrapujxae.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNlem14b25jZ2lpY3JhcHVqeGFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3NDczMjEsImV4cCI6MjA3OTMyMzMyMX0.asqazKX1gypLh4-a8lRvSW9xNOz7-H_5VhCU-5Ii_jQ';

// Inicializar Supabase
const { createClient } = window.supabase;
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

document.addEventListener('DOMContentLoaded', function() {
    const contenedorAlertas = document.getElementById('alertas-container');
    const sonidoAlarma = document.getElementById('alertaSonora');
    const contenedorActivador = document.getElementById('activador-alerta');
    const botonActivar = document.getElementById('activar-sonido');
    
    let sonidoPermitido = false;

    // 1. FUNCIÓN DE CONTROL DE SONIDO
    function sonarAlarma() {
        if (sonidoPermitido && sonidoAlarma) {
            sonidoAlarma.currentTime = 0; // Reinicia el sonido
            sonidoAlarma.play().catch(e => console.error("Error al reproducir alarma:", e));
        }
    }
    
    // 2. FUNCIÓN DE ACTIVACIÓN POR CLIC DEL USUARIO
    botonActivar.addEventListener('click', () => {
        sonidoPermitido = true;
        sonarAlarma(); // Prueba que la alarma suene al activar
        
        // Ocultamos el botón de activación
        contenedorActivador.style.display = 'none';
        
        alert("¡Alarma activada! Ahora la escucharás cada vez que llegue un reporte.");
    });


    // 3. FUNCIÓN PARA MOSTRAR LA ALERTA EN PANTALLA
    function mostrarAlerta(payload) {
        const nuevoReporte = payload.new;
        
        const fecha = new Date(nuevoReporte.fecha_hora).toLocaleTimeString();
        const tipo = nuevoReporte.tipo_incidente.toUpperCase();
        
        const elementoAlerta = document.createElement('div');
        elementoAlerta.className = 'alerta-item alerta-nueva';
        
        elementoAlerta.innerHTML = `
            <h3>🚨 NUEVO INCIDENTE RECIBIDO: ${tipo} 🚨</h3>
            <p><strong>Hora Aprox.:</strong> ${fecha}</p>
            <p><strong>Ubicación:</strong> ${nuevoReporte.ubicacion_manual}</p>
            <p><strong>Descripción:</strong> ${nuevoReporte.descripcion}</p>
        `;
        
        contenedorAlertas.prepend(elementoAlerta);
        sonarAlarma(); // Llama a la alarma

        setTimeout(() => {
            elementoAlerta.classList.remove('alerta-nueva');
            elementoAlerta.style.backgroundColor = '#f0f0f0';
        }, 5000);
    }


    // 4. LÓGICA DE ESCUCHA EN TIEMPO REAL
    const subscription = supabase
        .channel('public:incidentes')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'incidentes' }, (payload) => {
            console.log('Alerta recibida en tiempo real:', payload);
            mostrarAlerta(payload); 
        })
        .subscribe();
        
    console.log("Monitor de alertas activo. Escuchando tabla 'incidentes'.");

});