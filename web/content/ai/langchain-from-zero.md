---
title: "LangChain 从零实例教程：1.x 现代 API 一次跑通模型调用、Agent、RAG 与 LangGraph"
description: "用生活化比喻 + 完整可运行代码系统上手 LangChain 1.x：init_chat_model 调 DeepSeek/Ollama、消息与提示词模板、结构化输出、@tool、create_agent、Chroma 向量库与 2-step/Agentic RAG、LangGraph 状态图与人工审批，全程只碰现代 API，附学习提示词包。"
category: ai
series: langchain-in-action
seriesOrder: 1
tags: ["LangChain", "AI 应用", "Agent", "RAG", "LangGraph", "DeepSeek", "Ollama"]
date: 2026-12-23
---

> **为什么写这篇**：LangChain 的教程满天飞，但一大半还停留在 0.x 时代的 `LLMChain`、`initialize_agent`、`AgentExecutor`——这些 API 在 1.x 里已经删除，照着抄必报错。本文全部基于 **LangChain 1.x 现代 API**（`init_chat_model`、`create_agent`、`@tool`、LangGraph），每一段代码都先打比方、再给完整可运行版本（DeepSeek 在线 + Ollama 本地双写法）、并告诉你"跑通后应该看到什么"，让你能自查。

---

## 0. 学习路线与准备

### 0.1 四个阶段，对应本文四个大节

```
① 环境搭建与第一次调用模型      → 成品：命令行里和 AI 对上话
② 核心组件                      → 成品：一个会算账、能记住你名字的对话程序
③ Agent 与 RAG                  → 成品：一个能查"自家文档"再回答的问答机器人
④ LangGraph 与工程化            → 成品：一个需要"人工点头"才执行危险操作的流程
```

### 0.2 环境准备（Windows / Mac 双份）

建议 Python 3.10+，先建独立虚拟环境：

```bash
# Windows (PowerShell)            # Mac (zsh)
python -m venv .venv              python3 -m venv .venv
.venv\Scripts\activate            source .venv/bin/activate
```

安装本文所有依赖（一次性装齐，后面每节标注用到哪些）：

```bash
pip install -U langchain langchain-deepseek langchain-ollama \
    langchain-chroma langchain-text-splitters langchain-community
```

配置 API Key（DeepSeek 开放平台注册即可，学习成本最低）：

```powershell
# Windows PowerShell（只在当前窗口生效）
$env:DEEPSEEK_API_KEY = "sk-xxxxxxxx"
```

```bash
# Mac / Linux
export DEEPSEEK_API_KEY=sk-xxxxxxxx
```

> **自查版本**：`python -c "import langchain; print(langchain.__version__)"`，输出应以 `1.` 开头。如果是 `0.x`，说明装错了时代，`pip install -U langchain` 升级。

---

## 1. 阶段一：第一次调用模型

### 1.1 这节课解决什么问题

一句话：**用统一的方式，调到任何一家模型**（DeepSeek、通义、Ollama 本地模型……），不用每换一家就重学一套 SDK。

### 1.2 比喻：`init_chat_model` 是"万能插头转换器"

各家模型的 SDK 就像各国的插座：欧标、美标、国标，形状都不一样。`init_chat_model` 是一个万能转换器——你只要说"我要接 deepseek-chat 这个电器，它是 deepseek 标准的"，它就帮你把插头对上。将来你想换成本地 Ollama，只改两个参数，后面所有代码一行不动。

### 1.3 完整代码：`01_first_call.py`

```python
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
```

### 1.4 代码在干嘛

- `init_chat_model("模型名", model_provider="提供商")`：按名字+提供商自动实例化对应的 Chat 模型类，API Key 默认从环境变量读（DeepSeek 读 `DEEPSEEK_API_KEY`，不用写死在代码里）；
- `llm.invoke("一句话")`：发一条消息，返回一个 AIMessage 对象，`.content` 是文本内容；
- 注释掉的是 Ollama 版：模型跑在你自己电脑上，零 API 费用，适合大量试错。

