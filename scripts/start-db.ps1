# Starts a private PostgreSQL for development in .localdb (port 5433, this computer only).
# It does not touch your own PostgreSQL databases.
param([string]$PgBin = "C:\Program Files\PostgreSQL\17\bin")
$ErrorActionPreference = "Stop"
$data = Join-Path (Split-Path $PSScriptRoot) ".localdb"
if (-not (Test-Path "$data\PG_VERSION")) {
    & "$PgBin\initdb.exe" -D $data -U postgres --auth=trust --encoding=UTF8 --locale=C
}
& "$PgBin\pg_ctl.exe" -D $data -o "-p 5433 -c listen_addresses=localhost" -l "$data\server.log" start
