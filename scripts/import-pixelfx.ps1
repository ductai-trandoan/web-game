param(
	[Parameter(Mandatory = $true)] [string] $Source,
	[string] $Destination = (Join-Path $PSScriptRoot '..\public\assets\pixelfx')
)

$ErrorActionPreference = 'Stop'

# Import step for PixelFX exports. Browsers cannot read a Minecraft JAR or
# resource-pack path, so the files must be copied under the web server's
# public directory. If the export contains manifest.json, preserve it; the
# client accepts its `sheets` and `atlases` fields.
$Source = (Resolve-Path $Source).Path
New-Item -ItemType Directory -Force -Path $Destination | Out-Null

$pngs = Get-ChildItem -LiteralPath $Source -Recurse -File -Filter '*.png'
if ($pngs.Count -eq 0) { throw "No PNG files found in PixelFX source: $Source" }
foreach ($png in $pngs) {
	$relative = $png.FullName.Substring($Source.Length).TrimStart('\', '/')
	$target = Join-Path $Destination $relative
	New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null
	Copy-Item -LiteralPath $png.FullName -Destination $target -Force
}

$manifest = Join-Path $Source 'manifest.json'
if (Test-Path -LiteralPath $manifest) {
	Copy-Item -LiteralPath $manifest -Destination (Join-Path $Destination 'manifest.json') -Force
} else {
	Write-Warning 'No manifest.json found. Add sheets/atlases metadata before wiring the imported sheets to skills.'
}
Write-Host "Imported $($pngs.Count) PixelFX PNG file(s) to $Destination"