### 1.5 跑通后应该看到什么

```
LangChain 是一个用于构建大语言模型应用的框架，它把模型调用、提示词管理、
工具调用和应用编排等常用能力封装成统一接口。
```

（措辞每次会略有不同，只要是一句通顺的中文、没有报错，就算跑通。）

### 1.6 小练习

把 `invoke` 的内容改成"你的模型供应商是谁、你是什么模型"，看它怎么自我介绍——顺带验证 Ollama 版是否真的切换到了本地模型。

### 1.7 新手最常踩的坑

1. **`KeyError` / 401**：环境变量没生效。PowerShell 里 `$env:DEEPSEEK_API_KEY` 只对当前窗口有效，关了窗口要重设；不确定就 `echo $env:DEEPSEEK_API_KEY`（Mac 用 `echo $DEEPSEEK_API_KEY`）检查。
2. **`ImproperlyConfigured: Could not import langchain-deepseek`**：只装了 `langchain` 没装集成包。`init_chat_model` 的"插头"按需安装，用哪家装哪家。

---

## 2. 阶段二：核心组件——消息、模板、结构化输出、Tool、记忆

### 2.1 这节课解决什么问题

一句话：**别再传裸字符串了**。真实应用要区分"谁是系统设定、谁是用户、谁是 AI"、要把输出变成程序能用的数据、要让模型会调用你的函数、要记得上一轮说过什么。

### 2.2 比喻：一次对话是一场"角色扮演剧本"

消息列表就是剧本：`SystemMessage` 是导演写的总设定（"你是一个严谨的客服"），`HumanMessage` 是观众递的台词条，`AIMessage` 是演员的回应。每一轮表演，模型都要拿到**完整剧本**才能接戏——它自己没有记忆，"记忆"是你每次把历史消息重新喂给它。

### 2.3 消息与提示词模板：`02_messages.py`

```python
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from langchain_core.prompts import ChatPromptTemplate
from langchain.chat_models import init_chat_model

llm = init_chat_model("deepseek-chat", model_provider="deepseek", temperature=0)

# 1) 手动拼剧本
messages = [
    SystemMessage("你是一位说话简洁的 Python 老师"),
    HumanMessage("什么是装饰器？"),
]
print(llm.invoke(messages).content)

# 2) 模板：把"剧本骨架"和"台词变量"分开管理
template = ChatPromptTemplate.from_messages([
    ("system", "你是{domain}领域的翻译官，只输出译文，不解释"),
    ("human", "把这句话翻译成{language}：{text}"),
])
chain = template | llm   # 用管道符把"填模板"和"调模型"串起来

result = chain.invoke({
    "domain": "技术",
    "language": "英文",
    "text": "这个接口并发一上来就超时了",
})
print(result.content)
```

**逐块解释**：`ChatPromptTemplate.from_messages` 用元组声明每条消息的角色和内容，`{变量}` 是占位符；`template | llm` 是 1.x 的标准写法——模板输出填好的消息列表，直接流进模型。这解决了"提示词散落在代码各处、改一句要全文搜"的问题。

**预期输出**：

```
装饰器是一个函数，它接收一个函数并返回新函数，用于在不修改原函数代码的前提下增加功能。
This API times out as soon as concurrency spikes.
```

### 2.4 结构化输出：让 AI 的回答变成 Python 对象

**比喻**：模型默认只会"说话"（文本），但你的程序要的是"填好的表单"。`with_structured_output` 就是给模型发一张**表头固定的表格**，让它必须照着填——填不了就报错，绝不含糊。

```python
"""03_structured_output.py"""
from pydantic import BaseModel, Field
from langchain.chat_models import init_chat_model

llm = init_chat_model("deepseek-chat", model_provider="deepseek", temperature=0)

class MovieReview(BaseModel):
    """一部电影的结构化影评"""
    title: str = Field(description="电影名")
    score: int = Field(description="评分，1-10 的整数")
    reason: str = Field(description="50 字以内的评分理由")

reviewer = llm.with_structured_output(MovieReview)

review = reviewer.invoke("评价一下电影《流浪地球2》")
print(type(review))       # <class '__main__.MovieReview'>
print(review.score)       # 9 —— 直接当 Python 对象用
print(review.reason)
```

