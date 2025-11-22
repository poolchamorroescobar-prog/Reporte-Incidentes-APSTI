// ** script.js - Lógica Final con Push Notifications **

// CLAVES DE CONEXIÓN DE SUPABASE
const SUPABASE_URL = 'https://cezmxoncgiicrapujxae.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNlem14b25jZ2lpY3JhcHVqeGFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3NDczMjEsImV4cCI6MjA3OTMyMzMyMX0.asqazKX1gypLh4-a8lRvSW9xNOz7-H_5VhCU-5Ii_jQ';

// Inicialización de Supabase 
const { createClient } = window.supabase;
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY); 

document.addEventListener('DOMContentLoaded', function() {
    
    // 1. Elementos del HTML
    const formulario = document.getElementById('formulario-reporte'); 
    const darkModeToggle = document.getElementById('toggle-dark-mode');
    const exportarBoton = document.getElementById('exportar-excel');
    const pushButton = document.getElementById('activar-push');
    // ... (otras constantes: botonUbicacion, etc.)
    
    // ======================================================
    // C. LÓGICA DE MODO OSCURO (Ya corregida)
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

    // ... (El resto del código de Geolocalización y Envío a Supabase va aquí)
    // Para no repetir el código largo, asumiremos que está copiado correctamente. 
    // Si tienes problemas, podemos revisar solo esa sección.

    // ======================================================
    // E. LÓGICA DE NOTIFICACIONES PUSH (FCM)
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

    // Inicializa Firebase (solo si no está inicializado ya)
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    const messaging = firebase.messaging();

    // --------------------------------------------------------
    // FUNCIÓN PARA SOLICITAR EL TOKEN Y GUARDARLO
    // --------------------------------------------------------
    function getToken() {
        // Pedir permiso al usuario
        messaging.requestPermission().then(function() {
            // Obtener el token del dispositivo
            return messaging.getToken({ vapidKey: VAPID_KEY });
        }).then(function(token) {
            console.log('Token FCM del Dispositivo:', token);
            alert("✅ Notificaciones activadas. Tu token es: " + token);
            
            // Guardar el token en la tabla 'tokens' de Supabase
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

}); // Cierra el DOMContentLoaded