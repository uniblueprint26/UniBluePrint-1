# Weekly Blueprint issue 1: launch helper for PowerShell.
# Nothing here runs by itself. Each step asks you to type YES first.
#
# Setup (once):
#   1. Install the PostgreSQL command line tools so that "psql" works in PowerShell.
#   2. Copy the database connection string from Supabase (Project settings, Database,
#      Connection string). Then in PowerShell, in this session only:
#        $env:UBP_DB_URL = "paste the connection string here"
#      Never save it in a file or send it to anyone.
#
# Run from the repo root, for example:
#   .\docs\release\weekly-issue-1\launch-issue1.ps1 -Step Check
#   .\docs\release\weekly-issue-1\launch-issue1.ps1 -Step Awards
#   .\docs\release\weekly-issue-1\launch-issue1.ps1 -Step Flags
#   .\docs\release\weekly-issue-1\launch-issue1.ps1 -Step Schedule
#   .\docs\release\weekly-issue-1\launch-issue1.ps1 -Step Schedule -Silent
#
# Before Schedule: paste issue-1-locked.json into the Weekly Blueprint editor,
# "Wrapped pages (JSON)", and press Save. Upload the photos there too.

param(
  [Parameter(Mandatory = $true)]
  [ValidateSet('Check', 'Awards', 'Flags', 'Schedule')]
  [string]$Step,
  [switch]$Silent
)

$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path

if (-not $env:UBP_DB_URL) { throw 'Set $env:UBP_DB_URL first (see the top of this file).' }
if (-not (Get-Command psql -ErrorAction SilentlyContinue)) { throw 'psql was not found. Install the PostgreSQL command line tools.' }

function Confirm-Step([string]$what) {
  Write-Host ''
  Write-Host $what -ForegroundColor Yellow
  $a = Read-Host 'Type YES to go ahead'
  if ($a -ne 'YES') { Write-Host 'Stopped. Nothing was changed.'; exit 0 }
}

function Run-Sql([string]$sql) { & psql $env:UBP_DB_URL -v ON_ERROR_STOP=1 -c $sql }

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

  'Awards' {
    # Adds the UBP Awards page (13 categories, each with Other) to issue 1. Safe to run twice.
    Confirm-Step 'Add the awards page to issue 1 from launch-day-add-awards.sql.'
    & psql $env:UBP_DB_URL -v ON_ERROR_STOP=1 -f (Join-Path $here 'launch-day-add-awards.sql')
    Run-Sql $stateSql
  }

  'Flags' {
    # Voting window. Opens 26 Dec 2026 00:00 UTC, closes 3 Jan 2027 23:59:59 UTC. Results stay hidden.
    Confirm-Step 'Set the awards voting window and keep results hidden. Needs the award_votes migration applied.'
    Run-Sql @"
insert into public.app_flags (key, value) values
  ('awards_voting_opens',   '"2026-12-26T00:00:00Z"'::jsonb),
  ('awards_voting_closes',  '"2027-01-03T23:59:59Z"'::jsonb),
  ('awards_results_visible', 'false'::jsonb)
on conflict (key) do update set value = excluded.value;
"@
    Run-Sql "select key, value from public.app_flags where key like 'awards_%';"
  }

  'Schedule' {
    # Needs the four weekly migrations applied first (writer-guide.md section 9).
    # Publishing notifies every member. -Silent marks it as already notified first.
    $note = if ($Silent) { 'SILENT: no notification will be sent.' } else { 'Every member gets "The Weekly Blueprint is out" at 09:00.' }
    Confirm-Step "Schedule issue 1 to go live at 09:00 Dublin time. $note"
    if ($Silent) {
      Run-Sql "update public.weekly_issues set notified_at = now() where issue_number = 1 and notified_at is null;"
    }
    Run-Sql @"
update public.weekly_issues
   set publish_at = '2026-12-26 09:00:00 Europe/Dublin',
       published  = true
 where issue_number = 1;
"@
    Run-Sql $stateSql
    Write-Host 'Until 09:00 members still see the Preview (issue 0). Check with: -Step Check'
  }
}
