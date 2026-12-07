# Compila Calex para Windows (aplicacion, asistente y notificaciones) en apps\dist.
param([string]$Salida = "..\dist\Calex.exe")
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
$fw = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319"; $md = "C:\Windows\System32\WinMetadata"
$gac = { param($n) (Get-ChildItem "C:\Windows\Microsoft.NET\assembly\GAC_MSIL\$n" -Recurse -Filter "$n.dll" | Select-Object -First 1).FullName }
$refs = @("$fw\WPF\PresentationFramework.dll", "$fw\WPF\PresentationCore.dll", "$fw\WPF\WindowsBase.dll", "$fw\System.Xaml.dll", "$fw\System.Windows.Forms.dll", "$fw\System.Drawing.dll", "$fw\System.Core.dll", "$fw\WPF\UIAutomationClient.dll", "$fw\WPF\UIAutomationTypes.dll", "$fw\System.Security.dll", "$fw\System.Web.Extensions.dll", "$fw\System.Runtime.WindowsRuntime.dll", (& $gac "System.Runtime"), (& $gac "System.Runtime.InteropServices.WindowsRuntime"), "$md\Windows.UI.winmd", "$md\Windows.Foundation.winmd", "$md\Windows.ApplicationModel.winmd", "$md\Windows.Storage.winmd")
$a = @("/nologo", "/target:winexe", "/define:EN_CALEX", "/main:Calex", "/win32icon:calex.ico", "/out:$Salida") + ($refs | ForEach-Object { "/reference:$_" }) + @("Calex.cs", "Avisos.cs", "ControlPC.cs", "Guia.cs", "Tareas.cs", "Pantalla.cs")
& "$fw\csc.exe" @a
if ($LASTEXITCODE -ne 0) { throw "no compilo" }
"listo: $Salida"