**预期输出**：一个 `MovieReview` 实例，`review.score` 是 int，可以直接存数据库、画图表。这就是"AI 输出 → 程序逻辑"的桥。

### 2.5 Tool：给模型装上"手"

**比喻**：模型是超级大脑但被关在纯文本的房间里——它知道 3.7 乘 2.3 大概是多少，但算不精确，也查不到今天的天气。`@tool` 是在墙上开个**服务窗口**：模型说出"我要用哪个工具、传什么参数"，你的 Python 代码去真正执行，再把结果递回去。

```python
"""04_tool.py —— 先看工具单独怎么用"""
from langchain.tools import tool

@tool
def add(a: float, b: float) -> float:
    """计算两个数的和。当用户需要精确加法时调用。"""  # 这行 docstring 是给模型看的说明书
    return a + b

print(add.invoke({"a": 0.1, "b": 0.2}))        # 0.30000000000000004 —— 精确计算，比模型口算强
print(add.name, add.description)               # 工具的"说明书"会被自动发给模型
```

**预期输出**：

```
0.30000000000000004
add 计算两个数的和。当用户需要精确加法时调用。
```

工具真正的威力在阶段三的 Agent 里才完全释放（模型自己决定何时调用）。

### 2.6 对话记忆：两种姿势

**比喻**：模型是金鱼，每轮结束就失忆。"记忆"其实是你随身带的**聊天记录笔记本**，每次开口前把相关几页递给它。

姿势一（简单场景）：手动维护消息列表。

```python
history = []
while True:
    q = input("你：")
    history.append(HumanMessage(q))
    reply = llm.invoke(history)
    print("AI：", reply.content)
    history.append(reply)
```

姿势二（推荐）：用 LangGraph 的 checkpointer 自动记，按 `thread_id` 隔离会话。

```python
from langgraph.checkpoint.memory import InMemorySaver
from langchain.agents import create_agent
from langchain_core.messages import HumanMessage

agent = create_agent(llm, tools=[], checkpointer=InMemorySaver())
config = {"configurable": {"thread_id": "user-42"}}

agent.invoke({"messages": [HumanMessage("我叫小明，最喜欢的数字是 7")]}, config=config)
r = agent.invoke({"messages": [HumanMessage("我叫什么？最喜欢的数字呢？")]}, config=config)
print(r["messages"][-1].content)
```

**预期输出**：

```
你叫小明，最喜欢的数字是 7。
```

姿势二的本质：checkpointer 把每一轮的完整消息状态存下来，同一 `thread_id` 再来请求就自动带上历史——以后换成 Redis/数据库持久化，只换 checkpointer，业务代码不动。

### 2.7 小练习

给 `04_tool.py` 再加一个 `@tool def now() -> str`（返回当前时间字符串），提示词改成"现在几点了？"——验证模型确实会挑工具用。

### 2.8 新手最常踩的坑

1. **`@tool` 的 docstring 没写或写得含糊**：模型全靠 docstring 判断"什么时候该用这个工具"。写"处理数据"这种废话，模型就乱调用；写清楚"当用户需要精确加法时调用"，它就用得准。
2. **以为模型有记忆**：姿势一的循环里如果忘了 `history.append(reply)`，模型下一轮就"失忆"，你会以为出了灵异 bug。

---

## 3. 阶段三：Agent 与 RAG

### 3.1 这节课解决什么问题

一句话：让模型从"只会答"升级为"会自己决定调哪个工具、查哪个文档，一步步把活干完"。

### 3.2 比喻：Agent 是"带工具箱的项目经理"

普通调用像问一位只读过教科书的顾问：他只能背书。`create_agent` 做的事是给他配一个**工具箱 + 一套工作循环**：

