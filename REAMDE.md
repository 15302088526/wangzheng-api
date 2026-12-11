# wangzheng-api

基于 Express + Sequelize + MySQL 的课程/内容管理后端，提供前台接口与后台管理接口，使用 JWT 做身份认证。

## 技术栈

- Node.js + Express
- Sequelize + MySQL
- JWT（`jsonwebtoken`）+ bcryptjs
- dotenv、cors、morgan
- Docker Compose（本地 MySQL）

## 目录结构

```text
├── app.js                 # 应用入口与路由挂载
├── bin/www                # HTTP 服务启动
├── config/config.json     # Sequelize 数据库配置
├── docker-compose.yml     # MySQL 容器
├── middlewares/           # 鉴权中间件（admin / user）
├── migrations/            # 数据库迁移
├── models/                # 数据模型
├── routes/                # 前台路由
│   └── admin/             # 后台路由
├── seeders/               # 种子数据
└── utils/                 # 统一响应与自定义错误
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

建议全局或本地可用 Sequelize CLI：

```bash
npm install -g sequelize-cli
# 或使用 npx sequelize ...
```

### 2. 配置环境变量

复制示例文件并填写：

```bash
cp .env.example .env
```

`.env` 示例：

```env
PORT=3000
JWT_SECRET=你的秘钥
```

| 变量 | 说明 |
| --- | --- |
| `PORT` | 服务端口，默认 `3000` |
| `JWT_SECRET` | JWT 签名密钥，前后台鉴权都会用到 |

生成随机密钥：

```bash
node
```

进入交互模式后执行：

```js
const crypto = require("crypto");
console.log(crypto.randomBytes(32).toString("hex"));
```

将输出填入 `.env` 的 `JWT_SECRET`。可用 `Ctrl + C` 退出交互模式。

### 3. 启动数据库

项目默认用 Docker 跑 MySQL：

```bash
docker-compose up -d
```

容器默认配置：

- 镜像：`mysql:8.3.0`
- 端口：`3306`
- root 密码：`clwy1234`
- 数据目录：`./data/mysql`

如使用本机已安装的 MySQL，请修改 `config/config.json` 中对应环境的账号与密码，例如：

```json
{
  "development": {
    "username": "root",
    "password": "你的数据库密码",
    "database": "wangzheng_api_develop",
    "host": "127.0.0.1",
    "dialect": "mysql",
    "timezone": "+08:00"
  }
}
```

并先手动创建数据库：

```sql
CREATE DATABASE wangzheng_api_develop CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
```

### 4. 迁移与种子数据

```bash
npx sequelize db:migrate
npx sequelize db:seed:all
```

单独执行某个 seed：

```bash
npx sequelize db:seed --seed 20261208015426-user
```

回滚 seed：

```bash
npx sequelize db:seed:undo --seed 20261208015426-user
```

默认管理员（seed 后）：

- 用户名：`admin`
- 邮箱：`2216983313@qq.com`
- 密码：`123456`
- 角色：管理员（`role = 1`）

### 5. 启动服务

开发：

```bash
npm run dev
```

生产：

```bash
npm start
```

默认地址：`http://127.0.0.1:3000`

## 接口概览

### 前台

| 路径 | 说明 | 鉴权 |
| --- | --- | --- |
| `GET /` | 首页数据（推荐/人气/入门课程） | 否 |
| `/categories` | 分类 | 否 |
| `/courses` | 课程 | 否 |
| `/chapters` | 章节 | 否 |
| `/articles` | 文章 | 否 |
| `/settings` | 系统设置 | 否 |
| `/search` | 搜索 | 否 |
| `/auth` | 用户登录注册 | 否 |
| `/users` | 用户信息 | 是（`userAuth`） |
| `/likes` | 点赞 | 是（`userAuth`） |

### 后台（`/admin/*`）

除登录外，均需管理员鉴权（`adminAuth`）：

| 路径 | 说明 |
| --- | --- |
| `POST /admin/auths/sign_in` | 管理员登录（无需鉴权） |
| `/admin/articles` | 文章管理 |
| `/admin/categories` | 分类管理 |
| `/admin/courses` | 课程管理 |
| `/admin/chapters` | 章节管理 |
| `/admin/users` | 用户管理 |
| `/admin/settings` | 设置管理 |
| `/admin/charts` | 图表统计 |

鉴权方式：请求头携带登录返回的 token：

```http
token: <JWT>
```

## 统一响应格式

成功：

```json
{
  "status": true,
  "message": "操作成功",
  "data": {}
}
```

失败：

```json
{
  "status": false,
  "message": "错误说明",
  "error": ["具体错误信息"]
}
```

常见错误类型见 `utils/errors.js`：`BadRequestError`、`UnauthorizedError`、`NotFoundError`，以及 Sequelize / JWT 相关错误，由 `utils/responses.js` 统一处理。

## 数据模型

- `User`：用户（含角色、头像等）
- `Category`：课程分类
- `Course`：课程（关联分类、用户、章节）
- `Chapter`：章节
- `Article`：文章
- `Like`：点赞
- `Setting`：站点设置

## 常用命令

```bash
# 开发启动
npm run dev

# 数据库迁移
npx sequelize db:migrate
npx sequelize db:migrate:undo

# 种子数据
npx sequelize db:seed:all
npx sequelize db:seed:undo:all

# MySQL 容器
docker-compose up -d
docker-compose down
```

## 注意事项

1. `.env` 已加入 `.gitignore`，不要提交真实密钥。
2. Docker MySQL 数据落在 `./data`，该目录同样被忽略。
3. 后台接口要求用户 `role === 1`。
4. 当前 CORS 为全开放（`app.use(cors())`），上线前建议按域名收紧。
5. 配置文件路径是 `config/config.json`（不是 `config.js`）。
