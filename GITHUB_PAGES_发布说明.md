# GitHub Pages 发布说明

我已经把站点整理成了 GitHub Pages 可直接发布的结构：

- 站点源码目录：`awesun_library`
- Pages 发布目录：`docs`
- 自动部署工作流：`.github/workflows/pages.yml`
- 同步脚本：`sync_awesun_library_to_docs.ps1`

## 你现在怎么发到 GitHub

1. 新建一个 GitHub 仓库
2. 把当前这个文件夹里的内容上传到仓库根目录
3. 仓库默认分支用 `main`
4. 推送后，进入 GitHub 仓库：
   - `Settings` → `Pages`
   - `Build and deployment` 里选择 `Source: GitHub Actions`

## 发布后的访问地址

通常会是：

```text
https://<你的GitHub用户名>.github.io/<仓库名>/
```

例如：

```text
https://yourname.github.io/awesun-library/
```

## 后续更新内容库

如果你改了 `awesun_library` 里的页面或数据，先运行：

```powershell
powershell -ExecutionPolicy Bypass -File .\sync_awesun_library_to_docs.ps1
```

然后把更新后的文件重新推送到 GitHub，Pages 会自动重新发布。

## 为什么这样配

- `docs/` 是 GitHub Pages 最稳定的静态发布目录之一
- GitHub Actions 会自动把 `docs/` 发布成站点
- 你以后继续维护 `awesun_library/` 即可，不需要手工拷贝文件