```
想（该用什么工具？） → 动（调用工具拿结果） → 看（结果够不够？）
   ↑__________________________________________|
            不够就再来一轮，够了才开口回答
```

这个"想→动→看→再想"的循环就是 ReAct，1.x 里 `create_agent` 已经帮你封装好了，你只管往工具箱里放工具。

### 3.3 create_agent：`05_agent.py`

```python
"""一个会算账、会报时间的 Agent"""
from langchain.agents import create_agent
from langchain.tools import tool
from langchain_core.messages import HumanMessage
from langchain.chat_models import init_chat_model
from datetime import datetime

llm = init_chat_model("deepseek-chat", model_provider="deepseek", temperature=0)

@tool
def add(a: float, b: float) -> float:
    """精确计算两个数的和"""
    return a + b

@tool
def multiply(a: float, b: float) -> float:
    """精确计算两个数的乘积"""
    return a * b

@tool
def current_time() -> str:
    """获取当前日期和时间"""
    return datetime.now().strftime("%Y-%m-%d %H:%M")

agent = create_agent(
    model=llm,
    tools=[add, multiply, current_time],
    system_prompt="你是记账助手。涉及数字计算必须调用工具，不要心算。",
)

result = agent.invoke({"messages": [HumanMessage("帮我算一下 1234.56 乘 89，现在几点了？")]})
print(result["messages"][-1].content)
```

**预期输出**（最后一条消息）：

```
1234.56 × 89 = 109876.64。现在是 2026-12-23 15:42。
```

想看它"思考过程"，把 `result["messages"]` 全打出来：里面能看到工具调用消息（`AIMessage` 里的 tool_calls）和工具结果消息（`ToolMessage`）。

### 3.4 RAG：给模型配一个"随身图书馆"

**比喻**：模型的知识停在上次训练的截止日期，也读不到你公司的内部文档。RAG（检索增强生成）= 发给它一个**随身图书馆**：先按问题去书架把最相关的几页"复印"出来，夹在问题里让它照着答。**答案永远来自你的文档，而不是模型的记忆。**

RAG 分两步走：

```
离线（建图书馆）：文档 → 切成小段 → 每段算 Embedding（语义坐标）→ 存入向量库
在线（查图书馆）：用户提问 → 问题也算 Embedding → 找坐标最近的几段 → 塞进提示词 → 模型回答
```

> **重要前置**：Embedding 需要 Embedding 模型，**DeepSeek API 不提供 embedding 服务**。本地方案用 Ollama 拉一个 `nomic-embed-text`（`ollama pull nomic-embed-text`），干净零成本。

### 3.5 两步 RAG：`06_rag.py`

```python
"""最小 RAG：知识库里存几条笔记，问答时先检索再生成"""
from langchain_chroma import Chroma
from langchain_ollama import OllamaEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain.chat_models import init_chat_model
from langchain_core.messages import HumanMessage, SystemMessage

# ---------- 离线：建随身图书馆 ----------
docs = [
    "本站登录使用 JWT 双 token：access token 15 分钟，refresh token 7 天，存储在 HttpOnly Cookie。",
    "登出后 access token 进入 Redis 黑名单，TTL 设为该 token 剩余有效期，网关层先查黑名单再放行。",
    "数据库主从架构：主库写、从库读，读写分离在 FastAPI 里通过两个 engine 实现。",
]
splitter = RecursiveCharacterTextSplitter(chunk_size=100, chunk_overlap=20)
chunks = splitter.create_documents(docs)

embeddings = OllamaEmbeddings(model="nomic-embed-text")     # 本地 embedding，免费
vectorstore = Chroma.from_documents(chunks, embeddings)     # 纯本地向量库，零配置

# ---------- 在线：查图书馆 → 回答 ----------
retriever = vectorstore.as_retriever(search_kwargs={"k": 2})  # 每次取最相关的 2 段
llm = init_chat_model("deepseek-chat", model_provider="deepseek", temperature=0)

question = "token 被踢下线是怎么实现的？"
context = "\n---\n".join(d.page_content for d in retriever.invoke(question))

answer = llm.invoke([
    SystemMessage(f"只根据下面的资料回答，资料里没有的就直说不知道。\n\n资料：\n{context}"),
    HumanMessage(question),
])
print(answer.content)
```

