@echo off
title ASTROLION - Supernova Party (Server Locale + Avvio Browser)
echo ========================================================
echo   ASTROLION - SUPERNOVA PARTY (Multiplayer Italiano)
echo ========================================================
echo Avvio del server web locale sulla porta 8085...
start "" "http://localhost:8085"
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$listener = New-Object System.Net.HttpListener; $listener.Prefixes.Add('http://localhost:8085/'); $listener.Start(); Write-Host 'Server attivo su http://localhost:8085 - Premi CTRL+C per chiudere.'; $root = '%~dp0'; $mime = @{'.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='application/javascript; charset=utf-8'; '.png'='image/png'; '.svg'='image/svg+xml'}; while ($listener.IsListening) { $ctx = $listener.GetContext(); $rel = $ctx.Request.Url.LocalPath.TrimStart('/'); if ([string]::IsNullOrEmpty($rel)) { $rel = 'index.html' }; $path = Join-Path $root $rel; if (Test-Path $path -PathType Leaf) { $ext = [System.IO.Path]::GetExtension($path).ToLower(); $ctx.Response.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }; $bytes = [System.IO.File]::ReadAllBytes($path); $ctx.Response.ContentLength64 = $bytes.Length; $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length) } else { $ctx.Response.StatusCode = 404 }; $ctx.Response.OutputStream.Close() }"
