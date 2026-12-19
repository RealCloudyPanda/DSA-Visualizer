# Run the local Nightshift app against an explicitly chosen Neon project.
# Credentials stay in this process and its child, never in a generated file.
param([Parameter(Mandatory)][string]$ProjectId)
$ErrorActionPreference = 'Stop'
$keys = @('DATABASE_URL','NEON_AUTH_BASE_URL','NEON_AUTH_COOKIE_SECRET','NIGHTSHIFT_OAUTH_PROVIDERS')
$previous = @{}
foreach ($key in $keys) { $previous[$key] = [Environment]::GetEnvironmentVariable($key, 'Process') }
try {
  $auth = neon neon-auth status --project-id $ProjectId --output json | ConvertFrom-Json
  if ($LASTEXITCODE -ne 0 -or !$auth.base_url) { throw 'Neon Auth is unavailable for this project.' }
  $env:NEON_AUTH_BASE_URL = $auth.base_url
  $env:DATABASE_URL = neon connection-string --project-id $ProjectId --pooled
  if ($LASTEXITCODE -ne 0 -or $env:DATABASE_URL -notmatch '^postgres(ql)?://') { throw 'Unable to connect to Neon.' }
  $bytes = New-Object byte[] 48
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
  try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
  $env:NEON_AUTH_COOKIE_SECRET = [Convert]::ToBase64String($bytes)
  if (!$env:NIGHTSHIFT_OAUTH_PROVIDERS) { $env:NIGHTSHIFT_OAUTH_PROVIDERS = 'google' }
  npm run dev
} finally {
  foreach ($key in $keys) { [Environment]::SetEnvironmentVariable($key, $previous[$key], 'Process') }
}