**逐块解释**：

- `RecursiveCharacterTextSplitter`：按"段落→句子→字符"的优先级切文档，`chunk_overlap` 让相邻段共享 20 字符，避免关键句被拦腰切断；
- `Chroma.from_documents`：每段算出 Embedding 向量存进本地 Chroma（数据落盘在当前目录的 `./chroma_db`）；
- `retriever.invoke(question)`：问题也被转成向量，在库里找余弦距离最近的 k 段。

**预期输出**：

```
通过 Redis 黑名单实现：登出后 access token 被写入黑名单，TTL 设为剩余有效期，
网关层放行前先查黑名单，命中即拒绝。
```

### 3.6 Agentic RAG：让 Agent 自己决定"查不查、查几次"

两步 RAG 是"每问必查"，浪费且僵硬。把检索器包装成一个 `@tool` 塞给 Agent，它就变成一个**会自己决定去不去图书馆的实习生**：闲聊不打扰，问到专业问题才去查，查一次不够还会换关键词再查。

```python
"""07_agentic_rag.py —— 只列关键改动"""
from langchain.tools import tool

@tool
def search_knowledge_base(query: str) -> str:
    """查询站点技术文档。凡是关于登录、token、数据库架构的问题，先调用本工具。"""
    return "\n---\n".join(d.page_content for d in retriever.invoke(query))

agent = create_agent(
    model=llm,
    tools=[search_knowledge_base],
    system_prompt="你是本站技术客服。回答前先查知识库；查不到就承认不知道，不要编造。",
)
result = agent.invoke({"messages": [HumanMessage("refresh token 的有效期是多久？")]})
print(result["messages"][-1].content)
```

**预期输出**：正确答出"7 天"，且 `result["messages"]` 里能看到一次 `ToolMessage`（工具确实被调用了）。换成"今天天气怎么样？"，它就不会去查文档。

### 3.7 小练习

把 `docs` 换成你自己的 3 条真实笔记（Markdown 内容即可），`chunk_size` 先后改成 100 和 500，对比同一个问题的答案质量——体会"切块大小"对检索的影响。

### 3.8 新手最常踩的坑

1. **DeepSeek 当 embedding 模型**：`init_chat_model` 调聊天没问题，但拿它做 embedding 必然报错——DeepSeek 没有 embedding 接口，用 Ollama 或其他 embedding 服务。
2. **只装 `langchain` 不装集成包**：`langchain-chroma`、`langchain-ollama`、`langchain-text-splitters` 都是独立包，漏装会在 import 时报 `ModuleNotFoundError`，很多人误以为是自己代码写错。

---

## 4. 阶段四：LangGraph 与工程化

### 4.1 这节课解决什么问题

一句话：当流程不再是"一问一答"，而是**多步骤、有分支、需要人审批、可能中途失败重试**时，你需要一张"流程图"来编排，而不是在一个 if/else 大泥球里挣扎。这张流程图就是 LangGraph。

### 4.2 比喻：状态图是"带签收环节的快递流程单"

图由**节点**（干活的环节）和**边**（环节怎么衔接）组成。快递单就是一张状态图：揽收 → 分拣 → 派送 → **签收**。关键区别于普通函数调用链的地方是：**每个节点干活前后，"包裹状态"都会被记录下来**（持久化），派送失败可以从中断的地方重派，贵重物品还能**暂停在中途等收件人当面确认**（人工审批）。

### 4.3 三节点状态图：`08_langgraph.py`

