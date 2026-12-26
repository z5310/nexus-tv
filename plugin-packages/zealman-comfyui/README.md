# Zealman ComfyUI 工作流插件

将 Zealman 镜像 API（v8.8，默认 6008 端口对应的 AutoDL 8443 外网地址）接入鲸幕作为异步生成协议插件。

## 支持能力
- `zealman-comfyui-image`：异步图片工作流
- `zealman-comfyui-video`：异步视频工作流
- `zealman-comfyui-audio`：异步音频工作流

## 接入步骤
1. 在管理后台 `/admin/plugins` 上传 `zealman-comfyui.yingce-plugin` 并开启平台可用。
2. 在渠道管理新增渠道：
   - **协议**：选择 `zealman-comfyui-image`、`zealman-comfyui-video` 或 `zealman-comfyui-audio`
   - **Base URL**：填写你的 Zealman 面板外网地址（如 `https://u123-xxx.westc.gpuhub.com:8443`，末尾不带 `/`）
   - **API Key**：可留空（Zealman 镜像 API 默认无鉴权头）
   - **模型 ID**：填写 Zealman 面板「API 生成」页里已保存的 `workflow_id`（例如 `A01-文生图-Qwen2512高清放大`）
3. 如工作流需要自定义 `input_values` 节点映射（如 `187:text`、`12:image`、`515:value`），可通过 `providerOptions.<providerId>.input_values` 传入。

## 协议接口
- 创建：`POST /api/workflow/generate`
- 轮询：`GET /api/workflow/result?prompt_id={prompt_id}`
- 结果下载：`GET {BASE_URL}/output/...`（自动标记 `resultEphemeral: true`，宿主完成后立即落库，避免 ComfyUI 重启后 `prompt_id` 失效）

## 安全说明
Zealman 镜像面板接口默认无 API Key 校验，请勿将 `BASE_URL` 暴露给浏览器前端，统一通过后端渠道中转调用。
