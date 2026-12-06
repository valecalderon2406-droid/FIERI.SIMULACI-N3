// --- 0. CONFIGURACIÓN DE SEGURIDAD, FIREBASE Y CORREO ---
const ADMIN_PASSWORD = 'elemental2026'; // Contraseña para acceder al panel admin

// CREDENCIALES DE FIREBASE FIRESTORE (fieri-gym)
const FIREBASE_CONFIG = {
    apiKey: "AIzaSyAIdtZvFDNqg-Yz-DRZ6EWN1F-B0FWi44Q",
    authDomain: "fieri-gym.firebaseapp.com",
    projectId: "fieri-gym",
    storageBucket: "fieri-gym.firebasestorage.app",
    messagingSenderId: "1004202310720",
    appId: "1:1004202310720:web:903c7495fdd1d4093c73a5"
};

const EMAILJS_CONFIG = {
    serviceId: 'service_aj2e882',              
    templateId: 'template_7nvkang',              
    reminderTemplateId: 'template_u31re15', 
    publicKey: 'D8_giFAbonlzzBlho'                 
};

// Inicialización segura de Firebase Firestore
let db = null;
try {
    if (typeof firebase !== 'undefined' && FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== "TU_API_KEY") {
        if (!firebase.apps.length) {
            firebase.initializeApp(FIREBASE_CONFIG);
        }
        db = firebase.firestore();
    }
} catch (firebaseInitErr) {
    console.error('Error inicializando Firebase:', firebaseInitErr);
}

// --- 1. DATOS INICIALES DEL STAFF Y MEMBRESÍAS OFICIALES ---
const INITIAL_STAFF = {
    steph: {
        id: 'steph',
        name: 'Steph Jiménez',
        role: 'Nutrición & Bienestar Integral',
        badge: 'Nutricionista',
        password: 'steph2026',
        bio: 'Especialista en nutrición deportiva y hábitos sostenibles. Diseña planes alimenticios personalizados para potenciar tu rendimiento y recuperación.',
        certifications: 'Lic. Nutrición Humana • Antropometría ISAK',
        initials: 'SJ',
        accentBg: 'bg-lime text-charcoal'
    },
    carlos: {
        id: 'carlos',
        name: 'Carlos Méndez',
        role: 'Entrenamiento Funcional & HIIT',
        badge: 'Head Coach',
        password: 'carlos2026',
        bio: 'Entrenador certificado en movimiento funcional y acondicionamiento metabólico. Enfocado en mejorar agilidad, resistencia y postura.',
        certifications: 'NSCA-CPT • Especialista en Movimiento Funcional',
        initials: 'CM',
        accentBg: 'bg-forest text-cream'
    },
    sofia: {
        id: 'sofia',
        name: 'Sofía Vargas',
        role: 'Fuerza, Kettlebell & Movilidad',
        badge: 'Coach Fuerza',
        password: 'sofia2026',
        bio: 'Experta en entrenamiento con pesas rusas (kettlebells), fuerza estructural y prevención de lesiones mediante movilidad articular.',
        certifications: 'StrongFirst SFG1 • Movilidad Funcional',
        initials: 'SV',
        accentBg: 'bg-olive-mid text-cream'
    }
};

const INITIAL_PLANS = [
    // ENTRENAMIENTO GRUPAL
    {
        id: 'plan_grupal_essential',
        category: 'Entrenamiento Grupal',
        name: 'FIERI ESSENTIAL',
        features: [
            '8 clases al mes',
            'Acompañamiento nutricional general.',
            'Programa de beneficios.'
        ],
        priceNormal: '₡27.000',
        priceNutrition: '₡52.000',
        featured: false,
        badgeText: ''
    },
    {
        id: 'plan_grupal_balance',
        category: 'Entrenamiento Grupal',
        name: 'FIERI BALANCE',
        features: [
            '12 clases al mes',
            'Acompañamiento nutricional general.',
            'Programa de beneficios.'
        ],
        priceNormal: '₡30.000',
        priceNutrition: '₡55.000',
        featured: true,
        badgeText: 'Más Elegido'
    },
    {
        id: 'plan_grupal_power',
        category: 'Entrenamiento Grupal',
        name: 'FIERI POWER',
        features: [
            '16 clases al mes',
            'Acompañamiento nutricional general.',
            'Programa de beneficios.'
        ],
        priceNormal: '₡34.000',
        priceNutrition: '₡59.000',
        featured: false,
        badgeText: ''
    },
    // ENTRENAMIENTO PERSONAL
    {
        id: 'plan_personal_one',
        category: 'Entrenamiento Personal',
        name: 'FIERI ONE',
        features: [
            '4 clases al mes',
            'Acompañamiento nutricional general.'
        ],
        priceNormal: '₡17.000',
        priceNutrition: '₡42.000',
        featured: false,
        badgeText: ''
    },
    {
        id: 'plan_personal_plus',
        category: 'Entrenamiento Personal',
        name: 'FIERI PLUS',
        features: [
            '8 clases al mes',
            'Acompañamiento nutricional general.'
        ],
        priceNormal: '₡34.000',
        priceNutrition: '₡59.000',
        featured: true,
        badgeText: 'Recomendado'
    },
    {
        id: 'plan_personal_max',
        category: 'Entrenamiento Personal',
        name: 'FIERI MAX',
        features: [
            '12 clases al mes',
            'Acompañamiento nutricional general.'
        ],
        priceNormal: '₡51.000',
        priceNutrition: '₡76.000',
        featured: false,
        badgeText: ''
    }
];

// --- 2. CLASES FIJAS SEMANALES (PLANTILLA RECURRENTE LUNES A SÁBADO) ---
const INITIAL_CLASSES = [
    { id: 'c1', day: 'Lunes', time: '06:00 AM', duration: '55 min', title: 'FIERI Funcional Full Body', category: 'Entrenamiento Funcional', trainerId: 'carlos', capacity: 15, baseBooked: 7 },
    { id: 'c2', day: 'Lunes', time: '09:00 AM', duration: '50 min', title: 'Kettlebell & Fuerza Base', category: 'Fuerza & Kettlebell', trainerId: 'sofia', capacity: 12, baseBooked: 5 },
    { id: 'c3', day: 'Lunes', time: '05:30 PM', duration: '45 min', title: 'Taller: Nutrición Pre & Post Entreno', category: 'Consulta & Taller de Nutrición', trainerId: 'steph', capacity: 15, baseBooked: 6 },
    { id: 'c4', day: 'Lunes', time: '07:00 PM', duration: '50 min', title: 'HIIT Metabólico Quemagrasa', category: 'HIIT Metabólico', trainerId: 'carlos', capacity: 15, baseBooked: 9 },
    { id: 'c5', day: 'Martes', time: '07:00 AM', duration: '55 min', title: 'Fuerza & Potencia Kettlebell', category: 'Fuerza & Kettlebell', trainerId: 'sofia', capacity: 12, baseBooked: 5 },
    { id: 'c6', day: 'Martes', time: '10:00 AM', duration: '45 min', title: 'Movilidad Articular & Core', category: 'Movilidad & Core', trainerId: 'sofia', capacity: 15, baseBooked: 4 },
    { id: 'c7', day: 'Martes', time: '06:00 PM', duration: '55 min', title: 'Circuito Funcional Atlético', category: 'Entrenamiento Funcional', trainerId: 'carlos', capacity: 15, baseBooked: 8 },
    { id: 'c8', day: 'Miércoles', time: '06:00 AM', duration: '50 min', title: 'HIIT Metabólico & Resistencia', category: 'HIIT Metabólico', trainerId: 'carlos', capacity: 15, baseBooked: 7 },
    { id: 'c9', day: 'Miércoles', time: '04:30 PM', duration: '45 min', title: 'Evaluación Corporal & Macros', category: 'Consulta & Taller de Nutrición', trainerId: 'steph', capacity: 10, baseBooked: 4 },
    { id: 'c10', day: 'Miércoles', time: '06:30 PM', duration: '55 min', title: 'Kettlebell Flow & Estabilidad', category: 'Fuerza & Kettlebell', trainerId: 'sofia', capacity: 12, baseBooked: 6 },
    { id: 'c11', day: 'Jueves', time: '07:00 AM', duration: '55 min', title: 'Entrenamiento Funcional Core', category: 'Entrenamiento Funcional', trainerId: 'carlos', capacity: 15, baseBooked: 6 },
    { id: 'c12', day: 'Jueves', time: '05:30 PM', duration: '45 min', title: 'Movilidad Profunda & Postura', category: 'Movilidad & Core', trainerId: 'sofia', capacity: 15, baseBooked: 4 },
    { id: 'c13', day: 'Jueves', time: '07:00 PM', duration: '50 min', title: 'HIIT FIERI Team', category: 'HIIT Metabólico', trainerId: 'carlos', capacity: 15, baseBooked: 9 },
    { id: 'c14', day: 'Viernes', time: '06:00 AM', duration: '55 min', title: 'Fuerza Total & Kettlebell', category: 'Fuerza & Kettlebell', trainerId: 'sofia', capacity: 12, baseBooked: 7 },
    { id: 'c15', day: 'Viernes', time: '11:00 AM', duration: '50 min', title: 'Meal Prep & Hábitos Saludables', category: 'Consulta & Taller de Nutrición', trainerId: 'steph', capacity: 15, baseBooked: 5 },
    { id: 'c16', day: 'Viernes', time: '05:30 PM', duration: '55 min', title: 'Funcional Viernes de Energía', category: 'Entrenamiento Funcional', trainerId: 'carlos', capacity: 15, baseBooked: 8 },
    { id: 'c17', day: 'Sábado', time: '08:30 AM', duration: '60 min', title: 'Sábado FIERI: Fuerza + Cardio', category: 'Entrenamiento Funcional', trainerId: 'carlos', capacity: 15, baseBooked: 8 },
    { id: 'c18', day: 'Sábado', time: '10:00 AM', duration: '50 min', title: 'Movilidad, Core & Desayuno Saludable', category: 'Consulta & Taller de Nutrición', trainerId: 'steph', capacity: 15, baseBooked: 6 }
];

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MONTHS_SHORT = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const MONTHS_FULL = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const CATEGORIES = ['Todas', 'Entrenamiento Funcional', 'Fuerza & Kettlebell', 'HIIT Metabólico', 'Consulta & Taller de Nutrición', 'Movilidad & Core'];

// --- 3. UTILIDADES DE VERIFICACIÓN DE CORREO REAL Y RECORDATORIOS ---
const DISPOSABLE_DOMAINS = new Set([
    'tempmail.com', 'temp-mail.org', '10minutemail.com', 'guerrillamail.com',
    'mailinator.com', 'yopmail.com', 'throwawaymail.com', 'fakeinbox.com',
    'trashmail.com', 'getnada.com', 'mohmal.com', 'dispostable.com', 'maildrop.cc'
]);

const COMMON_DOMAIN_TYPOS = {
    'gmail.con': 'gmail.com',
    'gmai.com': 'gmail.com',
    'gmial.com': 'gmail.com',
    'gmal.com': 'gmail.com',
    'hotmal.com': 'hotmail.com',
    'hotmail.con': 'hotmail.com',
    'outlok.com': 'outlook.com',
    'outlook.con': 'outlook.com',
    'yaho.com': 'yahoo.com',
    'yahoo.con': 'yahoo.com',
    'iclod.com': 'icloud.com'
};