```python
"""一个"审核→生成→质检"的内容流水线"""
from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langchain.chat_models import init_chat_model

llm = init_chat_model("deepseek-chat", model_provider="deepseek", temperature=0)

class State(TypedDict):
    topic: str        # 输入：主题
    draft: str        # 节点间传递：草稿
    feedback: str     # 质检意见
    final: str        # 最终稿

def write_node(state: State) -> dict:
    draft = llm.invoke(f"围绕「{state['topic']}」写一句 30 字以内的宣传语").content
    return {"draft": draft}                     # 只返回要更新的字段

def review_node(state: State) -> dict:
    ok = "死" not in state["draft"]              # 演示用：极简质检规则
    return {"feedback": "通过" if ok else "包含违禁词，需重写"}

def route(state: State) -> str:                 # 条件边：决定下一个节点
    return "deliver" if state["feedback"] == "通过" else "write"

def deliver_node(state: State) -> dict:
    return {"final": state["draft"]}

g = StateGraph(State)
g.add_node("write", write_node)
g.add_node("review", review_node)
g.add_node("deliver", deliver_node)

g.add_edge(START, "write")          # 入口 → 写
g.add_edge("write", "review")       # 写 → 审
g.add_conditional_edges("review", route)   # 审 → 通过则交付，否则回到 write 重写
g.add_edge("deliver", END)

app = g.compile()
result = app.invoke({"topic": "程序员键盘"})
print(result["final"])
```

**逐块解释**：

- `State(TypedDict)` 定义"包裹里有什么"；每个节点收到完整状态、**只返回自己改动的字段**，LangGraph 负责合并；
- `add_conditional_edges` 让流转由数据决定——这就是比"函数链"强的核心：分支、循环（review 不通过回 write）都写得清清楚楚，还能在 LangSmith 里画出这张图逐步调试。

**预期输出**：一句关于程序员键盘的宣传语。把质检规则改成必然不通过，会看到 `GraphRecursionError`（默认最多循环 25 次）——这正好提醒你：有环就要设上限。

### 4.4 人工审批：interrupt 让流程"暂停等签字"

把上面的 `review_node` 换成人工审批：流程跑到这里**整个暂停**，把中间状态持久化，等你在终端输入决定后，用 `Command(resume=...)` 从暂停点继续。

```python
"""09_human_in_loop.py —— 关键片段"""
from langgraph.types import interrupt, Command
from langgraph.checkpoint.memory import InMemorySaver

def human_review_node(state: State) -> dict:
    decision = interrupt({"draft": state["draft"], "question": "这条宣传语可以发布吗？(y/n)"})
    return {"feedback": "通过" if decision == "y" else "重写"}

# compile 时必须带 checkpointer（中断状态要落盘才能恢复）
app = g.compile(checkpointer=InMemorySaver())
config = {"configurable": {"thread_id": "task-1"}}

# 第一次调用：跑到 interrupt 处暂停，返回 __interrupt__ 信息
result = app.invoke({"topic": "程序员键盘"}, config=config)
print(result["__interrupt__"][0].value)   # {'draft': '...', 'question': '...'}

# 人工审批后恢复执行
result2 = app.invoke(Command(resume="y"), config=config)
print(result2["final"])
```

**预期输出**：第一次 invoke 打印出待审的草稿；第二次 invoke 输入 `y` 后，流程从暂停点继续走到 deliver，打印最终宣传语。这就是"高危操作先问人"的标准实现——把 `resume="y"` 换成接一个网页审批按钮，就是一个真实的生产工作流。

### 4.5 工程化两件套（知道即可，实践中再深入）

- **LangSmith 调试**：设置 `LANGSMITH_TRACING=true` 和 `LANGSMITH_API_KEY` 后，每一次 invoke 的完整链路（每条消息、每次工具调用、每步图节点的耗时与 token 数）都会自动上报到 LangSmith 控制台，Agent 出问题先看 trace 再猜。
- **持久化升级**：把 `InMemorySaver` 换成数据库/Redis checkpointer，进程重启后对话和中断的流程都还在——Agent 的"多轮会话"和"审批挂起"从此是可靠状态，不是内存里的临时变量。

