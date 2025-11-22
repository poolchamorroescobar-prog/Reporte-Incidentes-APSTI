// ** firebase-messaging-sw.js (Service Worker) **
// Este código se ejecuta en el fondo del celular para recibir la notificación.

// Importa y usa las librerías de Firebase
importScripts('https://www.gstatic.com/firebasejs/8.10.0/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/8.10.0/firebase-messaging.js');

// Configuración de tu proyecto Firebase (Tus claves)
const firebaseConfig = {
    apiKey: "AIzaSyDqObKp-GmkpR0wP4yBIMQTuDujoz0r2SM",
    messagingSenderId: "366687195390"
};

// Inicializa la app de Firebase en el Service Worker
firebase.initializeApp(firebaseConfig);

// Inicializa Firebase Messaging
const messaging = firebase.messaging();

// Maneja los mensajes en segundo plano (cuando la app está cerrada)
messaging.onBackgroundMessage(function(payload) {
    console.log('[firebase-messaging-sw.js] Mensaje de fondo recibido: ', payload);

    const notificationTitle = payload.notification.title;
    const notificationOptions = {
        body: payload.notification.body,
        icon: '/favicon.ico' 
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});