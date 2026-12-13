$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.Drawing

$Root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$WebRoot = Join-Path $Root 'web-game'
$GameDataPath = Join-Path $WebRoot 'data\gameData.json'
$HudJavaPath = Join-Path $Root 'src\main\java\com\teamfightcraftic\ui\TftInventoryHud.java'

$OutAssets = Join-Path $WebRoot 'public\assets'
$OutMobs = Join-Path $OutAssets 'mobs'
$OutItems = Join-Path $OutAssets 'items'
New-Item -ItemType Directory -Force -Path $OutMobs | Out-Null
New-Item -ItemType Directory -Force -Path $OutItems | Out-Null

$JarVanilla = Join-Path $Root '.gradle\loom-cache\minecraftMaven\net\minecraft\minecraft-clientOnly-a8e9c7b123\26.2\minecraft-clientOnly-a8e9c7b123-26.2.jar'
$JarFaf = Join-Path $Root 'Addon\friendsandfoes-fabric-5.0.6-mc26.2.jar'
$JarNat = Join-Path $Root 'Addon\naturalist-2.0.7-fabric-26.2.jar'

foreach ($p in @($JarVanilla, $JarFaf, $JarNat, $GameDataPath, $HudJavaPath)) {
	if (-not (Test-Path $p)) { throw "Missing required path: $p" }
}

$gameData = Get-Content $GameDataPath -Raw -Encoding UTF8 | ConvertFrom-Json
$hudText = Get-Content $HudJavaPath -Raw -Encoding UTF8

# Open all 3 JAR archives
$zips = @{
	vanilla = [System.IO.Compression.ZipFile]::OpenRead($JarVanilla)
	faf     = [System.IO.Compression.ZipFile]::OpenRead($JarFaf)
	nat     = [System.IO.Compression.ZipFile]::OpenRead($JarNat)
}

function Build-ZipIndex($zip) {
	$map = @{}
	foreach ($e in $zip.Entries) {
		$map[$e.FullName] = $e
	}
	return $map
}

$idx = @{
	vanilla = Build-ZipIndex $zips.vanilla
	faf     = Build-ZipIndex $zips.faf
	nat     = Build-ZipIndex $zips.nat
}

