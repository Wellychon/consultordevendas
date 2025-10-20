import os
from openai import OpenAI

client = OpenAI(
  base_url="https://openrouter.ai/api/v1",
  api_key=os.getenv("OPENROUTER_API_KEY", ""),
)

def consultar_ia(mensagem):
    """
    Função para consultar a IA usando OpenRouter
    """
    completion = client.chat.completions.create(
        extra_headers={
            "HTTP-Referer": "https://localhost", 
            "X-Title": "Bot Consultor de planilha", 
        },
        extra_body={},
        model="deepseek/deepseek-chat-v3.1:free",
        messages=[
            {
                "role": "user",
                "content": mensagem
            }
        ]
    )
    return completion.choices[0].message.content

# Teste da API
if __name__ == "__main__":
    resposta = consultar_ia("Olá! Como você pode me ajudar com análise de planilhas?")
    print(resposta)
