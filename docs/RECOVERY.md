# Save ownership and recovery

Maturity: **PROTOTYPE**. This describes the current implementation in `server/app.mjs`, `server/storage.mjs`, and `server/main.mjs`. Read `DEPLOYMENT.md` for the remaining packaging and physical-network acceptance work. Run these procedures only against the intended local classroom repository and save.

## What is saved

The normal save is `classroom.json` inside the resolved **class data folder** — `<application folder>\data` while that folder is writable, otherwise `%LOCALAPPDATA%\TexasRevolution\data`, or `TEXAS_DATA_DIR` when set. Run `node scripts/appinfo.mjs` to print the folder this installation actually uses before following any procedure here. `SAVE_PATH` can select another save file for development without moving the rest of the folder. A save contains the session identity, Host credential, student credential hashes and household assignments, accepted-command ledgers, and authoritative world including persistent people, property, locations, knowledge, and events. Treat saves and `data/host-url.txt` as private application data.

Every successful mutation is validated before its new revision is broadcast. Joining, recovering a family key, every Host command (Start, Pause, Resume, End, the next period, New Class, Stop Server) and Play Solo are also checkpointed before they are answered or shown. A tick and a student's order are checkpointed within **five seconds** of being shown (`SAVE_WITHIN_MS`), or with the third unsaved tick at a quicker pace, whichever is sooner (since 2026-09-17, [PERFORMANCE_SERVER.md](PERFORMANCE_SERVER.md)): a crash or a forced process kill can lose at most those few seconds of play, and a graceful stop — Stop Server, `Stop.vbs`, Ctrl+C — writes them first. A checkpoint is written to `<save>.tmp`, flushed with `fsync`, and renamed over the main save. The main file is the last completed checkpoint; the temporary file is never loaded automatically. Do not promote a leftover temporary file over the main save without developer inspection.