function Load-BitmapFromZip($jarKey, $entryPath) {
	$e = $idx[$jarKey][$entryPath]
	if (-not $e) { return $null }
	$ms = New-Object System.IO.MemoryStream
	$s = $e.Open()
	$s.CopyTo($ms)
	$s.Dispose()
	$ms.Position = 0
	$bmp = New-Object System.Drawing.Bitmap($ms)
	# Clone into detached ARGB bitmap so MemoryStream can be disposed safely
	$out = New-Object System.Drawing.Bitmap($bmp.Width, $bmp.Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
	$g = [System.Drawing.Graphics]::FromImage($out)
	$g.DrawImage($bmp, 0, 0, $bmp.Width, $bmp.Height)
	$g.Dispose()
	$bmp.Dispose()
	$ms.Dispose()
	return $out
}

function Find-Entry($jarOrder, $predicate) {
	foreach ($jk in $jarOrder) {
		foreach ($k in $idx[$jk].Keys) {
			if (& $predicate $k) {
				return @{ jar = $jk; path = $k }
			}
		}
	}
	return $null
}

function Save-ScaledCrop($srcBmp, [int]$sx, [int]$sy, [int]$sw, [int]$sh, [string]$destPath, [int]$outSize = 32, [hashtable]$tint = $null, $overlayRect = $null, $baseBmp = $null) {
	$sw = [Math]::Max(1, [Math]::Min($sw, $srcBmp.Width - $sx))
	$sh = [Math]::Max(1, [Math]::Min($sh, $srcBmp.Height - $sy))
	$sx = [Math]::Max(0, [Math]::Min($sx, $srcBmp.Width - 1))
	$sy = [Math]::Max(0, [Math]::Min($sy, $srcBmp.Height - 1))

	$canvas = New-Object System.Drawing.Bitmap($outSize, $outSize, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
	$g = [System.Drawing.Graphics]::FromImage($canvas)
	$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
	$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
	$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::None
	$g.Clear([System.Drawing.Color]::Transparent)

	$destRect = New-Object System.Drawing.Rectangle(0, 0, $outSize, $outSize)
	$srcRect = New-Object System.Drawing.Rectangle($sx, $sy, $sw, $sh)
	if ($baseBmp -ne $null) {
		$g.DrawImage($baseBmp, $destRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
	}
	$g.DrawImage($srcBmp, $destRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)

	if ($overlayRect -ne $null) {
		$ox = [int]$overlayRect[0]; $oy = [int]$overlayRect[1]; $ow = [int]$overlayRect[2]; $oh = [int]$overlayRect[3]
		if ($ox + $ow -le $srcBmp.Width -and $oy + $oh -le $srcBmp.Height) {
			# Only draw overlay if it actually contains non-transparent pixels
			$hasPx = $false
			for ($yy = $oy; $yy -lt ($oy + $oh) -and -not $hasPx; $yy++) {
				for ($xx = $ox; $xx -lt ($ox + $ow); $xx++) {
					if ($srcBmp.GetPixel($xx, $yy).A -gt 15) { $hasPx = $true; break }
				}
			}
			if ($hasPx) {
				$oSrc = New-Object System.Drawing.Rectangle($ox, $oy, $ow, $oh)
				$g.DrawImage($srcBmp, $destRect, $oSrc, [System.Drawing.GraphicsUnit]::Pixel)
			}
		}
	}
	$g.Dispose()

	if ($tint -ne $null) {
		$tr = [double]$tint.r; $tg = [double]$tint.g; $tb = [double]$tint.b
		for ($py = 0; $py -lt $outSize; $py++) {
			for ($px = 0; $px -lt $outSize; $px++) {
				$c = $canvas.GetPixel($px, $py)
				if ($c.A -gt 0) {
					$nr = [Math]::Max(0, [Math]::Min(255, [int]($c.R * $tr)))
					$ng = [Math]::Max(0, [Math]::Min(255, [int]($c.G * $tg)))
					$nb = [Math]::Max(0, [Math]::Min(255, [int]($c.B * $tb)))
					$canvas.SetPixel($px, $py, [System.Drawing.Color]::FromArgb($c.A, $nr, $ng, $nb))
				}
			}
		}
	}

	$canvas.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
	$canvas.Dispose()
}

# --- 1. PARSE ORIGIN, CLASS, AND ITEM MAPPINGS FROM TftInventoryHud.java ---
$originIcons = @{}
$mOrig = [regex]::Match($hudText, 'iconForOrigin\(Origin o\)\s*\{(?<body>[\s\S]*?)\n\t\}')
foreach ($m in [regex]::Matches($mOrig.Groups['body'].Value, 'case\s+([A-Z0-9_]+)\s*->\s*Items\.([A-Z0-9_]+);')) {
	$originIcons[$m.Groups[1].Value] = $m.Groups[2].Value.ToLowerInvariant()
}

$classIcons = @{}
$mCls = [regex]::Match($hudText, 'iconForClass\(TraitClass tc\)\s*\{(?<body>[\s\S]*?)\n\t\}')
foreach ($m in [regex]::Matches($mCls.Groups['body'].Value, 'case\s+([A-Z0-9_]+)\s*->\s*Items\.([A-Z0-9_]+);')) {
	$classIcons[$m.Groups[1].Value] = $m.Groups[2].Value.ToLowerInvariant()
}

$itemMcIcons = @{}
$mItm = [regex]::Match($hudText, 'iconForTftItem\(String id\)\s*\{(?<body>[\s\S]*?)\n\t\}')
foreach ($m in [regex]::Matches($mItm.Groups['body'].Value, 'case\s+"([a-z0-9_]+)"\s*->\s*Items\.([A-Z0-9_]+);')) {
	$itemMcIcons[$m.Groups[1].Value] = $m.Groups[2].Value.ToLowerInvariant()
}

$innateWeapons = @{
	'pillager' = 'crossbow'; 'piglin' = 'crossbow'; 'longn' = 'bow'
	'skeleton' = 'bow'; 'stray' = 'bow'; 'bogged' = 'bow'; 'parched' = 'bow'
	'farmer' = 'iron_hoe'; 'toolsmith' = 'diamond_pickaxe'; 'rascal' = 'diamond_pickaxe'
	'cleric' = 'emerald'; 'armorer' = 'shield'; 'rabbit' = 'golden_carrot'; 'librarian' = 'enchanted_book'
	'weaponsmith' = 'diamond_axe'; 'vex' = 'iron_sword'; 'wandering_trader' = 'emerald'; 'null_entity' = 'netherite_sword'
	'vindicator' = 'iron_axe'; 'piglin_brute' = 'golden_axe'; 'zombified_piglin' = 'golden_sword'
	'wither_skeleton' = 'iron_sword'; 'drowned' = 'trident'; 'herobrine' = 'diamond_sword'; 'entity303' = 'blaze_rod'
	'wildfire' = 'blaze_rod'; 'blaze_breeze' = 'blaze_rod'; 'illusioner' = 'bow'; 'evoker' = 'emerald'; 'iceologer' = 'blue_ice'
	'witch' = 'ghast_tear'; 'golden_eden' = 'totem_of_undying'; 'meow' = 'diamond_sword'; 'qmynh' = 'tnt'
}

$neededMcIcons = New-Object 'System.Collections.Generic.HashSet[string]'
foreach ($v in $originIcons.Values) { [void]$neededMcIcons.Add($v) }
foreach ($v in $classIcons.Values) { [void]$neededMcIcons.Add($v) }
foreach ($v in $itemMcIcons.Values) { [void]$neededMcIcons.Add($v) }
foreach ($v in $innateWeapons.Values) { [void]$neededMcIcons.Add($v) }
[void]$neededMcIcons.Add('nether_star')

# Special icon extraction map for heads / blocks / shield / bow
$specialItemTextures = @{
	'bow'                  = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/item/bow.png'; rect = @(0,0,16,16) }
	'crossbow'             = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/item/crossbow_standby.png'; rect = @(0,0,16,16) }
	'clock'                = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/item/clock_00.png'; rect = @(0,0,16,16) }
	'compass'              = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/item/compass_00.png'; rect = @(0,0,16,16) }
	'magma_block'          = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/magma.png'; rect = @(0,0,16,16) }
	'tnt'                  = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/tnt_side.png'; rect = @(0,0,16,16) }
	'note_block'           = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/note_block.png'; rect = @(0,0,16,16) }
	'sunflower'            = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/sunflower_front.png'; rect = @(0,0,16,16) }
	'pearlescent_froglight'= @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/pearlescent_froglight_side.png'; rect = @(0,0,16,16) }
	'anvil'                = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/anvil_top.png'; rect = @(0,0,16,16) }
	'amethyst_cluster'     = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/amethyst_cluster.png'; rect = @(0,0,16,16) }
	'wither_rose'          = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/wither_rose.png'; rect = @(0,0,16,16) }
	'red_mushroom'         = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/red_mushroom.png'; rect = @(0,0,16,16) }
	'soul_torch'           = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/soul_torch.png'; rect = @(0,0,16,16) }
	'redstone_torch'       = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/redstone_torch.png'; rect = @(0,0,16,16) }
	'shield'               = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/entity/shield/shield_base_nopattern.png'; rect = @(2,2,10,20) }
	'zombie_head'          = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/entity/zombie/zombie.png'; rect = @(8,8,8,8) }
	'piglin_head'          = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/entity/piglin/piglin.png'; rect = @(8,8,8,8) }
	'wither_skeleton_skull'= @{ jar = 'vanilla'; path = 'assets/minecraft/textures/entity/skeleton/wither_skeleton.png'; rect = @(8,8,8,8) }
	'player_head'          = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/entity/player/wide/steve.png'; rect = @(8,8,8,8); overlay = @(40,8,8,8) }
	'dragon_head'          = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/entity/enderdragon/dragon.png'; rect = @(128,46,16,16) }
	'conduit'              = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/entity/conduit/base.png'; rect = @(0,0,16,16) }
	'trident'              = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/item/trident.png'; rect = @(0,0,16,16) }
	'elytra'               = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/item/elytra.png'; rect = @(0,0,16,16) }
	'blue_ice'             = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/blue_ice.png'; rect = @(0,0,16,16) }
	'obsidian'             = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/obsidian.png'; rect = @(0,0,16,16) }
	'crying_obsidian'      = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/crying_obsidian.png'; rect = @(0,0,16,16) }
	'cobblestone'          = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/cobblestone.png'; rect = @(0,0,16,16) }
	'iron_block'           = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/iron_block.png'; rect = @(0,0,16,16) }
	'gold_block'           = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/gold_block.png'; rect = @(0,0,16,16) }
	'emerald_block'        = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/emerald_block.png'; rect = @(0,0,16,16) }
	'deepslate_bricks'     = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/deepslate_bricks.png'; rect = @(0,0,16,16) }
	'beacon'               = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/beacon.png'; rect = @(0,0,16,16) }
	'sculk_catalyst'       = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/block/sculk_catalyst_top.png'; rect = @(0,0,16,16) }
	'sniffer_egg'          = @{ jar = 'vanilla'; path = 'assets/minecraft/textures/item/sniffer_egg.png'; rect = @(0,0,16,16) }
}

$resolvedMcIconCount = 0
foreach ($mcName in $neededMcIcons) {
	$dest = Join-Path $OutItems "$mcName.png"
	$spec = $specialItemTextures[$mcName]
	$bmp = $null
	$cropRect = $null
	$ovRect = $null

	if ($spec) {
		$bmp = Load-BitmapFromZip $spec.jar $spec.path
		if ($bmp) {
			$cropRect = $spec.rect
			$ovRect = $spec.overlay
		}
	}
	if (-not $bmp) {
		$candidates = @(
			"assets/minecraft/textures/item/$mcName.png",
			"assets/minecraft/textures/item/${mcName}_00.png",
			"assets/minecraft/textures/block/$mcName.png",
			"assets/minecraft/textures/block/${mcName}_front.png",
			"assets/minecraft/textures/block/${mcName}_side.png",
			"assets/minecraft/textures/block/${mcName}_top.png"
		)
		foreach ($cand in $candidates) {
			if ($idx.vanilla.ContainsKey($cand)) {
				$bmp = Load-BitmapFromZip 'vanilla' $cand
				break
			}
		}
	}
	if (-not $bmp) {
		throw "Could not resolve Minecraft texture for icon: $mcName"
	}

	if ($cropRect) {
		Save-ScaledCrop $bmp $cropRect[0] $cropRect[1] $cropRect[2] $cropRect[3] $dest 32 $null $ovRect
	} elseif ($bmp.Height -gt $bmp.Width) {
		# Animated sprite sheet strip -> grab top square frame
		Save-ScaledCrop $bmp 0 0 $bmp.Width $bmp.Width $dest 32
	} else {
		Save-ScaledCrop $bmp 0 0 $bmp.Width $bmp.Height $dest 32
	}
	$bmp.Dispose()
	$resolvedMcIconCount++
}

# --- 2. EXTRACT ALL 116 CHAMPION PORTRAITS ---
# UV face crops are verified for vanilla skins; custom entities auto-detect or use tuned rects.
$mobSpecs = @{
	# 1-cost
	'pillager'     = @{ jar='vanilla'; path='assets/minecraft/textures/entity/illager/pillager.png'; uv=@(8,8,8,10) }
	'zombie'       = @{ jar='vanilla'; path='assets/minecraft/textures/entity/zombie/zombie.png'; uv=@(8,8,8,8) }
	'skeleton'     = @{ jar='vanilla'; path='assets/minecraft/textures/entity/skeleton/skeleton.png'; uv=@(8,8,8,8) }
	'husk'         = @{ jar='vanilla'; path='assets/minecraft/textures/entity/zombie/husk.png'; uv=@(8,8,8,8) }
	'pig'          = @{ jar='vanilla'; path='assets/minecraft/textures/entity/pig/pig_temperate.png'; uv=@(8,8,8,8) }
	'parrot'       = @{ jar='vanilla'; path='assets/minecraft/textures/entity/parrot/parrot_red_blue.png'; uv=@(4,2,4,5) }
	'endermite'    = @{ jar='vanilla'; path='assets/minecraft/textures/entity/endermite.png'; uv=@(4,4,4,4) }
	'silverfish'   = @{ jar='vanilla'; path='assets/minecraft/textures/entity/silverfish/silverfish.png'; uv=@(4,4,4,4) }
	'farmer'       = @{ jar='vanilla'; path='assets/minecraft/textures/entity/villager/villager.png'; uv=@(8,8,8,10) }
	'toolsmith'    = @{ jar='vanilla'; path='assets/minecraft/textures/entity/villager/profession/toolsmith.png'; basePath='assets/minecraft/textures/entity/villager/villager.png'; uv=@(8,8,8,10) }
	'tadpole'      = @{ jar='vanilla'; path='assets/minecraft/textures/entity/tadpole/tadpole.png'; uv=@(3,3,4,4) }
	'creeper_1'    = @{ jar='vanilla'; path='assets/minecraft/textures/entity/creeper/creeper.png'; uv=@(8,8,8,8); tint=@{r=0.95;g=1.1;b=0.95} }
	'cow'          = @{ jar='vanilla'; path='assets/minecraft/textures/entity/cow/cow_temperate.png'; uv=@(6,6,8,8) }
	'chicken'      = @{ jar='vanilla'; path='assets/minecraft/textures/entity/chicken/chicken_temperate.png'; uv=@(4,4,4,6) }
	'sheep'        = @{ jar='vanilla'; path='assets/minecraft/textures/entity/sheep/sheep.png'; uv=@(8,8,6,6) }
	'cod'          = @{ jar='vanilla'; path='assets/minecraft/textures/entity/fish/cod.png'; uv=@(12,0,8,8) }
	'salmon'       = @{ jar='vanilla'; path='assets/minecraft/textures/entity/fish/salmon.png'; uv=@(4,4,8,8) }

	# 2-cost
	'vindicator'   = @{ jar='vanilla'; path='assets/minecraft/textures/entity/illager/vindicator.png'; uv=@(8,8,8,10) }
	'witch'        = @{ jar='vanilla'; path='assets/minecraft/textures/entity/witch.png'; uv=@(8,8,8,10) }
	'drowned'      = @{ jar='vanilla'; path='assets/minecraft/textures/entity/zombie/drowned.png'; uv=@(8,8,8,8) }
	'stray'        = @{ jar='vanilla'; path='assets/minecraft/textures/entity/skeleton/stray.png'; uv=@(8,8,8,8) }
	'piglin'       = @{ jar='vanilla'; path='assets/minecraft/textures/entity/piglin/piglin.png'; uv=@(8,8,8,8) }
	'zombified_piglin' = @{ jar='vanilla'; path='assets/minecraft/textures/entity/piglin/zombified_piglin.png'; uv=@(8,8,8,8) }
	'bat'          = @{ jar='vanilla'; path='assets/minecraft/textures/entity/bat.png'; uv=@(6,6,6,6) }
	'copper_golem' = @{ jar='vanilla'; path='assets/minecraft/textures/entity/copper_golem/copper_golem_exposed.png'; uv=@(8,8,8,8) }
	'creeper_2'    = @{ jar='vanilla'; path='assets/minecraft/textures/entity/creeper/creeper.png'; uv=@(8,8,8,8); tint=@{r=0.7;g=1.2;b=0.8} }
	'wolf'         = @{ jar='vanilla'; path='assets/minecraft/textures/entity/wolf/wolf.png'; uv=@(4,4,6,6) }
	'ocelot'       = @{ jar='vanilla'; path='assets/minecraft/textures/entity/cat/ocelot.png'; uv=@(5,4,5,5) }
	'rabbit'       = @{ jar='vanilla'; path='assets/minecraft/textures/entity/rabbit/rabbit_brown.png'; uv=@(15,4,8,6) }
	'armadillo'    = @{ jar='vanilla'; path='assets/minecraft/textures/entity/armadillo/armadillo.png'; uv=@(46,16,6,6) }
	'tropical_fish'= @{ jar='vanilla'; path='assets/minecraft/textures/entity/fish/tropical_a.png'; uv=@(2,4,8,6) }
	'squid'        = @{ jar='vanilla'; path='assets/minecraft/textures/entity/squid/squid.png'; uv=@(12,12,12,12) }
	'spider'       = @{ jar='vanilla'; path='assets/minecraft/textures/entity/spider/spider.png'; uv=@(40,12,8,8) }
	'cleric'       = @{ jar='vanilla'; path='assets/minecraft/textures/entity/villager/profession/cleric.png'; basePath='assets/minecraft/textures/entity/villager/villager.png'; uv=@(8,8,8,10) }
	'armorer'      = @{ jar='vanilla'; path='assets/minecraft/textures/entity/villager/profession/armorer.png'; basePath='assets/minecraft/textures/entity/villager/villager.png'; uv=@(8,8,8,10) }
	'pufferfish'   = @{ jar='vanilla'; path='assets/minecraft/textures/entity/fish/pufferfish.png'; uv=@(8,8,8,8) }
	'mooshroom'    = @{ jar='vanilla'; path='assets/minecraft/textures/entity/cow/mooshroom_red.png'; uv=@(6,6,8,8) }

	# 3-cost
	'evoker'       = @{ jar='vanilla'; path='assets/minecraft/textures/entity/illager/evoker.png'; uv=@(8,8,8,10) }
	'bogged'       = @{ jar='vanilla'; path='assets/minecraft/textures/entity/skeleton/bogged.png'; uv=@(8,8,8,8) }
	'parched'      = @{ jar='vanilla'; path='assets/minecraft/textures/entity/skeleton/parched.png'; uv=@(8,8,8,8) }
	'hoglin'       = @{ jar='vanilla'; path='assets/minecraft/textures/entity/hoglin/hoglin.png'; uv=@(62,16,14,14) }
	'bee'          = @{ jar='vanilla'; path='assets/minecraft/textures/entity/bee/bee.png'; uv=@(7,7,7,7) }
	'phantom'      = @{ jar='vanilla'; path='assets/minecraft/textures/entity/phantom.png'; uv=@(5,5,7,5) }
	'shulker'      = @{ jar='vanilla'; path='assets/minecraft/textures/entity/shulker/shulker_purple.png'; uv=@(6,58,6,6) }
	'guardian'     = @{ jar='vanilla'; path='assets/minecraft/textures/entity/guardian/guardian.png'; uv=@(16,16,16,16) }
	'wither_skeleton' = @{ jar='vanilla'; path='assets/minecraft/textures/entity/skeleton/wither_skeleton.png'; uv=@(8,8,8,8) }
	'happy_ghast'  = @{ jar='vanilla'; path='assets/minecraft/textures/entity/ghast/happy_ghast.png'; uv=@(32,16,16,16) }
	'strider'      = @{ jar='vanilla'; path='assets/minecraft/textures/entity/strider/strider.png'; uv=@(16,16,16,16) }
	'creeper_3'    = @{ jar='vanilla'; path='assets/minecraft/textures/entity/creeper/creeper.png'; uv=@(8,8,8,8); tint=@{r=0.6;g=0.95;b=1.3} }
	'turtle'       = @{ jar='vanilla'; path='assets/minecraft/textures/entity/turtle/big_sea_turtle.png'; uv=@(6,5,6,6) }
	'camel'        = @{ jar='vanilla'; path='assets/minecraft/textures/entity/camel/camel.png'; uv=@(28,8,8,8) }
	'panda'        = @{ jar='vanilla'; path='assets/minecraft/textures/entity/panda/panda.png'; uv=@(10,16,12,10) }
	'glow_squid'   = @{ jar='vanilla'; path='assets/minecraft/textures/entity/squid/glow_squid.png'; uv=@(12,12,12,12) }
	'dolphin'      = @{ jar='vanilla'; path='assets/minecraft/textures/entity/dolphin.png'; uv=@(6,6,8,7) }
	'cave_spider'  = @{ jar='vanilla'; path='assets/minecraft/textures/entity/spider/cave_spider.png'; uv=@(40,12,8,8) }
	'librarian'    = @{ jar='vanilla'; path='assets/minecraft/textures/entity/villager/profession/librarian.png'; basePath='assets/minecraft/textures/entity/villager/villager.png'; uv=@(8,8,8,10) }

	# 4-cost
	'ravager'      = @{ jar='vanilla'; path='assets/minecraft/textures/entity/illager/ravager.png'; uv=@(16,16,16,16) }
	'piglin_brute' = @{ jar='vanilla'; path='assets/minecraft/textures/entity/piglin/piglin_brute.png'; uv=@(8,8,8,8) }
	'zoglin'       = @{ jar='vanilla'; path='assets/minecraft/textures/entity/hoglin/zoglin.png'; uv=@(62,16,14,14) }
	'slime'        = @{ jar='vanilla'; path='assets/minecraft/textures/entity/slime/slime.png'; uv=@(8,8,8,8) }
	'snow_golem'   = @{ jar='vanilla'; path='assets/minecraft/textures/entity/snow_golem/snow_golem.png'; uv=@(8,8,8,8) }
	'weaponsmith'  = @{ jar='vanilla'; path='assets/minecraft/textures/entity/villager/profession/weaponsmith.png'; basePath='assets/minecraft/textures/entity/villager/villager.png'; uv=@(8,8,8,10) }
	'vex'          = @{ jar='vanilla'; path='assets/minecraft/textures/entity/illager/vex.png'; uv=@(4,5,5,5) }
	'allay'        = @{ jar='vanilla'; path='assets/minecraft/textures/entity/allay/allay.png'; uv=@(6,6,6,6) }
	'enderman'     = @{ jar='vanilla'; path='assets/minecraft/textures/entity/enderman/enderman.png'; uv=@(8,8,8,8) }
	'creeper_4'    = @{ jar='vanilla'; path='assets/minecraft/textures/entity/creeper/creeper.png'; uv=@(8,8,8,8); tint=@{r=1.15;g=0.65;b=1.35} }
	'axolotl'      = @{ jar='vanilla'; path='assets/minecraft/textures/entity/axolotl/axolotl_lucy.png'; uv=@(8,8,8,6) }
	'nautilus'     = @{ jar='vanilla'; path='assets/minecraft/textures/entity/nautilus/nautilus.png' }

	# 5-cost & Special
	'illusioner'   = @{ jar='vanilla'; path='assets/minecraft/textures/entity/illager/illusioner.png'; uv=@(8,8,8,10) }
	'magma_cube'   = @{ jar='vanilla'; path='assets/minecraft/textures/entity/slime/magmacube.png'; uv=@(8,8,8,8) }
	'ghast'        = @{ jar='vanilla'; path='assets/minecraft/textures/entity/ghast/ghast.png'; uv=@(32,16,16,16) }
	'elder_guardian' = @{ jar='vanilla'; path='assets/minecraft/textures/entity/guardian/guardian_elder.png'; uv=@(16,16,16,16) }
	'creaking'     = @{ jar='vanilla'; path='assets/minecraft/textures/entity/creaking/creaking.png'; uv=@(8,8,8,8) }
	'sniffer'      = @{ jar='vanilla'; path='assets/minecraft/textures/entity/sniffer/sniffer.png' }
	'warden'       = @{ jar='vanilla'; path='assets/minecraft/textures/entity/warden/warden.png'; uv=@(16,16,16,16) }
	'creeper_5'    = @{ jar='vanilla'; path='assets/minecraft/textures/entity/creeper/creeper.png'; uv=@(8,8,8,8); tint=@{r=1.35;g=1.15;b=0.45} }
	'blaze_breeze' = @{ jar='vanilla'; path='assets/minecraft/textures/entity/blaze/blaze.png'; uv=@(8,8,8,8) }
	'wandering_trader' = @{ jar='vanilla'; path='assets/minecraft/textures/entity/wandering_trader.png'; uv=@(8,8,8,10) }
	'frog'         = @{ jar='vanilla'; path='assets/minecraft/textures/entity/frog/frog_temperate.png'; uv=@(8,8,8,8) }
	'wither_boss'  = @{ jar='vanilla'; path='assets/minecraft/textures/entity/wither/wither.png'; uv=@(8,8,8,8) }
	'ender_dragon' = @{ jar='vanilla'; path='assets/minecraft/textures/entity/enderdragon/dragon.png'; uv=@(128,46,16,16) }
	'iron_golem'   = @{ jar='vanilla'; path='assets/minecraft/textures/entity/iron_golem/iron_golem.png'; uv=@(8,8,8,10) }
	'ocean_coral'  = @{ jar='vanilla'; path='assets/minecraft/textures/entity/nautilus/zombie_nautilus_coral.png' }

	# Friends & Foes
	'glare'        = @{ jar='faf'; path='assets/friendsandfoes/textures/entity/glare/glare.png' }
	'moobloom'     = @{ jar='faf'; path='assets/friendsandfoes/textures/entity/moobloom/moobloom_buttercup.png' }
	'tuff_golem'   = @{ jar='faf'; path='assets/friendsandfoes/textures/entity/tuff_golem/tuff_golem.png' }
	'penguin'      = @{ jar='faf'; path='assets/friendsandfoes/textures/entity/penguin/penguin.png' }
	'rascal'       = @{ jar='faf'; path='assets/friendsandfoes/textures/entity/rascal/rascal.png' }
	'crab'         = @{ jar='faf'; path='assets/friendsandfoes/textures/entity/crab/crab.png' }
	'iceologer'    = @{ jar='faf'; path='assets/friendsandfoes/textures/entity/illager/iceologer.png'; uv=@(8,8,8,10) }
	'mauler'       = @{ jar='faf'; path='assets/friendsandfoes/textures/entity/mauler/mauler_savanna.png' }
	'barnacle'     = @{ jar='faf'; path='assets/friendsandfoes/textures/entity/barnacle/barnacle.png' }
	'wildfire'     = @{ jar='faf'; path='assets/friendsandfoes/textures/entity/wildfire/wildfire.png'; uv=@(8,8,8,8) }

	# Naturalist
	'ant'          = @{ jar='nat'; path='assets/naturalist/textures/entity/ant.png' }
	'duck'         = @{ jar='nat'; path='assets/naturalist/textures/entity/duck/duck.png' }
	'rat'          = @{ jar='nat'; path='assets/naturalist/textures/entity/rat/brown.png' }
	'boar'         = @{ jar='nat'; path='assets/naturalist/textures/entity/boar.png' }
	'firefly'      = @{ jar='nat'; path='assets/naturalist/textures/entity/firefly.png' }
	'jellyfish'    = @{ jar='nat'; path='assets/naturalist/textures/entity/jellyfish/blue.png' }
	'desert_scorpion' = @{ jar='nat'; path='assets/naturalist/textures/entity/scorpion/desert_scorpion.png' }
	'dragonfly'    = @{ jar='nat'; path='assets/naturalist/textures/entity/dragonfly/blue_dragonfly.png' }
	'capybara'     = @{ jar='nat'; path='assets/naturalist/textures/entity/capybara/capybara.png' }
	'tiger'        = @{ jar='nat'; path='assets/naturalist/textures/entity/tiger/tiger.png' }
	'great_white_shark' = @{ jar='nat'; path='assets/naturalist/textures/entity/great_white_shark.png' }
	'lion'         = @{ jar='nat'; path='assets/naturalist/textures/entity/lion/lion.png' }
	'komodo_dragon'= @{ jar='nat'; path='assets/naturalist/textures/entity/komodo_dragon.png' }
	'vulture'      = @{ jar='nat'; path='assets/naturalist/textures/entity/vulture.png' }
	'mammoth'      = @{ jar='nat'; path='assets/naturalist/textures/entity/mammoth/mammoth.png' }
	'whale'        = @{ jar='nat'; path='assets/naturalist/textures/entity/whale/whale.png' }

	# Creepypasta & Game With The Boys (player skins + distinctive tints)
	'null_entity'  = @{ jar='vanilla'; path='assets/minecraft/textures/entity/player/wide/steve.png'; uv=@(8,8,8,8); tint=@{r=0.18;g=0.18;b=0.22} }
	'entity303'    = @{ jar='vanilla'; path='assets/minecraft/textures/entity/player/wide/alex.png'; uv=@(8,8,8,8); tint=@{r=1.35;g=0.95;b=0.95} }
	'herobrine'    = @{ jar='vanilla'; path='assets/minecraft/textures/entity/player/wide/steve.png'; uv=@(8,8,8,8); overlay=@(40,8,8,8); herobrine=$true }
	'longn'        = @{ jar='vanilla'; path='assets/minecraft/textures/entity/player/wide/steve.png'; uv=@(8,8,8,8); overlay=@(40,8,8,8) }
	'golden_eden'  = @{ jar='vanilla'; path='assets/minecraft/textures/entity/player/wide/sunny.png'; uv=@(8,8,8,8); overlay=@(40,8,8,8); tint=@{r=1.2;g=1.08;b=0.75} }
	'meow'         = @{ jar='vanilla'; path='assets/minecraft/textures/entity/player/wide/zuri.png'; uv=@(8,8,8,8); overlay=@(40,8,8,8) }
	'qmynh'        = @{ jar='vanilla'; path='assets/minecraft/textures/entity/player/wide/ari.png'; uv=@(8,8,8,8); overlay=@(40,8,8,8) }
}

function Find-BestOpaqueRegion($bmp) {
	$w = $bmp.Width; $h = $bmp.Height
	$s = [Math]::Max(8, [Math]::Min(16, [int]($w / 6)))
	if ($w -le 32) { $s = [Math]::Max(6, [int]($w / 4)) }
	$maxX = [Math]::Max(0, [int]($w * 0.55) - $s)
	$maxY = [Math]::Max(0, [int]($h * 0.55) - $s)
	$bestX = 0; $bestY = 0; $bestScore = -1.0
	for ($y = 0; $y -le $maxY; $y += 2) {
		for ($x = 0; $x -le $maxX; $x += 2) {
			$opaque = 0; $variance = 0
			$prev = 0
			for ($dy = 0; $dy -lt $s; $dy++) {
				for ($dx = 0; $dx -lt $s; $dx++) {
					$c = $bmp.GetPixel($x + $dx, $y + $dy)
					if ($c.A -gt 128) {
						$opaque++
						$lum = $c.R + $c.G + $c.B
						$variance += [Math]::Abs($lum - $prev)
						$prev = $lum
					}
				}
			}
			# Prefer almost-full regions near top-left with good detail (eyes/face contrast)
			$score = $opaque * 10 + [Math]::Min($variance, $s * $s * 80) * 0.04 - ($x + $y) * 1.2
			if ($score -gt $bestScore) {
				$bestScore = $score
				$bestX = $x; $bestY = $y
			}
		}
	}
	return @($bestX, $bestY, $s, $s)
}

function Sample-BodyColors($bmp, $tint) {
	$rSum = 0L; $gSum = 0L; $bSum = 0L; $cnt = 0L
	$stepX = [Math]::Max(1, [int]($bmp.Width / 16))
	$stepY = [Math]::Max(1, [int]($bmp.Height / 16))
	$startY = [int]($bmp.Height * 0.25)
	for ($y = $startY; $y -lt $bmp.Height; $y += $stepY) {
		for ($x = 0; $x -lt $bmp.Width; $x += $stepX) {
			$c = $bmp.GetPixel($x, $y)
			if ($c.A -gt 160) {
				$rSum += $c.R; $gSum += $c.G; $bSum += $c.B; $cnt++
			}
		}
	}
	if ($cnt -eq 0) { return @{ primary = '#64748b'; secondary = '#475569' } }
	$r = [int]($rSum / $cnt); $g = [int]($gSum / $cnt); $b = [int]($bSum / $cnt)
	if ($tint) {
		$r = [Math]::Max(0, [Math]::Min(255, [int]($r * $tint.r)))
		$g = [Math]::Max(0, [Math]::Min(255, [int]($g * $tint.g)))
		$b = [Math]::Max(0, [Math]::Min(255, [int]($b * $tint.b)))
	}
	$dr = [Math]::Max(0, [int]($r * 0.72)); $dg = [Math]::Max(0, [int]($g * 0.72)); $db = [Math]::Max(0, [int]($b * 0.72))
	return @{
		primary   = ('#{0:x2}{1:x2}{2:x2}' -f $r, $g, $b)
		secondary = ('#{0:x2}{1:x2}{2:x2}' -f $dr, $dg, $db)
	}
}

$archetypeMap = @{
	# Boss
	'wither_boss' = 'boss'; 'ender_dragon' = 'boss'; 'warden' = 'boss'; 'elder_guardian' = 'boss'; 'mammoth' = 'boss'; 'whale' = 'aquatic_large'
	# Golem
	'iron_golem' = 'golem'; 'copper_golem' = 'golem'; 'tuff_golem' = 'golem'; 'snow_golem' = 'golem'; 'ravager' = 'quadruped'; 'creaking' = 'golem'
	# Villager / Illager
	'farmer' = 'villager'; 'toolsmith' = 'villager'; 'cleric' = 'villager'; 'armorer' = 'villager'; 'librarian' = 'villager'; 'weaponsmith' = 'villager'; 'wandering_trader' = 'villager'; 'witch' = 'villager'
	'pillager' = 'biped'; 'vindicator' = 'biped'; 'evoker' = 'biped'; 'illusioner' = 'biped'; 'iceologer' = 'biped'; 'rascal' = 'villager'
	# Creeper
	'creeper_1' = 'creeper'; 'creeper_2' = 'creeper'; 'creeper_3' = 'creeper'; 'creeper_4' = 'creeper'; 'creeper_5' = 'creeper'
	# Slime / Blob
	'slime' = 'slime'; 'magma_cube' = 'slime'; 'glare' = 'slime'; 'shulker' = 'slime'
	# Spider / Arthropod
	'spider' = 'spider'; 'cave_spider' = 'spider'; 'endermite' = 'spider'; 'silverfish' = 'spider'; 'ant' = 'spider'; 'desert_scorpion' = 'spider'; 'crab' = 'spider'
	# Flying
	'parrot' = 'flying'; 'bat' = 'flying'; 'bee' = 'flying'; 'phantom' = 'flying'; 'happy_ghast' = 'flying'; 'ghast' = 'flying'
	'vex' = 'flying'; 'allay' = 'flying'; 'blaze_breeze' = 'flying'; 'wildfire' = 'flying'; 'firefly' = 'flying'; 'dragonfly' = 'flying'; 'vulture' = 'flying'; 'duck' = 'flying'
	# Aquatic
	'tadpole' = 'aquatic'; 'cod' = 'aquatic'; 'salmon' = 'aquatic'; 'drowned' = 'biped'; 'tropical_fish' = 'aquatic'; 'squid' = 'aquatic'
	'pufferfish' = 'aquatic'; 'guardian' = 'aquatic'; 'turtle' = 'aquatic'; 'glow_squid' = 'aquatic'; 'dolphin' = 'aquatic'; 'axolotl' = 'aquatic'
	'nautilus' = 'aquatic'; 'ocean_coral' = 'aquatic'; 'penguin' = 'biped'; 'barnacle' = 'aquatic'; 'jellyfish' = 'aquatic'; 'great_white_shark' = 'aquatic_large'; 'frog' = 'quadruped'
	# Quadruped
	'pig' = 'quadruped'; 'cow' = 'quadruped'; 'chicken' = 'quadruped'; 'sheep' = 'quadruped'; 'wolf' = 'quadruped'; 'ocelot' = 'quadruped'
	'rabbit' = 'quadruped'; 'armadillo' = 'quadruped'; 'mooshroom' = 'quadruped'; 'hoglin' = 'quadruped'; 'strider' = 'quadruped'; 'camel' = 'quadruped'
	'panda' = 'quadruped'; 'zoglin' = 'quadruped'; 'sniffer' = 'quadruped'; 'moobloom' = 'quadruped'; 'mauler' = 'quadruped'; 'rat' = 'quadruped'
	'boar' = 'quadruped'; 'capybara' = 'quadruped'; 'tiger' = 'quadruped'; 'lion' = 'quadruped'; 'komodo_dragon' = 'quadruped'
}


$mobManifest = @{}
$mobModels = @{}
foreach ($ch in $gameData.champions) {
	$cid = $ch.id
	$spec = $mobSpecs[$cid]
	if (-not $spec) {
		throw "No texture spec for champion: $cid"
	}
	if (-not $idx[$spec.jar].ContainsKey($spec.path)) {
		# Try fuzzy fallback inside same jar before failing
		$hit = Find-Entry @($spec.jar, 'vanilla', 'faf', 'nat') { param($k) $k -like "assets/*/textures/entity/*$cid*.png" -and $k -notmatch 'baby|glowmask|overlay|armor|saddle|eyes' }
		if (-not $hit) { throw "Missing entity texture for $cid : $($spec.path)" }
		$spec.jar = $hit.jar
		$spec.path = $hit.path
	}
	$bmp = Load-BitmapFromZip $spec.jar $spec.path
	$baseBmp = if ($spec.basePath) { Load-BitmapFromZip $spec.jar $spec.basePath } else { $null }
	$uv = $spec.uv
	if (-not $uv) {
		$uv = Find-BestOpaqueRegion $bmp
	}
	$colors = Sample-BodyColors $(if ($baseBmp) { $baseBmp } else { $bmp }) $spec.tint
	$dest = Join-Path $OutMobs "$cid.png"
	Save-ScaledCrop $bmp $uv[0] $uv[1] $uv[2] $uv[3] $dest 32 $spec.tint $spec.overlay $baseBmp
	if ($baseBmp) { $baseBmp.Dispose() }
	$bmp.Dispose()

	# Special post-fx on blaze_breeze (right half breeze eye/head tint) & herobrine (glowing white eyes)
	if ($cid -eq 'herobrine') {
		$hb = [System.Drawing.Bitmap]::FromFile($dest)
		$hbCopy = New-Object System.Drawing.Bitmap($hb)
		$hb.Dispose()
		$g = [System.Drawing.Graphics]::FromImage($hbCopy)
		$white = [System.Drawing.Brushes]::White
		$g.FillRectangle($white, 4, 16, 8, 4)
		$g.FillRectangle($white, 20, 16, 8, 4)
		$g.Dispose()
		$hbCopy.Save($dest, [System.Drawing.Imaging.ImageFormat]::Png)
		$hbCopy.Dispose()
	} elseif ($cid -eq 'blaze_breeze') {
		$bz = Load-BitmapFromZip 'vanilla' 'assets/minecraft/textures/entity/blaze/blaze.png'
		$br = Load-BitmapFromZip 'vanilla' 'assets/minecraft/textures/entity/breeze/breeze.png'
		$out = New-Object System.Drawing.Bitmap(32, 32, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
		$g = [System.Drawing.Graphics]::FromImage($out)
		$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
		$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
		$g.DrawImage($bz, (New-Object System.Drawing.Rectangle(0, 0, 16, 32)), (New-Object System.Drawing.Rectangle(8, 8, 4, 8)), [System.Drawing.GraphicsUnit]::Pixel)
		$g.DrawImage($br, (New-Object System.Drawing.Rectangle(16, 0, 16, 32)), (New-Object System.Drawing.Rectangle(12, 8, 4, 8)), [System.Drawing.GraphicsUnit]::Pixel)
		$g.Dispose(); $bz.Dispose(); $br.Dispose()
		$out.Save($dest, [System.Drawing.Imaging.ImageFormat]::Png)
		$out.Dispose()
	}

	$mobManifest[$cid] = "/assets/mobs/$cid.png"
	$arch = if ($archetypeMap[$cid]) { $archetypeMap[$cid] } else { 'biped' }
	$scale = if ($arch -eq 'boss' -or $arch -eq 'aquatic_large') { 1.24 } elseif ($arch -eq 'golem') { 1.14 } elseif ($ch.cost -ge 5) { 1.12 } else { 1.0 }
	$wep = if ($innateWeapons[$cid]) { "/assets/items/$($innateWeapons[$cid]).png" } else { $null }
	$mobModels[$cid] = @{
		archetype = $arch
		scale     = $scale
		primary   = $colors.primary
		secondary = $colors.secondary
		weapon    = $wep
	}
}

# --- 3. BUILD ITEM & TRAIT MANIFEST ---
$itemManifest = @{}
foreach ($it in $gameData.items) {
	$id = $it.id
	$mc = $null
	if ($it.emblemOrigin -and $originIcons[$it.emblemOrigin]) {
		$mc = $originIcons[$it.emblemOrigin]
	} elseif ($it.emblemClass -and $classIcons[$it.emblemClass]) {
		$mc = $classIcons[$it.emblemClass]
	} elseif ($itemMcIcons[$id]) {
		$mc = $itemMcIcons[$id]
	} else {
		$mc = 'nether_star'
	}
	$glint = [bool]($it.emblemOrigin -or $it.emblemClass -or $it.category -eq 'ARTIFACT' -or $it.category -eq 'GOLDEN_SWINE' -or $it.category -eq 'TACTICIAN' -or $id -eq 'alpha_mark')
	$itemManifest[$id] = @{
		src      = "/assets/items/$mc.png"
		glint    = $glint
		category = $it.category
	}
}

$traitManifest = @{}
foreach ($kv in $originIcons.GetEnumerator()) {
	$traitManifest[$kv.Key] = "/assets/items/$($kv.Value).png"
}
foreach ($kv in $classIcons.GetEnumerator()) {
	$traitManifest[$kv.Key] = "/assets/items/$($kv.Value).png"
}

$manifest = @{
	mobs      = $mobManifest
	mobModels = $mobModels
	items     = $itemManifest
	traits    = $traitManifest
}

$manifestPath = Join-Path $OutAssets 'manifest.json'
$json = $manifest | ConvertTo-Json -Depth 5
[System.IO.File]::WriteAllText($manifestPath, $json, (New-Object System.Text.UTF8Encoding($false)))

foreach ($z in $zips.Values) { $z.Dispose() }

Write-Output "[Assets] Extracted $resolvedMcIconCount MC item/trait PNGs, $($mobManifest.Count) champion portraits, $($itemManifest.Count) item mappings, $($traitManifest.Count) trait mappings."
Write-Output "[Assets] Wrote $manifestPath"
