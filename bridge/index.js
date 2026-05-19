const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const axios = require('axios');

const PYTHON_BACKEND_URL = 'http://127.0.0.1:8000/webhook';

// Inicializa o cliente do WhatsApp com autenticação local para salvar a sessão
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        executablePath: '/usr/bin/google-chrome',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--disable-dev-shm-usage']
    },
    webVersionCache: {
        type: 'remote',
        remotePath: 'https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.2412.54.html'
    }
});

client.on('qr', (qr) => {
    // Exibe o QR Code no terminal para o usuário escanear
    console.log('Escaneie o QR Code abaixo com o seu WhatsApp:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('Cliente WhatsApp está pronto!');
});

client.on('message', async msg => {
    // Ignora mensagens que nós mesmos enviamos
    if (msg.fromMe) return;

    // Ignora Status (Stories) do WhatsApp e Canais (Newsletters)
    if (msg.isStatus || msg.from === 'status@broadcast' || msg.from.includes('@newsletter')) return;

    try {
        const contact = await msg.getContact();
        
        // Ignora mensagens de sistema (onde o contato é null)
        if (!contact || !contact.pushname && !contact.number) return;
        
        const chat = await msg.getChat();

        console.log(`[Nova Mensagem] ${contact.pushname || contact.number}: ${msg.body}`);

        // Envia os dados para o backend em Python
        const payload = {
            contact_id: msg.from,
            contact_name: contact.pushname || contact.number || "Desconhecido",
            message: msg.body,
            is_group: chat.isGroup
        };

        const response = await axios.post(PYTHON_BACKEND_URL, payload);

        // Se o backend retornou uma resposta para enviar
        if (response.data && response.data.reply) {
            console.log(`[Enviando Resposta] ${response.data.reply}`);


            // Calcula tempo como se fosse uma pessoa digitando (ex: 5 caracteres por segundo)
            // Mais 1 ou 2 segundos iniciais de "leitura/raciocínio"
            const charsPerSecond = 5;
            const textLength = response.data.reply.length;
            const baseDelayMs = Math.floor(Math.random() * 1500) + 1000;
            const typingDelayMs = (textLength / charsPerSecond) * 1000;

            // Limita o tempo máximo para não demorar demais numa resposta muito longa (máx 15 segundos)
            let totalTimeMs = baseDelayMs + typingDelayMs;
            if (totalTimeMs > 15000) totalTimeMs = 15000;

            console.log(`[Tempo de Digitação] Simulando ${Math.round(totalTimeMs / 1000)}s...`);

            setTimeout(async () => {
                await client.sendMessage(msg.from, response.data.reply);
            }, totalTimeMs);
        }

    } catch (error) {
        console.error('Erro ao processar mensagem ou conectar com Python:', error.message);
    }
});

client.initialize();
