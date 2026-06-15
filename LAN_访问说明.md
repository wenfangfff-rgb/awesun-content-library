# 局域网共享访问说明（Awesun 内容库）

## 1) 启动局域网服务

最方便的方式：双击运行 `启动_Awesun内容库_局域网共享.bat`

它会自动：

- 请求管理员权限
- 放行 Windows 防火墙 TCP `8765`
- 启动内容库静态服务
- 打印当前电脑可分享的访问链接（优先使用 VPN IP）

也可以直接运行：`start_awesun_library_lan_server.ps1`

如果系统提示 PowerShell 执行策略拦截（常见于企业电脑），用 PowerShell 打开本目录后执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\start_awesun_library_lan_server.ps1
```

首次运行如果弹出 UAC / Windows 防火墙提示，请选择**允许访问**。

## 2) 获取可分享链接

启动脚本窗口里会直接打印可分享链接。  
你们都有开 VPN 的话，**优先分享 VPN 网卡 IP** 对应的地址，而不是普通局域网 IP。

标准格式：

```text
http://<你的IPv4>:8765/awesun_library/
```

示例：

```text
http://172.16.1.31:8765/awesun_library/
```

## 3) 常见问题

- 同事打不开：
  - 确认同事与你在同一 VPN 网络，且 VPN 策略允许客户端互访
  - 确认你是通过上面的启动脚本启动的，因为它会自动加防火墙规则
  - 如果仍然不通，说明公司 VPN 很可能做了客户端隔离，这种情况下同事之间不能直接互访，需要改为部署到一台公司内网服务器/NAS/跳板机
- 端口被占用：
  - 让我们把脚本里的 `$Port = 8765` 改成别的（如 8080、9000）即可