async function verifyEmailDomainExists(email) {
    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;

    if (!emailRegex.test(cleanEmail)) {
        return { valid: false, reason: 'El formato del correo no es válido (ej. nombre@dominio.com).' };
    }

    const [localPart, domain] = cleanEmail.split('@');

    if (!localPart || localPart.length < 2) {
        return { valid: false, reason: 'El nombre de usuario del correo es demasiado corto.' };
    }

    if (COMMON_DOMAIN_TYPOS[domain]) {
        return {
            valid: false,
            reason: `¿Quisiste decir "${localPart}@${COMMON_DOMAIN_TYPOS[domain]}"? Verificá el dominio de tu correo.`
        };
    }

    if (DISPOSABLE_DOMAINS.has(domain)) {
        return {
            valid: false,
            reason: 'No se permiten correos temporales o desechables. Usá tu correo personal real.'
        };
    }

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const response = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`, {
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
            return { valid: true };
        }

        const data = await response.json();

        if (data.Status === 3) {
            return {
                valid: false,
                reason: `El dominio "@${domain}" no existe. Verificá que hayas escrito bien tu correo.`
            };
        }

        const hasMX = Array.isArray(data.Answer) && data.Answer.some(ans => ans.type === 15 && ans.data);
        if (!hasMX) {
            return {
                valid: false,
                reason: `El dominio "@${domain}" no tiene servidores de correo activos y no puede recibir mensajes.`
            };
        }

        return { valid: true, domain };
    } catch (err) {
        console.warn('No se pudo completar verificación DNS MX:', err);
        return { valid: true };
    }
}

async function dispatchVerificationEmail(email, name, code) {
    if (
        !EMAILJS_CONFIG.serviceId || EMAILJS_CONFIG.serviceId === 'TU_SERVICE_ID' ||
        !EMAILJS_CONFIG.templateId || EMAILJS_CONFIG.templateId === 'TU_TEMPLATE_ID' ||
        !EMAILJS_CONFIG.publicKey || EMAILJS_CONFIG.publicKey === 'TU_PUBLIC_KEY'
    ) {
        return {
            ok: false,
            error: 'Falta configurar las llaves de EmailJS (serviceId, templateId y publicKey) en app.js para enviar correos reales.'
        };
    }

    try {
        const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                service_id: EMAILJS_CONFIG.serviceId,
                template_id: EMAILJS_CONFIG.templateId,
                user_id: EMAILJS_CONFIG.publicKey,
                template_params: {
                    to_email: email,
                    to_name: name,
                    verification_code: code
                }
            })
        });

        if (!res.ok) {
            const errText = await res.text();
            return { ok: false, error: `No se pudo enviar el correo (${errText || res.status}).` };
        }

        return { ok: true };
    } catch (err) {
        console.error('Error enviando correo con EmailJS:', err);
        return { ok: false, error: 'Error de conexión al intentar enviar el correo de verificación.' };
    }
}

async function dispatchPaymentReminderEmail(member, reminderType) {
    if (
        !EMAILJS_CONFIG.serviceId || EMAILJS_CONFIG.serviceId === 'TU_SERVICE_ID' ||
        !EMAILJS_CONFIG.reminderTemplateId || EMAILJS_CONFIG.reminderTemplateId === 'TU_REMINDER_TEMPLATE' ||
        !EMAILJS_CONFIG.publicKey || EMAILJS_CONFIG.publicKey === 'TU_PUBLIC_KEY'
    ) {
        return { ok: false, error: 'Falta configurar reminderTemplateId en app.js.' };
    }

    const readableDue = formatDateReadable(member.paymentDueDate);
    const isThreeDaysBefore = reminderType === '3_days_before';

    const subjectLine = isThreeDaysBefore
        ? `Recordatorio: Tu mensualidad en FIERI vence en 3 días (${readableDue})`
        : `Aviso de Pago Hoy: Tu mensualidad en FIERI vence hoy (${readableDue})`;

    const reminderMessage = isThreeDaysBefore
        ? `Te recordamos amablemente que faltan 3 días para la fecha de pago de tu mensualidad (${readableDue}). Podés realizar tu pago con anticipación para mantener tu acceso activo a todas las clases.`
        : `Hoy (${readableDue}) es la fecha de pago de tu mensualidad en FIERI. Por favor realizá tu pago hoy para evitar el bloqueo automático de reservas en la agenda.`;

    try {
        const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                service_id: EMAILJS_CONFIG.serviceId,
                template_id: EMAILJS_CONFIG.reminderTemplateId,
                user_id: EMAILJS_CONFIG.publicKey,
                template_params: {
                    to_email: member.email,
                    to_name: member.name,
                    subject_line: subjectLine,
                    reminder_message: reminderMessage,
                    plan_name: member.plan || 'FIERI BALANCE',
                    due_date: readableDue
                }
            })
        });

        if (!res.ok) {
            const errText = await res.text();
            return { ok: false, error: errText || String(res.status) };
        }

        return { ok: true };
    } catch (err) {
        console.error('Error enviando recordatorio de pago:', err);
        return { ok: false, error: 'Error de red' };
    }
}

function getDaysDifferenceISO(fromISO, toISO) {
    if (!fromISO || !toISO) return null;
    const [y1, m1, d1] = fromISO.split('-').map(Number);
    const [y2, m2, d2] = toISO.split('-').map(Number);
    const utc1 = Date.UTC(y1, m1 - 1, d1);
    const utc2 = Date.UTC(y2, m2 - 1, d2);
    return Math.round((utc2 - utc1) / (1000 * 60 * 60 * 24));
}

async function processAutomaticPaymentReminders() {
    if (!state.usersDB) return;
    const today = getTodayISO();
    let updatedAny = false;

    for (const member of Object.values(state.usersDB)) {
        if (!member || !member.email || !member.paymentDueDate) continue;

        const daysUntilDue = getDaysDifferenceISO(today, member.paymentDueDate);
        if (daysUntilDue === null) continue;

        if (!member.remindersSent) {
            member.remindersSent = {};
        }

        const cycleKey = member.paymentDueDate;

        if (daysUntilDue === 3 && member.paymentStatus !== 'paid') {
            const sentFlag = `${cycleKey}_3d`;
            if (!member.remindersSent[sentFlag]) {
                const res = await dispatchPaymentReminderEmail(member, '3_days_before');
                if (res.ok) {
                    member.remindersSent[sentFlag] = today;
                    updatedAny = true;
                }
            }
        }

        if (daysUntilDue === 0 && member.paymentStatus !== 'paid') {
            const sentFlag = `${cycleKey}_0d`;
            if (!member.remindersSent[sentFlag]) {
                const res = await dispatchPaymentReminderEmail(member, 'due_today');
                if (res.ok) {
                    member.remindersSent[sentFlag] = today;
                    updatedAny = true;
                }
            }
        }
    }

    if (updatedAny) {
        await saveState();
        renderAdminPanel();
    }
}

async function sendManualPaymentReminder(email, type) {
    const key = email.trim().toLowerCase();
    const member = state.usersDB[key];
    if (!member) return;

    showToast(`Enviando recordatorio a ${member.email}...`, 'info');
    const res = await dispatchPaymentReminderEmail(member, type);

    if (!res.ok) {
        showToast(`No se pudo enviar: ${res.error}`, 'info');
        return;
    }

    if (!member.remindersSent) member.remindersSent = {};
    const suffix = type === '3_days_before' ? '3d' : '0d';
    member.remindersSent[`${member.paymentDueDate}_${suffix}`] = getTodayISO();

    await saveState();
    renderAdminPanel();
    showToast(`Recordatorio enviado correctamente a ${member.email}.`, 'success');
}

// --- 4. UTILIDADES DE FECHAS, RESERVAS PUNTUALES Y STAFF ---
function getTodayISO() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function isSundayISO(isoDate) {
    if (!isoDate) return false;
    const [y, m, d] = isoDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    return dateObj.getDay() === 0;
}

function getDayNameFromISO(isoDate) {
    if (!isoDate) return 'Lunes';
    const [y, m, d] = isoDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const jsDay = dateObj.getDay();
    const map = ['Lunes', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return map[jsDay] || 'Lunes';
}

function getNextDateForDayName(dayName, fromISO = null) {
    const dayIndexMap = {
        'Lunes': 1,
        'Martes': 2,
        'Miércoles': 3,
        'Jueves': 4,
        'Viernes': 5,
        'Sábado': 6
    };
    const targetJsDay = dayIndexMap[dayName] || 1;
    const baseStr = fromISO || getTodayISO();
    const [y, m, d] = baseStr.split('-').map(Number);
    const baseDate = new Date(y, m - 1, d);
    const currentJsDay = baseDate.getDay();

    let diff = (targetJsDay - currentJsDay + 7) % 7;
    baseDate.setDate(baseDate.getDate() + diff);

    const ry = baseDate.getFullYear();
    const rm = String(baseDate.getMonth() + 1).padStart(2, '0');
    const rd = String(baseDate.getDate()).padStart(2, '0');
    return `${ry}-${rm}-${rd}`;
}

function formatDateShortES(isoDate) {
    if (!isoDate) return '';
    const [, m, d] = isoDate.split('-').map(Number);
    return `${String(d).padStart(2, '0')} ${MONTHS_SHORT[(m || 1) - 1]}`;
}

function formatClassOccurrenceBadge(cls, dateISO) {
    if (!dateISO) return `${cls.day}`;
    return `${cls.day} ${formatDateShortES(dateISO)}`;
}

function formatClassFixedScheduleFull(cls) {
    return `Horario fijo: Todos los ${cls.day}`;
}

// Clave única de reserva puntual: "classId|YYYY-MM-DD"
function makeBookingToken(classId, dateISO) {
    return `${classId}|${dateISO}`;
}

function parseBookingToken(token) {
    if (!token || typeof token !== 'string') return null;
    if (token.includes('|')) {
        const [classId, dateISO] = token.split('|');
        return { classId, dateISO };
    }
    return { classId: token, dateISO: getTodayISO() };
}

function getBookedCountForOccurrence(classId, dateISO) {
    const cls = state.classes.find(c => c.id === classId);
    const base = cls && typeof cls.baseBooked === 'number' ? cls.baseBooked : 0;
    const membersOnDate = getBookedMembersForClassOnDate(classId, dateISO);
    return Math.min(cls ? cls.capacity : 99, base + membersOnDate.length);
}

function getBookedMembersForClassOnDate(classId, dateISO) {
    const attendees = [];
    if (!state.usersDB) return attendees;

    const targetToken = makeBookingToken(classId, dateISO);

    Object.values(state.usersDB).forEach(member => {
        if (!member || !member.email) return;
        const emailKey = member.email.trim().toLowerCase();
        const tokens = Array.isArray(state.bookingsByUser[emailKey]) ? state.bookingsByUser[emailKey] : [];
        if (tokens.includes(targetToken)) {
            attendees.push(member);
        }
    });

    return attendees;
}

function addMonthsISO(baseDateStr, months) {
    const parts = baseDateStr ? baseDateStr.split('-').map(Number) : null;
    const baseDate = parts && parts.length === 3
        ? new Date(parts[0], parts[1] - 1, parts[2])
        : new Date();

    const originalDay = baseDate.getDate();
    const targetYear = baseDate.getFullYear();
    const targetMonth = baseDate.getMonth() + months;

    const lastDayOfTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
    const finalDay = Math.min(originalDay, lastDayOfTargetMonth);

    const result = new Date(targetYear, targetMonth, finalDay);
    const year = result.getFullYear();
    const month = String(result.getMonth() + 1).padStart(2, '0');
    const day = String(result.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatDateReadable(isoDate) {
    if (!isoDate) return 'Sin fecha asignada';
    const [y, m, d] = isoDate.split('-');
    if (!y || !m || !d) return isoDate;
    return `${d}/${m}/${y}`;
}

function getMonthNameFromISO(isoDate) {
    if (!isoDate) return '';
    const [, m] = isoDate.split('-').map(Number);
    return MONTHS_FULL[(m || 1) - 1] || '';
}

function evaluateMemberPayment(member) {
    if (!member) return { canBook: false, status: 'none', label: 'Sin sesión', isOverdue: false };

    const today = getTodayISO();
    const dueDate = member.paymentDueDate || addMonthsISO(today, 1);
    const isPastDue = today > dueDate;

    if (member.paymentStatus === 'pending' && today >= dueDate) {
        return {
            canBook: false,
            isOverdue: true,
            dueDate,
            label: isPastDue ? 'Pago Vencido' : 'Vence Hoy (Pago Pendiente)'
        };
    }

    if (member.paymentStatus === 'paid' && isPastDue) {
        member.paymentStatus = 'pending';
        return {
            canBook: false,
            isOverdue: true,
            dueDate,
            label: 'Mensualidad Vencida'
        };
    }

    if (member.paymentStatus === 'paid') {
        return {
            canBook: true,
            isOverdue: false,
            dueDate,
            label: 'Mensualidad al Día'
        };
    }

    return {
        canBook: true,
        isOverdue: false,
        dueDate,
        label: 'Pendiente (En plazo)'
    };
}

function checkClassBookingEligibility(member, targetDateISO) {
    const payInfo = evaluateMemberPayment(member);

    if (!payInfo.canBook) {
        return {
            allowed: false,
            reason: 'overdue',
            dueDate: payInfo.dueDate,
            message: `No podés reservar: tu mensualidad venció el ${formatDateReadable(payInfo.dueDate)}. Regularizá tu pago en administración.`
        };
    }

    const today = getTodayISO();
    if (targetDateISO && targetDateISO < today) {
        return {
            allowed: false,
            reason: 'past_date',
            dueDate: payInfo.dueDate,
            message: 'No podés reservar una clase en una fecha que ya pasó.'
        };
    }

    if (targetDateISO && payInfo.dueDate && targetDateISO > payInfo.dueDate) {
        const classMonthName = getMonthNameFromISO(targetDateISO);
        return {
            allowed: false,
            reason: 'future_month_unpaid',
            dueDate: payInfo.dueDate,
            classDate: targetDateISO,
            classMonthName,
            message: `Esta fecha (${formatDateReadable(targetDateISO)} — ${classMonthName}) supera tu cobertura actual (${formatDateReadable(payInfo.dueDate)}). Tenés que pagar el mes de ${classMonthName} para reservarla.`
        };
    }

    return {
        allowed: true,
        reason: 'ok',
        dueDate: payInfo.dueDate
    };
}

function getTrainerSafe(trainerId) {
    if (state.staff && state.staff[trainerId]) {
        return state.staff[trainerId];
    }
    return {
        id: trainerId || 'unassigned',
        name: 'Especialista por asignar',
        role: 'Staff FIERI',
        badge: 'Staff',
        initials: 'FI',
        accentBg: 'bg-charcoal/20 text-charcoal'
    };
}

function generateInitials(fullName) {
    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// --- 5. ESTADO GLOBAL Y PERSISTENCIA (NUBE FIRESTORE + RESPALDO LOCAL) ---
const INITIAL_AGENDA_DATE = isSundayISO(getTodayISO())
    ? getNextDateForDayName('Lunes', getTodayISO())
    : getTodayISO();

let state = {
    selectedDay: getDayNameFromISO(INITIAL_AGENDA_DATE),
    selectedDateFilter: INITIAL_AGENDA_DATE,
    staffSelectedDate: INITIAL_AGENDA_DATE,
    selectedCategory: 'Todas',
    selectedTrainerFilter: null,
    selectedStaffForLogin: null,
    expandedStaffClassIds: [],
    pendingVerificationUser: null,
    adminTab: 'classes',
    session: null,
    staff: {},
    plans: [],
    usersDB: {},
    bookingsByUser: {}, // Mapa persistente { "correo@dominio.com": ["c1|2026-12-07", ...] }
    userBookings: [],   // Reservas del socio con sesión iniciada
    classes: [],
    pendingClassId: null
};

function syncActiveMemberBookings() {
    if (state.session && state.session.role === 'member' && state.session.data && state.session.data.email) {
        const emailKey = state.session.data.email.trim().toLowerCase();
        if (!Array.isArray(state.bookingsByUser[emailKey])) {
            state.bookingsByUser[emailKey] = [];
        }
        state.userBookings = state.bookingsByUser[emailKey];
    } else {
        state.userBookings = [];
    }
}

function loadLocalCacheOnly() {
    try {
        const savedSession = localStorage.getItem('fieri_session_v2');
        const savedClasses = localStorage.getItem('fieri_classes_v4');
        const savedUsersDB = localStorage.getItem('fieri_users_db');
        const savedStaff = localStorage.getItem('fieri_staff_v2');
        const savedPlans = localStorage.getItem('fieri_plans_v3');
        const savedBookingsMap = localStorage.getItem('fieri_bookings_map_v2');

        state.staff = savedStaff ? JSON.parse(savedStaff) : JSON.parse(JSON.stringify(INITIAL_STAFF));
        state.plans = savedPlans ? JSON.parse(savedPlans) : JSON.parse(JSON.stringify(INITIAL_PLANS));
        state.usersDB = savedUsersDB ? JSON.parse(savedUsersDB) : {};
        state.bookingsByUser = savedBookingsMap ? JSON.parse(savedBookingsMap) : {};
        state.session = savedSession ? JSON.parse(savedSession) : null;

        // Migración por si existían reservas individuales antiguas en localStorage
        Object.keys(state.usersDB).forEach(emailKey => {
            const legacyKey = 'fieri_bookings_v2_' + emailKey;
            const legacyRaw = localStorage.getItem(legacyKey);
            if (legacyRaw && !state.bookingsByUser[emailKey]) {
                state.bookingsByUser[emailKey] = JSON.parse(legacyRaw);
            }
        });

        Object.values(state.usersDB).forEach(member => {
            if (!member.paymentDueDate) {
                member.paymentDueDate = addMonthsISO(getTodayISO(), 1);
            }
            if (!member.remindersSent) {
                member.remindersSent = {};
            }
            evaluateMemberPayment(member);
        });

        if (state.session && state.session.role === 'member') {
            const emailKey = state.session.data.email.trim().toLowerCase();
            if (state.usersDB[emailKey]) {
                state.session.data = state.usersDB[emailKey];
            } else {
                state.session = null;
            }
        } else if (state.session && state.session.role === 'trainer') {
            if (!state.staff[state.session.data.id]) {
                state.session = null;
            }
        }

        syncActiveMemberBookings();

        if (savedClasses) {
            state.classes = JSON.parse(savedClasses)
                .filter(c => c.day !== 'Domingo')
                .map(c => {
                    const { date, booked, ...fixedClass } = c;
                    if (typeof fixedClass.baseBooked !== 'number') {
                        fixedClass.baseBooked = typeof booked === 'number' ? booked : 0;
                    }
                    return fixedClass;
                });
        } else {
            state.classes = JSON.parse(JSON.stringify(INITIAL_CLASSES));
        }

        const urlParams = new URLSearchParams(window.location.search);
        const trainerParam = urlParams.get('trainer');
        if (trainerParam && state.staff[trainerParam]) {
            state.selectedTrainerFilter = trainerParam;
        }
    } catch (e) {
        console.error('Error cargando caché local:', e);
        state.staff = JSON.parse(JSON.stringify(INITIAL_STAFF));
        state.plans = JSON.parse(JSON.stringify(INITIAL_PLANS));
        state.classes = JSON.parse(JSON.stringify(INITIAL_CLASSES));
        state.bookingsByUser = {};
        state.userBookings = [];
        state.session = null;
    }
}

function saveLocalCacheOnly() {
    try {
        localStorage.setItem('fieri_staff_v2', JSON.stringify(state.staff));
        localStorage.setItem('fieri_plans_v3', JSON.stringify(state.plans));
        localStorage.setItem('fieri_users_db', JSON.stringify(state.usersDB));
        localStorage.setItem('fieri_bookings_map_v2', JSON.stringify(state.bookingsByUser));
        localStorage.setItem('fieri_classes_v4', JSON.stringify(state.classes));

        if (state.session) {
            localStorage.setItem('fieri_session_v2', JSON.stringify(state.session));
        } else {
            localStorage.removeItem('fieri_session_v2');
        }
    } catch (e) {
        console.error('Error guardando caché local:', e);
    }
}

async function saveState() {
    if (state.session && state.session.role === 'member' && state.session.data && state.session.data.email) {
        const emailKey = state.session.data.email.trim().toLowerCase();
        state.bookingsByUser[emailKey] = state.userBookings;
    }

    saveLocalCacheOnly();

    if (!db) return;

    try {
        await db.collection('fieri_system').doc('main_state').set({
            staff: state.staff,
            plans: state.plans,
            usersDB: state.usersDB,
            classes: state.classes,
            bookingsByUser: state.bookingsByUser,
            updatedAt: new Date().toISOString()
        });
    } catch (err) {
        console.error('Error guardando datos en Firebase Firestore:', err);
    }
}

async function loadStateFromCloud() {
    loadLocalCacheOnly();

    if (!db) return;

    try {
        const docSnap = await db.collection('fieri_system').doc('main_state').get();
        if (docSnap.exists) {
            const cloudData = docSnap.data();
            if (cloudData.staff && Object.keys(cloudData.staff).length > 0) {
                state.staff = cloudData.staff;
            }
            if (Array.isArray(cloudData.plans) && cloudData.plans.length > 0) {
                state.plans = cloudData.plans;
            }
            if (cloudData.usersDB) {
                state.usersDB = cloudData.usersDB;
            }
            if (Array.isArray(cloudData.classes)) {
                state.classes = cloudData.classes.filter(c => c.day !== 'Domingo');
            }
            if (cloudData.bookingsByUser) {
                state.bookingsByUser = cloudData.bookingsByUser;
            }

            Object.values(state.usersDB).forEach(member => {
                if (!member.paymentDueDate) {
                    member.paymentDueDate = addMonthsISO(getTodayISO(), 1);
                }
                if (!member.remindersSent) {
                    member.remindersSent = {};
                }
                evaluateMemberPayment(member);
            });

            if (state.session && state.session.role === 'member') {
                const emailKey = state.session.data.email.trim().toLowerCase();
                if (state.usersDB[emailKey]) {
                    state.session.data = state.usersDB[emailKey];
                } else {
                    state.session = null;
                }
            } else if (state.session && state.session.role === 'trainer') {
                if (!state.staff[state.session.data.id]) {
                    state.session = null;
                }
            }

            syncActiveMemberBookings();
            saveLocalCacheOnly();
            refreshAllUI();
        } else {
            // Primera carga en la nube: guarda la estructura inicial en Firestore
            await saveState();
        }
    } catch (err) {
        console.error('Error cargando datos desde Firebase Firestore:', err);
    }
}

function refreshAllUI() {
    renderStaffModalOptions();
    renderPlansSelectOptions();
    renderPublicPlans();
    updateHeaderAndHeroUI();
    renderDayFilters();
    renderCategoryFilters();
    renderClasses();
    renderTrainers();
    renderStaffPortal();
    renderAdminPanel();
    renderBookingsDrawerList();
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

// --- 6. RENDERIZADO DE MEMBRESÍAS EN PORTADA Y SELECTOR ---
function getPlanOptionLabels(plan) {
    const normalLabel = `${plan.name} — Plan Normal (${plan.priceNormal})`;
    const nutritionLabel = `${plan.name} + Consulta Nutricional (${plan.priceNutrition})`;
    return { normalLabel, nutritionLabel };
}

function renderPlansSelectOptions(preselectedOptionLabel = null) {
    const selectEl = document.getElementById('reg-plan');
    if (!selectEl) return;

    if (!state.plans || state.plans.length === 0) {
        selectEl.innerHTML = `<option value="Membresía General">Membresía General</option>`;
        return;
    }

    const groupedByCat = {};
    state.plans.forEach(plan => {
        const cat = plan.category || 'Membresías FIERI';
        if (!groupedByCat[cat]) groupedByCat[cat] = [];
        groupedByCat[cat].push(plan);
    });

    selectEl.innerHTML = Object.entries(groupedByCat).map(([catName, catPlans]) => `
        <optgroup label="${catName}">
            ${catPlans.map(plan => {
                const { normalLabel, nutritionLabel } = getPlanOptionLabels(plan);
                return `
                    <option value="${normalLabel}" ${preselectedOptionLabel === normalLabel ? 'selected' : ''}>
                        ${normalLabel}
                    </option>
                    <option value="${nutritionLabel}" ${preselectedOptionLabel === nutritionLabel ? 'selected' : ''}>
                        ${nutritionLabel}
                    </option>
                `;
            }).join('')}
        </optgroup>
    `).join('');
}

function openRegisterWithPlanOption(optionLabel) {
    openAuthModal('member', 'register');
    renderPlansSelectOptions(optionLabel);
}

function renderPlanCardHTML(plan) {
    const { normalLabel, nutritionLabel } = getPlanOptionLabels(plan);
    const safeNormalAttr = normalLabel.replace(/'/g, "\\'");
    const safeNutritionAttr = nutritionLabel.replace(/'/g, "\\'");
    const featuresHTML = (plan.features || []).map(feat => `<li>• ${feat}</li>`).join('');

    if (plan.featured) {
        return `
            <div class="bg-forest text-cream rounded-3xl p-7 sm:p-8 border-2 border-lime shadow-xl flex flex-col justify-between relative">
                ${plan.badgeText ? `<span class="absolute -top-3.5 right-6 px-3 py-1 rounded-full bg-lime text-charcoal font-heading font-black text-[10px] uppercase">${plan.badgeText}</span>` : ''}
                <div>
                    <div class="text-center pb-4 border-b border-cream/15">
                        <span class="text-[10px] font-heading font-bold uppercase tracking-widest text-lime">${plan.category}</span>
                        <h3 class="font-heading font-black text-2xl mt-1 tracking-wide">${plan.name}</h3>
                    </div>

                    <div class="mt-4">
                        <p class="text-xs font-heading font-extrabold uppercase text-lime mb-2">Incluye:</p>
                        <ul class="space-y-2 text-xs sm:text-sm font-medium text-cream/90">
                            ${featuresHTML}
                        </ul>
                    </div>

                    <div class="mt-6 pt-5 border-t border-cream/15 text-center">
                        <p class="text-xs font-heading font-bold uppercase text-cream/75">Mensualidad:</p>
                        <p class="font-heading font-black text-3xl text-lime mt-0.5">${plan.priceNormal}</p>
                    </div>

                    <div class="mt-4 p-3.5 rounded-2xl bg-forest-dark/80 border border-lime/25 text-center">
                        <p class="text-xs font-semibold text-cream/85 leading-snug">
                            <strong>${plan.name}</strong> + consulta nutricional personalizada:
                        </p>
                        <p class="font-heading font-black text-2xl text-cream mt-1">${plan.priceNutrition}</p>
                    </div>
                </div>

                <div class="mt-6 space-y-2.5">
                    <button type="button" onclick="openRegisterWithPlanOption('${safeNormalAttr}')" class="w-full py-3 rounded-xl bg-cream/15 hover:bg-cream/25 border border-cream/25 text-cream font-heading font-extrabold text-xs transition-colors cursor-pointer">
                        Afiliarme Plan Normal (${plan.priceNormal})
                    </button>
                    <button type="button" onclick="openRegisterWithPlanOption('${safeNutritionAttr}')" class="w-full py-3.5 rounded-xl bg-lime hover:bg-lime-hover text-charcoal font-heading font-extrabold text-xs shadow-md transition-colors cursor-pointer">
                        Afiliarme + Consulta Nutricional (${plan.priceNutrition})
                    </button>
                </div>
            </div>
        `;
    }

    return `
        <div class="bg-white rounded-3xl p-7 sm:p-8 border border-charcoal/15 shadow-sm flex flex-col justify-between relative hover:shadow-md transition-shadow">
            ${plan.badgeText ? `<span class="absolute -top-3 right-6 px-3 py-1 rounded-full bg-olive-mid text-cream font-heading font-black text-[10px] uppercase">${plan.badgeText}</span>` : ''}
            <div>
                <div class="text-center pb-4 border-b border-charcoal/10">
                    <span class="text-[10px] font-heading font-bold uppercase tracking-widest text-olive-mid">${plan.category}</span>
                    <h3 class="font-heading font-black text-2xl text-forest mt-1 tracking-wide">${plan.name}</h3>
                </div>

                <div class="mt-4">
                    <p class="text-xs font-heading font-extrabold uppercase text-charcoal mb-2">Incluye:</p>
                    <ul class="space-y-2 text-xs sm:text-sm font-medium text-charcoal/85">
                        ${featuresHTML}
                    </ul>
                </div>

                <div class="mt-6 pt-5 border-t border-charcoal/10 text-center">
                    <p class="text-xs font-heading font-bold uppercase text-charcoal/70">Mensualidad:</p>
                    <p class="font-heading font-black text-3xl text-forest mt-0.5">${plan.priceNormal}</p>
                </div>

                <div class="mt-4 p-3.5 rounded-2xl bg-cream border border-charcoal/10 text-center">
                    <p class="text-xs font-semibold text-charcoal/80 leading-snug">
                        <strong>${plan.name}</strong> + consulta nutricional personalizada:
                    </p>
                    <p class="font-heading font-black text-2xl text-charcoal mt-1">${plan.priceNutrition}</p>
                </div>
            </div>

            <div class="mt-6 space-y-2.5">
                <button type="button" onclick="openRegisterWithPlanOption('${safeNormalAttr}')" class="w-full py-3 rounded-xl bg-cream hover:bg-charcoal/10 border border-charcoal/15 text-charcoal font-heading font-extrabold text-xs transition-colors cursor-pointer">
                    Afiliarme Plan Normal (${plan.priceNormal})
                </button>
                <button type="button" onclick="openRegisterWithPlanOption('${safeNutritionAttr}')" class="w-full py-3.5 rounded-xl bg-forest hover:bg-forest-dark text-lime font-heading font-extrabold text-xs transition-colors cursor-pointer">
                    Afiliarme + Consulta Nutricional (${plan.priceNutrition})
                </button>
            </div>
        </div>
    `;
}

function renderPublicPlans() {
    const grid = document.getElementById('plans-grid');
    if (!grid) return;

    if (!state.plans || state.plans.length === 0) {
        grid.innerHTML = `
            <div class="bg-white rounded-3xl p-10 text-center border border-charcoal/10">
                <p class="font-heading font-bold text-lg text-charcoal">No hay planes publicados por el momento.</p>
                <p class="text-xs text-charcoal/60 mt-1">Consultá con administración para conocer las membresías disponibles.</p>
            </div>
        `;
        return;
    }

    const grupalPlans = state.plans.filter(p => (p.category || '').toLowerCase().includes('grupal'));
    const personalPlans = state.plans.filter(p => (p.category || '').toLowerCase().includes('personal'));
    const otherPlans = state.plans.filter(p =>
        !(p.category || '').toLowerCase().includes('grupal') &&
        !(p.category || '').toLowerCase().includes('personal')
    );

    let sectionsHTML = '';

    if (grupalPlans.length > 0) {
        sectionsHTML += `
            <div>
                <div class="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-3 border-b border-charcoal/15">
                    <div>
                        <span class="text-xs font-heading font-bold uppercase tracking-widest text-olive-mid">Modalidad en Grupo</span>
                        <h3 class="font-heading font-black text-2xl sm:text-3xl text-forest mt-0.5">Entrenamiento Grupal</h3>
                    </div>
                    <p class="text-xs text-charcoal/65 mt-1 sm:mt-0">Incluye programa de beneficios y acompañamiento nutricional</p>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-7">
                    ${grupalPlans.map(renderPlanCardHTML).join('')}
                </div>
            </div>
        `;
    }

    if (personalPlans.length > 0) {
        sectionsHTML += `
            <div>
                <div class="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-3 border-b border-charcoal/15">
                    <div>
                        <span class="text-xs font-heading font-bold uppercase tracking-widest text-olive-mid">Atención Individualizada</span>
                        <h3 class="font-heading font-black text-2xl sm:text-3xl text-forest mt-0.5">Entrenamiento Personal</h3>
                    </div>
                    <p class="text-xs text-charcoal/65 mt-1 sm:mt-0">Sesiones personalizadas enfocadas en tus objetivos</p>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-7">
                    ${personalPlans.map(renderPlanCardHTML).join('')}
                </div>
                <div class="mt-6 bg-white rounded-2xl p-4 sm:p-5 border border-charcoal/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-charcoal/80">
                    <div>
                        <p class="font-heading font-extrabold text-forest">*1 clase suelta: ₡5.000</p>
                        <p class="mt-1"><strong>Horario Entrenamiento Personal:</strong> De lunes a viernes 10:00am y 11:00am / 2:00pm y 3:00pm • Sábados: 10:00am y 11:00am</p>
                    </div>
                    <a href="agenda.html" class="px-4 py-2.5 rounded-xl bg-forest text-lime font-heading font-bold text-xs whitespace-nowrap text-center">
                        Ver Horarios →
                    </a>
                </div>
            </div>
        `;
    }

    if (otherPlans.length > 0) {
        sectionsHTML += `
            <div>
                <div class="mb-8 pb-3 border-b border-charcoal/15">
                    <span class="text-xs font-heading font-bold uppercase tracking-widest text-olive-mid">Planes Especiales</span>
                    <h3 class="font-heading font-black text-2xl sm:text-3xl text-forest mt-0.5">Otras Membresías</h3>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-7">
                    ${otherPlans.map(renderPlanCardHTML).join('')}
                </div>
            </div>
        `;
    }

    grid.innerHTML = sectionsHTML;
}

// --- 7. INYECCIÓN DE MODALES Y DRAWER ---
function renderStaffModalOptions() {
    const listContainer = document.getElementById('staff-selector-list');
    if (!listContainer) return;

    const staffValues = Object.values(state.staff);
    if (staffValues.length === 0) {
        listContainer.innerHTML = `<p class="text-xs text-charcoal/60 text-center py-4 bg-white rounded-2xl border border-charcoal/10">No hay entrenadores registrados en el staff.</p>`;
        return;
    }

    listContainer.innerHTML = staffValues.map(s => `
        <button type="button" id="staff-option-${s.id}" onclick="selectStaffForLogin('${s.id}')" class="w-full p-3 rounded-2xl bg-white hover:border-forest border border-charcoal/10 flex items-center gap-3 transition-all text-left cursor-pointer">
            <div class="w-10 h-10 rounded-xl ${s.accentBg} font-heading font-black text-xs flex items-center justify-center">${s.initials}</div>
            <div class="flex-1">
                <p class="font-heading font-bold text-sm text-charcoal">${s.name}</p>
                <p class="text-[11px] text-charcoal/70">${s.role}</p>
            </div>
            <span id="staff-check-${s.id}" class="hidden text-xs font-heading font-extrabold text-charcoal bg-lime px-2.5 py-1 rounded-lg">Seleccionado</span>
        </button>
    `).join('');
}

function injectGlobalOverlays() {
    const existingModal = document.getElementById('auth-modal');
    if (existingModal) existingModal.remove();
    const existingDrawer = document.getElementById('bookings-drawer');
    if (existingDrawer) existingDrawer.remove();

    const overlaysHTML = `
    <!-- MODAL DE AUTENTICACIÓN MULTI-ROL -->
    <div id="auth-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-charcoal/75 backdrop-blur-sm p-4">
        <div class="bg-cream rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-charcoal/10 relative animate-slide-up max-h-[92vh] overflow-y-auto">
            <button type="button" onclick="closeAuthModal()" class="absolute top-5 right-5 w-9 h-9 rounded-full bg-charcoal/10 hover:bg-charcoal/20 flex items-center justify-center text-charcoal cursor-pointer">✕</button>

            <span class="font-heading font-bold text-xs uppercase tracking-widest text-olive-mid">Acceso FIERI</span>
            <h3 class="font-heading font-black text-2xl text-charcoal mt-1 mb-4">Seleccioná tu Portal</h3>

            <!-- Tabs de Roles -->
            <div class="grid grid-cols-3 gap-2 p-1 bg-charcoal/10 rounded-2xl mb-5">
                <button type="button" onclick="switchAuthTab('member')" id="tab-role-member" class="py-2 rounded-xl font-heading font-bold text-xs transition-all cursor-pointer">Socio</button>
                <button type="button" onclick="switchAuthTab('trainer')" id="tab-role-trainer" class="py-2 rounded-xl font-heading font-bold text-xs transition-all cursor-pointer">Staff</button>
                <button type="button" onclick="switchAuthTab('admin')" id="tab-role-admin" class="py-2 rounded-xl font-heading font-bold text-xs transition-all cursor-pointer">Admin</button>
            </div>

            <!-- Panel Socio (Login / Registro + Verificación de Correo por Email) -->
            <div id="auth-panel-member" class="space-y-4">
                <div class="flex gap-4 border-b border-charcoal/10 pb-2 text-xs font-heading font-bold">
                    <button type="button" onclick="setMemberAuthMode('register')" id="btn-mode-register" class="text-forest border-b-2 border-lime pb-1 cursor-pointer">Crear Afiliación</button>
                    <button type="button" onclick="setMemberAuthMode('login')" id="btn-mode-login" class="text-charcoal/60 pb-1 cursor-pointer">Ya soy Socio</button>
                </div>

                <!-- Paso 1: Formulario Registro -->
                <form id="form-member-register" class="space-y-3">
                    <div>
                        <label class="block text-xs font-heading font-bold mb-1">Nombre Completo *</label>
                        <input type="text" id="reg-name" required placeholder="Ej. Laura Gómez" class="w-full px-4 py-2.5 rounded-xl bg-white border border-charcoal/15 text-sm">
                    </div>
                    <div>
                        <label class="block text-xs font-heading font-bold mb-1">Correo Electrónico Real *</label>
                        <input type="email" id="reg-email" required placeholder="laura@gmail.com" oninput="resetEmailLiveStatus()" class="w-full px-4 py-2.5 rounded-xl bg-white border border-charcoal/15 text-sm">
                        <p id="reg-email-live-status" class="hidden text-[11px] font-semibold mt-1"></p>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        <div>
                            <label class="block text-xs font-heading font-bold mb-1">Teléfono *</label>
                            <input type="tel" id="reg-phone" required placeholder="Ej. 8888-8888" class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-charcoal/15 text-sm">
                        </div>
                        <div>
                            <label class="block text-xs font-heading font-bold mb-1">Contraseña *</label>
                            <input type="password" id="reg-password" required minlength="4" placeholder="Mín. 4 caracteres" class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-charcoal/15 text-sm">
                        </div>
                    </div>
                    <div>
                        <label class="block text-xs font-heading font-bold mb-1">Membresía y Modalidad *</label>
                        <select id="reg-plan" class="w-full px-3 py-2.5 rounded-xl bg-white border border-charcoal/15 text-xs font-semibold"></select>
                    </div>
                    <div>
                        <label class="block text-xs font-heading font-bold mb-1">Objetivo Principal</label>
                        <select id="reg-goal" class="w-full px-3 py-2.5 rounded-xl bg-white border border-charcoal/15 text-xs font-semibold">
                            <option value="Energía & Salud">Energía & Salud</option>
                            <option value="Fuerza & Masa">Fuerza & Masa</option>
                            <option value="Control de Peso">Control de Peso</option>
                        </select>
                    </div>
                    <p id="member-register-error" class="hidden text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200"></p>
                    <button type="submit" id="btn-submit-register" class="w-full py-3.5 rounded-xl bg-lime hover:bg-lime-hover text-charcoal font-heading font-extrabold text-sm shadow-md cursor-pointer mt-2">
                        Enviar Código al Correo →
                    </button>
                </form>

                <!-- Paso 2: Confirmación de Código OTP enviado al Correo -->
                <form id="form-member-verify-otp" class="hidden space-y-3 bg-white p-4 rounded-2xl border border-forest/25">
                    <div class="flex items-center justify-between">
                        <span class="text-[11px] font-heading font-extrabold uppercase text-forest">✉️ Código Enviado</span>
                        <button type="button" onclick="cancelEmailVerification()" class="text-[11px] font-bold text-charcoal/60 hover:text-red-600 cursor-pointer">Cambiar correo</button>
                    </div>
                    <p class="text-xs text-charcoal/80 leading-relaxed" id="otp-instruction-text">
                        Revisá tu bandeja de entrada e ingresá el código de 6 dígitos que te enviamos.
                    </p>
                    <div>
                        <label class="block text-xs font-heading font-bold mb-1">Código de Verificación (6 dígitos) *</label>
                        <input type="text" id="reg-otp-code" maxlength="6" inputmode="numeric" pattern="[0-9]{6}" required placeholder="Ej. 482910" class="w-full px-4 py-2.5 rounded-xl bg-cream border border-charcoal/20 text-center font-heading font-black text-lg tracking-widest">
                    </div>
                    <p id="member-otp-error" class="hidden text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200"></p>
                    <div class="flex gap-2">
                        <button type="button" onclick="resendVerificationOTP()" class="px-3 py-3 rounded-xl bg-cream hover:bg-charcoal/10 text-charcoal font-heading font-bold text-xs cursor-pointer">
                            Reenviar
                        </button>
                        <button type="submit" class="flex-1 py-3 rounded-xl bg-forest hover:bg-forest-dark text-lime font-heading font-extrabold text-xs cursor-pointer">
                            Confirmar y Activar Membresía
                        </button>
                    </div>
                </form>

                <!-- Formulario Login con Verificación de Afiliado -->
                <form id="form-member-login" class="hidden space-y-3">
                    <div>
                        <label class="block text-xs font-heading font-bold mb-1">Correo de Socio *</label>
                        <input type="email" id="login-email" required placeholder="laura@gmail.com" class="w-full px-4 py-2.5 rounded-xl bg-white border border-charcoal/15 text-sm">
                    </div>
                    <div>
                        <label class="block text-xs font-heading font-bold mb-1">Contraseña *</label>
                        <input type="password" id="login-password" required placeholder="Tu contraseña de socio" class="w-full px-4 py-2.5 rounded-xl bg-white border border-charcoal/15 text-sm">
                    </div>
                    <p id="member-login-error" class="hidden text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200"></p>
                    <button type="submit" class="w-full py-3.5 rounded-xl bg-forest hover:bg-forest-dark text-cream font-heading font-extrabold text-sm cursor-pointer">
                        Verificar y Entrar
                    </button>
                </form>
            </div>

            <!-- Panel Staff con Verificación de Contraseña -->
            <div id="auth-panel-trainer" class="hidden space-y-3">
                <p class="text-xs text-charcoal/70">1. Seleccioná tu perfil de especialista:</p>
                <div class="space-y-2" id="staff-selector-list"></div>

                <form id="form-staff-login" class="hidden pt-3 border-t border-charcoal/10 space-y-3">
                    <div>
                        <label id="staff-pass-label" class="block text-xs font-heading font-bold mb-1">2. Contraseña de Verificación *</label>
                        <input type="password" id="staff-password-input" required placeholder="Ingresá tu contraseña de staff" class="w-full px-4 py-2.5 rounded-xl bg-white border border-charcoal/15 text-sm focus:outline-none focus:border-forest">
                    </div>
                    <p id="staff-login-error" class="hidden text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200"></p>
                    <button type="submit" class="w-full py-3.5 rounded-xl bg-forest hover:bg-forest-dark text-lime font-heading font-extrabold text-sm cursor-pointer transition-colors">
                        Verificar y Abrir mi Agenda →
                    </button>
                </form>
            </div>

            <!-- Panel Admin con Contraseña -->
            <div id="auth-panel-admin" class="hidden space-y-4">
                <div class="bg-forest/10 p-4 rounded-2xl border border-forest/20">
                    <p class="font-heading font-bold text-sm text-forest">Acceso Administrativo Protegido</p>
                    <p class="text-xs text-charcoal/75 mt-1">Ingresá la clave de administración para gestionar clases, staff, membresías y afiliaciones.</p>
                </div>
                <form id="form-admin-login" class="space-y-3">
                    <div>
                        <label class="block text-xs font-heading font-bold mb-1">Contraseña de Administrador *</label>
                        <input type="password" id="admin-password-input" required placeholder="Ingresá la contraseña" class="w-full px-4 py-2.5 rounded-xl bg-white border border-charcoal/15 text-sm focus:outline-none focus:border-forest">
                        <p id="admin-login-error" class="hidden text-xs font-bold text-red-600 mt-1.5">Contraseña incorrecta. Intentá de nuevo.</p>
                    </div>
                    <button type="submit" class="w-full py-3.5 rounded-xl bg-charcoal hover:bg-forest text-lime font-heading font-extrabold text-sm cursor-pointer transition-colors">
                        Verificar y Entrar →
                    </button>
                </form>
            </div>
        </div>
    </div>

    <!-- DRAWER LATERAL: MIS RESERVAS -->
    <div id="bookings-drawer" class="fixed inset-0 z-50 hidden">
        <div onclick="closeBookingsDrawer()" class="fixed inset-0 bg-charcoal/60 backdrop-blur-xs"></div>
        <div class="fixed inset-y-0 right-0 max-w-md w-full bg-cream shadow-2xl p-6 flex flex-col justify-between overflow-y-auto z-10">
            <div>
                <div class="flex items-center justify-between pb-4 border-b border-charcoal/10">
                    <div>
                        <span class="font-heading font-bold text-[10px] uppercase tracking-widest text-olive-mid">Agenda Personal</span>
                        <h3 class="font-heading font-black text-xl text-charcoal">Mis Reservas</h3>
                    </div>
                    <button type="button" onclick="closeBookingsDrawer()" class="w-9 h-9 rounded-full bg-charcoal/10 hover:bg-charcoal/20 flex items-center justify-center cursor-pointer">✕</button>
                </div>
                <div id="drawer-bookings-list" class="mt-6 space-y-3"></div>
            </div>
            <div class="pt-4 border-t border-charcoal/10 space-y-2.5" id="drawer-footer-actions">
                <a href="agenda.html" onclick="closeBookingsDrawer()" class="block w-full text-center py-3.5 rounded-xl bg-forest text-cream font-heading font-bold text-xs">
                    Explorá Más Horarios
                </a>
            </div>
        </div>
    </div>`;

    document.body.insertAdjacentHTML('beforeend', overlaysHTML);

    document.getElementById('form-member-register').addEventListener('submit', handleMemberRegister);
    document.getElementById('form-member-verify-otp').addEventListener('submit', handleVerifyMemberOTP);
    document.getElementById('form-member-login').addEventListener('submit', handleMemberLogin);
    document.getElementById('form-staff-login').addEventListener('submit', handleStaffLoginSubmit);
    document.getElementById('form-admin-login').addEventListener('submit', handleAdminLoginSubmit);
}

// --- 8. ACTUALIZACIÓN DE UI ---
function updateHeaderAndHeroUI() {
    const loggedOutDiv = document.getElementById('header-logged-out');
    const loggedInDiv = document.getElementById('header-logged-in');
    const userNameEl = document.getElementById('header-user-name');
    const userRoleEl = document.getElementById('header-user-role');
    const heroCardContent = document.getElementById('hero-card-content');
    const heroCardId = document.getElementById('hero-card-id');
    const agendaStatus = document.getElementById('agenda-status-label');

    if (state.session) {
        if (loggedOutDiv) loggedOutDiv.classList.add('hidden');
        if (loggedInDiv) {
            loggedInDiv.classList.remove('hidden');
            loggedInDiv.classList.add('flex');
        }
        if (userNameEl) userNameEl.textContent = state.session.data.name;
        if (userRoleEl) userRoleEl.textContent = state.session.role === 'member' ? 'Socio Afiliado' : (state.session.role === 'trainer' ? 'Staff' : 'Administrador');
        if (agendaStatus) agendaStatus.textContent = `Sesión: ${state.session.data.name}`;
    } else {
        if (loggedOutDiv) loggedOutDiv.classList.remove('hidden');
        if (loggedInDiv) loggedInDiv.classList.add('hidden');
        if (agendaStatus) agendaStatus.textContent = 'Iniciá sesión para reservar';
    }

    if (heroCardContent) {
        if (state.session && state.session.role === 'member') {
            const payInfo = evaluateMemberPayment(state.session.data);
            if (heroCardId) heroCardId.textContent = state.session.data.id;
            heroCardContent.innerHTML = `
                <div class="flex items-center justify-between gap-2">
                    <p class="text-xs text-cream/60 uppercase font-heading font-bold">Titular de Membresía</p>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-heading font-extrabold ${!payInfo.isOverdue ? 'bg-lime text-charcoal' : 'bg-red-600 text-white'}">
                        ${payInfo.label}
                    </span>
                </div>
                <h3 class="font-heading font-black text-2xl text-cream mt-1">${state.session.data.name}</h3>
                <p class="text-xs text-lime font-semibold mt-1">${state.session.data.plan}</p>
                <p class="text-[11px] text-cream/75 mt-0.5">Vencimiento: ${formatDateReadable(payInfo.dueDate)}</p>
                ${payInfo.isOverdue ? `
                    <p class="text-[11px] bg-red-500/20 border border-red-400/40 text-red-200 px-3 py-2 rounded-xl mt-3">
                        Tu mensualidad está vencida. Regularizá tu pago para volver a reservar clases.
                    </p>
                ` : ''}
                <div class="mt-5 pt-4 border-t border-cream/15 flex items-center justify-between text-xs">
                    <span>Clases reservadas: <strong class="text-lime">${state.userBookings.length}</strong></span>
                    <button type="button" onclick="openBookingsDrawer()" class="px-3 py-1.5 rounded-lg bg-lime text-charcoal font-heading font-bold cursor-pointer">Ver Reservas</button>
                </div>
            `;
        } else {
            if (heroCardId) heroCardId.textContent = 'PASE DIGITAL';
            heroCardContent.innerHTML = `
                <h3 class="font-heading font-extrabold text-xl text-cream mb-2">Tu acceso 360° al bienestar</h3>
                <p class="text-xs text-cream/75 leading-relaxed mb-5">Creá tu afiliación gratuita para activar tu credencial digital, reservar clases y acceder a beneficios exclusivos en FIERI.</p>
                <button type="button" onclick="openAuthModal('member', 'register')" class="w-full py-3 rounded-xl bg-lime hover:bg-lime-hover text-charcoal font-heading font-extrabold text-xs transition-colors cursor-pointer">
                    Activá tu Credencial Ahora
                </button>
            `;
        }
    }

    const count = (state.session && state.session.role === 'member') ? state.userBookings.length : 0;
    ['nav-badge-count', 'mobile-badge-count'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        if (count > 0) {
            el.textContent = count;
            el.classList.remove('hidden');
        } else {
            el.classList.add('hidden');
        }
    });
}

// --- 9. RENDERIZADO DE AGENDA Y STAFF ---
function renderDayFilters() {
    const container = document.getElementById('day-filters');
    if (!container) return;

    const activeDate = state.selectedDateFilter || getNextDateForDayName(state.selectedDay);
    const activeDayName = getDayNameFromISO(activeDate);

    const dayButtons = DAYS.map(day => {
        const nextDateForBtn = getNextDateForDayName(day);
        const isActive = activeDayName === day;
        return `
            <button type="button" onclick="selectDay('${day}')" class="px-4 py-2 rounded-xl font-heading font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer flex flex-col items-center ${isActive ? 'bg-forest text-cream shadow-md ring-2 ring-lime' : 'bg-white text-charcoal hover:bg-charcoal/10'}">
                <span>${day}</span>
                <span class="text-[10px] font-semibold ${isActive ? 'text-lime' : 'text-charcoal/55'}">${formatDateShortES(nextDateForBtn)}</span>
            </button>
        `;
    }).join('');

    const dateFilterControl = `
        <div class="flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-forest ring-2 ring-lime/60 ml-auto">
            <label for="agenda-date-picker" class="text-[11px] font-heading font-bold text-forest whitespace-nowrap">📅 Fecha a reservar:</label>
            <input type="date" id="agenda-date-picker" value="${activeDate}" min="${getTodayISO()}" onchange="selectAgendaDate(this.value)" class="text-xs font-bold text-charcoal bg-transparent focus:outline-none cursor-pointer">
        </div>
    `;

    container.innerHTML = dayButtons + dateFilterControl;
}

function renderCategoryFilters() {
    const container = document.getElementById('category-filters');
    if (!container) return;
    container.innerHTML = CATEGORIES.map(cat => `
        <button type="button" onclick="selectCategory('${cat}')" class="px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${state.selectedCategory === cat ? 'bg-charcoal text-lime border-charcoal' : 'bg-white text-charcoal/80 border-charcoal/15 hover:border-forest'}">
            ${cat}
        </button>
    `).join('');

    const clearBtn = document.getElementById('clear-trainer-filter-btn');
    if (clearBtn) {
        if (state.selectedTrainerFilter && state.staff[state.selectedTrainerFilter]) {
            clearBtn.classList.remove('hidden');
            clearBtn.textContent = `✕ Filtrando por ${state.staff[state.selectedTrainerFilter].name} (Quitar)`;
        } else {
            state.selectedTrainerFilter = null;
            clearBtn.classList.add('hidden');
        }
    }
}

function renderClasses() {
    const grid = document.getElementById('classes-grid');
    if (!grid) return;

    const targetDate = state.selectedDateFilter || getNextDateForDayName(state.selectedDay);
    const targetDay = getDayNameFromISO(targetDate);

    const filtered = state.classes.filter(cls => {
        if (cls.day === 'Domingo') return false;
        const matchSchedule = cls.day === targetDay;
        const matchCat = state.selectedCategory === 'Todas' || cls.category === state.selectedCategory;
        const matchTrainer = !state.selectedTrainerFilter || cls.trainerId === state.selectedTrainerFilter;
        return matchSchedule && matchCat && matchTrainer;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="col-span-full bg-white rounded-3xl p-10 text-center border border-charcoal/10"><p class="font-heading font-bold text-lg">No hay clases fijas programadas para este día</p></div>`;
        return;
    }

    const isMemberLoggedIn = state.session && state.session.role === 'member';

    grid.innerHTML = filtered.map(cls => {
        const trainer = getTrainerSafe(cls.trainerId);
        const currentBooked = getBookedCountForOccurrence(cls.id, targetDate);
        const spotsLeft = cls.capacity - currentBooked;
        const isFull = spotsLeft <= 0;

        const bookingToken = makeBookingToken(cls.id, targetDate);
        const isBooked = isMemberLoggedIn && state.userBookings.includes(bookingToken);
        const progress = Math.min(100, Math.round((currentBooked / cls.capacity) * 100));
        const dateBadge = formatClassOccurrenceBadge(cls, targetDate);

        const eligibility = isMemberLoggedIn
            ? checkClassBookingEligibility(state.session.data, targetDate)
            : { allowed: true };

        let actionButton = '';
        if (isBooked) {
            actionButton = `<button type="button" disabled class="w-full py-3 rounded-xl bg-lime text-charcoal font-heading font-extrabold text-xs">✓ Reservado solo para ${formatDateShortES(targetDate)}</button>`;
        } else if (isMemberLoggedIn && !eligibility.allowed) {
            const buttonLabel = eligibility.reason === 'future_month_unpaid'
                ? `🔒 Requiere Pago de ${eligibility.classMonthName}`
                : eligibility.reason === 'past_date'
                    ? `Fecha Pasada`
                    : `🔒 Pago Vencido (${formatDateReadable(eligibility.dueDate)})`;
            actionButton = `<button type="button" onclick="handleBookClass('${cls.id}', '${targetDate}')" class="w-full py-3 rounded-xl bg-red-100 text-red-700 border border-red-200 font-heading font-extrabold text-xs cursor-pointer">${buttonLabel}</button>`;
        } else if (isFull) {
            actionButton = `<button type="button" disabled class="w-full py-3 rounded-xl bg-charcoal/10 text-charcoal/40 font-heading font-bold text-xs cursor-not-allowed">Cupos Agotados</button>`;
        } else {
            actionButton = `<button type="button" onclick="handleBookClass('${cls.id}', '${targetDate}')" class="w-full py-3 rounded-xl bg-forest hover:bg-forest-dark text-cream font-heading font-bold text-xs cursor-pointer">+ Reservar para ${formatDateShortES(targetDate)}</button>`;
        }

        return `
        <article class="bg-white rounded-3xl p-6 border ${isBooked ? 'border-forest ring-2 ring-lime' : 'border-charcoal/10'} flex flex-col justify-between hover:shadow-md transition-all">
            <div>
                <div class="flex items-center justify-between gap-2 mb-4">
                    <span class="font-heading font-extrabold text-xs bg-cream px-3 py-1.5 rounded-xl border border-charcoal/10">${dateBadge} • ${cls.time}</span>
                    <span class="text-[11px] font-heading font-bold px-2.5 py-1 rounded-lg bg-olive-mid/15 text-olive-mid">${cls.category.includes('Nutrición') ? 'Nutrición' : 'Fitness'}</span>
                </div>
                <h3 class="font-heading font-extrabold text-lg text-charcoal mb-1">${cls.title}</h3>
                <p class="text-xs text-charcoal/60 mb-4">${cls.category} • ${cls.duration} • <span class="text-olive-mid font-semibold">Clase fija semanal</span></p>
                <div class="bg-cream rounded-2xl p-3 flex items-center gap-3 mb-5">
                    <div class="w-10 h-10 rounded-xl ${trainer.accentBg} font-heading font-black text-xs flex items-center justify-center">${trainer.initials}</div>
                    <div>
                        <p class="font-heading font-bold text-sm">${trainer.name}</p>
                        <p class="text-[11px] text-olive-mid font-semibold">${trainer.role}</p>
                    </div>
                </div>
            </div>
            <div>
                <div class="flex justify-between text-xs font-semibold mb-1.5">
                    <span class="text-charcoal/70">Cupos (${formatDateShortES(targetDate)}):</span>
                    <span class="text-forest font-bold">${spotsLeft} libres (${currentBooked}/${cls.capacity})</span>
                </div>
                <div class="w-full h-2 bg-charcoal/10 rounded-full overflow-hidden mb-4">
                    <div class="h-full bg-olive-mid rounded-full" style="width: ${progress}%"></div>
                </div>
                ${actionButton}
            </div>
        </article>`;
    }).join('');
}

