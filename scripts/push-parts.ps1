param(
    [ValidateRange(0, 120)]
    [int]$MinMinutes = 30,
    [ValidateRange(0, 120)]
    [int]$MaxMinutes = 50,
    [switch]$Preview
)

$ErrorActionPreference = 'Stop'

if ($MinMinutes -gt $MaxMinutes) {
    throw 'MinMinutes must not be greater than MaxMinutes.'
}

$parts = @(
    @{ Message = 'Add earthquake app'; Files = @('.gitignore', 'global.json', 'EarthOnYourDay.slnx', 'EarthOnYourDay') },
    @{ Message = 'Add browser tests'; Files = @('package.json', 'pnpm-lock.yaml', 'playwright.config.js', 'tests') },
    @{ Message = 'Add GitHub Pages deployment'; Files = @('.github/workflows/deploy.yml') },
    @{ Message = 'Add project documentation'; Files = @('README.md', 'docs', 'scripts/push-parts.ps1') }
)

if ($Preview) {
    foreach ($part in $parts) {
        Write-Host "$($part.Message): $($part.Files -join ', ')"
    }
    Write-Host "Delay before each push: $MinMinutes-$MaxMinutes minutes. No files or Git history changed."
    return
}

function Invoke-Git {
    & git @args
    if ($LASTEXITCODE -ne 0) {
        throw "Git command failed: git $($args -join ' ')"
    }
}

Push-Location (Split-Path $PSScriptRoot -Parent)

try {
    if (!(Test-Path '.git')) {
        throw 'Set up the repository first. See docs/push-guide.md.'
    }

    $branch = Invoke-Git symbolic-ref --short HEAD
    if ($branch -ne 'main') {
        throw 'Switch to the main branch before running this script.'
    }

    $name = & git config user.name
    $email = & git config user.email
    if (!$name -or !$email) {
        throw 'Set git config user.name and git config user.email first.'
    }

    $staged = Invoke-Git diff --cached --name-only
    if ($staged) {
        throw 'The staging area must be empty before starting.'
    }

    $remoteRefs = @(Invoke-Git ls-remote --heads origin main)
    if ($remoteRefs.Count -gt 0) {
        Invoke-Git fetch origin main
        Invoke-Git merge-base --is-ancestor origin/main HEAD
    }

    foreach ($part in $parts) {
        $files = @($part.Files | Where-Object { Test-Path $_ })
        if ($files.Count -eq 0) {
            continue
        }

        Invoke-Git add -- @files
        $changes = Invoke-Git diff --cached --name-only
        if ($changes) {
            Invoke-Git commit -m $part.Message
        }
    }

    $commits = @()
    if ($remoteRefs.Count -gt 0) {
        $commits = @(Invoke-Git rev-list --reverse --first-parent origin/main..HEAD)
    }
    else {
        $commits = @(Invoke-Git rev-list --reverse --first-parent HEAD)
    }

    if ($commits.Count -eq 0) {
        Write-Host 'Everything is already pushed.'
        return
    }

    Invoke-Git push --dry-run origin "$($commits[-1]):refs/heads/main"

    foreach ($commit in $commits) {
        $minutes = Get-Random -Minimum $MinMinutes -Maximum ($MaxMinutes + 1)
        $message = Invoke-Git log -1 --format=%s $commit
        $nextPush = (Get-Date).AddMinutes($minutes).ToString('HH:mm:ss')
        Write-Host "Next push at $nextPush in $minutes minutes: $message"
        Start-Sleep -Seconds ($minutes * 60)
        Invoke-Git push origin "${commit}:refs/heads/main"
        Write-Host "Pushed: $message"
    }

    Invoke-Git branch --set-upstream-to=origin/main main
    Write-Host 'Finished. All prepared commits are pushed.'
}
finally {
    Pop-Location
}