Play Solo (since 2026-09-27, [DEPLOYMENT.md](DEPLOYMENT.md#solo-mode-playtesting)) writes its game **paused** the moment the player's page closes — the window's X, the launcher closed, the window or its browser killed — and stops its own server when the page has not come back within thirty seconds. A solo server stopped any gentler way also writes the game paused. Only a solo server killed outright can leave its save `running`, a few seconds behind; a continued solo game opens paused whatever its save says.

Atomic replacement prevents clients from being told that an uncommitted mutation succeeded, and the previous main checkpoint survives an ordinary write/rename failure. This is not a rotating backup system or a guarantee against every power-loss/filesystem failure: the parent directory is not explicitly flushed after rename. Keep independent backups before migrations. Do not restore, edit, copy over, or delete the active save while its server owns it.

The one exception is the `archive` subfolder. Choosing **New Class** on the Host page copies the last completed checkpoint to `archive\classroom-<sessionId>-<timestamp>.json` before the new class replaces it, and a class opened after an unclean stop is copied to `archive\classroom-before-lock-recovery-<timestamp>.json` first (below). Those files are deliberate, additive copies; nothing reads them automatically, and nothing removes them. There is still no rotating backup of an ongoing class — to inspect one, stop the server and open the file, and involve a developer before copying it over a live save.

**Several classes (2026-09-28).** `classroom.json` is the class that is open. Every other class a teacher has made on this computer is kept in the `classes` subfolder as `classes\<sessionId>.json`, written when **New class** or **Open** (the Host page's **Classes**) puts another class in its place, and read back when the teacher opens it again: the same code, students, credentials and family keys, paused where it was left. Only the server holding the save's lock writes there, so the one lock guards both. A class that is open is listed from memory; its own file in `classes`, if it has one, is the copy from when it was last put away and is overwritten the next time it is. A class nobody joined and nobody named is not kept. ~~Nothing removes a kept class; delete one by hand with the server stopped.~~ Since 2026-09-28 a kept class is deleted from the Host page (below).

**A deleted class, and getting it back (2026-09-28).** The owner: *"Yes, with a confirm"*. In **Classes** each kept class has **Delete**, asked twice; the class that is open (being played, paused or waiting) has none, and the server refuses it. A deleted class is **never destroyed**: the server moves its save from `classes\<sessionId>.json` to `archive\classes-<sessionId>-deleted-<time>.json`, and its flashback videos, if it has any, from `flashbacks\<sessionId>\` to `archive\classes-<sessionId>-deleted-<time>-flashbacks\`, in the same class data folder as the other backups; the Host page says where each went. To get it back: stop the server (Host page **Stop Server**, or `Stop.vbs`), then in the class data folder move `archive\classes-<sessionId>-deleted-<time>.json` back to `classes\<sessionId>.json` - the name must be exactly the session id, the part after `classes-` and before `-deleted-` - and, if there is one, the `…-flashbacks` folder back to `flashbacks\<sessionId>`. Start the server again: the class is in **Classes**, and **Open** opens it with its code, students and keys, paused where it was left. Nothing deletes the archive; empty it by hand when the classes in it are not wanted.

The `revision` is the latest committed revision; the save on disk is at most the five seconds described above behind it, and `fault.lastSavedRevision` names the last completed checkpoint when a write fails. Headless `createClassroom()` instances without `savePath` are intentionally ephemeral; they have no disk persistence or save lease. Normal `server/main.mjs` always supplies a save path.

**Copies of the open class, and a damaged save (2026-12-28).** While a class is played, `classroom.json` is copied about every five
minutes of saving to `backups/classroom-1.json`, `-2` and `-3` in the same folder, newest first (server/storage.mjs `keepBackup`,
`BACKUP_EVERY_MS`, `BACKUPS_KEPT`). If the main save cannot be read as JSON at all when the server starts, `openSave` moves it to
`archive` with `damaged` in its name and opens the newest copy that reads, **paused**; the Host's page says when that copy was made
until the class is resumed. At most about five minutes of play are lost. Only unreadable text does this: a save from another version,
or one that reads but breaks a rule of the world, is refused as before and never replaced by a copy. The copies are on the same disk,
so they are no protection against losing the computer.

## One owner per save

The server acquires `<save>.lock` before reading or initializing a save. The lock includes a format version, `processId`, random ownership `token`, and creation timestamp. It is held for the lifetime of the server, independently of the chosen HTTP port. Opening the same save on another port or from another in-process server instance is refused. A second process must not fork an independent world from the same checkpoint and overwrite the first process's history.

Paths are canonicalized before lock acquisition. Use ordinary local files in a writable directory; network shares, synchronized folders, and cross-machine lock ownership are not supported or tested. A local PID is not a valid ownership authority across multiple computers.

Clean `app.close()` stops the timer and connections and removes only the lock bearing its own token and PID. Failed initial save loading, failed initialization, and failed HTTP listening release the acquired lease as well. Never delete a live server's lock: existing servers do not revalidate it on every write, so removing it would permit a second writer.

**A lock whose owner has certainly gone is taken over on start (2026-09-28).** See *Recovering a stale lock* below: the server itself does it, backing the save up first, only when the process that wrote the lock has ended or its number now belongs to a process that began after the lock was written.

## Clean stop and restart

For a teacher-run hidden server, use either graceful stop. Both authenticate as the Host, checkpoint the class as paused, tell connected browsers what happened, and let the process exit so the save lease is released:

- **Host page → Stop for today** while a class is under way (since 2026-09-28, docs/HOST_PAGE.md §2.8), confirmed with a second
  click: the same checkpointed pause and stop, never an end, with every page told the class stopped for today. **Stop Server**,
  confirmed with a second click, is the same stop offered in the lobby and after the end.
- **Stop.vbs**, when the Host window is already closed.

`Stop.vbs` never terminates a process. If the server does not exit it reports that and stops, because forcing the process is exactly what leaves a stale lock. Stopping an already-stopped classroom is a safe no-op that clears leftover launcher metadata.

For a developer-run server, start Node directly in a visible PowerShell terminal at the repository root:

```powershell
node server/main.mjs
```

Choose **Pause** on the Host and verify the class is paused without a fault. Then press **Ctrl+C once in that server's terminal** and wait for the process to exit. The `SIGINT` handler awaits `app.close()` and releases the save lease. The server also installs a `SIGTERM` handler on platforms that deliver it; do not assume Windows process-termination tools deliver a graceful Node signal. `Stop-Process`, Task Manager End Task, and forced process termination can leave a stale lock, and lose up to the last five seconds of ticks and orders.

Restart with the same save path and the same student address. Existing browser credentials reconnect to their saved households. A saved paused class remains paused; choose **Resume** when the class is ready. A saved running class starts advancing automatically on restart, even before the Host is reopened. Therefore a successfully checkpointed Pause is preferable before an intentional stop.

**Updating mid-unit goes one way only.** A class saved by a newer release may not open in an older one: the older game does not know the newer save's fields and refuses the save rather than guess (triage 3.20). Update between units where you can, and do not go back to an older release while a class is in progress; if you must, that class has to start again with **New Class**. Releases made in the middle of a unit are kept to fixes.

Closing a Host or student browser tab does not stop the server. **End Game** persists the ended game state; it does not exit the server or release the save lease. A saved ended class remains ended on restart — choose **Stop Server** to close the process, or **New Class** to archive it and return to a fresh lobby.

## Save failure during a class

When a checkpoint fails, the live class goes back to the last completed checkpoint: the failed tick or command, and any ticks and orders shown in the few seconds since that checkpoint, are undone. The server changes the live class to paused and broadcasts a transient `fault` object to authenticated clients. The latest main save is retained. Fault fields are:

| Field | Meaning |
| --- | --- |
| `code` | `SAVE_FAILED` for persistence failure; `SIMULATION_FAILED` for a simulation exception |
| `unsaved` | `true`: the live emergency pause itself has not been checkpointed |
| `lastSavedRevision` | Last completed checkpoint revision; `null` for an ephemeral instance |
| `resumeStatus` | State to restore after a successful retry; a failed lobby operation returns to lobby |
| `message` | Explanation suitable for the Host/student fault banner |

The snapshot retains the last committed revision while showing the emergency pause. A fault is deliberately not serialized as though it were saved successfully. A browser refresh receives the same live fault. Restarting the process instead reads the last completed checkpoint, which can still say `running`; a fault pause is not a substitute for a durable Pause.

1. Keep the server running and the class paused. Preserve the main save.
2. Inspect `data/server.stderr.log` for a launcher-started process, or the visible terminal for a directly started process. A failed background tick logs the underlying filesystem error. An HTTP command failure returns status 503 and a safe explanation; it does not currently log its underlying filesystem error separately.
3. Restore access to the save directory or resolve the identified storage problem. Check free space and ordinary file access. Do not weaken machine-wide permissions or replace the main save as a recovery shortcut.
4. Choose **Resume**. The server retries a complete validated checkpoint before clearing the fault or advancing. If it fails again, the class remains paused and the response is 503. The failed command ID is not accepted, so a retry is safe within the command ledger's retention window.
5. Confirm the fault clears and the expected state returns. A failure in the lobby returns to the lobby, where the usual five-household Start requirement still applies. A recovered running class resumes advancing.

For `SIMULATION_FAILED`, have the developer inspect and fix the cause before retrying. Resume does not repair invalid logic; a recurring simulation exception will pause again. The timer remains available for recovery instead of disappearing while the UI still claims the world is running.

## A fault in the game itself

*Since 2026-12-31 (the study of 2026-12-30, its eighth).* A mistake in the game's own code used to stop the class: the tick threw, the
server put the world back, and nothing more happened until the teacher pressed Resume, when the same tick threw again. Now:

- Every step of a tick has a name, and the ones that go family by family name the family as well (`sim/parts.mjs`: `advanceChores:hh-3`).
  When one throws, or the world it leaves is refused by `validateWorld`, the server makes the same tick again from the world as it was,
  **without that part** (`server/steady.mjs`). So one family stands still for a while and everybody else's day goes on.
- A part left out is tried again after 12 ticks, then 24, and so on to 192. If it works, nothing more is said.
- At most 6 parts are left out of one tick. A fault that names no part, or a disk that refuses the save, stops the class as before.
- The Host's class list says it: *The game had a fault and set it aside, and the class goes on. It touches the Hall family. If something
  stays stuck, press Pause and go back a few minutes.* The fault itself, with where it happened, goes to `faults.log` beside the save.
  That file is what a developer needs.
- A page that cannot be made (one student's view) is left showing what it last had; every other page is sent.

`ceiling:` a fault that depends on what an earlier part wrote is laid on the part that threw, not on the one that wrote it. The class goes
on either way; `faults.log` has the whole stack.

## Going back a few minutes

*Since 2026-12-31.* The copies made every five minutes (*What is saved*, above) can be opened from the Host's page. **Press Pause.** Under
the date is *Something went wrong? Go back to how the class was:* and a button for each copy, with its time. Press one twice.

- The whole class is put back to that time and waits, paused. Press Resume to go on. Every student's page starts afresh by itself.
- **What happened since is undone, for everybody.** The class as it was the moment before is kept in `archive`, with
  `before-going-back` in its name, so nothing is thrown away.
- What students **wrote** is kept (answers to questions, the report), and so are the students' places: nobody joins again. A student who
  joined after that copy was made joins again with the class code.
- Only the open class's own copies are offered; never another period's.

## A student has lost their place

This is the common classroom failure, and it is now recoverable without touching the save.

Every household is given a **family key** when it joins: eight letters and numbers, shown in that household's own family journal and nowhere else. It is derived from the class secret rather than stored, so it is the same key every time and no key survives **New Class**.

**The student still has their key.** On any device, at the student join address, choose **I already have a family key**, type it, press **Rejoin my family**. No class code is needed and it works after Start. Case, spaces and the letters that look like digits are all forgiven — `o` is read as `0`, `i` and `l` as `1` — because the alphabet contains no I, L, O or U. Their old browser is signed out, which is what keeps one household to one player.

**The student has lost the key as well.** On the Host page, open **Recover a student**, choose their family by the name they joined under, and press **Show this family's key**. One family at a time, cleared after thirty seconds. *Read it to that student rather than projecting it* — the panel is closed by default for exactly that reason, and the ordinary Host screen carries no family's key at all.

**It refuses in two cases, both deliberate.**

| Refusal | Why | What to do |
| --- | --- | --- |
| *Someone is already playing that family. If that is you on another device, close it there first.* | A family with a live connection is not a family that got locked out. This is what stops a key read off a neighbour's screen from evicting them. | Close the other tab or device, wait a moment, try again. A device that went to sleep with the page open (a Chromebook's lid shut) stops answering the server and is let go within **30 seconds** (since 2026-09-29), so wait half a minute and try again. |
| *Too many tries. Wait N seconds, then try again.* | Five wrong keys from one address start a thirty-second cooldown, so guessing is expensive. | Wait it out, then read the key back carefully. |

**The student has neither a cookie nor a key** — a cart or guest Chromebook, the day after (since 2026-09-28 on the page). At the join address, choose **I was already in this class**, type the class code, press **Show the names** and tap your own name. Only the students whose family nobody is playing at that moment are listed, so a family in front of its own student can never be taken, and the Host's page is told on the class's record when a family moves device. The class code forgives an O typed for 0 and an I or L for 1 here and at the join (since 2026-09-29). Two students may not join under the same name (*"Sam is taken — add your last initial…"*), so each name on the list is one student's.

**A page that says it is open in another tab.** A family may be open in three tabs or devices at once; opening a fourth closes the oldest, which says *"Your family is open in another tab or window, so this one has stopped updating."* Close the tabs not wanted, or press **Play here** on the one to keep.

**What this does not fix.** A key from another class opens nothing: the key is derived from the class's own session. A class put away by **New class** and opened again from **Classes** keeps its session, its keys and its students' credentials. Rejoining is not joining: it never creates a household. **A latecomer joins** (since 2026-09-28): after Start the join form puts a student into the family the teacher chose on the Host page (**Late students**) or the first family nobody plays, and it is theirs from then on.

**A page that lost the server** — Wi-Fi dropping, a Chromebook asleep, the server stopped or restarted — says *Reconnecting* over the game and asks again every few seconds (never more than five apart) for as long as it takes, then carries on with the same family from the same cookie. Only a real sign-out (the family taken up on another device, or another class opened on the Host) goes to the join screen, and even there the page keeps listening: when that student's class is opened again, it carries on by itself. The class comes back at the pace the teacher last chose for it (since 2026-09-29; a class saved before then opens at Study).

## Was that student disconnected, or did they leave?

The Host line reads **`12 here · 1 away of 15 joined · 30 families`**. *Here* means a live connection right now. *Away* means a household whose connection closed within the last ninety seconds and has not come back.

A phone drops its connection within seconds of the screen locking, and picks it up again on unlock. A page that goes to sleep without dropping it - a Chromebook's lid shut, its connection left open - stops answering the server's ping every ten seconds and is closed after thirty (since 2026-09-29), and is *away* from its last answer. That is normal mobile behaviour and it is why the count separates the two: a number that simply fell would have told you a student had left when they had not. A household that stays away past the grace window drops out of both counts; only *joined* still includes them.

Presence is held in memory and never saved. Restarting the server resets it to nobody here, and it fills in again as browsers reconnect.

## Recovering a stale lock after an abnormal stop

### For a teacher (an installed copy)

A class whose server was not stopped cleanly — the laptop shut or restarted with the class up, Windows Update overnight, End Task — **opens by itself the next time the class is started** (since 2026-09-28). The server checks the lock it left: if the process that wrote it has ended, or its number now belongs to a program that began after the lock was written (which is what a restart does), the class is copied to the data folder's `archive` as `classroom-before-lock-recovery-<time>.json` and opened, and the server's log says *"The last server on this class did not stop cleanly … The class was backed up … and opened."* Nothing is asked of the teacher.

If the launcher still says the class's save is in use:

1. Close every launcher window, and every Host window.
2. **Restart the computer.** After a restart no class server can still be running, and the next start can prove it.
3. Start the class from the launcher again. It opens by itself.
4. If it still will not open, do not delete anything in the data folder. Ask the developer, and keep the folder as it is: the lock names the process it belongs to, and the save is intact.

### What the server does, and what it still refuses

When the lock is judged, the server takes it over only when the owner is **certainly gone**: `process.kill(pid, 0)` says there is no such process, or the process now carrying that number began more than two seconds after the lock's `createdAt` (read from Windows through WMI, `Get-CimInstance Win32_Process`, or `/proc` on Linux). The save is backed up into `archive` first. The start then takes the recovery latch (`<lock>.recover`, made with `wx`, so of any number of racing starts exactly one holds it; one left behind by a start killed while holding it is cleared after a minute), checks the lock is still the very text judged gone (if another start recovered it in between, this start refuses and leaves the new lock alone), removes it, and makes the new lock with the same `wx` create every start uses (amended 2026-09-28: the first version moved the lock aside by rename, which let two of three or more racing starts both own the class) — so of several starts racing to recover one lock, exactly one owns the class (`tests/stale-lock.test.mjs`).

Everything less certain still refuses: a malformed or interrupted lock, a lock with no time, a process that began before the lock was written (which may be the owner itself), or a start time that cannot be read. The rest of this section is for those, and is a developer's.

### For a developer (a repository checkout)

The following predates the automatic recovery and is kept for the cases it still refuses. An active PID, inaccessible process information, malformed lock, or interrupted lock write is treated as ambiguous ownership and startup is refused.

Only recover after confirming the classroom process has exited and nobody is launching another instance. Keep the launcher closed during recovery. Do not kill a process solely because a lock contains its PID: Windows can reuse PIDs. If the PID exists, inspect its executable/start time and the launcher metadata with a developer before proceeding. An existing unrelated process does not make deleting a lock automatically safe.

The following PowerShell example is for the **default save inside this repository only**. It verifies the project and exact paths, rejects reparse points on the target path, requires a well-formed lock, checks that the recorded process no longer exists, backs up the main save, rechecks the lock content, and removes that single lock file. It never removes the save or any directory. These are recovery instructions, not a procedure run as part of foundation development.

```powershell
$ErrorActionPreference = 'Stop'
$recoveryRoot = (Resolve-Path -LiteralPath '.').Path
if (-not (Test-Path -LiteralPath (Join-Path $recoveryRoot 'server\storage.mjs') -PathType Leaf) -or
    -not (Test-Path -LiteralPath (Join-Path $recoveryRoot 'VISION.md') -PathType Leaf)) {
    throw 'Open PowerShell in the intended Texas Civilization repository first.'
}
$recoveryData = [IO.Path]::GetFullPath((Join-Path $recoveryRoot 'data'))
$recoverySave = [IO.Path]::GetFullPath((Join-Path $recoveryData 'classroom.json'))
$recoveryLock = [IO.Path]::GetFullPath((Join-Path $recoveryData 'classroom.json.lock'))
$recoveryPrefix = $recoveryRoot.TrimEnd('\', '/') + [IO.Path]::DirectorySeparatorChar
foreach ($recoveryTarget in @($recoveryData, $recoverySave, $recoveryLock)) {
    if (-not $recoveryTarget.StartsWith($recoveryPrefix, [StringComparison]::OrdinalIgnoreCase)) {
        throw 'Recovery target is outside the repository.'
    }
    $recoveryItem = Get-Item -LiteralPath $recoveryTarget -Force
    if (($recoveryItem.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) {
        throw 'This recovery example does not support linked save files or directories.'
    }
}
if (((Get-Item -LiteralPath $recoveryRoot -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) {
    throw 'Use the actual repository directory, not a linked directory.'
}
$recoveryText = [IO.File]::ReadAllText($recoveryLock)
$recoveryOwner = $recoveryText | ConvertFrom-Json
$recoveryPid = 0
if ($recoveryOwner.version -ne 1 -or
    -not [int]::TryParse([string]$recoveryOwner.processId, [ref]$recoveryPid) -or
    $recoveryPid -le 0 -or [string]$recoveryOwner.token -notmatch '^[a-f0-9]{48}$') {
    throw 'Malformed lock: preserve it and ask the developer to inspect ownership.'
}
$recoveryProcess = $null
try { $recoveryProcess = [Diagnostics.Process]::GetProcessById($recoveryPid) }
catch [ArgumentException] { } # Only definite "PID does not exist" is accepted.
if ($null -ne $recoveryProcess) {
    $recoveryProcess.Dispose()
    throw 'The recorded PID still exists. Preserve the lock and inspect the process.'
}
$recoveryBackup = Join-Path $recoveryData ('classroom.before-lock-recovery-' + [guid]::NewGuid().ToString('N') + '.json')
Copy-Item -LiteralPath $recoverySave -Destination $recoveryBackup
if ([IO.File]::ReadAllText($recoveryLock) -cne $recoveryText) {
    throw 'Lock changed during inspection. Stop recovery and recheck server ownership.'
}
Remove-Item -LiteralPath $recoveryLock
Write-Output "Removed the verified stale lock only. Backup: $recoveryBackup"
```

This is a manual recovery procedure requiring exclusive human control over launch/recovery activity; its final check and deletion are not an atomic cross-process recovery protocol. Do not run concurrent recovery commands. A custom `SAVE_PATH`, a missing save, a malformed lock, a PID that still exists, or linked directories require developer inspection rather than adapting deletion paths casually. Preserve the evidence and the last main checkpoint.

After recovery, relaunch the application with the same save. Confirm the expected session, household identities, world minute, and last remembered events before continuing. A stale lock is not a reason to initialize a new world.

## Launcher limitations and next operational work

`Launch.vbs` starts the server hidden through `scripts/launch.ps1`. Reopening the launcher reuses a verified existing process when its recorded project, port, save, executable, PID/start time, health identity, and session agree. The separate `data/launcher.lock` only serializes launcher startup; it is not the lifetime save lock described here.

The launcher now has a graceful **Stop Server** control on the Host page and a `Stop.vbs` helper, and a graceful stop removes its own `launcher-process.json` record. What is still missing is an always-visible running/stopped indicator while the server is hidden: the Host page is the only status surface, so a teacher who closes it has no window telling them the class is still running. A tray icon or small native lifecycle window remains operational work. An abnormal stop — power loss, Task Manager, `Stop-Process` — is recovered by the next start when its process has certainly gone (above); the launcher's message for a class that still will not start points to this file, which ships in the installed copy as `docsRECOVERY.md` (the one document `scripts/package.ps1` ships).

An update never touches the class data folder, whichever way it comes: only what changed (the release's list of files and one set of changes, from 2026-09-26) or the whole setup program. Nothing in the installation is replaced until the new build is complete in `%TEMP%\TexasRevolutionUpdate`, so a download cut off part way leaves the installed copy as it was, and a swap that fails part way - or is cut off by the power - is rolled back, on the spot or at the next launch, from `.update-backup` beside the launcher. If the small update cannot be used, the launcher says why in one line and downloads the whole setup program instead. See [DEPLOYMENT: Updating](DEPLOYMENT.md#updating-launcher-included).

The `/health` response identifies the server process for launcher verification. Its `ok: true` is a listener/application identity response; it does not prove that simulation time is progressing or that saving is healthy. Inspect the authenticated snapshot's `fault` and world status for those checks. Launcher logging and the private Host URL use the repository `data` directory even when `SAVE_PATH` points elsewhere.

The runtime checkpoint format currently has a version check, world validation, and credential/household persistence; it does not provide migrations, a rotating backup history, or a damaged-save repair wizard. **Identity recovery does now exist** — the family key described above returns a household to any device, and a teacher can look one up — but it is per-class rather than account-based, and a key does not survive **New Class**. Ordinary silent reconnection still needs the browser cookie to survive and the student address to stay usable; the family key is what covers the case where either does not. Migrations, backups and a damaged-save repair path remain explicit follow-up tasks, not completed classroom-readiness features.

## Regression coverage

From the repository root:

```powershell
node --test tests/reliability.test.mjs
npm test
```

`tests/reliability.test.mjs` checks competing save owners, clean release/reload, malformed locks and live owners that fail closed, lease cleanup on failed initialization, filesystem fault injection without OS-specific permission assumptions, durable rollback, failed and successful Resume retries, continued timer progression, unchanged launcher health fields, and recovery from a failed lobby join without bypassing minimum class size. `tests/stale-lock.test.mjs` checks the takeover of a lock whose owner has certainly gone (an ended process, a reused number), the save backed up first, every doubt still refusing, a start that judged a lock gone while another recovered it first, six starts racing to one owner, and the real `server/main.mjs` killed outright and started again on the same class. `tests/classes.test.mjs` checks the classes kept in `classes/`. `tests/network.test.mjs` also exercises restart and credential-based household continuity.

These tests do not simulate sudden power loss, all filesystem failure modes, a district-managed device, or two independent physical computers. Keep those acceptance limits visible in `HANDOFF.md`.
