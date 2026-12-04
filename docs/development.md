# 本地开发与贡献

## 环境

当前开发环境已用 Node.js 24 和 pnpm 12.25.1 验证。pnpm 版本以 package.json 的 packageManager 字段为准。提交 pnpm-lock.yaml，依赖变化时同时更新清单和锁文件。

~~~powershell
pnpm install --frozen-lockfile
pnpm dev
pnpm build
~~~

开发页默认使用 Vite 输出的本地地址。生产构建先运行 TypeScript 类型检查，再生成 dist/。当前 package.json 的 test 脚本是占位项，现阶段按验收清单执行手工验证。

## 代码约定

- React 组件管理界面和界面状态。Three.js 对象、每帧计算和渲染循环留在游戏模块。
- 游戏规则与网络数据用 TypeScript 类型表达。外部消息先校验，再交给状态层处理。
- 变量名和代码标识符使用可读英文。玩家可见文本和开发说明使用中文。
- 环境差异通过部署配置提供。任何 VITE_ 变量都可被浏览器读取，账号、密码和密钥放在服务端配置中。
- 测试服样例使用专用测试账号和数据，文档中的地址使用占位符。

## Git 与评审

远程仓库为 [azerothcms/azeroth-web-client](https://github.com/azerothcms/azeroth-web-client)。建立分支前从远程确认默认分支。提交标题用英文前缀和中文描述，格式为 `<type>: <中文描述>`。

- `feat: 添加角色列表页面`
- `fix: 修复断线后任务提示未清除`
- `docs: 补充联调验收步骤`
- `chore: 更新依赖锁文件`

PR 说明写明行为变化、验证步骤和验证结果。界面改动附截图，协议改动附兼容性说明与联调结果。
