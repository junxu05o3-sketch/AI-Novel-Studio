# AI-Novel-Studio - Phase 3 (AI 模型集成与工作流) 实施计划

本阶段的核心目标是将 AI 大脑注入我们的工作流系统，利用 Vercel AI SDK 建立标准化语言模型路由，并重点实现“Agent 控制台端生成 -> 审查选取 -> Novel 编辑器端插入”的完整交互链路。

## 方案选型与技术解析

### 1. 流式大模型网关与 Vercel AI SDK
我们将使用 `ai` 和 `@ai-sdk/openai` 来构建 `/app/api/chat/route.ts`：
* **模型兼容性**：利用 `createOpenAI` 创建自定义 Provider，允许动态读取 `OPENAI_BASE_URL` 和 `OPENAI_API_KEY` 环境变量。如此一来，不论是深蓝 (DeepSeek)、Kimi、千问，只要其兼容 OpenAI API 规范，只需换个环境变量就能无缝调用。
* **防止超时与体验优化**：Vercel AI SDK 的 `streamText` 会以 `StreamingTextResponse` 格式立刻建立 HTTP 长连接不断吐出字符（打字机效果）。这避开了无 Serverless 环境或普通网关可能存在的 30-60 秒 HTTP 请求超时限制。

### 2. 跨组件状态联动 (Agent Console -> Novel Editor)
当前 `Agent Console` 位于 `layout.tsx` 作为全局规划侧边栏存在，而 `Novel Editor` 位于 `page.tsx`。它们在正常的 React 节点树下较难直接传递 `ref`。
* **解决方案：基于 Zustand 构建微型 Event Bus (事件总线)**
* 我将在前端定义一个轻量级的跨层级状态库 `useEditorStore` (底层使用 `zustand`)。
* **触发机制**：当在右侧控制台的 AI 聊天气泡下点击【插入】按钮时，触发 `setPendingInsertText(文本)`。
* **消费行为**：左侧被嵌套的 Novel Editor 会通过 `useEffect` 侦听该变化，利用 Tiptap 原生命令 `editor.commands.insertContent(text)` 将接收的文本智能平移并在光标位置渲染，随后清空该状态以备下次投递。

## Proposed Changes (准备建立的文件清单)

#### 1. 基础配置与依赖
- **[NEW] `.env.example`**：新增环境变量占位文件（标明 API_KEY 与 BASE_URL）。

#### 2. Vercel API 路由层
- **[NEW] `src/app/api/chat/route.ts`**：实现基于 Edge Runtime 的标准 POST 路由，解析 `messages` 载荷并通过 `streamText()` 流式将内容发送回客户端。

#### 3. 状态管理中心
- **[NEW] `src/store/editor-store.ts`**：Zustand store 文件，专门用于跨组件抛出 Editor 相关的插入信号。

#### 4. 界面侧边栏组件与挂载
- **[NEW] `src/components/agent-console.tsx`**：实现基于 `useChat` hook 的完整聊天流界面，并在每条 `role === 'assistant'` 衍生的 Message 气泡边加上插入按钮界面等 UI 逻辑。
- **[MODIFY] `src/app/book/[bookId]/layout.tsx`**：引入以上封装好 `AgentConsole` 替换目前右侧抽屉的纯静态 PlaceHolder。
- **[MODIFY] `src/components/novel-editor.tsx`**：对接前文提到的 `zustand` 状态，捕获文本指令并通过 `onCreated` (或 `editor` 实例引用) 对 Editor 执行内容覆写和强插。

## Open Questions

> [!NOTE]
> - Phase 3 规划中的**国内模型接入点要求**已完全体现在技术架构上，您只需在本地的 `.env` 根据平台要求更换 Endpoint 即可使用兼容服务。
> - 在本流程中我们只提供一个通用的系统级 System Prompt 注入（如告知AI目前是在写网文），未来可在进阶设置中动态修改它。
> - 在本架构中，为了最流畅的体验以及确保安全接入，会附带安装 `ai`, `@ai-sdk/openai`, `zustand`。

## User Review Required

> [!IMPORTANT]
> 请研读这份设计思路。特别是您关注的 **Vercel AI 流式防断流方案** 以及 **基于 Zustand 的组件跨层传递事件流** 方案。
> 如果以上设计理念与您期望的完全吻合，请回复**“确认”**，我便立即在工作区展开这些架构文件。
