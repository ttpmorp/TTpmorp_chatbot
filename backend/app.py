import os
import google.generativeai as genai
from fastapi import FastAPI, Request
from pydantic import BaseModel
from dotenv import load_dotenv

# Carrega variáveis do .env (se existir)
load_dotenv()

app = FastAPI()

# Configuração do Gemini
API_KEY = os.getenv("GEMINI_API_KEY", "")
if API_KEY:
    genai.configure(api_key=API_KEY)
    
# Configurações do Prompt
USER_NAME = os.getenv("USER_NAME", "Usuário")
SYSTEM_PROMPT = os.getenv("SYSTEM_PROMPT", f"Você é {USER_NAME}. Responda como se fosse uma pessoa no WhatsApp de forma natural. Sem emojis e começando com letras minuculas. Fale como se fosse eu mesma. Eu escrevo palavras abreviadas, como 'vc' em vez de 'você', 'pq' em vez de 'porque', 'td bem' em vez de 'tudo bem', etc. escrevo plavras curtas e objetivas. amo falar coisas meio idiotas com as pessoas, mas de um jeito engraçado e meio nerd.")
SYSTEM_PROMPT = SYSTEM_PROMPT.replace("{{USER_NAME}}", USER_NAME)

# Modelo e Chat Session
model = genai.GenerativeModel('gemini-2.5-flash', system_instruction=SYSTEM_PROMPT)

# Histórico em memória simplificado (em um app real usaríamos banco de dados)
chats = {}

class MessageData(BaseModel):
    contact_id: str
    contact_name: str
    message: str
    is_group: bool

@app.post("/webhook")
async def receive_message(data: MessageData):
    print(f"Mensagem recebida de {data.contact_name} ({data.contact_id}): {data.message}")
    
    # Ignora mensagens de grupos por padrão para não virar spam
    if data.is_group:
        return {"status": "ignored", "reason": "group_message"}
        
    if not API_KEY or API_KEY == "sua_chave_api_aqui_do_google_ai_studio":
        return {"reply": "Ainda estou configurando meu cérebro! A chave da API do Gemini não foi adicionada no arquivo .env."}

    # Inicializa ou recupera histórico do chat
    if data.contact_id not in chats:
        chats[data.contact_id] = model.start_chat(history=[])
        
    chat = chats[data.contact_id]
    
    try:
        # Envia a mensagem para o Gemini
        response = chat.send_message(f"{data.contact_name} diz: {data.message}")
        return {"reply": response.text}
    except Exception as e:
        error_msg = str(e)
        print(f"Erro ao processar mensagem com Gemini: {error_msg}")
        if "429" in error_msg or "quota" in error_msg.lower() or "exhausted" in error_msg.lower():
            return {"reply": "meu limite do google acabou por hj, a cota gratis zerou kkkk dps a gnt conversa"}
        return {"reply": "deu ruim aqui, dps respondo"}

@app.get("/health")
def health_check():
    return {"status": "ok", "api_configured": bool(API_KEY and API_KEY != "sua_chave_api_aqui_do_google_ai_studio")}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