### 4.6 小练习

给 4.3 的状态机加一个 `polish_node`（让模型把通过的草稿再润色一遍），插在 `review` 和 `deliver` 之间——只需要 3 处改动：新节点函数、`add_node`、把 route 里 `"deliver"` 改成 `"polish"`。

### 4.7 新手最常踩的坑

1. **节点返回了整个 State 却忘了某几个字段**：节点只需返回**变更的字段**，返回完整状态会覆盖并发场景下其他节点刚写入的数据；养成"return {"draft": ...}"的习惯。
2. **用 interrupt 却没给 checkpointer**：中断状态无处保存，恢复时 LangGraph 找不到这个 thread 的历史，直接报错。记住口诀：**interrupt 和 checkpointer 是绑定的，有中断必有持久化**。

---

## 5. 附：把本文变成"AI 私教课程"的提示词包

本文信息密度高，适合通读建立全貌；想逐课精练，可以把下面这套提示词发给任何 AI（千问、ChatGPT、Claude 均可），它会按本文同款风格带你逐课学习。

**提示词 0 · 启动课程**（先单独发这条，AI 出大纲后说"开始第1课"）：

```text
你是一位用 LangChain 1.x 交付过多个生产级 AI 应用的高级工程师，同时是一位特别会打比方的讲解型老师。我会零基础（但会基本 Python）系统学习 LangChain，你要充当我的私教。

【版本硬约束】只用 LangChain 1.x 现代 API：init_chat_model、create_agent、@tool、LangGraph。LLMChain、initialize_agent、ConversationBufferMemory、AgentExecutor 等 0.x 旧 API 一律禁止出现。

【语言风格】每个概念先用生活化比喻开场，再落到代码。口语化、生动，严禁翻译腔。

【每课固定结构】1) 一句话说明解决什么问题 2) 比喻讲解（300 字内）3) 完整可运行代码（含 pip 命令、Windows 和 Mac 环境变量两种写法）4) 逐块解释 5) 运行后应该看到什么 6) 一个改 2-3 行就能完成的小练习 7) 1-2 个新手坑。

【模型】示例统一用 DeepSeek，每课同时给 Ollama 本地免费替代写法。

【节奏】每课 30-60 分钟，一次只输出一课，末尾说"回复 下一课 继续"。现在先输出课程总大纲（四阶段：环境搭建 / 核心组件 / Agent 与 RAG / LangGraph 与工程化），只出大纲，等我回复"开始第1课"。
```

**随时可插入的补充指令**：

- 觉得难/简单 → `接下来调整教学难度：我说"没跟上"就把当前课拆成 2-3 个小步，每步只加一行新代码；我说"太简单"就跳过练习直接给进阶变体，并说明真实生产里怎么用。后续每课保留此选项。`
- 卡在报错 → `我运行你的代码报错了：【粘贴完整报错】。环境：【系统/Python 版本/pip show langchain 结果】。按顺序检查：①是否混入 0.x 旧 API ②是否少装集成包 ③环境变量或 Key 问题 ④代码本身。给修正后的完整代码，并说明这个坑以后怎么避免。`
- 每阶段结束 → `请出 10 道自测题（5 道概念题 + 5 道"这段代码会输出什么"），我先答你再批改；然后布置一个贴近真实场景的小项目，只给需求和验收标准，代码我自己写，你以资深工程师口吻 review。`
- 学完全部 → `带我做一个毕业项目：个人知识库 + 多工具助手（回答我上传的 PDF/Markdown、联网搜索、记账、对话记忆、复杂任务用 LangGraph 编排且支持人工确认）。先给架构图和数据流，再按 6-8 个里程碑拆任务，一次只给一个里程碑的代码框架，关键实现留白我来填。`

> 最后一个建议：AI 生成的代码偶尔仍会混入旧 API 或幻觉参数，跑不通时先翻 docs.langchain.com 对应页核对，再用上面的调试提示词修正——这个"验证—纠错"循环，本身就是学得最快的那部分。
