const fs = require('fs');
const path = require('path');

const enPath = path.join(__dirname, 'locales/en/translation.json');
const esPath = path.join(__dirname, 'locales/es/translation.json');

const enJson = JSON.parse(fs.readFileSync(enPath, 'utf8'));
const esJson = JSON.parse(fs.readFileSync(esPath, 'utf8'));

const newEnKeys = {
    shareCourseModal: {
        title: "Share a Course",
        subtitle: "Select one of your courses to share in the chat.",
        loading: "Loading your courses...",
        noCourses: "You don't have any published courses.",
        createCourseMsg: "Create a course to share it with your students.",
        createCourseBtn: "Create Course",
        cancel: "Cancel"
    },
    swapModal: {
        title: "Propose Swap",
        subtitle1: "You are requesting to swap for:",
        subtitle2: "Select one of your own courses to offer in exchange.",
        loading: "Loading your courses...",
        noCourses: "You don't have any published courses to offer.",
        createToSwap: "Create a course first to participate in swaps.",
        createCourseBtn: "Create Course",
        offering: "Offering",
        cancel: "Cancel",
        confirmSwap: "Confirm Swap Proposal"
    },
    coursesPage: {
        title: "My Courses",
        subtitle: "Manage your professional learning and teaching tracks",
        tabTaking: "Taking",
        tabTeaching: "Teaching",
        completed: "Completed"
    },
    createPostPage: {
        title: "Community",
        createPost: "Create Post",
        createNewPost: "Create New Post",
        whatKind: "What kind of post?",
        typeText: "Text & Image",
        typeVideo: "Video Update",
        postContent: "Post Content",
        writePlaceholder: "Write something to the community...",
        mediaLabel: "Add Media (Optional)",
        uploadHint: "Click to upload image or video",
        videoLink: "Or paste YouTube/Vimeo link",
        cancel: "Cancel",
        postBtn: "Post"
    },
    lessonEditorPage: {
        errorId: "Section ID missing.",
        loading: "Loading Lesson...",
        saveChanges: "Save Changes",
        titleLabel: "Lesson Title",
        summaryLabel: "Summary",
        summaryPlaceholder: "Brief details about what will be covered...",
        contentLabel: "Content (Markdown)",
        writeContentPlaceholder: "Write the lesson text here...",
        videoLabel: "Video / Media URL (Optional)",
        videoPlaceholder: "https://youtube.com/..."
    }
};

const newEsKeys = {
    shareCourseModal: {
        title: "Compartir un Curso",
        subtitle: "Selecciona uno de tus cursos para compartir en el chat.",
        loading: "Cargando tus cursos...",
        noCourses: "No tienes ningún curso publicado.",
        createCourseMsg: "Crea un curso para compartirlo con tus estudiantes.",
        createCourseBtn: "Crear Curso",
        cancel: "Cancelar"
    },
    swapModal: {
        title: "Proponer Intercambio",
        subtitle1: "Estás solicitando intercambiar por:",
        subtitle2: "Selecciona uno de tus propios cursos para ofrecer a cambio.",
        loading: "Cargando tus cursos...",
        noCourses: "No tienes cursos publicados para ofrecer.",
        createToSwap: "Crea un curso primero para participar en intercambios.",
        createCourseBtn: "Crear Curso",
        offering: "Ofreciendo",
        cancel: "Cancelar",
        confirmSwap: "Confirmar Propuesta de Intercambio"
    },
    coursesPage: {
        title: "Mis Cursos",
        subtitle: "Gestiona tus rutas de aprendizaje y enseñanza profesional",
        tabTaking: "Tomando",
        tabTeaching: "Enseñando",
        completed: "Completado"
    },
    createPostPage: {
        title: "Comunidad",
        createPost: "Crear Publicación",
        createNewPost: "Crear Nueva Publicación",
        whatKind: "¿Qué tipo de publicación?",
        typeText: "Texto e Imagen",
        typeVideo: "Actualización en Video",
        postContent: "Contenido de la Publicación",
        writePlaceholder: "Escribe algo a la comunidad...",
        mediaLabel: "Agregar Multimedia (Opcional)",
        uploadHint: "Haz clic para subir imagen o video",
        videoLink: "O pega un enlace de YouTube/Vimeo",
        cancel: "Cancelar",
        postBtn: "Publicar"
    },
    lessonEditorPage: {
        errorId: "Falta el ID de la sección.",
        loading: "Cargando Lección...",
        saveChanges: "Guardar Cambios",
        titleLabel: "Título de la Lección",
        summaryLabel: "Resumen",
        summaryPlaceholder: "Detalles breves sobre lo que se cubrirá...",
        contentLabel: "Contenido (Markdown)",
        writeContentPlaceholder: "Escribe el texto de la lección aquí...",
        videoLabel: "URL de Video / Multimedia (Opcional)",
        videoPlaceholder: "https://youtube.com/..."
    }
};

// Merge
Object.assign(enJson, newEnKeys);
Object.assign(esJson, newEsKeys);

fs.writeFileSync(enPath, JSON.stringify(enJson, null, 4), 'utf8');
fs.writeFileSync(esPath, JSON.stringify(esJson, null, 4), 'utf8');
console.log('JSON updated for batch 2');
