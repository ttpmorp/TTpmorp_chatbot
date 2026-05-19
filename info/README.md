# WhatsApp AI Chatbot

Um chatbot pessoal para WhatsApp que utiliza a inteligência artificial do Google Gemini para simular a personalidade do usuário e responder a mensagens automaticamente.

## Arquitetura do Projeto

O projeto é dividido em duas partes principais que se comunicam através de requisições HTTP:

1. **A Ponte (Bridge) - Node.js:**
   - **Localização:** Pasta `/bridge`
   - **Tecnologia:** `whatsapp-web.js` e `puppeteer`
   - **Responsabilidade:** Conectar-se ao WhatsApp Web (usando o Google Chrome interno), escutar mensagens recebidas, filtrar mensagens de grupos, status ou canais, e enviar as mensagens diretas via requisição POST para o backend. Ela também simula o tempo de digitação humano ("digitando...") antes de responder.

2. **O Cérebro (Backend) - Python:**
   - **Localização:** Pasta `/backend`
   - **Tecnologia:** `FastAPI` e `google-generativeai` (Gemini API)
   - **Responsabilidade:** Receber as mensagens da ponte, gerenciar o histórico de conversas (para manter o contexto), enviar o prompt e a mensagem para a API do Google Gemini, e devolver a resposta de volta para a ponte.

## Funcionalidades
- **Personalidade Customizável:** Responde exatamente como o usuário configurou no arquivo `.env` (ex: com abreviações, gírias, sem letras maiúsculas, etc).
- **Tempo de Digitação Humano:** Calcula dinamicamente o tempo de "digitando..." com base no tamanho da resposta do Gemini, para parecer uma pessoa real.
- **Filtros Automáticos:** Ignora mensagens do próprio usuário, mensagens de grupos (para evitar spam), Status/Stories e mensagens de Canais (Newsletters).
- **Tratamento de Limites da API:** Responde com uma mensagem pré-configurada se a chave de API do Google esgotar a cota gratuita.
