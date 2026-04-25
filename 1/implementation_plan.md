# AI-Novel-Studio - Phase 1 实施计划

本项目将按照 PRD 需求，搭建基于 Next.js + Tailwind CSS + Prisma (SQLite) 的基础脚手架，并完成数据库实体设计与初始化。

## User Review Required

> [!IMPORTANT]
> 请查看以下准备执行的命令与目录结构。确认无误后，我将自主在当前空目录中执行这些操作并完成脚手架搭建。

## Proposed Changes

### 1. 初始化 Next.js 项目并配置 Tailwind CSS

我将在系统终端执行以下命令，在 `d:\AI-Novel-Studio` 目录创建包含 Tailwind CSS 和 TypeScript 的 Next.js 项目：

```bash
# 由于存在 PRD.md 文件，我们将不使用创建子文件夹再移动的套路，而是强制在当前目录初始化：
npx -y create-next-app@latest ./ --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

*(如果 `create-next-app` 依然因为有非空文件受阻，我会在 scratch 里先创建一个新的临时应用再将内容移进当期目录)*

### 2. 配置数据库与 ORM (Prisma + SQLite)

紧接着，将安装 Prisma 及相关依赖，并将其初始化为使用 SQLite 数据库：

```bash
# 安装 Prisma 及客户端
npm install prisma --save-dev
npm install @prisma/client

# 初始化 Prisma（指定数据源为 sqlite）
npx prisma init --datasource-provider sqlite
```

### 3. 创建基础目录结构与 Prisma Schema

我将修改生成的 `prisma/schema.prisma` 文件，建立 PRD 中定义的核心数据模型（Book, Chapter, Lore, AiLog）。

以下是即将建立的数据模型结构概览：
- **Book (书籍)**: `id`, `title`, `cover`, `synopsis`, `status`, `created_at`, `updated_at`
- **Chapter (章节)**: `id`, `book_id`, `title`, `content`, `word_count`, `order_index`, `created_at`, `updated_at`
- **Lore (设定)**: `id`, `book_id`, `category`, `name`, `description`, `created_at`, `updated_at`
- **AiLog (AI 日志)**: `id`, `user_prompt`, `ai_response`, `model_used`, `created_at`

关联关系：`Book` 与 `Chapter` 一对多，`Book` 与 `Lore` 一对多。

### 4. 数据库迁移

编写好 Schema 后，执行命令以创建 `dev.db` 实体数据库并同步 Prisma Client：

```bash
npx prisma db push
```

最终项目的基础目录结构大致如下：

```text
d:\AI-Novel-Studio
 ├── prisma/
 │    ├── schema.prisma (数据库配置文件与表模型定义)
 │    └── dev.db (SQLite 数据库文件，执行迁移后生成)
 ├── src/
 │    └── app/
 │         ├── layout.tsx
 │         └── page.tsx
 ├── PRD.md
 ├── public/
 ├── package.json
 ├── tailwind.config.ts
 └── tsconfig.json
```

## Open Questions

> [!NOTE]
> 1. Next.js 我们将使用内置的 **App Router** (`src/app`) 结构，这是目前的官方推荐标准。
> 2. `PRD.md` 将保留在当前目录。如果不希望在初始化时产生冲突，智能体会妥善处理覆盖或文件迁移操作。

## Verification Plan

### Automated Tests
- 执行 `npx prisma validate` 确认数据库设计语法正确。
- 查看 `prisma/dev.db` 文件是否成功在本地生成。
- 保证 `npm install` 相关依赖完全成功。

### Manual Verification
- 请用户后续执行 `npm run dev` 并打开 localhost:3000，确认基础项目结构。
