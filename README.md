# Azeroth Web Client

前端使用 React、Three.js、TypeScript 和 Vite。当前可运行原创单机探索场景。

[开发文档](docs/README.md)

## 本地开发

使用 package.json 中 packageManager 指定的 pnpm 版本。

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
```

## 服务端

目标服务端为 AzerothCore WotLK 3.3.5a。AzerothCore 的 authserver 和 worldserver 使用原生 TCP，浏览器接入需要网关在浏览器传输和原生协议之间转换。当前项目尚未实现网关、账号登录和世界同步。

[AzerothCore 客户端说明](https://www.azerothcore.org/wiki/client-setup) · [AzerothCore 网络说明](https://www.azerothcore.org/wiki/networking)

## 提交规范

提交标题使用英文前缀和中文描述，格式为 `<type>: <中文描述>`。

- `feat: 添加角色登录页面`
- `fix: 修复镜头缩放异常`
- `chore: 更新项目依赖`
- `docs: 补充本地启动说明`
