param([string]$Tree, [string]$Tag)
$out = "D:\Temp\ammo-125\outlook-$Tag.jsonl"; $err = "D:\Temp\ammo-125\outlook-$Tag.err"
$t0 = Get-Date
$p = Start-Process -FilePath node -ArgumentList "--max-old-space-size=1024","--import","tsx","scripts/outlook.mts","--world","D:/Temp/ammo-125/world.json","--days","21","--json" -WorkingDirectory $Tree -RedirectStandardOutput $out -RedirectStandardError $err -NoNewWindow -PassThru
$p.PriorityClass = 'BelowNormal'
$p.WaitForExit()
$t1 = Get-Date
"$Tag exit $($p.ExitCode) minutes $([math]::Round(($t1-$t0).TotalMinutes,1)) start $($t0.ToUniversalTime().ToString('HH:mm')) end $($t1.ToUniversalTime().ToString('HH:mm'))" | Out-File -Append -Encoding utf8 D:\Temp\ammo-125\outlook-times.txt