function renderTrainers() {
    const grid = document.getElementById('trainers-grid');
    if (!grid) return;

    const staffList = Object.values(state.staff);
    if (staffList.length === 0) {
        grid.innerHTML = `<div class="col-span-full bg-cream rounded-3xl p-10 text-center border border-charcoal/10"><p class="font-heading font-bold text-lg">Próximamente presentaremos a nuestro equipo.</p></div>`;
        return;
    }

    grid.innerHTML = staffList.map(p => `
        <div class="bg-cream rounded-3xl p-7 border border-charcoal/10 flex flex-col justify-between hover:shadow-lg transition-all">
            <div>
                <div class="flex items-center gap-4 mb-5">
                    <div class="w-16 h-16 rounded-2xl ${p.accentBg} font-heading font-black text-xl flex items-center justify-center">${p.initials}</div>
                    <div>
                        <span class="inline-block px-2.5 py-0.5 rounded-md bg-olive-mid/15 text-olive-mid font-heading font-bold text-[10px] uppercase mb-1">${p.badge}</span>
                        <h3 class="font-heading font-extrabold text-xl">${p.name}</h3>
                        <p class="text-xs font-semibold text-olive-mid">${p.role}</p>
                    </div>
                </div>
                <p class="text-sm text-charcoal/80 leading-relaxed mb-4">${p.bio}</p>
            </div>
            <div class="pt-4 border-t border-charcoal/10 space-y-3">
                <p class="text-[11px] font-semibold text-charcoal/60">🏅 ${p.certifications}</p>
                <a href="agenda.html?trainer=${p.id}" class="block w-full text-center py-2.5 rounded-xl bg-forest text-cream font-heading font-bold text-xs hover:bg-forest-dark">
                    Ver Clases de ${p.name.split(' ')[0]} →
                </a>
            </div>
        </div>
    `).join('');
}

