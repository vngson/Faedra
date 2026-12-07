param([int]$Port=4173,[string]$InterfaceAlias='Wi-Fi',[string]$NodePath='')
$ErrorActionPreference='Stop'
if ($Port -lt 1024 -or $Port -gt 65535) { throw 'Port must be 1024-65535' }
Get-NetAdapter -Name $InterfaceAlias -ErrorAction Stop | Out-Null
$nodeExecutable=[System.IO.Path]::GetFullPath($(if ($NodePath) { $NodePath } else { (Get-Command node.exe -ErrorAction Stop).Source }))
if (-not (Test-Path -LiteralPath $nodeExecutable -PathType Leaf)) { throw 'Node executable was not found' }
$ruleName='Faedra-Family-LAN-TCP-'+$Port
$existing=Get-NetFirewallRule -Name $ruleName -ErrorAction SilentlyContinue
if ($existing -and $existing.Group -ne 'Faedra-Family-LAN') { throw 'A rule with this name is not owned by Faedra' }
$settings=@{Enabled='True';Direction='Inbound';Action='Allow';Profile=@('Private','Public');Protocol='TCP';LocalPort=$Port;RemoteAddress='LocalSubnet';InterfaceAlias=$InterfaceAlias;Program=$nodeExecutable;EdgeTraversalPolicy='Block'}
if ($existing) { Set-NetFirewallRule -Name $ruleName @settings | Out-Null }
else { New-NetFirewallRule -Name $ruleName -DisplayName ('Faedra family LAN TCP '+$Port) -Group 'Faedra-Family-LAN' @settings | Out-Null }
Get-NetFirewallRule -Name $ruleName | Select-Object Name,Enabled,Profile | ConvertTo-Json -Compress
