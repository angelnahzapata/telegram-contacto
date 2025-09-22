// api/send-telegram-contacto.js

export default async function handler(req, res) {
    // Configurar CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({
            success: false,
            error: 'Solo se permite método POST'
        });
    }

    console.log('=== INICIO TELEGRAM CONTACTO REQUEST ===');
    
    try {
        // Configuración (usar variables de entorno en producción)
        const CONFIG = {
            BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN_CONTACTO || '8289848924:AAEoLhFG9La5tb9h75gbXlO5VwDDrvcEXwE',
            CHAT_ID: process.env.TELEGRAM_CHAT_ID_CONTACTO || '-1003075961811',
            API_URL: 'https://api.telegram.org/bot'
        };

        // Extraer datos del formulario
        const { nombre, telefono, email, asunto, mensaje } = req.body;

        // Validaciones
        if (!nombre || !telefono || !mensaje) {
            return res.status(400).json({
                success: false,
                error: 'Faltan campos requeridos: nombre, teléfono y mensaje son obligatorios'
            });
        }

        console.log('Datos recibidos:', { nombre, telefono, email, asunto, mensaje });

        // Generar mensaje formateado para Telegram
        const telegramMessage = generateContactMessage({ nombre, telefono, email, asunto, mensaje });

        // URL de Telegram API
        const telegramUrl = `${CONFIG.API_URL}${CONFIG.BOT_TOKEN}/sendMessage`;
        
        // Payload para Telegram
        const payload = {
            chat_id: CONFIG.CHAT_ID,
            text: telegramMessage,
            parse_mode: 'Markdown',
            disable_web_page_preview: true
        };

        console.log('=== ENVIANDO MENSAJE DE CONTACTO A TELEGRAM ===');
        console.log('URL:', telegramUrl);
        console.log('Chat ID:', CONFIG.CHAT_ID);
        console.log('Mensaje length:', telegramMessage.length);

        // Petición a Telegram API
        const response = await fetch(telegramUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        console.log('Status respuesta Telegram:', response.status);

        // Leer respuesta de Telegram
        const telegramResult = await response.json();
        console.log('Respuesta Telegram:', telegramResult);

        // Verificar éxito
        if (response.ok && telegramResult.ok) {
            console.log('✅ Mensaje de contacto enviado exitosamente a Telegram');

            return res.status(200).json({
                success: true,
                messageId: telegramResult.result.message_id,
                chatId: telegramResult.result.chat.id
            });
        } else {
            console.error('❌ Error de Telegram:', telegramResult);
            return res.status(400).json({
                success: false,
                error: telegramResult.description || 'Error de Telegram API',
                errorCode: telegramResult.error_code
            });
        }

    } catch (error) {
        console.error('❌ Error general:', error);
        return res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
}

// Función para generar el mensaje formateado
function generateContactMessage({ nombre, telefono, email, asunto, mensaje }) {
    const timestamp = new Date().toLocaleString('es-MX', {
        timeZone: 'America/Merida',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });

    let message = `📞 *NUEVO MENSAJE DE CONTACTO*\n`;
    message += `🍹 *Coctelería El Paisa*\n\n`;
    
    message += `👤 *CLIENTE:*\n`;
    message += `Nombre: ${nombre}\n`;
    message += `📱 Teléfono: [${telefono}](tel:${telefono})\n`;
    
    if (email) {
        message += `📧 Email: ${email}\n`;
    }
    
    message += `\n`;
    
    if (asunto && asunto !== '') {
        const asuntoTexto = {
            'consulta-general': 'Consulta general',
            'reservacion': 'Reservación',
            'eventos': 'Eventos especiales',
            'sugerencias': 'Sugerencias',
            'otro': 'Otro'
        };
        message += `📋 *ASUNTO:* ${asuntoTexto[asunto] || asunto}\n\n`;
    }
    
    message += `💬 *MENSAJE:*\n`;
    message += `${mensaje}\n\n`;
    
    message += `🕐 *Fecha:* ${timestamp}\n`;
    message += `📍 *Origen:* Formulario web de contacto`;

    return message;
}