// --- 10. PORTALES DE STAFF Y ADMIN ---
function toggleStaffClassAttendees(classId) {
    const idx = state.expandedStaffClassIds.indexOf(classId);
    if (idx === -1) {
        state.expandedStaffClassIds.push(classId);
    } else {
        state.expandedStaffClassIds.splice(idx, 1);
    }
    renderStaffPortal();
}

function selectStaffPortalDate(dateISO) {
    if (!dateISO) return;
    if (isSundayISO(dateISO)) {
        showToast('Los domingos el estudio permanece cerrado.', 'info');
        return;
    }
    state.staffSelectedDate = dateISO;
    renderStaffPortal();
}

function renderStaffPortal() {
    const container = document.getElementById('staff-portal-content');
    if (!container) return;

    if (!state.session || state.session.role !== 'trainer' || !state.staff[state.session.data.id]) {
        const staffList = Object.values(state.staff);
        container.innerHTML = `
            <div class="max-w-md mx-auto bg-white rounded-3xl p-8 border border-charcoal/10 shadow-xl">
                <div class="w-14 h-14 rounded-2xl bg-forest text-lime flex items-center justify-center mx-auto mb-4 font-heading font-black text-xl">
                    🔒
                </div>
                <h1 class="font-heading font-black text-2xl text-charcoal text-center">Portal del Staff</h1>
                <p class="text-xs text-charcoal/70 text-center mt-2 mb-6">
                    Seleccioná tu perfil e ingresá tu contraseña de verificación para acceder a tu agenda de clases.
                </p>
                ${staffList.length === 0 ? `
                    <p class="text-xs text-center text-red-600 font-bold bg-red-50 p-4 rounded-2xl">No hay entrenadores activos en el sistema.</p>
                ` : `
                    <form onsubmit="handleStaffDirectLogin(event)" class="space-y-4">
                        <div>
                            <label class="block text-xs font-heading font-bold mb-1">Especialista *</label>
                            <select id="direct-staff-id" class="w-full px-4 py-2.5 rounded-xl bg-cream border border-charcoal/15 text-sm font-semibold">
                                ${staffList.map(s => `<option value="${s.id}">${s.name} — ${s.badge}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-heading font-bold mb-1">Contraseña de Verificación *</label>
                            <input type="password" id="direct-staff-pass" required placeholder="Ingresá tu contraseña" class="w-full px-4 py-2.5 rounded-xl bg-cream border border-charcoal/15 text-sm">
                        </div>
                        <p id="direct-staff-error" class="hidden text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200"></p>
                        <button type="submit" class="w-full py-3.5 rounded-xl bg-forest hover:bg-forest-dark text-lime font-heading font-extrabold text-xs cursor-pointer">
                            Verificar y Entrar a mi Agenda
                        </button>
                    </form>
                `}
            </div>
        `;
        return;
    }

    const trainerId = state.session.data.id;
    const trainer = state.staff[trainerId];
    const myClasses = state.classes.filter(c => c.trainerId === trainerId && c.day !== 'Domingo');
    const viewDate = state.staffSelectedDate || INITIAL_AGENDA_DATE;

    container.innerHTML = `
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-charcoal/10 mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div class="flex items-center gap-4">
                <div class="w-14 h-14 rounded-2xl ${trainer.accentBg} font-heading font-black text-lg flex items-center justify-center">${trainer.initials}</div>
                <div>
                    <span class="text-xs font-heading font-bold text-olive-mid uppercase">Agenda Verificada • Especialista</span>
                    <h1 class="font-heading font-black text-2xl">${trainer.name}</h1>
                    <p class="text-xs text-charcoal/70">${trainer.role}</p>
                </div>
            </div>
            <div class="flex flex-wrap items-center gap-3">
                <div class="bg-cream px-3.5 py-2 rounded-2xl border border-charcoal/15 flex items-center gap-2">
                    <label for="staff-date-selector" class="text-[11px] font-heading font-bold text-forest">📅 Ver fecha:</label>
                    <input type="date" id="staff-date-selector" value="${viewDate}" onchange="selectStaffPortalDate(this.value)" class="text-xs font-bold bg-transparent text-charcoal cursor-pointer">
                </div>
                <button type="button" onclick="logoutSession(); renderStaffPortal();" class="px-4 py-2.5 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 font-heading font-bold text-xs cursor-pointer">
                    Cerrar Sesión
                </button>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            ${myClasses.map(c => {
                const occurrenceDate = getNextDateForDayName(c.day, viewDate);
                const bookedMembers = getBookedMembersForClassOnDate(c.id, occurrenceDate);
                const totalBooked = getBookedCountForOccurrence(c.id, occurrenceDate);
                const isExpanded = state.expandedStaffClassIds.includes(c.id);

                return `
                <div class="bg-white rounded-2xl p-5 border ${isExpanded ? 'border-forest ring-2 ring-lime/70' : 'border-charcoal/10'} flex flex-col justify-between transition-all">
                    <div>
                        <div class="flex items-center justify-between gap-2">
                            <span class="px-2.5 py-1 rounded-lg bg-forest text-lime font-heading font-bold text-[11px]">${c.day} ${formatDateShortES(occurrenceDate)} • ${c.time}</span>
                            <span class="text-[11px] font-heading font-extrabold px-2 py-0.5 rounded-md ${bookedMembers.length > 0 ? 'bg-lime/40 text-charcoal' : 'bg-cream text-charcoal/60'}">
                                ${bookedMembers.length} web
                            </span>
                        </div>
                        <h3 class="font-heading font-extrabold text-base mt-3">${c.title}</h3>
                        <p class="text-xs text-charcoal/60 mt-1">${c.category} (${c.duration})</p>
                    </div>

                    <div class="mt-4 pt-3 border-t border-charcoal/10 space-y-3">
                        <div class="flex justify-between text-xs font-bold">
                            <span>Asistencia (${formatDateShortES(occurrenceDate)}):</span>
                            <span class="text-forest">${totalBooked} / ${c.capacity} alumnos</span>
                        </div>

                        <button type="button" onclick="toggleStaffClassAttendees('${c.id}')" class="w-full py-2.5 px-3 rounded-xl font-heading font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${isExpanded ? 'bg-forest text-lime' : 'bg-cream hover:bg-charcoal/10 text-charcoal border border-charcoal/10'}">
                            <span>👥 Ver Afiliados del ${formatDateShortES(occurrenceDate)} (${bookedMembers.length})</span>
                            <span>${isExpanded ? '▲' : '▼'}</span>
                        </button>

                        ${isExpanded ? `
                            <div class="bg-cream rounded-xl p-3 border border-charcoal/10 space-y-2">
                                <p class="text-[10px] font-heading font-extrabold uppercase tracking-wider text-olive-mid">
                                    Inscritos para ${c.day} ${formatDateReadable(occurrenceDate)}
                                </p>
                                ${bookedMembers.length === 0 ? `
                                    <p class="text-xs text-charcoal/60 italic py-2 text-center bg-white rounded-lg border border-charcoal/5">
                                        Ningún afiliado web reservó esta fecha específica aún.
                                    </p>
                                ` : `
                                    <ul class="space-y-2 max-h-56 overflow-y-auto pr-1">
                                        ${bookedMembers.map((member, idx) => {
                                            const payInfo = evaluateMemberPayment(member);
                                            const isPaid = member.paymentStatus === 'paid' && !payInfo.isOverdue;
                                            return `
                                                <li class="bg-white p-2.5 rounded-xl border border-charcoal/10 text-xs">
                                                    <div class="flex items-center justify-between gap-2">
                                                        <span class="font-heading font-extrabold text-charcoal">
                                                            ${idx + 1}. ${member.name}
                                                        </span>
                                                        <span class="text-[10px] font-heading font-bold px-2 py-0.5 rounded bg-olive-mid/15 text-olive-mid">
                                                            ${member.id || 'Socio'}
                                                        </span>
                                                    </div>
                                                    <div class="mt-1 text-[11px] text-charcoal/70 space-y-0.5">
                                                        <p>📋 ${member.plan || 'FIERI BALANCE'}</p>
                                                        ${member.phone ? `<p>📞 ${member.phone}</p>` : ''}
                                                        <p>✉️ ${member.email}</p>
                                                    </div>
                                                    <div class="mt-1.5 pt-1.5 border-t border-charcoal/5 flex items-center justify-between">
                                                        <span class="text-[10px] font-heading font-bold ${isPaid ? 'text-emerald-700' : 'text-amber-700'}">
                                                            ${isPaid ? '✓ Mensualidad al día' : `• ${payInfo.label}`}
                                                        </span>
                                                    </div>
                                                </li>
                                            `;
                                        }).join('')}
                                    </ul>
                                `}
                            </div>
                        ` : ''}
                    </div>
                </div>
                `;
            }).join('')}
        </div>
    `;
}

function switchAdminTab(tab) {
    state.adminTab = tab;
    renderAdminPanel();
}

async function handleAdminCreatePlan(e) {
    e.preventDefault();

    const name = document.getElementById('admin-plan-name').value.trim().toUpperCase();
    const category = document.getElementById('admin-plan-category').value.trim() || 'Entrenamiento Grupal';
    const priceNormal = document.getElementById('admin-plan-price-normal').value.trim();
    const priceNutrition = document.getElementById('admin-plan-price-nutrition').value.trim();
    const featuresRaw = document.getElementById('admin-plan-features').value;
    const featured = document.getElementById('admin-plan-featured').checked;
    const badgeText = document.getElementById('admin-plan-badge').value.trim();

    if (!name || !priceNormal || !priceNutrition) return;

    const features = featuresRaw
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);

    const newPlan = {
        id: 'plan_' + Date.now(),
        category,
        name,
        features: features.length > 0 ? features : ['Acompañamiento nutricional general.'],
        priceNormal,
        priceNutrition,
        featured,
        badgeText: featured ? (badgeText || 'Destacado') : badgeText
    };

    state.plans.push(newPlan);
    await saveState();
    renderPublicPlans();
    renderPlansSelectOptions();
    renderAdminPanel();
    showToast(`Membresía "${name}" creada y guardada permanentemente.`, 'success');
}

async function handleAdminDeletePlan(planId) {
    const targetPlan = state.plans.find(p => p.id === planId);
    if (!targetPlan) return;

    if (state.plans.length <= 1) {
        showToast('Debés mantener al menos una membresía activa en el sistema.', 'info');
        return;
    }

    if (!window.confirm(`¿Seguro que querés eliminar la membresía "${targetPlan.name}"? Dejará de aparecer en la página principal y en el registro de nuevos socios.`)) {
        return;
    }

    state.plans = state.plans.filter(p => p.id !== planId);
    await saveState();
    renderPublicPlans();
    renderPlansSelectOptions();
    renderAdminPanel();
    showToast(`Membresía "${targetPlan.name}" eliminada.`, 'info');
}

async function handleAdminCreateStaff(e) {
    e.preventDefault();

    const name = document.getElementById('admin-staff-name').value.trim();
    const role = document.getElementById('admin-staff-role').value.trim();
    const badge = document.getElementById('admin-staff-badge').value.trim() || 'Coach';
    const password = document.getElementById('admin-staff-pass').value.trim();
    const certifications = document.getElementById('admin-staff-certs').value.trim() || 'Especialista Certificado FIERI';
    const bio = document.getElementById('admin-staff-bio').value.trim() || 'Especialista dedicado al entrenamiento integral y bienestar de nuestros socios.';
    const accentBg = document.getElementById('admin-staff-color').value || 'bg-forest text-cream';

    if (!name || !role || !password) return;

    const id = 'staff_' + Date.now();
    state.staff[id] = {
        id,
        name,
        role,
        badge,
        password,
        bio,
        certifications,
        initials: generateInitials(name),
        accentBg
    };

    await saveState();
    renderStaffModalOptions();
    renderTrainers();
    renderAdminPanel();
    showToast(`${name} agregado al equipo de Staff y guardado.`, 'success');
}

async function handleAdminDeleteStaff(staffId) {
    const trainer = state.staff[staffId];
    if (!trainer) return;

    const remainingStaff = Object.values(state.staff).filter(s => s.id !== staffId);
    const assignedClasses = state.classes.filter(c => c.trainerId === staffId);

    if (assignedClasses.length > 0 && remainingStaff.length === 0) {
        showToast('No podés eliminar al único entrenador mientras tenga clases activas en la agenda.', 'info');
        return;
    }

    const confirmMsg = assignedClasses.length > 0
        ? `¿Eliminar a ${trainer.name} del staff? Tiene ${assignedClasses.length} clase(s) asignada(s) que se reasignarán automáticamente a ${remainingStaff[0].name}.`
        : `¿Seguro que querés eliminar a ${trainer.name} del staff?`;

    if (!window.confirm(confirmMsg)) return;

    if (assignedClasses.length > 0 && remainingStaff.length > 0) {
        const fallbackTrainerId = remainingStaff[0].id;
        state.classes.forEach(c => {
            if (c.trainerId === staffId) {
                c.trainerId = fallbackTrainerId;
            }
        });
    }

    delete state.staff[staffId];

    if (state.selectedTrainerFilter === staffId) {
        state.selectedTrainerFilter = null;
    }

    await saveState();
    renderStaffModalOptions();
    renderTrainers();
    renderClasses();
    renderAdminPanel();
    showToast(`${trainer.name} eliminado del staff.`, 'info');
}

async function updateMemberDueDate(email, newDateISO) {
    const key = email.trim().toLowerCase();
    const member = state.usersDB[key];
    if (!member || !newDateISO) return;

    member.paymentDueDate = newDateISO;
    evaluateMemberPayment(member);

    if (state.session && state.session.role === 'member' && state.session.data.email.toLowerCase() === key) {
        state.session.data = member;
    }

    await saveState();
    updateHeaderAndHeroUI();
    renderClasses();
    renderAdminPanel();
    showToast(`Fecha de vencimiento de ${member.name} actualizada al ${formatDateReadable(newDateISO)}.`, 'info');

    await processAutomaticPaymentReminders();
}

async function toggleMemberPaymentStatus(email) {
    const key = email.trim().toLowerCase();
    const member = state.usersDB[key];
    if (!member) return;

    const today = getTodayISO();

    if (member.paymentStatus === 'paid') {
        member.paymentStatus = 'pending';
        member.paymentDueDate = today;
    } else {
        member.paymentStatus = 'paid';
        const baseDate = (member.paymentDueDate && member.paymentDueDate > today)
            ? member.paymentDueDate
            : today;
        member.paymentDueDate = addMonthsISO(baseDate, 1);
    }

    if (state.session && state.session.role === 'member' && state.session.data.email.toLowerCase() === key) {
        state.session.data = member;
    }

    await saveState();
    updateHeaderAndHeroUI();
    renderClasses();
    renderAdminPanel();

    const statusText = member.paymentStatus === 'paid'
        ? `Pagado (Cubre hasta el ${formatDateReadable(member.paymentDueDate)})`
        : `Pendiente (Vencimiento: ${formatDateReadable(member.paymentDueDate)})`;
    showToast(`${member.name}: ${statusText}`, 'success');
}

async function deleteMembership(email, isSelfDelete = false) {
    const key = email.trim().toLowerCase();
    const member = state.usersDB[key];
    if (!member) return;

    const confirmMsg = isSelfDelete
        ? '¿Estás seguro/a de que querés eliminar permanentemente tu afiliación y cancelar todas tus reservas?'
        : `¿Seguro que querés eliminar la afiliación de ${member.name} (${member.email})? Se cancelarán también sus clases reservadas.`;

    if (!window.confirm(confirmMsg)) return;

    delete state.bookingsByUser[key];
    delete state.usersDB[key];

    if (state.session && state.session.role === 'member' && state.session.data.email.toLowerCase() === key) {
        state.session = null;
        state.userBookings = [];
    }

    await saveState();
    updateHeaderAndHeroUI();
    renderClasses();
    renderBookingsDrawerList();
    renderStaffPortal();
    renderAdminPanel();

    if (isSelfDelete) {
        closeBookingsDrawer();
        showToast('Tu afiliación fue eliminada correctamente.', 'info');
    } else {
        showToast(`Afiliación de ${member.name} eliminada.`, 'info');
    }
}

function renderAdminPanel() {
    const container = document.getElementById('admin-panel-content');
    if (!container) return;

    if (!state.session || state.session.role !== 'admin') {
        container.innerHTML = `
            <div class="max-w-md mx-auto bg-white rounded-3xl p-8 border border-charcoal/10 shadow-xl text-center">
                <div class="w-14 h-14 rounded-2xl bg-forest text-lime flex items-center justify-center mx-auto mb-4 font-heading font-black text-xl">
                    🔒
                </div>
                <h1 class="font-heading font-black text-2xl text-charcoal">Acceso Restringido</h1>
                <p class="text-xs text-charcoal/70 mt-2 mb-6">
                    Tenés que iniciar sesión con la contraseña de administrador para gestionar clases, membresías, staff y afiliados.
                </p>
                <form onsubmit="handleAdminDirectLogin(event)" class="space-y-3 text-left">
                    <div>
                        <label class="block text-xs font-heading font-bold mb-1">Contraseña de Administrador</label>
                        <input type="password" id="direct-admin-pass" required placeholder="••••••••••••" class="w-full px-4 py-2.5 rounded-xl bg-cream border border-charcoal/15 text-sm">
                    </div>
                    <button type="submit" class="w-full py-3.5 rounded-xl bg-forest hover:bg-forest-dark text-lime font-heading font-extrabold text-xs cursor-pointer">
                        Desbloquear Panel Admin
                    </button>
                </form>
            </div>
        `;
        return;
    }

    const membersList = Object.values(state.usersDB);
    const staffList = Object.values(state.staff);
    const plansList = state.plans || [];

    const adminHeaderTabs = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-charcoal/10 mb-8">
            <div>
                <div class="flex items-center gap-2">
                    <span class="text-[11px] font-heading font-bold uppercase tracking-wider text-olive-mid">Gestión Central</span>
                    <span class="text-[10px] font-heading font-extrabold px-2 py-0.5 rounded-full ${db ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                        ${db ? '☁️ Nube Conectada' : '⚠️ Modo Local (Configurá Firebase)'}
                    </span>
                </div>
                <h1 class="font-heading font-black text-2xl text-charcoal">Panel de Administración FIERI</h1>
            </div>
            <div class="flex flex-wrap gap-2">
                <button type="button" onclick="switchAdminTab('classes')" class="px-4 py-2.5 rounded-xl font-heading font-bold text-xs transition-all cursor-pointer ${state.adminTab === 'classes' ? 'bg-forest text-lime shadow-sm' : 'bg-cream text-charcoal hover:bg-charcoal/10'}">
                    Clases Fijas (${state.classes.length})
                </button>
                <button type="button" onclick="switchAdminTab('plans')" class="px-4 py-2.5 rounded-xl font-heading font-bold text-xs transition-all cursor-pointer ${state.adminTab === 'plans' ? 'bg-forest text-lime shadow-sm' : 'bg-cream text-charcoal hover:bg-charcoal/10'}">
                    Membresías (${plansList.length})
                </button>
                <button type="button" onclick="switchAdminTab('staff')" class="px-4 py-2.5 rounded-xl font-heading font-bold text-xs transition-all cursor-pointer ${state.adminTab === 'staff' ? 'bg-forest text-lime shadow-sm' : 'bg-cream text-charcoal hover:bg-charcoal/10'}">
                    Staff (${staffList.length})
                </button>
                <button type="button" onclick="switchAdminTab('members')" class="px-4 py-2.5 rounded-xl font-heading font-bold text-xs transition-all cursor-pointer ${state.adminTab === 'members' ? 'bg-forest text-lime shadow-sm' : 'bg-cream text-charcoal hover:bg-charcoal/10'}">
                    Afiliados (${membersList.length})
                </button>
                <button type="button" onclick="logoutSession(); renderAdminPanel();" class="px-4 py-2.5 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 font-heading font-bold text-xs cursor-pointer">
                    Cerrar Sesión
                </button>
            </div>
        </div>
    `;

    // PESTAÑA 1: CLASES FIJAS SEMANALES
    if (state.adminTab === 'classes') {
        container.innerHTML = `
            ${adminHeaderTabs}
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div class="lg:col-span-4 bg-white rounded-3xl p-6 border border-charcoal/10 h-fit">
                    <h2 class="font-heading font-black text-xl mb-1">+ Agregar Clase Fija</h2>
                    <p class="text-xs text-charcoal/65 mb-4">La clase queda fija todas las semanas en este horario, pero cada socio reserva solo las fechas específicas a las que va a asistir.</p>
                    <form onsubmit="handleAdminCreateClass(event)" class="space-y-3">
                        <div>
                            <label class="block text-xs font-bold mb-1">Título de la Clase *</label>
                            <input type="text" id="admin-cls-title" required placeholder="Ej. FIERI Funcional Matutino" class="w-full px-3.5 py-2 rounded-xl bg-cream border border-charcoal/15 text-sm">
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="block text-xs font-bold mb-1">Día Fijo (Lunes a Sábado) *</label>
                                <select id="admin-cls-day" required class="w-full px-3 py-2 rounded-xl bg-cream border border-charcoal/15 text-xs font-bold text-charcoal">
                                    ${DAYS.map(d => `<option value="${d}">${d}</option>`).join('')}
                                </select>
                            </div>
                            <div>
                                <label class="block text-xs font-bold mb-1">Hora Fija *</label>
                                <input type="text" id="admin-cls-time" required value="06:00 AM" placeholder="Ej. 06:00 AM" class="w-full px-3 py-2 rounded-xl bg-cream border border-charcoal/15 text-xs font-bold">
                            </div>
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="block text-xs font-bold mb-1">Especialista *</label>
                                <select id="admin-cls-trainer" required class="w-full px-3 py-2 rounded-xl bg-cream border border-charcoal/15 text-xs font-semibold">
                                    ${staffList.map(s => `<option value="${s.id}">${s.name} (${s.badge})</option>`).join('')}
                                </select>
                            </div>
                            <div>
                                <label class="block text-xs font-bold mb-1">Cupos por Fecha</label>
                                <input type="number" id="admin-cls-capacity" min="1" max="50" value="15" class="w-full px-3 py-2 rounded-xl bg-cream border border-charcoal/15 text-xs font-bold">
                            </div>
                        </div>
                        <div>
                            <label class="block text-xs font-bold mb-1">Categoría</label>
                            <select id="admin-cls-cat" class="w-full px-3 py-2 rounded-xl bg-cream border border-charcoal/15 text-xs font-semibold">
                                ${CATEGORIES.filter(c => c !== 'Todas').map(c => `<option value="${c}">${c}</option>`).join('')}
                            </select>
                        </div>
                        <button type="submit" ${staffList.length === 0 ? 'disabled' : ''} class="w-full py-3.5 rounded-xl bg-forest text-lime font-heading font-extrabold text-xs cursor-pointer mt-2 disabled:opacity-50">
                            Guardar Clase Fija Semanal
                        </button>
                    </form>
                </div>

                <div class="lg:col-span-8 bg-white rounded-3xl p-6 border border-charcoal/10">
                    <h2 class="font-heading font-black text-xl mb-4">Horario Fijo Semanal (${state.classes.length} clases)</h2>
                    <div class="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                        ${state.classes.map(c => {
                            const trainer = getTrainerSafe(c.trainerId);
                            const fullDateLabel = formatClassFixedScheduleFull(c);
                            return `
                                <div class="p-4 rounded-2xl bg-cream flex items-center justify-between gap-4 border border-charcoal/10">
                                    <div>
                                        <span class="text-[11px] font-heading font-bold text-olive-mid">${fullDateLabel} • ${c.time}</span>
                                        <h4 class="font-heading font-bold text-sm">${c.title}</h4>
                                        <p class="text-xs text-charcoal/60">${trainer.name} • Capacidad: ${c.capacity} cupos por fecha</p>
                                    </div>
                                    <button type="button" onclick="handleAdminDeleteClass('${c.id}')" class="px-3 py-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 font-heading font-bold text-xs cursor-pointer">
                                        Eliminar
                                    </button>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
        return;
    }

    // PESTAÑA 2: MEMBRESÍAS / PLANES
    if (state.adminTab === 'plans') {
        container.innerHTML = `
            ${adminHeaderTabs}
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div class="lg:col-span-5 bg-white rounded-3xl p-6 border border-charcoal/10 h-fit">
                    <h2 class="font-heading font-black text-xl mb-1">+ Crear Nueva Membresía</h2>
                    <p class="text-xs text-charcoal/65 mb-4">Se publicará con dos botones: afiliación normal y afiliación con consulta nutricional.</p>
                    <form onsubmit="handleAdminCreatePlan(event)" class="space-y-3">
                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="block text-xs font-bold mb-1">Nombre del Plan *</label>
                                <input type="text" id="admin-plan-name" required placeholder="Ej. FIERI PRO" class="w-full px-3.5 py-2 rounded-xl bg-cream border border-charcoal/15 text-sm">
                            </div>
                            <div>
                                <label class="block text-xs font-bold mb-1">Modalidad *</label>
                                <select id="admin-plan-category" class="w-full px-3 py-2 rounded-xl bg-cream border border-charcoal/15 text-xs font-semibold">
                                    <option value="Entrenamiento Grupal">Entrenamiento Grupal</option>
                                    <option value="Entrenamiento Personal">Entrenamiento Personal</option>
                                </select>
                            </div>
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="block text-xs font-bold mb-1">Precio Mensualidad *</label>
                                <input type="text" id="admin-plan-price-normal" required placeholder="Ej. ₡38.000" class="w-full px-3 py-2 rounded-xl bg-cream border border-charcoal/15 text-xs font-bold">
                            </div>
                            <div>
                                <label class="block text-xs font-bold mb-1">Precio + Consulta Nutrición *</label>
                                <input type="text" id="admin-plan-price-nutrition" required placeholder="Ej. ₡63.000" class="w-full px-3 py-2 rounded-xl bg-cream border border-charcoal/15 text-xs font-bold">
                            </div>
                        </div>
                        <div>
                            <label class="block text-xs font-bold mb-1">Incluye (un beneficio por línea) *</label>
                            <textarea id="admin-plan-features" rows="4" required placeholder="12 clases al mes&#10;Acompañamiento nutricional general.&#10;Programa de beneficios." class="w-full px.3.5 py-2 rounded-xl bg-cream border border-charcoal/15 text-xs"></textarea>
                        </div>
                        <div class="grid grid-cols-2 gap-2 items-center pt-1">
                            <div>
                                <label class="block text-xs font-bold mb-1">Etiqueta (Opcional)</label>
                                <input type="text" id="admin-plan-badge" placeholder="Ej. Más Elegido" class="w-full px-3 py-2 rounded-xl bg-cream border border-charcoal/15 text-xs">
                            </div>
                            <label class="flex items-center gap-2 text-xs font-heading font-bold text-forest cursor-pointer mt-4">
                                <input type="checkbox" id="admin-plan-featured" class="w-4 h-4 accent-forest rounded">
                                Destacar en verde oscuro
                            </label>
                        </div>
                        <button type="submit" class="w-full py-3.5 rounded-xl bg-forest hover:bg-forest-dark text-lime font-heading font-extrabold text-xs cursor-pointer mt-2">
                            Publicar Membresía
                        </button>
                    </form>
                </div>

                <div class="lg:col-span-7 bg-white rounded-3xl p-6 border border-charcoal/10">
                    <h2 class="font-heading font-black text-xl mb-4">Membresías Activas (${plansList.length})</h2>
                    <div class="space-y-3">
                        ${plansList.map(plan => `
                            <div class="p-5 rounded-2xl ${plan.featured ? 'bg-forest text-cream border-2 border-lime' : 'bg-cream text-charcoal border border-charcoal/10'} flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                <div class="space-y-1.5">
                                    <div class="flex items-center gap-2 flex-wrap">
                                        <span class="text-[10px] font-heading font-bold uppercase ${plan.featured ? 'text-lime' : 'text-olive-mid'}">${plan.category}</span>
                                        ${plan.badgeText ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-heading font-black uppercase ${plan.featured ? 'bg-lime text-charcoal' : 'bg-olive-mid text-cream'}">${plan.badgeText}</span>` : ''}
                                    </div>
                                    <h3 class="font-heading font-black text-lg">${plan.name}</h3>
                                    <ul class="pt-1 space-y-1 text-xs ${plan.featured ? 'text-cream/90' : 'text-charcoal/85'}">
                                        ${(plan.features || []).map(f => `<li>• ${f}</li>`).join('')}
                                    </ul>
                                    <div class="pt-2 flex flex-wrap gap-3 text-xs font-heading font-bold">
                                        <span class="px-2.5 py-1 rounded-lg ${plan.featured ? 'bg-cream/15 text-cream' : 'bg-white text-forest border border-charcoal/10'}">Normal: ${plan.priceNormal}</span>
                                        <span class="px-2.5 py-1 rounded-lg ${plan.featured ? 'bg-lime text-charcoal' : 'bg-forest text-lime'}">+ Consulta: ${plan.priceNutrition}</span>
                                    </div>
                                </div>
                                <button type="button" onclick="handleAdminDeletePlan('${plan.id}')" class="px-3.5 py-2 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 font-heading font-bold text-xs cursor-pointer shrink-0">
                                    Eliminar
                                </button>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
        return;
    }

    // PESTAÑA 3: STAFF
    if (state.adminTab === 'staff') {
        container.innerHTML = `
            ${adminHeaderTabs}
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div class="lg:col-span-5 bg-white rounded-3xl p-6 border border-charcoal/10 h-fit">
                    <h2 class="font-heading font-black text-xl mb-1">+ Agregar Entrenador al Staff</h2>
                    <p class="text-xs text-charcoal/65 mb-4">El nuevo especialista aparecerá en el equipo, agenda y podrá ingresar con su contraseña.</p>
                    <form onsubmit="handleAdminCreateStaff(event)" class="space-y-3">
                        <div>
                            <label class="block text-xs font-bold mb-1">Nombre Completo *</label>
                            <input type="text" id="admin-staff-name" required placeholder="Ej. Andrés Morales" class="w-full px-3.5 py-2 rounded-xl bg-cream border border-charcoal/15 text-sm">
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="block text-xs font-bold mb-1">Especialidad / Rol *</label>
                                <input type="text" id="admin-staff-role" required placeholder="Ej. Yoga & Movilidad" class="w-full px-3.5 py-2 rounded-xl bg-cream border border-charcoal/15 text-xs">
                            </div>
                            <div>
                                <label class="block text-xs font-bold mb-1">Etiqueta (Badge) *</label>
                                <input type="text" id="admin-staff-badge" required placeholder="Ej. Coach Movilidad" class="w-full px-3.5 py-2 rounded-xl bg-cream border border-charcoal/15 text-xs">
                            </div>
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="block text-xs font-bold mb-1">Contraseña Agenda *</label>
                                <input type="text" id="admin-staff-pass" required minlength="4" placeholder="Ej. andres2026" class="w-full px-3.5 py-2 rounded-xl bg-cream border border-charcoal/15 text-xs">
                            </div>
                            <div>
                                <label class="block text-xs font-bold mb-1">Color de Avatar</label>
                                <select id="admin-staff-color" class="w-full px-3 py-2 rounded-xl bg-cream border border-charcoal/15 text-xs font-semibold">
                                    <option value="bg-forest text-cream">Verde Oliva Oscuro</option>
                                    <option value="bg-olive-mid text-cream">Verde Musgo Medio</option>
                                    <option value="bg-lime text-charcoal">Arena Cálido</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label class="block text-xs font-bold mb-1">Certificaciones</label>
                            <input type="text" id="admin-staff-certs" placeholder="Ej. NSCA-CPT • Especialista Funcional" class="w-full px-3.5 py-2 rounded-xl bg-cream border border-charcoal/15 text-xs">
                        </div>
                        <div>
                            <label class="block text-xs font-bold mb-1">Biografía Breve</label>
                            <textarea id="admin-staff-bio" rows="2" placeholder="Describí su enfoque y experiencia..." class="w-full px-3.5 py-2 rounded-xl bg-cream border border-charcoal/15 text-xs"></textarea>
                        </div>
                        <button type="submit" class="w-full py-3.5 rounded-xl bg-forest hover:bg-forest-dark text-lime font-heading font-extrabold text-xs cursor-pointer mt-2">
                            Registrar en el Staff
                        </button>
                    </form>
                </div>

                <div class="lg:col-span-7 bg-white rounded-3xl p-6 border border-charcoal/10">
                    <h2 class="font-heading font-black text-xl mb-4">Equipo de Staff Activo (${staffList.length})</h2>
                    <div class="space-y-3">
                        ${staffList.map(s => {
                            const classCount = state.classes.filter(c => c.trainerId === s.id).length;
                            return `
                                <div class="p-4 rounded-2xl bg-cream border border-charcoal/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div class="flex items-start gap-3.5">
                                        <div class="w-12 h-12 rounded-xl ${s.accentBg} font-heading font-black text-sm flex items-center justify-center shrink-0">
                                            ${s.initials}
                                        </div>
                                        <div>
                                            <div class="flex items-center gap-2 flex-wrap">
                                                <h4 class="font-heading font-extrabold text-base text-charcoal">${s.name}</h4>
                                                <span class="px-2 py-0.5 rounded-md bg-olive-mid/15 text-olive-mid font-heading font-bold text-[10px] uppercase">${s.badge}</span>
                                            </div>
                                            <p class="text-xs font-semibold text-olive-mid mt-0.5">${s.role}</p>
                                            <p class="text-[11px] text-charcoal/70 mt-1">
                                                Clases asignadas: <strong>${classCount}</strong> • Clave agenda: <code class="bg-white px-1.5 py-0.5 rounded border border-charcoal/10 font-bold">${s.password}</code>
                                            </p>
                                        </div>
                                    </div>
                                    <button type="button" onclick="handleAdminDeleteStaff('${s.id}')" class="px-3.5 py-2 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 font-heading font-bold text-xs cursor-pointer shrink-0">
                                        Eliminar del Staff
                                    </button>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
        return;
    }

    // PESTAÑA 4: AFILIADOS
    container.innerHTML = `
        ${adminHeaderTabs}
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-charcoal/10">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                <div>
                    <h2 class="font-heading font-black text-xl text-charcoal">Directorio de Afiliados y Recordatorios de Pago</h2>
                    <p class="text-xs text-charcoal/65 mt-1">El sistema envía automáticamente un correo 3 días antes del vencimiento y otro el mismo día de pago.</p>
                </div>
                <span class="inline-block px-3.5 py-1.5 rounded-xl bg-lime/45 text-charcoal font-heading font-extrabold text-xs">
                    Hoy: ${formatDateReadable(getTodayISO())} • Afiliados: ${membersList.length}
                </span>
            </div>

            ${membersList.length === 0 ? `
                <div class="bg-cream rounded-2xl p-10 text-center border border-charcoal/10">
                    <p class="font-heading font-bold text-base text-charcoal">Aún no hay afiliados registrados</p>
                    <p class="text-xs text-charcoal/60 mt-1">Cuando los usuarios creen su afiliación desde el portal, van a aparecer acá con todos sus datos.</p>
                </div>
            ` : `
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    ${membersList.map(member => {
                        const payInfo = evaluateMemberPayment(member);
                        const isPaid = member.paymentStatus === 'paid' && !payInfo.isOverdue;
                        const emailKey = member.email.trim().toLowerCase();
                        const memberTokens = Array.isArray(state.bookingsByUser[emailKey]) ? state.bookingsByUser[emailKey] : [];
                        const memberOccurrences = memberTokens
                            .map(tok => {
                                const parsed = parseBookingToken(tok);
                                if (!parsed) return null;
                                const cls = state.classes.find(c => c.id === parsed.classId);
                                if (!cls) return null;
                                return { cls, dateISO: parsed.dateISO };
                            })
                            .filter(Boolean);

                        const sent3d = member.remindersSent && member.remindersSent[`${member.paymentDueDate}_3d`];
                        const sent0d = member.remindersSent && member.remindersSent[`${member.paymentDueDate}_0d`];

                        return `
                            <div class="bg-cream rounded-2xl p-5 border ${isPaid ? 'border-forest/30' : 'border-red-300'} flex flex-col justify-between">
                                <div>
                                    <div class="flex items-center justify-between gap-2 mb-3">
                                        <span class="px-2.5 py-1 rounded-lg bg-forest text-lime font-heading font-extrabold text-xs">
                                            ${member.id || '#FIE-0000'}
                                        </span>
                                        <span class="text-[11px] font-heading font-extrabold px-2.5 py-1 rounded-full ${isPaid ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-red-100 text-red-800 border border-red-300'}">
                                            ${isPaid ? '✓ Mensualidad Pagada' : `🔒 ${payInfo.label}`}
                                        </span>
                                    </div>

                                    <div class="flex items-center gap-2 flex-wrap">
                                        <h3 class="font-heading font-extrabold text-lg text-charcoal">${member.name}</h3>
                                        ${member.emailVerified ? `<span class="text-[10px] font-heading font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">✓ Correo Verificado</span>` : ''}
                                    </div>
                                    
                                    <div class="mt-3 space-y-1.5 text-xs text-charcoal/80 bg-white p-3.5 rounded-xl border border-charcoal/10">
                                        <p><strong>Correo:</strong> ${member.email}</p>
                                        <p><strong>Teléfono:</strong> ${member.phone || 'No registrado'}</p>
                                        <p><strong>Membresía:</strong> ${member.plan || 'FIERI BALANCE'}</p>
                                        <p><strong>Objetivo:</strong> ${member.goal || 'Bienestar General'}</p>
                                        ${member.joinedAt ? `<p><strong>Fecha de Afiliación:</strong> ${member.joinedAt}</p>` : ''}
                                        <div class="pt-1.5 mt-1.5 border-t border-charcoal/10">
                                            <label class="block text-[11px] font-heading font-bold text-olive-mid mb-1">Fecha de Vencimiento / Pago:</label>
                                            <input type="date" value="${member.paymentDueDate || addMonthsISO(getTodayISO(), 1)}" onchange="updateMemberDueDate('${member.email}', this.value)" class="w-full px-2.5 py-1.5 rounded-lg bg-cream border border-charcoal/20 text-xs font-bold text-charcoal">
                                        </div>
                                        <div class="pt-1.5 mt-1.5 border-t border-charcoal/10 space-y-1 text-[11px]">
                                            <p class="font-heading font-bold text-olive-mid">Estado de Recordatorios por Correo:</p>
                                            <p>${sent3d ? `✅ Aviso 3 días antes enviado (${formatDateReadable(sent3d)})` : '⏳ Aviso 3 días antes: Pendiente'}</p>
                                            <p>${sent0d ? `✅ Aviso día de pago enviado (${formatDateReadable(sent0d)})` : '⏳ Aviso día de pago: Pendiente'}</p>
                                        </div>
                                    </div>

                                    <div class="mt-4 pt-3 border-t border-charcoal/10">
                                        <p class="text-[11px] font-heading font-bold uppercase text-charcoal/60 mb-2">
                                            Fechas Reservadas (${memberOccurrences.length}):
                                        </p>
                                        ${memberOccurrences.length === 0 ? `
                                            <p class="text-xs text-charcoal/50 italic">Sin reservas activas</p>
                                        ` : `
                                            <ul class="space-y-1">
                                                ${memberOccurrences.map(({ cls, dateISO }) => `
                                                    <li class="text-xs bg-white px-2.5 py-1.5 rounded-lg border border-charcoal/10 flex justify-between">
                                                        <span class="font-semibold truncate pr-2">${cls.title}</span>
                                                        <span class="text-olive-mid font-bold whitespace-nowrap">${formatDateShortES(dateISO)} • ${cls.time}</span>
                                                    </li>
                                                `).join('')}
                                            </ul>
                                        `}
                                    </div>
                                </div>

                                <div class="mt-5 pt-3 border-t border-charcoal/10 flex flex-col gap-2">
                                    <div class="grid grid-cols-2 gap-1.5">
                                        <button type="button" onclick="sendManualPaymentReminder('${member.email}', '3_days_before')" class="py-2 px-2 rounded-xl bg-white hover:bg-forest/10 border border-forest/20 text-forest font-heading font-bold text-[11px] cursor-pointer">
                                            ✉️ Enviar Aviso -3d
                                        </button>
                                        <button type="button" onclick="sendManualPaymentReminder('${member.email}', 'due_today')" class="py-2 px-2 rounded-xl bg-white hover:bg-forest/10 border border-forest/20 text-forest font-heading font-bold text-[11px] cursor-pointer">
                                            ✉️ Enviar Aviso Hoy
                                        </button>
                                    </div>
                                    <button type="button" onclick="toggleMemberPaymentStatus('${member.email}')" class="w-full py-2.5 px-3 rounded-xl font-heading font-bold text-xs transition-colors cursor-pointer ${isPaid ? 'bg-lime/60 hover:bg-lime text-charcoal' : 'bg-forest hover:bg-forest-dark text-lime'}">
                                        ${isPaid ? 'Marcar como Pago Pendiente' : '✓ Registrar Pago (+1 Mes)'}
                                    </button>
                                    <button type="button" onclick="deleteMembership('${member.email}', false)" class="w-full py-2 px-3 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 font-heading font-bold text-xs transition-colors cursor-pointer">
                                        Eliminar Afiliación
                                    </button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            `}
        </div>
    `;
}

// --- 11. INTERACCIONES ---
function selectDay(day) {
    if (day === 'Domingo') return;
    state.selectedDay = day;
    state.selectedDateFilter = getNextDateForDayName(day);
    renderDayFilters();
    renderClasses();
}

function selectAgendaDate(dateISO) {
    if (!dateISO) {
        selectDay(state.selectedDay || 'Lunes');
        return;
    }

    if (isSundayISO(dateISO)) {
        showToast('Los domingos el estudio permanece cerrado. Seleccioná una fecha de Lunes a Sábado.', 'info');
        renderDayFilters();
        return;
    }

    state.selectedDateFilter = dateISO;
    state.selectedDay = getDayNameFromISO(dateISO);
    renderDayFilters();
    renderClasses();
}

function selectCategory(cat) { state.selectedCategory = cat; renderCategoryFilters(); renderClasses(); }
function clearTrainerFilter() { state.selectedTrainerFilter = null; renderCategoryFilters(); renderClasses(); }

async function handleBookClass(classId, dateISO = null) {
    const targetDate = dateISO || state.selectedDateFilter || getNextDateForDayName(state.selectedDay);

    if (!state.session || state.session.role !== 'member') {
        state.pendingClassId = makeBookingToken(classId, targetDate);
        openAuthModal('member', 'login');
        showToast('Iniciá sesión con tu cuenta de afiliado para reservar.', 'info');
        return;
    }

    const cls = state.classes.find(c => c.id === classId);
    if (!cls) return;

    const eligibility = checkClassBookingEligibility(state.session.data, targetDate);
    await saveState();

    if (!eligibility.allowed) {
        updateHeaderAndHeroUI();
        renderClasses();
        renderBookingsDrawerList();
        showToast(eligibility.message, 'info');
        return;
    }

    const token = makeBookingToken(classId, targetDate);

    if (state.userBookings.includes(token)) {
        showToast(`Ya tenés reservada esta clase para el ${formatDateReadable(targetDate)}.`, 'info');
        return;
    }

    const currentBooked = getBookedCountForOccurrence(classId, targetDate);
    if (currentBooked >= cls.capacity) {
        showToast('Los cupos para esta fecha específica ya se agotaron.', 'info');
        return;
    }

    state.userBookings.push(token);
    await saveState();
    updateHeaderAndHeroUI();
    renderClasses();
    renderBookingsDrawerList();
    renderStaffPortal();
    showToast(`¡Reservado solo para el ${cls.day} ${formatDateShortES(targetDate)} a las ${cls.time}!`, 'success');
}

async function cancelBooking(token) {
    if (!state.session || state.session.role !== 'member') return;

    const idx = state.userBookings.indexOf(token);
    if (idx === -1) return;
    state.userBookings.splice(idx, 1);

    await saveState();
    updateHeaderAndHeroUI();
    renderClasses();
    renderBookingsDrawerList();
    renderStaffPortal();
    showToast('Reserva puntual cancelada.', 'info');
}

async function handleAdminCreateClass(e) {
    e.preventDefault();

    const dayName = document.getElementById('admin-cls-day').value;
    const timeValue = document.getElementById('admin-cls-time').value.trim();
    const titleValue = document.getElementById('admin-cls-title').value.trim();
    const trainerId = document.getElementById('admin-cls-trainer').value;
    const category = document.getElementById('admin-cls-cat').value;
    const capacityInput = parseInt(document.getElementById('admin-cls-capacity').value, 10);
    const capacity = (!isNaN(capacityInput) && capacityInput > 0) ? capacityInput : 15;

    if (!dayName || dayName === 'Domingo' || !timeValue || !titleValue) return;

    const newCls = {
        id: 'c' + Date.now(),
        title: titleValue,
        day: dayName,
        time: timeValue,
        duration: '50 min',
        trainerId,
        category,
        capacity,
        baseBooked: 0
    };

    state.classes.unshift(newCls);
    await saveState();
    renderAdminPanel();
    renderClasses();
    showToast(`Clase fija agregada para todos los ${dayName} a las ${timeValue}.`, 'success');
}

async function handleAdminDeleteClass(id) {
    state.classes = state.classes.filter(c => c.id !== id);
    await saveState();
    renderAdminPanel();
    renderClasses();
    showToast('Clase eliminada.', 'info');
}

// --- 12. AUTH MODALS, VERIFICACIÓN DE CORREO & DRAWER ---
function clearAuthErrors() {
    ['member-register-error', 'member-otp-error', 'member-login-error', 'staff-login-error', 'admin-login-error', 'direct-staff-error'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.classList.add('hidden');
            el.textContent = '';
        }
    });
}

function resetEmailLiveStatus() {
    const statusEl = document.getElementById('reg-email-live-status');
    if (statusEl) {
        statusEl.classList.add('hidden');
        statusEl.textContent = '';
    }
}

function openAuthModal(role = 'member', mode = 'register') {
    const modal = document.getElementById('auth-modal');
    if (!modal) return;
    clearAuthErrors();
    renderStaffModalOptions();
    renderPlansSelectOptions();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    switchAuthTab(role);
    if (role === 'member') setMemberAuthMode(mode);
}

function closeAuthModal() {
    const modal = document.getElementById('auth-modal');
    if (!modal) return;
    clearAuthErrors();
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function switchAuthTab(role) {
    clearAuthErrors();
    if (role === 'trainer') {
        renderStaffModalOptions();
    }
    ['member', 'trainer', 'admin'].forEach(r => {
        const tab = document.getElementById(`tab-role-${r}`);
        const panel = document.getElementById(`auth-panel-${r}`);
        if (!tab || !panel) return;
        if (r === role) {
            tab.className = 'py-2 rounded-xl font-heading font-bold text-xs bg-forest text-lime shadow-xs cursor-pointer';
            panel.classList.remove('hidden');
        } else {
            tab.className = 'py-2 rounded-xl font-heading font-bold text-xs text-charcoal/70 cursor-pointer';
            panel.classList.add('hidden');
        }
    });
}

function setMemberAuthMode(mode) {
    clearAuthErrors();
    state.pendingVerificationUser = null;

    const regForm = document.getElementById('form-member-register');
    const otpForm = document.getElementById('form-member-verify-otp');
    const logForm = document.getElementById('form-member-login');
    const btnReg = document.getElementById('btn-mode-register');
    const btnLog = document.getElementById('btn-mode-login');
    if (!regForm || !logForm) return;

    if (otpForm) otpForm.classList.add('hidden');

    if (mode === 'register') {
        regForm.classList.remove('hidden');
        logForm.classList.add('hidden');
        btnReg.className = 'text-forest border-b-2 border-lime pb-1 cursor-pointer';
        btnLog.className = 'text-charcoal/60 pb-1 cursor-pointer';
    } else {
        regForm.classList.add('hidden');
        logForm.classList.remove('hidden');
        btnLog.className = 'text-forest border-b-2 border-lime pb-1 cursor-pointer';
        btnReg.className = 'text-charcoal/60 pb-1 cursor-pointer';
    }
}

function cancelEmailVerification() {
    state.pendingVerificationUser = null;
    clearAuthErrors();
    const regForm = document.getElementById('form-member-register');
    const otpForm = document.getElementById('form-member-verify-otp');
    if (otpForm) otpForm.classList.add('hidden');
    if (regForm) regForm.classList.remove('hidden');
}

async function handleMemberRegister(e) {
    e.preventDefault();
    clearAuthErrors();

    const nameInput = document.getElementById('reg-name');
    const emailInput = document.getElementById('reg-email');
    const phoneInput = document.getElementById('reg-phone');
    const passInput = document.getElementById('reg-password');
    const planInput = document.getElementById('reg-plan');
    const goalInput = document.getElementById('reg-goal');
    const errorEl = document.getElementById('member-register-error');
    const liveStatusEl = document.getElementById('reg-email-live-status');
    const submitBtn = document.getElementById('btn-submit-register');

    const name = nameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const phone = phoneInput ? phoneInput.value.trim() : '';
    const password = passInput ? passInput.value : '';
    const defaultPlanLabel = (state.plans && state.plans[0])
        ? getPlanOptionLabels(state.plans[0]).normalLabel
        : 'FIERI ESSENTIAL — Plan Normal (₡27.000)';
    const plan = planInput ? planInput.value : defaultPlanLabel;
    const goal = goalInput ? goalInput.value : 'Energía & Salud';

    if (!name || !email || !password) return;

    if (state.usersDB[email]) {
        if (errorEl) {
            errorEl.textContent = 'Este correo ya está afiliado. Cambiá a "Ya soy Socio" para iniciar sesión con tu contraseña.';
            errorEl.classList.remove('hidden');
        }
        return;
    }

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Verificando correo y enviando código...';
    }
    if (liveStatusEl) {
        liveStatusEl.textContent = '⏳ Comprobando dominio y enviando código a tu bandeja...';
        liveStatusEl.className = 'text-[11px] font-semibold mt-1 text-olive-mid';
        liveStatusEl.classList.remove('hidden');
    }

    const emailCheck = await verifyEmailDomainExists(email);

    if (!emailCheck.valid) {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Enviar Código al Correo →';
        }
        if (liveStatusEl) {
            liveStatusEl.textContent = '✕ Correo inválido o inexistente';
            liveStatusEl.className = 'text-[11px] font-bold mt-1 text-red-600';
        }
        if (errorEl) {
            errorEl.textContent = emailCheck.reason;
            errorEl.classList.remove('hidden');
        }
        return;
    }

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const sendResult = await dispatchVerificationEmail(email, name, otpCode);

    if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Enviar Código al Correo →';
    }

    if (!sendResult.ok) {
        if (liveStatusEl) {
            liveStatusEl.textContent = '✕ No se pudo enviar el código al correo';
            liveStatusEl.className = 'text-[11px] font-bold mt-1 text-red-600';
        }
        if (errorEl) {
            errorEl.textContent = sendResult.error;
            errorEl.classList.remove('hidden');
        }
        return;
    }

    if (liveStatusEl) {
        liveStatusEl.textContent = '✓ Código enviado a tu correo electrónico';
        liveStatusEl.className = 'text-[11px] font-bold mt-1 text-emerald-700';
    }

    state.pendingVerificationUser = {
        name,
        email,
        phone,
        password,
        plan,
        goal,
        otpCode
    };

    const regForm = document.getElementById('form-member-register');
    const otpForm = document.getElementById('form-member-verify-otp');
    const instructionEl = document.getElementById('otp-instruction-text');
    const otpInput = document.getElementById('reg-otp-code');

    if (regForm) regForm.classList.add('hidden');
    if (otpForm) otpForm.classList.remove('hidden');
    if (instructionEl) {
        instructionEl.innerHTML = `Te enviamos un código de 6 dígitos a <strong>${email}</strong>. Revisá tu bandeja de entrada (o carpeta de Spam) e ingresalo abajo:`;
    }

    if (otpInput) {
        otpInput.value = '';
        otpInput.focus();
    }
}

async function resendVerificationOTP() {
    clearAuthErrors();
    if (!state.pendingVerificationUser) return;

    const newCode = String(Math.floor(100000 + Math.random() * 900000));
    const errorEl = document.getElementById('member-otp-error');

    const sendResult = await dispatchVerificationEmail(
        state.pendingVerificationUser.email,
        state.pendingVerificationUser.name,
        newCode
    );

    if (!sendResult.ok) {
        if (errorEl) {
            errorEl.textContent = sendResult.error;
            errorEl.classList.remove('hidden');
        }
        return;
    }

    state.pendingVerificationUser.otpCode = newCode;
    showToast(`Nuevo código enviado a ${state.pendingVerificationUser.email}.`, 'success');
}

async function handleVerifyMemberOTP(e) {
    e.preventDefault();
    clearAuthErrors();

    const pending = state.pendingVerificationUser;
    const otpInput = document.getElementById('reg-otp-code');
    const errorEl = document.getElementById('member-otp-error');

    if (!pending || !otpInput) return;

    if (otpInput.value.trim() !== pending.otpCode) {
        if (errorEl) {
            errorEl.textContent = 'El código ingresado no coincide. Verificá los 6 dígitos e intentá de nuevo.';
            errorEl.classList.remove('hidden');
        }
        return;
    }

    const today = getTodayISO();
    const nextMonthDueDate = addMonthsISO(today, 1);

    const userData = {
        id: `#FIE-${Math.floor(1000 + Math.random() * 9000)}`,
        name: pending.name,
        email: pending.email,
        emailVerified: true,
        phone: pending.phone,
        password: pending.password,
        plan: pending.plan,
        goal: pending.goal,
        paymentStatus: 'pending',
        paymentDueDate: nextMonthDueDate,
        remindersSent: {},
        joinedAt: formatDateReadable(today)
    };

    state.usersDB[pending.email] = userData;
    state.bookingsByUser[pending.email] = [];
    state.session = { role: 'member', data: userData };
    state.userBookings = state.bookingsByUser[pending.email];
    state.pendingVerificationUser = null;

    await saveState();

    ['reg-name', 'reg-email', 'reg-phone', 'reg-password', 'reg-otp-code'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    resetEmailLiveStatus();

    closeAuthModal();
    updateHeaderAndHeroUI();
    renderClasses();
    renderBookingsDrawerList();
    showToast(`¡Correo verificado y afiliación activada! Vencimiento: ${formatDateReadable(userData.paymentDueDate)}.`, 'success');

    if (state.pendingClassId) {
        const parsed = parseBookingToken(state.pendingClassId);
        state.pendingClassId = null;
        if (parsed) await handleBookClass(parsed.classId, parsed.dateISO);
    }
}

async function handleMemberLogin(e) {
    e.preventDefault();
    clearAuthErrors();

    const emailInput = document.getElementById('login-email');
    const passInput = document.getElementById('login-password');
    const errorEl = document.getElementById('member-login-error');

    const email = emailInput.value.trim().toLowerCase();
    const password = passInput ? passInput.value : '';

    if (!email || !password) return;

    const registeredUser = state.usersDB[email];
    if (!registeredUser) {
        if (errorEl) {
            errorEl.textContent = 'Este correo no figura como afiliado. Por favor seleccioná "Crear Afiliación" para registrarte.';
            errorEl.classList.remove('hidden');
        }
        return;
    }

    if (registeredUser.password !== password) {
        if (errorEl) {
            errorEl.textContent = 'Contraseña incorrecta. Verificá tus credenciales e intentá de nuevo.';
            errorEl.classList.remove('hidden');
        }
        return;
    }

    evaluateMemberPayment(registeredUser);
    state.session = { role: 'member', data: registeredUser };
    syncActiveMemberBookings();

    await saveState();
    emailInput.value = '';
    if (passInput) passInput.value = '';

    closeAuthModal();
    updateHeaderAndHeroUI();
    renderClasses();
    renderBookingsDrawerList();
    showToast(`Credenciales verificadas. ¡Hola, ${registeredUser.name}!`, 'success');

    if (state.pendingClassId) {
        const parsed = parseBookingToken(state.pendingClassId);
        state.pendingClassId = null;
        if (parsed) await handleBookClass(parsed.classId, parsed.dateISO);
    }
}

function selectStaffForLogin(staffId) {
    const trainer = state.staff[staffId];
    if (!trainer) return;

    state.selectedStaffForLogin = staffId;
    clearAuthErrors();

    Object.keys(state.staff).forEach(id => {
        const btn = document.getElementById(`staff-option-${id}`);
        const badge = document.getElementById(`staff-check-${id}`);
        if (!btn || !badge) return;

        if (id === staffId) {
            btn.classList.add('border-forest', 'ring-2', 'ring-lime', 'bg-forest/5');
            badge.classList.remove('hidden');
        } else {
            btn.classList.remove('border-forest', 'ring-2', 'ring-lime', 'bg-forest/5');
            badge.classList.add('hidden');
        }
    });

    const form = document.getElementById('form-staff-login');
    const label = document.getElementById('staff-pass-label');
    const passInput = document.getElementById('staff-password-input');

    if (label) label.textContent = `2. Contraseña de ${trainer.name.split(' ')[0]} *`;
    if (form) form.classList.remove('hidden');
    if (passInput) {
        passInput.value = '';
        passInput.focus();
    }
}

function handleStaffLoginSubmit(e) {
    e.preventDefault();
    clearAuthErrors();

    const staffId = state.selectedStaffForLogin;
    const trainer = staffId ? state.staff[staffId] : null;
    const passInput = document.getElementById('staff-password-input');
    const errorEl = document.getElementById('staff-login-error');

    if (!trainer) {
        if (errorEl) {
            errorEl.textContent = 'Por favor seleccioná primero tu perfil de especialista.';
            errorEl.classList.remove('hidden');
        }
        return;
    }

    if (passInput.value === trainer.password) {
        passInput.value = '';
        const { password, ...safeTrainerData } = trainer;
        state.session = { role: 'trainer', data: safeTrainerData };
        state.userBookings = [];
        saveLocalCacheOnly();
        window.location.href = 'portal-staff.html';
    } else {
        if (errorEl) {
            errorEl.textContent = `Contraseña incorrecta para ${trainer.name}.`;
            errorEl.classList.remove('hidden');
        }
        showToast('Contraseña de entrenador incorrecta.', 'info');
    }
}

function handleStaffDirectLogin(e) {
    e.preventDefault();
    clearAuthErrors();

    const staffId = document.getElementById('direct-staff-id').value;
    const passInput = document.getElementById('direct-staff-pass');
    const errorEl = document.getElementById('direct-staff-error');
    const trainer = state.staff[staffId];

    if (!trainer) return;

    if (passInput.value === trainer.password) {
        passInput.value = '';
        const { password, ...safeTrainerData } = trainer;
        state.session = { role: 'trainer', data: safeTrainerData };
        state.userBookings = [];
        saveLocalCacheOnly();
        updateHeaderAndHeroUI();
        renderStaffPortal();
        showToast(`Bienvenido/a a tu agenda, ${trainer.name}.`, 'success');
    } else {
        if (errorEl) {
            errorEl.textContent = `Contraseña incorrecta para ${trainer.name}.`;
            errorEl.classList.remove('hidden');
        }
        showToast('Contraseña incorrecta.', 'info');
    }
}

function handleAdminLoginSubmit(e) {
    e.preventDefault();
    const passInput = document.getElementById('admin-password-input');
    const errorEl = document.getElementById('admin-login-error');

    if (passInput.value === ADMIN_PASSWORD) {
        if (errorEl) errorEl.classList.add('hidden');
        passInput.value = '';
        state.session = { role: 'admin', data: { name: 'Admin FIERI' } };
        state.userBookings = [];
        saveLocalCacheOnly();
        window.location.href = 'admin.html';
    } else {
        if (errorEl) {
            errorEl.textContent = 'Contraseña incorrecta. Intentá de nuevo.';
            errorEl.classList.remove('hidden');
        }
        showToast('Contraseña de administrador incorrecta.', 'info');
    }
}

function handleAdminDirectLogin(e) {
    e.preventDefault();
    const passInput = document.getElementById('direct-admin-pass');
    if (passInput.value === ADMIN_PASSWORD) {
        state.session = { role: 'admin', data: { name: 'Admin FIERI' } };
        state.userBookings = [];
        saveLocalCacheOnly();
        updateHeaderAndHeroUI();
        renderAdminPanel();
        showToast('Acceso concedido al Panel Admin.', 'success');
    } else {
        showToast('Contraseña incorrecta.', 'info');
    }
}

function handleActiveBadgeClick() {
    if (!state.session) return;
    if (state.session.role === 'trainer') window.location.href = 'portal-staff.html';
    else if (state.session.role === 'admin') window.location.href = 'admin.html';
    else openBookingsDrawer();
}

function logoutSession() {
    state.session = null;
    state.userBookings = [];
    saveLocalCacheOnly();
    updateHeaderAndHeroUI();
    renderClasses();
    renderBookingsDrawerList();
    closeBookingsDrawer();
    showToast('Sesión cerrada. Tus datos siguen guardados de forma segura.', 'info');
}

function openBookingsDrawer() {
    renderBookingsDrawerList();
    const drawer = document.getElementById('bookings-drawer');
    if (drawer) drawer.classList.remove('hidden');
}

function closeBookingsDrawer() {
    const drawer = document.getElementById('bookings-drawer');
    if (drawer) drawer.classList.add('hidden');
}

function renderBookingsDrawerList() {
    const list = document.getElementById('drawer-bookings-list');
    const footer = document.getElementById('drawer-footer-actions');
    if (!list) return;

    if (!state.session || state.session.role !== 'member') {
        if (footer) {
            footer.innerHTML = `
                <a href="agenda.html" onclick="closeBookingsDrawer()" class="block w-full text-center py-3.5 rounded-xl bg-forest text-cream font-heading font-bold text-xs">
                    Explorá Más Horarios
                </a>
            `;
        }
        list.innerHTML = `
            <div class="text-center py-8 space-y-3 bg-white rounded-2xl p-6 border border-charcoal/10">
                <p class="text-sm font-heading font-bold text-charcoal">Iniciá sesión para ver tus reservas</p>
                <p class="text-xs text-charcoal/65 leading-relaxed">
                    Por privacidad, las reservas de cada socio solo son visibles cuando tiene su sesión activa.
                </p>
                <button type="button" onclick="closeBookingsDrawer(); openAuthModal('member', 'login')" class="px-5 py-2.5 rounded-xl bg-forest hover:bg-forest-dark text-lime font-heading font-bold text-xs cursor-pointer">
                    Iniciar Sesión Socio
                </button>
            </div>
        `;
        return;
    }

    const payInfo = evaluateMemberPayment(state.session.data);
    const statusBanner = `
        <div class="p-3.5 rounded-2xl border space-y-1 text-xs ${!payInfo.isOverdue ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-900'}">
            <div class="flex items-center justify-between">
                <span class="font-bold">Estado mensualidad:</span>
                <span class="font-heading font-extrabold">${payInfo.label}</span>
            </div>
            <p class="text-[11px] opacity-80">Cobertura hasta el: <strong>${formatDateReadable(payInfo.dueDate)}</strong></p>
            ${payInfo.isOverdue
                ? `<p class="text-[11px] font-bold pt-1">⚠️ Reservas bloqueadas hasta registrar el pago.</p>`
                : `<p class="text-[11px] opacity-75 pt-0.5">Cada reserva corresponde únicamente a la fecha específica que elegiste.</p>`}
        </div>
    `;

    if (footer) {
        footer.innerHTML = `
            <a href="agenda.html" onclick="closeBookingsDrawer()" class="block w-full text-center py-3.5 rounded-xl bg-forest text-cream font-heading font-bold text-xs">
                Explorá Más Horarios
            </a>
            <button type="button" onclick="deleteMembership('${state.session.data.email}', true)" class="w-full py-2.5 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 font-heading font-bold text-xs cursor-pointer">
                Eliminar mi Afiliación
            </button>
        `;
    }

    if (state.userBookings.length === 0) {
        list.innerHTML = `
            ${statusBanner}
            <p class="text-sm text-charcoal/60 text-center py-8">Hola ${state.session.data.name}, aún no tenés fechas reservadas.</p>
        `;
        return;
    }

    const sortedTokens = [...state.userBookings].sort((a, b) => {
        const pa = parseBookingToken(a);
        const pb = parseBookingToken(b);
        return (pa?.dateISO || '').localeCompare(pb?.dateISO || '');
    });

    list.innerHTML = statusBanner + sortedTokens.map(token => {
        const parsed = parseBookingToken(token);
        if (!parsed) return '';
        const cls = state.classes.find(c => c.id === parsed.classId);
        if (!cls) return '';
        const trainer = getTrainerSafe(cls.trainerId);
        return `
            <div class="bg-white p-4 rounded-2xl border border-charcoal/10 flex justify-between items-center">
                <div>
                    <span class="text-[11px] font-heading font-bold text-olive-mid">${cls.day} ${formatDateReadable(parsed.dateISO)} • ${cls.time}</span>
                    <h4 class="font-heading font-bold text-sm">${cls.title}</h4>
                    <p class="text-xs text-charcoal/60">${trainer.name}</p>
                </div>
                <button type="button" onclick="cancelBooking('${token}')" class="text-xs font-bold text-red-600 hover:underline cursor-pointer">Cancelar</button>
            </div>
        `;
    }).join('');
}

function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    if (menu) menu.classList.toggle('hidden');
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    const styles = {
        success: 'bg-forest text-cream border-lime',
        info: 'bg-charcoal text-cream border-olive-mid'
    };
    toast.className = `pointer-events-auto px-4 py-3 rounded-2xl shadow-xl border-l-4 text-xs sm:text-sm font-semibold animate-slide-up ${styles[type] || styles.info}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

// --- 13. INICIALIZACIÓN ---
document.addEventListener('DOMContentLoaded', async () => {
    injectGlobalOverlays();
    loadLocalCacheOnly();
    refreshAllUI();

    await loadStateFromCloud();
    await processAutomaticPaymentReminders();
});