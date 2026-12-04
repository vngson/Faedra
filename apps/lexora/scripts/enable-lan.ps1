param([int]$Port=5173,[string]$InterfaceAlias='Wi-Fi',[string]$NodePath='')
$ErrorActionPreference='Stop'
if ($Port -lt 1024 -or $Port -gt 65535) { throw 'Port must be 1024-65535' }
Get-NetAdapter -Name $InterfaceAlias -ErrorAction Stop | Out-Null
$remote=@('10.0.0.0/8','172.16.0.0/12','192.168.0.0/16')
$node=[System.IO.Path]::GetFullPath($(if ($NodePath) { $NodePath } else { (Get-Command node.exe -ErrorAction Stop).Source }))
if (-not (Test-Path -LiteralPath $node -PathType Leaf)) { throw 'Node executable was not found' }
$ruleName='Lexora-Family-LAN-TCP-'+$Port
$existing=Get-NetFirewallRule -Name $ruleName -ErrorAction SilentlyContinue
if ($existing) {
 if ($existing.Group -ne 'Lexora-Family-LAN') { throw 'A rule with this name exists and is not owned by Lexora' }
 Set-NetFirewallRule -Name $ruleName -Enabled True -Direction Inbound -Action Allow -Profile Private,Public -Protocol TCP -LocalPort $Port -LocalAddress Any -RemoteAddress $remote -InterfaceAlias $InterfaceAlias -Program $node -ErrorAction Stop | Out-Null
} else {
 New-NetFirewallRule -Name $ruleName -DisplayName ('Lexora family LAN TCP '+$Port) -Group 'Lexora-Family-LAN' -Enabled True -Direction Inbound -Action Allow -Profile Private,Public -Protocol TCP -LocalPort $Port -LocalAddress Any -RemoteAddress $remote -InterfaceAlias $InterfaceAlias -Program $node -EdgeTraversalPolicy Block -ErrorAction Stop | Out-Null
}
if (-not (Get-NetFirewallRule -Name $ruleName -ErrorAction Stop)) { throw 'Firewall rule was not created' }
[pscustomobject]@{Name=$ruleName;Address='Any';Port=$Port;Interface=$InterfaceAlias;RemoteSubnets=($remote -join ',');Node=$node} | ConvertTo-Json -Compress
