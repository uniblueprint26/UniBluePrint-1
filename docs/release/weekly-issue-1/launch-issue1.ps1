# Weekly Blueprint issue 1: launch helper for PowerShell.
# Nothing here runs by itself. Each step asks you to type YES first.
#
# Setup (once):
#   1. Install the PostgreSQL command line tools so that "psql" works in PowerShell.
#   2. Copy the database connection string from Supabase (Project settings, Database,
#      Connection string, "Session pooler"). Then in PowerShell, in this session only:
#        $env:UBP_DB_URL = "paste the connection string here"
#      Never save it in a file or send it to anyone.
#
# Run from the repo root, for example:
#   .\docs\release\weekly-issue-1\launch-issue1.ps1 -Step Check
#   .\docs\release\weekly-issue-1\launch-issue1.ps1 -Step Content
#   .\docs\release\weekly-issue-1\launch-issue1.ps1 -Step Awards
#   .\docs\release\weekly-issue-1\launch-issue1.ps1 -Step Flags
#   .\docs\release\weekly-issue-1\launch-issue1.ps1 -Step Schedule
#   .\docs\release\weekly-issue-1\launch-issue1.ps1 -Step Schedule -Silent
#
# Order: Check, Content, Awards, Flags, Schedule.
# Content saves issue-1-locked.json into issue 1 (unpublished). You can also paste it into the
# Weekly Blueprint editor, "Wrapped pages (JSON)". Photos are not in the database: upload them in
# the editor. Until then pages show a colour block instead of a picture.

param(
  [Parameter(Mandatory = $true)]
  [ValidateSet('Check', 'Content', 'Awards', 'Flags', 'Schedule')]
  [string]$Step,
  [switch]$Silent
)

$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path

if (-not $env:UBP_DB_URL) { throw 'Set $env:UBP_DB_URL first (see the top of this file).' }
if ($env:UBP_DB_URL -notmatch '^postgres(ql)?://\S+@\S+') { throw 'UBP_DB_URL is not a real connection string. It must start with postgresql:// and contain your password. Copy it from Supabase: Connect, Session pooler.' }
if ($env:UBP_DB_URL -match 'YOURPASSWORD|\[YOUR-PASSWORD\]') { throw 'UBP_DB_URL still has the placeholder password. Put your real database password in.' }
if (-not (Get-Command psql -ErrorAction SilentlyContinue)) { throw 'psql was not found. Install the PostgreSQL command line tools.' }

function Confirm-Step([string]$what) {
  Write-Host ''
  Write-Host $what -ForegroundColor Yellow
  $a = Read-Host 'Type YES to go ahead'
  if ($a -ne 'YES') { Write-Host 'Stopped. Nothing was changed.'; exit 0 }
}

function Run-Sql([string]$sql) { & psql -v ON_ERROR_STOP=1 -c $sql $env:UBP_DB_URL }

$stateSql = @"
select issue_number, week_of, theme, published, publish_at, notified_at,
       (select jsonb_array_length(c.content -> 'pages')
          from public.weekly_issue_content c
         where c.issue_id = wi.id and c.page_key = 'wrapped') as pages
  from public.weekly_issues wi
 order by week_of desc;
"@

switch ($Step) {

  'Check' {
    Write-Host 'Issues now (read only):'
    Run-Sql $stateSql
    Write-Host 'Awards flags:'
    Run-Sql "select key, value from public.app_flags where key like 'awards_%' or key = 'capsule_open_at';"
    Write-Host 'What members see right now:'
    Run-Sql 'select issue_number from public.get_current_weekly_issue();'
  }

  'Content' {
    # Saves the issue pages into issue 1 as the 'wrapped' content. Issue 1 stays unpublished.
    $file = Join-Path $here 'issue-1-locked.json'
    if (-not (Test-Path $file)) { throw "Not found: $file. Pull the latest branch first." }
    $json = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    $obj = $json | ConvertFrom-Json
    $n = @($obj.pages).Count
    if ($json.Contains('$ubpjson$')) { throw 'The file contains the marker $ubpjson$. Stopped.' }
    Confirm-Step "Save $n pages into issue 1 (unpublished). This replaces any pages already saved in issue 1."
    $sql = "with i as (select id from public.weekly_issues where issue_number = 1), " +
           "upd as (update public.weekly_issue_content c set content = `$ubpjson`$" + $json + "`$ubpjson`$::jsonb, updated_at = now() " +
           "from i where c.issue_id = i.id and c.page_key = 'wrapped' returning c.id) " +
           "insert into public.weekly_issue_content (issue_id, page_key, content) " +
           "select i.id, 'wrapped', `$ubpjson`$" + $json + "`$ubpjson`$::jsonb from i where not exists (select 1 from upd);"
    $env:PGCLIENTENCODING = 'UTF8'
    $tmp = Join-Path ([System.IO.Path]::GetTempPath()) 'ubp-issue1-content.sql'
    [System.IO.File]::WriteAllText($tmp, $sql, (New-Object System.Text.UTF8Encoding($false)))
    try { & psql -v ON_ERROR_STOP=1 -f $tmp $env:UBP_DB_URL } finally { Remove-Item $tmp -ErrorAction SilentlyContinue }
    Run-Sql $stateSql
  }

  'Awards' {
    # Adds the UBP Awards page (13 categories, each with Other) to issue 1. Safe to run twice.
    Confirm-Step 'Add the awards page to issue 1 from launch-day-add-awards.sql.'
    & psql -v ON_ERROR_STOP=1 -f (Join-Path $here 'launch-day-add-awards.sql') $env:UBP_DB_URL
    Run-Sql $stateSql
  }

  'Flags' {
    # Voting window. Opens 26 Dec 2026 00:00 UTC, closes 3 Jan 2027 23:59:59 UTC. Results stay hidden.
    Confirm-Step 'Set the awards voting window and keep results hidden. Needs the award_votes migration applied.'
    Run-Sql @"
insert into public.app_flags (key, value) values
  ('awards_voting_opens',   to_jsonb('2026-12-26T00:00:00Z'::text)),
  ('awards_voting_closes',  to_jsonb('2027-01-03T23:59:59Z'::text)),
  ('awards_results_visible', 'false'::jsonb)
on conflict (key) do update set value = excluded.value;
"@
    Run-Sql "select key, value from public.app_flags where key like 'awards_%';"
  }

  'Schedule' {
    # Needs the four weekly migrations applied first (writer-guide.md section 9).
    # Publishing notifies every member. -Silent marks it as already notified first.
    $note = if ($Silent) { 'SILENT: no notification will be sent.' } else { 'Every member gets "The Weekly Blueprint is out" when it goes live.' }
    Confirm-Step "Publish issue 1 at 09:00 Dublin time, or straight away if 09:00 has passed. $note"
    if ($Silent) {
      Run-Sql "update public.weekly_issues set notified_at = now() where issue_number = 1 and notified_at is null;"
    }
    Run-Sql @"
update public.weekly_issues
   set publish_at = greatest(now(), '2026-12-26 09:00:00 Europe/Dublin'::timestamptz),
       published  = true
 where issue_number = 1;
"@
    Run-Sql $stateSql
    Write-Host 'Members see issue 1 within about a minute of publish_at. Check with: -Step Check'
  }
}
