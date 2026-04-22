const fs = require('fs');
const path = require('path');

const enPath = path.join(__dirname, 'locales/en/translation.json');
const esPath = path.join(__dirname, 'locales/es/translation.json');

const enJson = JSON.parse(fs.readFileSync(enPath, 'utf8'));
const esJson = JSON.parse(fs.readFileSync(esPath, 'utf8'));

Object.assign(enJson.swapModal, {
    selectCourse: "Select Course to Offer",
    messageLabel: "Message (Optional)",
    messagePlaceholder: "Hi! I'd love to exchange my course for yours...",
    sendRequest: "Send Request",
    sending: "Sending...",
    errorLoad: "Failed to load your courses. Make sure you have created at least one course.",
    errorSelect: "Please select a course to offer.",
    errorDuplicate: "Failed to send swap request. You might have already sent one.",
    needCreate: "You need to create a course first to offer a swap."
});

Object.assign(esJson.swapModal, {
    selectCourse: "Seleccionar Curso para Ofrecer",
    messageLabel: "Mensaje (Opcional)",
    messagePlaceholder: "¡Hola! Me encantaría intercambiar mi curso por el tuyo...",
    sendRequest: "Enviar Solicitud",
    sending: "Enviando...",
    errorLoad: "Error al cargar tus cursos. Asegúrate de haber creado al menos un curso.",
    errorSelect: "Por favor selecciona un curso para ofrecer.",
    errorDuplicate: "Error al enviar la solicitud. Es posible que ya hayas enviado una.",
    needCreate: "Necesitas crear un curso primero para ofrecer un intercambio."
});

fs.writeFileSync(enPath, JSON.stringify(enJson, null, 4), 'utf8');
fs.writeFileSync(esPath, JSON.stringify(esJson, null, 4), 'utf8');
