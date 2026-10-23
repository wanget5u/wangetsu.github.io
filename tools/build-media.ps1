$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$contentDir = Join-Path $root "content"
$outFile = Join-Path $root "media.js"
$imageExt = @(".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif")
$videoExt = @(".mp4", ".webm", ".mov")

function ConvertTo-JsonString([string]$value) {
    $sb = New-Object System.Text.StringBuilder
    [void]$sb.Append('"')
    foreach ($ch in $value.ToCharArray()) {
        switch ($ch) {
            '"' { [void]$sb.Append('\"') }
            '\' { [void]$sb.Append('\\') }
            default {
                if ([int]$ch -lt 32) {
                    [void]$sb.Append(('\u{0:x4}' -f [int]$ch))
                } else {
                    [void]$sb.Append($ch)
                }
            }
        }
    }
    [void]$sb.Append('"')
    return $sb.ToString()
}

$previous = @{}
if (Test-Path $outFile) {
    $text = [System.IO.File]::ReadAllText($outFile)
    $start = $text.IndexOf("{")
    $end = $text.LastIndexOf("}")
    if ($start -ge 0 -and $end -gt $start) {
        $data = $text.Substring($start, $end - $start + 1) | ConvertFrom-Json
        foreach ($prop in $data.PSObject.Properties) {
            $previous[$prop.Name] = @($prop.Value)
        }
    }
}

$folders = Get-ChildItem -LiteralPath $contentDir -Directory | Where-Object { -not $_.Name.StartsWith("_") } | Sort-Object Name
$lines = New-Object System.Collections.Generic.List[string]
$folderCount = 0
$totalCount = 0

foreach ($folder in $folders) {
    $files = @(Get-ChildItem -LiteralPath $folder.FullName -File | Where-Object {
        $ext = $_.Extension.ToLower()
        (-not $_.Name.StartsWith("_")) -and (($imageExt -contains $ext) -or ($videoExt -contains $ext))
    })
    if ($files.Count -eq 0) { continue }

    $prefix = "content/" + $folder.Name + "/"
    $available = @{}
    foreach ($file in $files) { $available[$prefix + $file.Name] = $true }

    $kept = New-Object System.Collections.Generic.List[string]
    if ($previous.ContainsKey($folder.Name)) {
        foreach ($path in $previous[$folder.Name]) {
            if ($available.ContainsKey($path) -and -not $kept.Contains($path)) { $kept.Add($path) }
        }
    }

    $newFiles = @($files | Where-Object { -not $kept.Contains($prefix + $_.Name) } | Sort-Object `
        @{ Expression = { $videoExt -contains $_.Extension.ToLower() }; Descending = $true }, `
        @{ Expression = { $_.LastWriteTimeUtc }; Descending = $true }, `
        @{ Expression = { $_.Name }; Descending = $false })

    $ordered = New-Object System.Collections.Generic.List[string]
    foreach ($file in $newFiles) { $ordered.Add($prefix + $file.Name) }
    foreach ($path in $kept) { $ordered.Add($path) }

    $entries = @($ordered | ForEach-Object { "    " + (ConvertTo-JsonString $_) })
    $lines.Add("  " + (ConvertTo-JsonString $folder.Name) + ": [`n" + ($entries -join ",`n") + "`n  ]")

    if ($newFiles.Count -gt 0) {
        Write-Host ("{0}: {1} files ({2} new)" -f $folder.Name, $ordered.Count, $newFiles.Count)
    } else {
        Write-Host ("{0}: {1} files" -f $folder.Name, $ordered.Count)
    }
    $folderCount++
    $totalCount += $ordered.Count
}

$output = "window.MEDIA = {`n" + ($lines -join ",`n") + "`n};`n"
$utf8 = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($outFile, $output, $utf8)
Write-Host ("Saved media.js ({0} folders, {1} files)" -f $folderCount, $totalCount)
