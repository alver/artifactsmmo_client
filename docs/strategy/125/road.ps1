param([string]$Tree, [string]$Tag)
$env:CFG = '{"events":0}'
$out = "D:\Temp\ammo-125\road-$Tag.log"
$t0 = Get-Date
$p = Start-Process -FilePath node -ArgumentList "--max-old-space-size=4096","--import","tsx","docs/strategy/122/road.mts","D:/Temp/ammo-125/world.json","14","D:/Temp/ammo-125/road-$Tag.jsonl" -WorkingDirectory $Tree -RedirectStandardOutput $out -RedirectStandardError "$out.err" -NoNewWindow -PassThru
$p.PriorityClass = 'BelowNormal'
$p.WaitForExit()
"road $Tag exit $($p.ExitCode) minutes $([math]::Round(((Get-Date)-$t0).TotalMinutes,1))" | Out-File -Append -Encoding utf8 D:\Temp\ammo-125\road-times.txt
