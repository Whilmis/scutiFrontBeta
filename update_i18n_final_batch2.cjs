const fs = require('fs');
const path = require('path');

const enPath = path.join(__dirname, 'locales/en/translation.json');
const esPath = path.join(__dirname, 'locales/es/translation.json');

const enJson = JSON.parse(fs.readFileSync(enPath, 'utf8'));
const esJson = JSON.parse(fs.readFileSync(esPath, 'utf8'));

Object.assign(enJson.coursesPage, {
    progress: "Progress",
    resumeLearning: "Resume Learning",
    createNewCourse: "Create New Course",
    designCurriculum: "Design your curriculum and start teaching."
});

Object.assign(esJson.coursesPage, {
    progress: "Progreso",
    resumeLearning: "Continuar Aprendiendo",
    createNewCourse: "Crear Nuevo Curso",
    designCurriculum: "Diseña tu currículo y comienza a enseñar."
});

Object.assign(enJson.createPostPage, {
    communityNav: "Community",
    createPostNav: "Create Post",
    title: "Create New Post",
    whatKind: "What kind of post?",
    generalUpdate: "General Update",
    generalDesc: "Share news, media, or promotes a course",
    swapRequest: "Swap Request",
    swapDesc: "Offer skills for knowledge exchange",
    describeSwap: "Describe your Swap Offer",
    swapPlaceholder: "e.g., Looking for Graphic Design mentorship in exchange for Python Coding lessons!",
    contentLabel: "Content",
    contentPlaceholder: "Tell the community what's on your mind...",
    mediaLabel: "Media (Image/Video)",
    uploadHint: "Click to upload file",
    videoAttached: "Selected: {{name}} (Video)",
    dragDrop: "Drag & drop video (MP4/MOV)",
    currentVideo: "Current Video Uploaded",
    uploadReplace: "Upload new to replace",
    changeVideo: "Change Video",
    browseFiles: "Browse Files",
    autoLinked: "Auto-Linked Course",
    postWillLink: "Post will link to your selected course",
    externalLink: "External Link",
    externalPlaceholder: "https://medium.com/...",
    promoteCourse: "Promote a Course (Optional)",
    loadingCourses: "Loading courses...",
    selectSwap: "Select a course available for swap...",
    selectFeature: "Select a course to feature...",
    selectDesc: "Select one of your courses to attach it to this post.",
    cancel: "Cancel",
    publishing: "Publishing...",
    publishPost: "Publish Post"
});

Object.assign(esJson.createPostPage, {
    communityNav: "Comunidad",
    createPostNav: "Crear Publicación",
    title: "Crear Nueva Publicación",
    whatKind: "¿Qué tipo de publicación?",
    generalUpdate: "Actualización General",
    generalDesc: "Comparte noticias, multimedia o promueve un curso",
    swapRequest: "Solicitud de Intercambio",
    swapDesc: "Ofrece habilidades para intercambio de conocimientos",
    describeSwap: "Describe tu Oferta de Intercambio",
    swapPlaceholder: "ej., ¡Busco mentoría en Diseño Gráfico a cambio de lecciones de Python!",
    contentLabel: "Contenido",
    contentPlaceholder: "Dile a la comunidad qué tienes en mente...",
    mediaLabel: "Multimedia (Imagen/Video)",
    uploadHint: "Haz clic para subir archivo",
    videoAttached: "Seleccionado: {{name}} (Video)",
    dragDrop: "Arrastra y suelta un video (MP4/MOV)",
    currentVideo: "Video Actual Subido",
    uploadReplace: "Sube uno nuevo para reemplazar",
    changeVideo: "Cambiar Video",
    browseFiles: "Buscar Archivos",
    autoLinked: "Curso Autoenlazado",
    postWillLink: "La publicación se enlazará a tu curso seleccionado",
    externalLink: "Enlace Externo",
    externalPlaceholder: "https://medium.com/...",
    promoteCourse: "Promocionar un Curso (Opcional)",
    loadingCourses: "Cargando cursos...",
    selectSwap: "Selecciona un curso disponible para intercambio...",
    selectFeature: "Selecciona un curso para destacar...",
    selectDesc: "Selecciona uno de tus cursos para adjuntarlo a esta publicación.",
    cancel: "Cancelar",
    publishing: "Publicando...",
    publishPost: "Publicar"
});

enJson.lessonEditorPage = {
    missingId: "Section ID missing.",
    loadingLesson: "Loading Lesson...",
    cancel: "Cancel",
    saving: "Saving...",
    saveLesson: "Save Lesson",
    lessonTitle: "Lesson Title",
    titlePlaceholder: "Enter Lesson Title",
    lessonType: "Lesson Type",
    typeVideo: "Video",
    typeLive: "Live Stream",
    typeInPerson: "In Person",
    typeArticle: "Article/Text",
    lessonVideoHeading: "Lesson Video",
    selectedVideo: "Selected: {{name}}",
    currentVideo: "Current Video Uploaded",
    dragDropVideo: "Drag & drop video (MP4/MOV)",
    uploadReplace: "Upload new to replace",
    changeVideo: "Change Video",
    browseFiles: "Browse Files",
    scheduleLocation: "Schedule & Location",
    date: "Date",
    startTime: "Start Time",
    duration: "Duration (Minutes)",
    durationExample: "e.g. 60",
    meetingUrl: "Meeting URL",
    meetingUrlExample: "e.g. https://meet.google.com/...",
    locationAddress: "Location Address",
    summaryLabel: "Summary / Description",
    summaryPlaceholder: "Brief details about what will be covered...",
    resources: "Resources",
    readyUpload: "Ready to upload",
    addMaterial: "Add Material"
};

esJson.lessonEditorPage = {
    missingId: "Falta el ID de la sección.",
    loadingLesson: "Cargando Lección...",
    cancel: "Cancelar",
    saving: "Guardando...",
    saveLesson: "Guardar Lección",
    lessonTitle: "Título de la Lección",
    titlePlaceholder: "Escribe el Título de la Lección",
    lessonType: "Tipo de Lección",
    typeVideo: "Video",
    typeLive: "Transmisión en Vivo",
    typeInPerson: "Presencial",
    typeArticle: "Artículo/Texto",
    lessonVideoHeading: "Video de la Lección",
    selectedVideo: "Seleccionado: {{name}}",
    currentVideo: "Video Actual Subido",
    dragDropVideo: "Arrastra y suelta un video (MP4/MOV)",
    uploadReplace: "Sube uno nuevo para reemplazar",
    changeVideo: "Cambiar Video",
    browseFiles: "Buscar Archivos",
    scheduleLocation: "Horario y Ubicación",
    date: "Fecha",
    startTime: "Hora de Inicio",
    duration: "Duración (Minutos)",
    durationExample: "ej. 60",
    meetingUrl: "URL de la Reunión",
    meetingUrlExample: "ej. https://meet.google.com/...",
    locationAddress: "Dirección",
    summaryLabel: "Resumen / Descripción",
    summaryPlaceholder: "Detalles breves sobre lo que se cubrirá...",
    resources: "Recursos",
    readyUpload: "Listo para subir",
    addMaterial: "Agregar Material"
};

fs.writeFileSync(enPath, JSON.stringify(enJson, null, 4), 'utf8');
fs.writeFileSync(esPath, JSON.stringify(esJson, null, 4), 'utf8');
