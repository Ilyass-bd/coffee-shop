param([string]$PgBin = "C:\Program Files\PostgreSQL\17\bin")
& "$PgBin\pg_ctl.exe" -D (Join-Path (Split-Path $PSScriptRoot) ".localdb") stop
