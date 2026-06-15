# Awesun Content Library

这是一个可发布到 GitHub Pages 的静态内容库站点。

## 目录

- `awesun_library/`：主站源码
- `docs/`：GitHub Pages 发布目录
- `.github/workflows/pages.yml`：自动部署工作流
- `sync_awesun_library_to_docs.ps1`：把源码同步到发布目录

## 本地更新

```powershell
powershell -ExecutionPolicy Bypass -File .\sync_awesun_library_to_docs.ps1
```

## GitHub Pages

推送到 GitHub 后，在仓库 `Settings -> Pages` 中启用 `GitHub Actions` 作为发布源即可。

