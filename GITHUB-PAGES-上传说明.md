# 周曦瑞个人简历网站

## 最简单的 GitHub Pages 发布方法

1. 登录 GitHub，创建一个新的 **Public** 仓库，例如 `zxr-resume`。
2. 在仓库首页选择 **Add file > Upload files**。
3. 打开本文件所在的交付文件夹，把文件夹中的全部文件和目录拖到上传区域并提交。
4. 打开仓库的 **Settings > Pages**。
5. 在 **Build and deployment** 中将 Source 设为 **Deploy from a branch**。
6. Branch 选择 `main`，目录选择 `/docs`，点击 **Save**。
7. 等待约 1-3 分钟，GitHub 会显示公网地址，通常为：
   `https://你的GitHub用户名.github.io/zxr-resume/`

`docs` 是已完成构建的静态网站，可直接发布。`src`、`package.json` 和其他配置文件是完整 React/Vite 源码，便于后续修改。

## 本地开发

安装 Node.js 后，在源码目录运行：

```bash
npm install
npm run dev
```

重新生成发布文件：

```bash
npm run build
```

构建结果位于 `dist`，更新 GitHub Pages 时可用其内容替换 `docs`。
