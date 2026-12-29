# 金融理财 · Visual Coding 网站开发 · 中等 —— 题目包 #00237

一道完整的 Visual Coding 创意编程题：原始需求、输入素材、参考成品、验收 rubric 四部分齐全，全部在本仓库内。
选题：紫灰高级风虚构基金组合配置站。所有产品、收益、机构均为虚构，不构成投资建议。

## 文件清单

| 路径 | 内容 |
|---|---|
| `01-original-requirement.md` | 原始需求（三轮演进）与逐条功能要求 R1–R8 |
| `02-input-materials/products.json` | 输入素材：12 只虚构基金产品数据 |
| `02-input-materials/design-spec.md` | 输入素材：紫灰高级风视觉规范 |
| `03-reference-product/index.html` | 参考成品入口（浏览器直接打开） |
| `03-reference-product/styles.css` | 参考成品样式 |
| `03-reference-product/logic.js` | 纯逻辑：筛选/排序/定投试算/风险测评（浏览器与 Node 共用） |
| `03-reference-product/app.js` | 参考成品页面交互与图表绘制 |
| `04-rubric.md` | 验收 rubric（视觉/功能/定量，是/否判定，100 分） |
| `05-license-and-sources.md` | 素材与代码来源及授权说明 |
| `tests/logic.test.js` | 自动化测试（Node 内置 test runner） |
| `verification-record.md` | 真实运行的验证命令与原始输出 |

## 运行参考成品

零依赖，无需构建、无需联网、无需登录。任选其一：

1. 浏览器直接打开 `03-reference-product/index.html`；
2. 或在仓库根目录执行 `python3 -m http.server 8000` 后访问 `http://localhost:8000/03-reference-product/`（此地址仅为本地运行说明，不是交付链接）。

## 运行自动化测试

需要 Node ≥ 18（验证记录中使用 Node v24.22.1）：

```bash
node --test tests/logic.test.js
```

## 需求—成品对照表

| 需求 | 实现位置 |
|---|---|
| R1 产品列表展示 12 只虚构产品 | `03-reference-product/app.js` renderProducts；数据 `logic.js` PRODUCTS |
| R2 按风险等级筛选 | `#risk-filter` + `logic.js` filterProducts |
| R3 按最长持有期限筛选 | `#term-filter` + `logic.js` filterProducts |
| R4 按收益/费率/期限排序 | `#sort-select` + `logic.js` sortProducts |
| R5 定投复利试算含费率扣除 | `#sip-section` + `logic.js` sipFutureValue，公式见页面与 01 文档 |
| R6 逐年本金/期末值柱状图 | `app.js` drawSipChart（canvas 自绘） |
| R7 风险测评问卷生成配置占比环图 | `#risk-section` + `logic.js` riskProfile + `app.js` drawDonut |
| R8 紫灰高级风、虚构声明 | `styles.css`；页眉/页脚声明 |
