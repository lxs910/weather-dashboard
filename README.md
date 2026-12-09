# 实时天气看板 · Live Weather Dashboard

Build with Codex（GeeksforGeeks × OpenAI）的提交作品：一个已完成的实时天气看板，纯静态网页，无后端，不用 API Key。

## 做了什么

- **当前天气**：当前温度、天气状况（中文，如晴 / 小雨 / 雷阵雨）、体感温度、湿度、风速
- **城市搜索**：用 Open-Meteo Geocoding API 搜索任意城市（支持中文和英文，如 西安、Tokyo、Paris），点搜索结果即可切换城市
- **快捷城市**：上海 / 北京 / 广州 / 深圳 / 成都一键切换；搜索到的城市会自动加入下拉框，上次看的城市会被记住
- **未来 24 小时温度图**：从当前整点开始的 24 小时折线图，带最高 / 最低温度、坐标刻度和整点时间标注，窗口大小变化时自动重绘，在手机和平板上保持清晰
- **未来 7 天预报**：每天最高 / 最低温度、降水概率、天气状况中文标签，今天 / 明天用中文标注，其余显示星期
- **深色模式**：右上角一键切换，用 localStorage 记住选择，刷新后仍有效
- **自动刷新**：每 10 分钟自动刷新一次，也可点“刷新数据”手动刷新；API 加载失败时显示中文友好提示，不会白屏

## 数据来源

Open-Meteo 免费接口，无需注册、无需 API Key：

- 天气：`https://api.open-meteo.com/v1/forecast`（current / hourly / daily，`timezone=auto`）
- 城市搜索：`https://geocoding-api.open-meteo.com/v1/search?name=...&count=5&language=zh&format=json`

## 怎么运行

方法一，直接打开：

```bash
# 双击 index.html 用浏览器打开即可
```

方法二，本地服务器（推荐，和线上效果一致）：

```bash
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000
```

方法三，GitHub Pages：

1. 把 `index.html`、`app.js`、`styles.css`、`README.md` 推到仓库的 `main` 分支
2. 仓库 → Settings → Pages → Branch 选择 `main`，保存
3. 等一两分钟，打开 Pages 给出的 `https://<用户名>.github.io/<仓库名>/` 链接

## 文件说明

| 文件 | 说明 |
| --- | --- |
| `index.html` | 页面结构：搜索框、快捷城市、当前天气卡片、24 小时图、7 天预报 |
| `app.js` | 全部逻辑：调 Open-Meteo 接口、城市搜索、7 天预报、深色模式、图表绘制、自动刷新 |
| `styles.css` | 样式：浅色 / 深色两套主题，手机和平板自适应 |
| `README.md` | 本文件 |

## 提交前检查

- [x] 网页能打开，切换城市能刷新数据
- [x] 城市搜索能找到结果并切换
- [x] 7 天预报显示最高 / 最低温度、降水概率、天气状况
- [x] 深色模式切换正常，刷新后仍保持
- [x] 24 小时图有最高 / 最低标注，手机上显示正常
- [x] API 失败时有中文提示
- [ ] 已推到 GitHub 仓库（本地已完成，推送由主流程完成，不在本任务内）
- [ ] GitHub Pages 已开启，拿到公开访问链接（需在仓库 Settings → Pages 里手动开启）
- [ ] 截图已保存

场次：2026-12-09 20:00 IST（北京时间 22:30）。本项目已提前完成，不用参加直播也可以提交。
