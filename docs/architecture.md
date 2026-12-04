# 架构与状态管理

## 当前原型

| 模块 | 职责 |
| --- | --- |
| [main.tsx](../src/main.tsx) | React 页面、任务进度、提示和场景挂载 |
| [game.ts](../src/game.ts) | Three.js 场景、渲染循环、摄像机和输入 |
| [world.ts](../src/world.ts) | 单机世界状态、地形高度、移动和信标判定 |
| [style.css](../src/style.css) | 页面和任务 HUD 样式 |

React 挂载场景后，游戏模块通过回调报告任务进度和交互提示。卸载时停止动画循环，注销事件，释放材质、几何体与渲染器。

## 联机目标架构

~~~mermaid
flowchart LR
  UI[React 界面] --> Client[浏览器会话与世界状态]
  Input[输入控制] --> Client
  Client --> Scene[Three.js 场景]
  Client <-->|WebSocket| Gateway[服务端网关]
  Gateway <-->|原生 TCP| Auth[AzerothCore authserver]
  Gateway <-->|原生 TCP| World[AzerothCore worldserver]
~~~

- AzerothCore 提供权威角色数据、实体状态与游戏结果。客户端插值用于画面平滑，并接受服务端位置修正。
- 会话模块管理连接与角色选择。世界状态处理快照、增量更新和实体移除。渲染层从状态读取数据，React 订阅界面需要的字段。
- 进入世界时载入初始快照，切换角色或断开后清理上一会话状态。重连后重新获取快照，再接收增量更新。
- 单机原型使用独立的本地状态继续支持预览。
