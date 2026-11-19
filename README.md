# dsh-auto-model-router

在 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）原生聊天输入区增加“自动”开关，按当前请求和前文，从用户勾选的模型中选择模型与推理强度。保留原生发送按钮、快捷键、消息队列和会话历史。

## 实机效果

![DSH 原生输入区中的自动模型开关、当前模型与推理强度](./docs/images/auto-model-switch.png)

“自动”开关位于原生模型选择器左侧。图中为关闭状态；开启后，发送消息时会在已勾选的模型中自动选择模型与推理强度。

## 安装

需要 Node.js、pnpm，以及满足 [package.json](./package.json) 中 `engines.dsh` 约束的 DSH。克隆源码后构建安装包：

```sh
git clone https://github.com/MeirinRuan/dsh-auto-model-router.git
cd dsh-auto-model-router
pnpm install --frozen-lockfile
pnpm run build
pnpm test
pnpm pack --pack-destination ../dsh-auto-model-router-packages
```

在 DSH 的插件管理中安装生成的 `.tgz` 文件，也可以安装已构建的项目目录。插件保留 `@local/dsh-auto-model-router` 标识，以便已有设置继续使用；当前通过源码或安装包分发。

## 选择参与模型

打开 **插件 → 自动模型与强度** 详情页，在模型设置中从当前 DSH 目录勾选候选并保存。列表按供应商分组，显示实际推理档位；新安装默认空选择，使用者配置自己的供应商、模型和认证信息。

用途默认为自动识别，也可指定轻量、通用、视觉或疑难。当前内置按 Luna、Terra、Astra 名称识别的用途建议，其他型号默认按通用模型处理；可以手动指定用途。未提供推理档位的模型使用通道默认；声明了档位时，只使用其实际支持的 ID，`max` 不自动选择。

保存后下一条输入立即生效。目录中暂时消失的已选项会保留并标示，便于取消选择。没有可用的勾选模型时不能开启自动路由。已经开启后清空候选，或没有能接收当前上下文的候选时，会暂停请求并把原输入停放在原生待处理队列；调整选择后发送“继续”即可恢复。

## 聊天中使用

模型候选配置在当前 DSH profile 中共享，自动开关对当前已打开会话生效，初始关闭。纯“继续”仅在当前模型仍被勾选时沿用原组合；取消勾选后会在允许范围内重新选择。关闭后保留当前模型，恢复手动选择。

聊天命令与开关共用操作：

- `/auto-model on`：开启当前会话的自动选择。
- `/auto-model off`：关闭自动选择。
- `/auto-model status`：查看当前状态。
- `/auto-model preview <任务>`：试选模型与强度，保留当前模型。

Agent 工具 `auto_model_router` 还提供目录读取和候选保存，复用原生配置写入路径。

## 数据与行为

模型目录来自当前 DSH，模型选择保存在使用者本机的 DSH profile 中。插件在本地按规则分析请求文本及上下文，使用 DSH 原生模型接口切换模型。实际模型请求由使用者配置的 DSH 适配器处理。

模型选择继续使用同一个原生会话。切换可能影响缓存和模型行为；图片支持、上下文窗口及实际工具协议均以当前适配器为准。

## 源码与开发

- [路由逻辑](./src/routing.mjs)
- [Host 接入](./src/host.mjs)
- [输入区与设置界面](./src/client.js)
- [插件配置](./src/config.mjs)
- [构建脚本](./scripts/build.mjs)
- [测试](./test/)

修改代码后运行 `pnpm run build` 和 `pnpm test`。构建使用按内容生成的目录名，同时更新 Host 与 Client 入口；安装包仅包含当前构建、运行配置、文档和许可证。

## 许可证

[MIT](./LICENSE)。第三方依赖保留各自的许可证。
