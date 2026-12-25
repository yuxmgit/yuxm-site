"""第一次调用模型：DeepSeek 在线版 + Ollama 本地版"""
from langchain.chat_models import init_chat_model

# 写法 A：DeepSeek（走 DeepSeek 官方 provider，需 pip install langchain-deepseek）
llm = init_chat_model(
    "deepseek-chat",          # 模型名
    model_provider="deepseek",# 提供商，自动选 ChatDeepSeek 这个"插头"
    temperature=0,            # 0 = 尽量稳定、少发挥
)

# 写法 B：Ollama 本地免费版（需先 ollama pull qwen3:8b，然后 pip install langchain-ollama）
# llm = init_chat_model("qwen3:8b", model_provider="ollama")

response = llm.invoke("用一句话解释什么是 LangChain")
print(response.content)
