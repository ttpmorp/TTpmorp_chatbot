# Como Instalar e Rodar o Bot

Este documento contém as instruções para subir e gerenciar o chatbot no dia a dia.

## 1. Configurações Iniciais

Todas as configurações de personalidade e a chave de acesso do Google ficam no arquivo `backend/.env`.

```env
GEMINI_API_KEY=sua_chave_do_google_aqui
BOT_NAME="Nome do seu Bot"
USER_NAME="Seu Nome"
SYSTEM_PROMPT="Sua personalidade aqui. Ex: Responda como se fosse uma pessoa normal..."
```

> **IMPORTANTE:** Toda vez que você alterar o arquivo `.env` ou modificar qualquer código no `app.py` ou `index.js`, **é obrigatório reiniciar os terminais** para que as alterações tenham efeito.

## 2. Como Rodar o Projeto

Você precisa de **dois terminais** abertos rodando ao mesmo tempo.

### Terminal 1: O Backend (Python)
Abra um terminal e rode os seguintes comandos:
```bash
cd /home/ttpmorp/Documents/Python/chatbot/backend
source .venv/bin/activate
python app.py
```
*Deve aparecer: `Uvicorn running on http://0.0.0.0:8000`*

### Terminal 2: A Ponte (Node.js)
Abra um segundo terminal e rode:
```bash
cd /home/ttpmorp/Documents/Python/chatbot/bridge
node index.js
```
*Na primeira vez, ele exibirá um QR Code para você ler com seu celular. Nas próximas vezes, deve aparecer: `Cliente WhatsApp está pronto!`*

## 3. Resolução de Problemas Comuns (Troubleshooting)

### A. Bot dizendo "meu limite do google acabou por hj" (Erro 429)
Isso significa que a sua chave da API do Gemini consumiu todo o limite gratuito do dia (ou que atingiu o limite de requisições por minuto). 
**Solução:** Adicione um cartão de crédito no Google AI Studio (faturamento/billing) para liberar cotas infinitas (custa centavos) ou gere uma chave nova usando outra conta do Google.

### B. Erro `connect ECONNREFUSED 127.0.0.1:8000` no Node.js
A ponte do Node.js está tentando enviar as mensagens para o Python, mas o Python está desligado.
**Solução:** Vá no terminal do Python e inicie o servidor com `python app.py`.

### C. Erro de Permissão do Google (Erro 403)
A sua chave do Google foi desativada, ou você não ativou a permissão do Gemini API no Google Cloud, ou a chave foi banida por violação de termos de uso/abuso de limite grátis.
**Solução:** Crie uma chave nova e garanta que ativou a "Generative Language API" na sua conta do Cloud. Cole a chave nova no `.env` e reinicie o Python.

### D. Fica pedindo QR Code toda hora ou trava
Se ocorrer um bug em que o navegador trava e o WhatsApp Web não conecta:
1. Pare o Node.js (`CTRL+C`).
2. Entre na pasta `bridge` e delete a pasta `.wwebjs_auth`.
3. Rode `node index.js` de novo e escaneie o QR Code novamente.
