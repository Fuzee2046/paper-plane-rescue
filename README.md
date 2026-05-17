# Paper Plane Rescue

`Paper Plane Rescue` 是一个面向航空科普与互动教学的 Web 项目。用户需要在海岛医疗投送任务中，调节纸飞机的机翼、重心、折叠角度、投掷力度与侧向修正，完成药包精准投送。

项目基于 `Next.js + React + Three.js + React Three Fiber` 构建，包含飞行参数调校、实时落点预测、自动校准建议、沉浸式 3D 海岛场景，以及基于 DeepSeek 的 `AI 助教点评`。

## 项目亮点

- 纸飞机结合海岛急救任务，强化任务叙事感
- 参数调校直接影响飞行距离与横向落点
- 提供实时落点预测与自动校准建议
- 接入 DeepSeek 大模型生成 AI 助教点评
- 使用 3D 海岛救援场景增强沉浸式展示效果

## 适用场景

- 中小学航空科普课堂
- 科技馆或航空主题展览互动体验
- 青少年创客教育与黑客松作品展示
- 家庭亲子航空启蒙学习

## 技术栈

- Next.js 16
- React 19
- TypeScript
- Three.js
- @react-three/fiber
- @react-three/drei

## 本地运行

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env.local`，并填写你的 DeepSeek 配置：

```bash
DEEPSEEK_API_KEY=你的密钥
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-v4-flash
```

### 3. 启动项目

```bash
npm run dev
```

默认开发地址：

```text
http://127.0.0.1:34567
```

## 可用命令

```bash
npm run dev
npm run lint
npm run build
npm run test:tuning
```

## AI 助教说明

项目在每次发射后，会基于当前任务、纸飞机参数与飞行结果，调用 DeepSeek 生成中文教学式分析。AI 助教不会替代规则复盘，而是用于补充解释失败原因、参数优先级和下一轮调整方向。

## 开源说明

本项目用于黑客松参赛作品展示与航空科普交互演示，欢迎学习与交流。

## 许可证

本项目使用 [MIT License](./LICENSE)。
