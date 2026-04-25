# Phase 4 实施计划：上下文联动与设定集 (Lore)

---

## Part 1：章节重命名（Bug Fix）

### 交互设计
采用**双击标题变为 Input 输入框**的流畅交互：
- 左侧 `chapter-sidebar.tsx` 中，每个章节条目默认以 `<span>` 显示标题
- 用户双击后，`<span>` 原地替换为 `<input>`（自动选中全文、聚焦）
- 用户按 `Enter` 或 `onBlur` 失焦时触发保存，并回退为静态显示
- 保存期间显示轻微淡化动画

### 需要新增的 Server Action
在 `chapter-actions.ts` 增加：
```ts
export async function renameChapter(chapterId: string, bookId: string, title: string) {
  await prisma.chapter.update({ where: { id: chapterId }, data: { title } });
  revalidatePath(`/book/${bookId}`);
}
```

### 涉及文件
- **[MODIFY]** `src/actions/chapter-actions.ts` — 新增 `renameChapter`
- **[MODIFY]** `src/components/chapter-sidebar.tsx` — 增加双击重命名 UI 状态机

---

## Part 2：Lore 设定集管理 UI

### 交互设计
在右侧 Agent 控制台顶部增加 **Tabs 切换**：
- `[💬 对话]` — 现有的 useChat 聊天流界面（不变）
- `[📖 设定集]` — 全新的设定集 CRUD 列表

设定集 Tab 内容：
- 顶部「+ 新增设定」按钮，点击弹出简单表单：需填写 **类型**（角色/地点/物品/势力）、**名称**、**描述**
- 以卡片列表展示已有设定，右上角有删除图标
- 数据由新增 `lore-actions.ts` 中的 Server Actions 管理

### 涉及文件
- **[NEW]** `src/actions/lore-actions.ts` — Lore 的 CRUD Server Actions
- **[MODIFY]** `src/components/agent-console.tsx` — 增加 Tabs 和设定集管理 Panel
- **[MODIFY]** `src/app/book/[bookId]/layout.tsx` — 向 `AgentConsole` 传入 `bookId`

---

## Part 3：前端传参 + 后端上下文拼装（Phase 4 核心）

### 前端：AgentConsole 传入上下文

`useChat` 支持 `body` 参数将额外数据附在每次请求中：
```tsx
const { ... } = useChat({
  body: { bookId, chapterId },  // ← 每次发送请求时自动附上
});
```
`AgentConsole` 需要接收 `bookId` 和 `chapterId` 作为 props（来自 layout 传入）。

但 `layout.tsx` 是 Server Component，需要将 `params` 传给 `AgentConsole`（Client Component）即可。

### 后端：`route.ts` System Prompt 拼装逻辑

```
POST /api/chat 接收到 { messages, bookId, chapterId }
      │
      ├─ 1. 查 Lore: prisma.lore.findMany({ where: { book_id: bookId } })
      │
      ├─ 2. 查 Chapter: prisma.chapter.findUnique({ where: { id: chapterId } })
      │       取 content 字段，用 JSON 解析提取纯文本（getText）
      │       （为避免正文过长超出上下文 token，只取前 2000 字）
      │
      └─ 3. 拼装 System Prompt:
             "你是一名专业的网文辅助作家。
              【本书设定】
              {lores.map(l => `[${l.category}] ${l.name}: ${l.description}`).join('\n')}
              
              【当前章节已有内容（节选）】
              {chapterText.slice(0, 2000)}
              
              请基于以上背景，按用户指令生成符合文风的内容。"
```

> [!NOTE]
> **Lore 查询的优雅安全机制**：如果 `bookId` 为空（用户不在章节页面时），则跳过 Lore 查询，使用通用 System Prompt，避免报错。

### 涉及文件
- **[MODIFY]** `src/app/api/chat/route.ts` — 接收参数 + Prisma 查 Lore/Chapter + 动态拼装 Prompt
- **[MODIFY]** `src/components/agent-console.tsx` — `useChat` 加 `body`，接收 `bookId` / `chapterId` props
- **[MODIFY]** `src/app/book/[bookId]/layout.tsx` — 向 `AgentConsole` 传 props

---

## 执行顺序

```
1. renameChapter Action → ChapterSidebar 双击重命名
2. lore-actions.ts → AgentConsole Tabs + Lore 管理 UI
3. layout 传参 → AgentConsole body → route.ts 上下文拼装
```

---

> [!IMPORTANT]
> 以上三大块都已详细设计，无重大歧义。若您确认，我将按上述顺序一次性完成所有代码。
