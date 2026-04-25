# AI-Novel-Studio - Phase 2 (CRUD 业务与核心工作区) 实施计划

本次实施的目标是将前端界面与 Prisma 数据库彻底打通，实现完整的“小说与章节管理”数据流，并落地最关键的沉浸式“写作编辑区”。基于 Next.js 15 App Router 这套现代架构，我们将结合 Server Actions 与 Server Components 实现前后端无缝的数据交互。

## 方案选型与数据抓取

### 1. Markdown 编辑器选型
结合 PRD 中“富文本/Markdown 双模式编辑器”和“实时字数统计”的要求，我计划引入 `@uiw/react-md-editor` (底层基于 CodeMirror 和 remark)。
* **优势**：原生支持 Markdown 与双栏分屏（编辑/预览双模式切换），并且完美兼容 React Server Components 架构。提供高度可定制的工具栏，极易实现“字数统计”插件并展示在底部栏。
* **字数统计**：利用 onChange 获取实时字符串长度并在客户端状态维护；而在持久化层面，将在保存时连 Word Count 一同写入数据库 Chapter 表。

### 2. 数据流与获取方案 (Data Fetching Strategy)
* **Server Components (读取数据)**：所有的页面基础渲染（如获取书架列表、获取左侧边栏章节树）都将使用 Server Components 方案，直接调用 Prisma，这样首屏渲染速度极快且 SEO 友好（有利于后续拓展）。
* **Server Actions (数据变更)**：无论是新建书籍、还是小说正文的“自动/手动保存”，都统一采用 Next.js Server Actions。这样无需手动编写传统的 `/api/xxx` 路由文件，前端能够以类似直接调用函数的方式处理客户端的“增删改”。

---

## Proposed Changes (目录结构与开发内容)

为了实现以上目标，本项目将按以下结构进行增补和修改：

```text
src/
 ├── lib/
 │    └── prisma.ts                 # [NEW] 单例化管理 PrismaClient 实例，避免开发环境连接耗尽
 ├── actions/
 │    ├── book-actions.ts           # [NEW] 书籍增删改查 Server Actions
 │    └── chapter-actions.ts        # [NEW] 章节增删改查 Server Actions
 ├── components/
 │    ├── Editor.tsx                # [NEW] 封装 @uiw/react-md-editor 的核心客户端组件，实现防抖保存及字数统计
 │    └── Sidebar.tsx               # [NEW] 写作区侧边栏组件（呈现章节目录树，支持高亮和点击切换）
 ├── app/
 │    ├── globals.css               # [MODIFY] 添加全局的 Tailwind 颜色体系
 │    ├── (dashboard)/
 │    │    ├── layout.tsx           # [NEW] 工作台全局布局组件，带顶部/侧边主导航
 │    │    └── page.tsx             # [MODIFY/NEW] 替换初始主页：展示书籍卡片列表，以及“新建小说”按钮
 │    └── book/
 │         └── [bookId]/
 │              ├── layout.tsx      # [NEW] 专属写作工作区布局：左侧为当前书籍动态 Chapter Sidebar
 │              ├── page.tsx        # [NEW] 书籍默认页，提示并引导新建或选择具体章节
 │              └── chapter/
 │                   └── [chapterId]/
 │                        └── page.tsx  # [NEW] 加载 Editor 组件的核心编辑页
```

## 执行步骤清单

在收到您的确认后，我将自主分批次执行以下操作：
1. **安装依赖**：安装 `@uiw/react-md-editor`, `lucide-react` (图标库), `clsx` 与 `tailwind-merge` (动态类名工具)。
2. **连接池设置**：建立并配置 `/lib/prisma.ts`。
3. **Server Actions 开发**：完整编写 `actions/book-actions.ts` 及 `actions/chapter-actions.ts` 业务逻辑。
4. **Dashboard 开发**：搭建书架首页以及书籍创建弹框/表单交互。
5. **工作区架构深化**：搭建 `book/[bookId]/layout` 专有侧边栏并联通数据库获取真实的章节列表树。
6. **核心编辑器**：完成 `@uiw/react-md-editor` 客户端封装，并联通防抖保存机制与字数计算，将其挂载至 `chapter/[chapterId]/page.tsx`。

## User Review Required

> [!IMPORTANT]
> - 编辑器我推荐使用 **`@uiw/react-md-editor`** 以完全契合要求。如果你更偏爱类似 Notion 风格的块状 WYSIWYG 纯富文本（如 `novel` 库或 `tiptap`），请指出，我可以无缝更换。
> - 书籍卡的封面 (`cover` 属性) 在目前 Phase 2 会先设为默认纯色占位或随机图案。后续我们在 AI 接管的 Phase 3/4 再结合生图或云存储完成上传逻辑。

## Verification Plan
1. `npm run dev` 后可以直接进入首页看到工作台。
2. 可成功新建一部作品并在数据库侧生效。
3. 能够顺利点击书籍进入写作界面，通过侧边栏新建章节并保存 Markdown 文本，并确认编辑器字数统计与实时保存行为正常运行。

请查看这份 Phase 2 的设计，**若无异议，请回复 “确认”** 让我正式启动代码构建！
