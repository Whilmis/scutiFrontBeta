const fs = require('fs');
const path = require('path');

const enPath = path.join(__dirname, 'locales/en/translation.json');
const esPath = path.join(__dirname, 'locales/es/translation.json');

const enJson = JSON.parse(fs.readFileSync(enPath, 'utf8'));
const esJson = JSON.parse(fs.readFileSync(esPath, 'utf8'));

const newEnKeys = {
    createModal: {
        title: "Create New",
        subtitle: "Select the type of content you would like to add to the community.",
        createCourse: "Create Course",
        createCourseDesc: "Build a structured learning program with modules.",
        createPost: "Create Post",
        createPostDesc: "Share community updates or skill swaps.",
        cancel: "Cancel"
    },
    errorBoundary: {
        title: "Something went wrong",
        subtitle: "An unknown error occurred in this component.",
        reloadPage: "Reload Page"
    },
    locationPicker: {
        searchPlaceholder: "Search for an address (e.g. Times Square, NY)",
        searchPrompt: "Search a location to see it on the map"
    },
    paymentModal: {
        title: "Enroll in {{title}}",
        coins: "Coins",
        transfer: "Transfer",
        card: "Card",
        yourBalance: "Your Balance",
        coursePrice: "Course Price",
        insufficientBalance: "Insufficient balance. Please top up your wallet.",
        bankDetailsTitle: "Bank Details:",
        bankName: "Bank: Scuti Bank",
        account: "Account: 1234-5678-9012-3456",
        ref: "Ref: {{ref}}",
        proofLabel: "Proof of Payment (Image)",
        tapToUpload: "Click to upload image",
        uploadHint: "Upload a screenshot or photo of your transfer receipt.",
        stripeDemo: "Secure credit card payment integration coming soon.",
        processing: "Processing...",
        confirmPayment: "Confirm Payment",
        confirmOrder: "Confirm Order"
    },
    scheduleLessonModal: {
        title: "Schedule Lesson",
        subtitle: "Select a lesson from curriculum to create a session.",
        step1: "1. Select Course",
        step2: "2. Select Lesson from Curriculum",
        createNewLesson: "Create New Lesson for this Course",
        lessonTitle: "Lesson Title",
        preFilled: "Pre-filled",
        agendaNotes: "Agenda & Notes",
        date: "Date",
        time: "Time",
        sessionMode: "Session Mode",
        liveOnline: "Live Online",
        inPerson: "In-Person",
        step3: "3. Session Details",
        meetingLink: "Meeting Link / Location",
        cancel: "Cancel",
        confirm: "Confirm & Schedule"
    }
};

const newEsKeys = {
    createModal: {
        title: "Crear Nuevo",
        subtitle: "Selecciona el tipo de contenido que te gustaría agregar a la comunidad.",
        createCourse: "Crear Curso",
        createCourseDesc: "Construye un programa de aprendizaje estructurado con módulos.",
        createPost: "Crear Publicación",
        createPostDesc: "Comparte actualizaciones de la comunidad o intercambios de habilidades.",
        cancel: "Cancelar"
    },
    errorBoundary: {
        title: "Algo salió mal",
        subtitle: "Ocurrió un error desconocido en este componente.",
        reloadPage: "Recargar Página"
    },
    locationPicker: {
        searchPlaceholder: "Busca una dirección (ej. Puerta del Sol, Madrid)",
        searchPrompt: "Busca una ubicación para verla en el mapa"
    },
    paymentModal: {
        title: "Inscríbete en {{title}}",
        coins: "Monedas",
        transfer: "Transferencia",
        card: "Tarjeta",
        yourBalance: "Tu Saldo",
        coursePrice: "Precio del Curso",
        insufficientBalance: "Saldo insuficiente. Por favor recarga tu billetera.",
        bankDetailsTitle: "Detalles Bancarios:",
        bankName: "Banco: Scuti Bank",
        account: "Cuenta: 1234-5678-9012-3456",
        ref: "Ref: {{ref}}",
        proofLabel: "Comprobante de Pago (Imagen)",
        tapToUpload: "Haz clic para subir imagen",
        uploadHint: "Sube una captura o foto de tu recibo de transferencia.",
        stripeDemo: "Integración segura de pago con tarjeta de crédito próximamente.",
        processing: "Procesando...",
        confirmPayment: "Confirmar Pago",
        confirmOrder: "Confirmar Pedido"
    },
    scheduleLessonModal: {
        title: "Programar Lección",
        subtitle: "Selecciona una lección del currículo para crear una sesión.",
        step1: "1. Seleccionar Curso",
        step2: "2. Seleccionar Lección del Currículo",
        createNewLesson: "Crear Nueva Lección para este Curso",
        lessonTitle: "Título de la Lección",
        preFilled: "Prellenado",
        agendaNotes: "Agenda y Notas",
        date: "Fecha",
        time: "Hora",
        sessionMode: "Modo de Sesión",
        liveOnline: "En Vivo Online",
        inPerson: "Presencial",
        step3: "3. Detalles de la Sesión",
        meetingLink: "Enlace de Reunión / Ubicación",
        cancel: "Cancelar",
        confirm: "Confirmar y Programar"
    }
};

// Merge
Object.assign(enJson, newEnKeys);
Object.assign(esJson, newEsKeys);

fs.writeFileSync(enPath, JSON.stringify(enJson, null, 4), 'utf8');
fs.writeFileSync(esPath, JSON.stringify(esJson, null, 4), 'utf8');
console.log('JSON updated');
