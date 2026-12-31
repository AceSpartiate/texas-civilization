# Deployment foundation

Maturity: **PROTOTYPE**. This document describes the supported deployment direction and the remaining classroom acceptance work. Read `../HANDOFF.md` for the actual foundation test results and exact current test commands. A successful same-computer browser test must never be presented as a physical classroom-network test.

## What the deployment evidence means

| Evidence level | What it proves | What it does not prove | Status |
| --- | --- | --- | --- |
| Automated server/transport tests | Authority, identity, persistence, synchronization, and recovery under controlled inputs | Real browser behavior or traffic between computers | Results recorded in `../HANDOFF.md` |
| Five isolated browser contexts using the development computer's LAN address | Actual browser client behavior and the server listener on a non-loopback interface | Access-point forwarding, another device's policy, or Windows inbound treatment of remote traffic | Results recorded in `../HANDOFF.md` |
| Independent physical devices on an ordinary LAN | Reachability between computers, real disconnect/rejoin, browser behavior across those devices | District network policy or all 30 classroom clients | **NOT YET TESTED** |
| Actual district/school network and managed student devices | The intended teacher-to-student deployment path in the actual classroom | Other school sites or future policy changes | **NOT YET TESTED** — mandatory before classroom use |

The foundation brief allows development to continue without district access. It does not make same-computer testing equivalent to a physical LAN trial. Keep the two remaining deployment checks visible in every readiness decision. Record a FAIL with the observed restriction when a trial fails; do not relabel an unavailable network as a pass.

## A package that came from the Internet

Windows marks every file unpacked from a downloaded zip as having come from the Internet, and PowerShell's `RemoteSigned` policy then refuses to load an unsigned script carrying that mark. The launcher used to fail at exactly that point, before it could write an error file, so the teacher saw a failure with no explanation — the failure mode that looks most like a blocked machine and is not one.

`Launch.vbs` now clears the mark on its own folder before it starts anything, which is the same thing as ticking **Unblock** on the zip by hand. `Bypass` is scoped to that one inline command; the launcher itself still runs under `RemoteSigned`, and an enforced school policy still overrides both. Reproduced with a real `Zone.Identifier` stream before the change (blocked) and after it (loads).

A teacher can still do it first, and it is one click: right-click the zip → Properties → tick **Unblock** → OK, then unpack.

## The setup program

`TexasRevolutionSetup.exe` is the launcher with the game inside it as an embedded zip — the
**classic** container every setup up to v2026.10.03.1 had — and, from 2026-10-03, a second embedded
resource: the **plain launcher**, the same program built with no game in it (about 84 MB). Run from
a folder with no classroom beside it, it is a setup program; run from inside an installation, it
is the launcher. It installs the game and the plain launcher, never itself. Until 2026-10-03 it
copied *itself* into place, so every installed `TexasRevolution.exe` was the whole 690 MB setup
program: about 600 MB more disk than needed, and a launcher change could only reach it as another
whole setup program (*A launcher change rides in the small update*, below). A memory stick takes
`TexasRevolutionSetup.exe` itself, which is the file that installs.

**Two containers, the same install** (owner, 2026-10-03: *"keep supporting both"*). Every release
also carries `TexasRevolutionSetup-Appended.exe`: the plain launcher's own single-file bundle,
then the game zip, then a 32-byte trailer (the shape `TexasRevolutionSetup.exe` had for one commit,
f8fb8653). .NET runs it as the launcher, because a single-file bundle is found from an offset in its
own head and bytes after it are never read. It is about 84 MB smaller (.NET once) and installs byte
for byte the same tree (`scripts/verify-delta-update.ps1`). It is there because ThreatDown
(Malwarebytes business) blocked the emailed `TexasRevolutionInstaller.exe` on a coworker's machine
where the classic v2026.10.03.1 setup installed fine; Windows Defender passes both containers and
the small installer, so it says nothing about ThreatDown. **If a school's antivirus refuses one
setup, try the other.** No launcher and no small installer downloads the appended one by itself:
both take exactly `TexasRevolutionSetup.exe`. Either can be handed to `--install-update`, and
`--extract`/`--install` work on both. Which one ThreatDown accepts is not proved by anything run
here.

It installs per-user, under `%LOCALAPPDATA%\Programs\TexasRevolution`: no administrator, no
Program Files, no UAC prompt, and nothing a managed machine is likely to refuse. It registers
under `HKCU` so it appears in Settings ▸ Apps with a working uninstall entry. Installing over
an existing copy replaces the files and never touches `data`, so a teacher keeps every class
they have saved.

**Not signed.** SmartScreen will show *"Windows protected your PC"* on first run, and a
teacher has to choose **More info ▸ Run anyway**. That is the same class of obstacle as the
Mark of the Web and it has the same cause: nobody has paid for a certificate. It should be
expected rather than discovered in front of a room.

```powershell
.\TexasRevolutionSetup.exe --install "C:\path" --desktop   # silent, with shortcuts
.\TexasRevolutionSetup.exe --extract "C:\path"             # unpack only, registers nothing
.\TexasRevolution.exe --uninstall                          # asks about saved classes first
```

## The small setup, `TexasRevolutionInstaller.exe` — 2026-09-30 (not released)

Owner, 2026-09-30: *"The file for installing the game is far too large. Why can't it be a super small, easily sharable
file? Then when it's used it downloads and installs the full game as it does now? I should be able to email someone the
.exe and they run it after downloading it."* And, on the first draft: *"I don't want them to have go to github at all. I
just want it to be a small file that is able to be emailed. Once used, game installs and updates as normal."*

**`TexasRevolutionInstaller.exe`, 173,568 bytes (169.5 KB)** as built on 2026-09-30, against 457,514,234 bytes for
`TexasRevolutionSetup.exe` in v2026.09.29.3. Of the 169.5 KB, 137.6 KB is the setup icon (the same
`launcher/TexasRevolutionSetup.ico`, so it looks like the same thing in a Downloads folder); the program is about 32 KB.

**The owner's answers, 2026-09-30, by multiple choice** (owner-decided):

1. **The name is `TexasRevolutionInstaller.exe`.** It was built as `TexasRevolutionWebSetup.exe`; renamed everywhere on
   branch `web-setup-2`. The source folder keeps its working name, `websetup/`, with `scripts/build-web-setup.ps1`,
   `npm run test:web-setup` and the `evidence/web-setup*.json` records: nobody who installs the game sees them, and a
   folder called `installer/` beside `launcher/Installer.cs` (the whole setup's own installing code) would be the
   confusing one.
2. **Unsigned for now.** SmartScreen warns once, on this file (below).
3. **A setup closed without installing: its download is deleted**, as built (the next run downloads it again).
4. **The full setup icon stays**, at 169.5 KB for the file.

*The name and installed launchers.* An installed launcher looks for exactly `TexasRevolutionSetup.exe`
(`launcher/Updates.cs`), so it can never take the installer for its update. Held by `tests/launcher` "assets", which lists
`TexasRevolutionInstaller.exe` before the whole setup, and seen failing under `scripts/launcher-delta-injections.ps1` when
the match is loosened to any `TexasRevolution*.exe`. **`TexasRevolutionSetup.exe` is unchanged and always means the whole
setup**, because launchers already in classrooms download exactly that name to update themselves. The installer's own
choice is the same rule from the other side: it takes only the asset named exactly `TexasRevolutionSetup.exe`, and
`test:web-setup` "api-asset" fails when it would take any `.exe` (the installer is listed first).

*What it is.* `websetup/` — C# 5 on .NET Framework 4.8, which every Windows 10 and 11 computer has in the box, built by
`scripts/build-web-setup.ps1` with the C# compiler Windows itself carries
(`%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe`): no SDK, no NuGet, nothing downloaded to build it and nothing a
school computer lacks to run it. Its manifest asks for no administrator (a file named *Setup* that says nothing is put
behind a UAC prompt by Windows' installer detection). It lives outside `launcher/`, so it does not change the launcher id
and a release that adds it can still be *Only what changed*.

*What it does.*

1. **Finds the download.** It asks GitHub's latest-release endpoint (the same one the launcher asks) for the asset named
   exactly `TexasRevolutionSetup.exe`, and takes its address, its size and GitHub's own SHA-256 of it (the asset's
   `digest`, which GitHub records at upload; present on every asset of v2026.09.29.3). If the endpoint cannot be asked — a
   network that lets `github.com` through but not `api.github.com`, or GitHub's sixty-an-hour limit for one school's
   address — it downloads `https://github.com/AceSpartiate/texas-civilization/releases/latest/download/TexasRevolutionSetup.exe`
   instead and takes the size from the download.
2. **Downloads it** to `%LOCALAPPDATA%\TexasRevolution\setup-download\`. Not `%TEMP%`: the game itself runs from
   `%LOCALAPPDATA%\Programs`, so a computer that will run the game will run a program from under `%LOCALAPPDATA%`, while
   a common school policy refuses programs in `%TEMP%`. TLS 1.2 or better (the program is marked for .NET 4.8, so Windows
   chooses; TLS 1.2 is added if .NET was told to use a fixed older list); a school proxy is answered with the teacher's own
   Windows sign-in. A connection cut off part way is **resumed** with a Range request from where it stopped, up to five
   times in a row with a pause that grows, and a connection that brought more before it dropped starts the count again.
   The window reads *"Texas Revolution: downloading the game (457 MB)…"*, *"33 MB of 457 MB — about 2 minutes left"*, a
   progress bar and **Cancel** (the window's X is Cancel too).
3. **Checks it** before anything runs it: a download whose size is not the size the release gives is refused as soon as
   the server says its size and nothing of it is kept; the finished file must be that size exactly, must be a Windows
   program (`MZ`), and must hash to GitHub's SHA-256 when GitHub gave one. A web page where the file should be (a filter's
   block page) is called the network, not damage. Free space is looked at before the download starts.
4. **Runs it exactly as a double-click would**: through the shell, with no arguments, in its own folder. The full setup
   decides it is a setup rather than the launcher because there is no `server` folder beside it
   (`launcher/Installer.cs` `IsInsideInstallation`), and this folder never has one. So the install, its folder, the
   shortcuts, the Add/Remove entry and every update after it are what they always were. The small window shows *"Starting
   the game's setup…"* and hides as soon as the setup's own window is up.
5. **Tidies up**: it waits, hidden, for the setup to close, then deletes what it downloaded and the folder, and ends. It is
   never installed and never becomes the launcher; nothing of it is left on the computer but the file itself, wherever the
   teacher saved it.

*When it cannot* — each in plain words with **Try again** and **Close**, and never a link to GitHub (owner: the person who
receives the file should never be sent there):

| What happened | Headline | What it says to do |
| --- | --- | --- |
| No network, or a name that cannot be looked up while Windows says there is no internet | This computer is not connected to the internet. | Connect, then Try again. |
| Anything else between here and the download: refused, timed out, a filter's page, a certificate a proxy swapped, cut off six times | The game could not be downloaded. | Check the connection and Try again; a school network may block large downloads; try another network or ask IT. *For your IT staff:* github.com, objects.githubusercontent.com and release-assets.githubusercontent.com over HTTPS. |
| Less free space than the download | There is not enough room on this computer. | How much it needs and has; empty the Recycle Bin or old downloads. |
| Wrong size, wrong SHA-256, not a program | The download arrived damaged. | Thrown away, nothing installed; Try again. |
| Windows or antivirus would not start the downloaded setup | The game downloaded, but Windows would not start its setup. | Ask IT to allow it; where it was saved (kept, so they can). Try again uses it without downloading again when GitHub's SHA-256 says it is still the release's (not driven by a test). |

Pictures of each, drawn by Windows from the running program: [evidence/installer/](evidence/installer/)
(`installer-downloading.png`, `-unreachable`, `-no-internet`, `-disk-full`, `-damaged`, `-blocked`; made by
`node scripts/verify-web-setup.mjs --shots docs/evidence/installer` against the local release, so the disk-full picture
asks for a petabyte and the damaged one is one byte short).

**SmartScreen warns once.** The small file is no more signed than the whole setup, so a browser may call it *"not commonly
downloaded"* and SmartScreen says *"Windows protected your PC"* (**More info ▸ Run anyway**) — README.md and TEACHER.md
say so. The whole setup it downloads carries no mark of the Web (it was not saved by a browser), so it does not warn again;
seen on this computer in the real run below. **Smart App Control**, on a Windows 11 computer that has it switched on,
blocks unsigned programs with no *Run anyway*; that is as true of the whole setup, and was not tested here.

**Email.** Gmail, Outlook and most school accounts refuse any `.exe` attachment, even zipped; the docs say to send the file
by Google Drive, OneDrive, Teams or a USB stick, and give the stable link
`https://github.com/AceSpartiate/texas-civilization/releases/latest/download/TexasRevolutionInstaller.exe` only as a last
resort (it downloads the file with no page shown). That link works only while **every release carries the small setup**;
`scripts/package.ps1` builds it into the destination (with or without `-SkipLauncher`, since it carries no game) and its
printed release command includes it.

*Deliberately not checked:* the downloaded setup's product name or version. The small file is kept in inboxes and shared
drives for months and must accept any later release; GitHub's size and SHA-256 of the asset named
`TexasRevolutionSetup.exe` are what say it is the release's setup.

*For a test only:* `--test-api <url> --test-fallback <url> --test-folder <dir> [--test-unattended] [--test-offline]`, all
three together and only for `http` on this computer (127.0.0.1, ::1, localhost); any other argument is refused (exit 64).
A double-click passes none.

**Proved, on this computer only.**

- `npm run test:web-setup` (`scripts/verify-web-setup.mjs`, [evidence](evidence/web-setup.json)): builds it, checks it is
  under 1 MB, and runs it against a release served from 127.0.0.1 in the shape of GitHub's, with a small real Windows
  program standing in for the whole setup: it writes down how it was started and keeps a window open for 6.5 s, longer
  than the small setup would go on trying to delete a file in use, so tidying up early cannot pass. **14 checks**: size;
  started as a double-click (no arguments, its own folder, no game beside it); the download removed only after the setup
  closed; the exact asset taken with the small setup listed before it; the stable address when the release list fails;
  a connection cut at 40% resumed with a Range request (through a redirect, as GitHub's downloads are); a size mismatch,
  a SHA-256 mismatch, a filter's HTML page, a release too large for the disk, a setup Windows will not start, a server
  refusing connections and a computer with no internet, each refused as its own kind with nothing run; and test
  addresses refused unless on this computer.
- `npm run test:web-setup-injections` (`scripts/web-setup-injections.mjs`, [evidence](evidence/web-setup-injections.json)):
  **15 of 15** seen failing under the regression each guards, and only that check. Two needed the checks made stricter
  first: the stand-in had no window, so the small setup's wait for a window already waited for it to close and hid a
  missing `WaitForExit`; and the first draft of the waiting loop could throw when the setup closed between two questions
  about it, which the checks caught as a real bug (fixed).
- **The real thing**: the built file run with no arguments against GitHub's v2026.09.29.3 (three times, the last with the
  final build) downloaded 457,514,234 bytes whose SHA-256 (`f45a65ea…d105`) matched GitHub's record, and the real setup
  opened in setup mode on its own window (*"A copy is already installed here…"*, **Update**, the default folder) —
  [evidence/installer/installer-real-setup-window.png](evidence/installer/installer-real-setup-window.png) — with no SmartScreen
  prompt, 7.7 to 8.6 s after the start on this computer's connection
  ([`installer-real-checking.png`](evidence/installer/installer-real-checking.png), 2.5 s in, is already checking the
  whole download). Each time it was closed without installing; the small setup then removed the download and its folder
  and ended with exit 0. Not proved: a school network, a filtering proxy, a Windows 10
  computer, an email or shared-drive round trip, a teacher who has never seen it.

ceiling: a teacher who closes the setup without installing downloads it again next time; a half-finished download is
resumed within one run (and its Try again) but not after the small window is closed; on the stable-address fallback there
is no SHA-256 to check, only the size the download announces. Each is marked in `websetup/Download.cs` or here with what
would justify more.

## The launcher application

`TexasRevolution.exe` is a small WinForms application in the package root. It does not
reimplement starting or stopping the classroom: it drives `scripts/launch.ps1` and
`scripts/stop.ps1`, which already authenticate with the private Host credential, checkpoint
and pause the class, and wait rather than ending the process. A second copy of that protocol
would be a second thing to get wrong.

It is self-contained — about 60 MB of .NET inside the exe — so it needs no runtime installed
and no administrator. That is the whole reason for the size: a school machine may have
neither. The presentation window is WebView2, which Windows 11 already ships, rather than a
bundled browser.

The class code and the number of households joined are read by **authenticating as the Host**
with the credential the running server wrote to its own data folder - not from an open
endpoint. The code is shown on a projector, but this document is explicit that Host
information must not become available because somebody guessed a route, and the launcher has
no more right to widen that than anything else does. It is on the same machine and reads the
same file the teacher's browser was given; that is the whole of its privilege.

It also recognises one failure and explains it in words: a save lock left behind by a power
cut or a force-quit. It never clears one. The lock exists to stop two servers writing one
class, and an application that quietly removed its own safety catch whenever it was
inconvenient would be no safety catch at all; [recovery](RECOVERY.md) owns that procedure,
and it checks the owning process and backs the save up first.

**Headless use, for a support person or a script:**

```powershell
.\TexasRevolution.exe --status
.\TexasRevolution.exe --start
.\TexasRevolution.exe --stop
.\TexasRevolution.exe --check-updates
.\TexasRevolution.exe --solo            # Solo Mode: start or reuse, new game, print its address
.\TexasRevolution.exe --stop-solo
.\TexasRevolution.exe --install-update <TexasRevolutionSetup.exe or update .zip> [--no-restart]
```

These call exactly the code the buttons call. One caveat found by measuring: do not capture
the output of `--start` (or `--solo`). The server it leaves running inherits the console handle,
so a parent that redirects and waits will wait for the whole lesson. Ask `--status` instead.

### The window's face — 2026-09-20

Owner, 2026-09-20: *"use this image to update the launcher and how it looks"*, with a mockup of the window they
wanted, and then the art for it the same day — a title painting and eight cast button plates. The window is now a
painting with things drawn on it rather than a stack of grey boxes. **No function moved, and none was lost**: start
and stop, the class view, a player window, the two copies, Play Solo, updates, the progress bar, the notice line and
the uninstall link are all still there and all still do exactly what they did.

**Where the art lives.** `launcher/art/` — `background.png` (1086 × 1448) and ten `button-*.png` (2172 × 724 each,
except the stop sign at 1774 × 887 and the update badge at 1536 × 1024). Every one is an **`<EmbeddedResource>`** in `TexasRevolution.Launcher.csproj`, read from
the assembly's manifest stream exactly as `Branding.cs` reads the emblem. That is not a preference. The launcher
updates *itself*: `Updater.cs` downloads the release's setup program and `UpdateSwap` puts the new **single
executable** in place of the old one, so art left as loose files beside the exe would survive an install and vanish on
the first *update* — and nobody would find out until a classroom did. The cost is the download: the self-contained
setup is **79.5 MB** where it was about 62 MB, and roughly 19 MB of that is the new art. Proved by publishing the way
`scripts/package.ps1` does, copying the one exe into a temporary folder with none of the repository beside it, and
opening it: the painting and all eight plates were there.

**The painting is cropped, never squashed** (`launcher/TitleScene.cs`). It is 3:4 and the window is taller and
narrower, so it is scaled to cover and the overflow is cut, anchored 36% down — everything worth seeing is in the top
half and what is lost is foreground grass. Over it go two washes, dark from the top and dark from the bottom, because
the painting is pale parchment at the top left and dark cloud at the top right, and cream lettering laid straight on
it would read against one half and vanish against the other. The scene is rendered once to a bitmap the size of the
client area, and **every control paints its own slice of that bitmap behind itself** (`Scene.Backdrop`): WinForms has
no real transparency, and `BackColor = Transparent` half-works over a custom-painted parent, which is worse than not
working.

**The plates keep their own shape.** A straight plate is 5.47 wide to 1 tall; the stop sign is 2.55 to 1, because its
torn flag hangs off the left end. The layout works out one width that makes the whole column fit the window and gives
each plate its own height from that, so nothing is stretched. At start-up each plate is trimmed to the sign, resampled
once to 1600 pixels wide, and its black field **flooded away from the edge inwards** so the chamfered corners and the
torn flag sit on the painting rather than in a black box (`launcher/PlateArt.cs`). The threshold is per picture and
was measured, not guessed: the seven straight plates lie on textured dark stone no brighter than their own darkest
interior, so their flood is held to the near-black that only appears in the corners; the stop sign lies on pure black
while its darkest weathered red is luminance 19, so it is flooded harder. **Flooding the stop sign at the straight
plates' threshold was what made the owner report "I can sort of see through it"** — the flood crept through the sign's
dark veins and the one-pixel softening pass then took most of the red field down to about two-thirds opacity.
Border-flooding, not colour-keying, is what keeps a dark patch *inside* a sign opaque.

The one exception is **`button-update-available.png`**, which the owner delivered as RGBA with a real alpha channel.
It is cut to what its own alpha covers and composited as it is: no flood, no key, `FloodBelow` of 0 in
`PlateArt.Cuts`. Flooding it would eat the darks in its red field for no gain, because its shape is already in the
file. It is the state, not the action: "Check for updates" keeps its slate plate for the ordinary case, and the same
button wears the badge once `Updates.LatestAsync` has found a newer release, so a teacher opening the launcher sees
at a glance that there is something to take. Its roundel and exclamation mark overhang its left edge, so its row gets
80% of the column's width and the overhang hangs into the margin, exactly as the stop sign's flag does. Because the
badge is nearly twice as tall as the plate it replaces, the column's width is worked out from the plates the window
is *actually carrying* rather than from a constant — which is why every plate shrinks a little the moment an update
appears, and then holds that size.

**A plate that does not apply is not on the window.** Owner: *"there's no reason for us to see the greyed out plates
when they're not being used... Have them appear and disappear (expand and condense) instead."* The four that need a
running class — the class view, a player window and the two copies — are absent until one is running and expand into
place over about a fifth of a second as it starts; the primary plate swaps *Start the class* for the *Stop the class*
sign. The distinction that matters is **does not apply yet** against **busy for a moment**: while the server is
starting, or an update is installing, the plates already on screen stay exactly where they are and simply stop
answering, because a window that rearranges itself under a teacher's hand mid-click is worse than a button that waits.
The column's size is worked out from the running state, the one with the most on it, and then held, so a plate never
changes size as plates come and go. The movement follows `SystemInformation.UIEffectsEnabled`; with effects off it is
a plain show and hide. Keyboard focus never lands on a plate that is not on the window.

**Size.** Owner: *"Looked better when it was bigger."* The window takes nine tenths of the working area's height on
the screen it opens on and derives its width from that, in the proportion the layout was drawn in; on a 4K panel at
150% that is about 610 × 1240 ordinary pixels. Every measurement on the window — the masthead's face, the rules, the
class code, the plates, the gaps — is a share of the window's width, so a bigger window is the same window bigger and
not the same furniture with more painting round it. It is clamped to the desk space Windows reports and never grows
off the bottom of the screen, and below about 780 ordinary pixels of height the masthead gives its room back to the
plates. The size and place a teacher leaves it at are kept as four numbers in
`%LOCALAPPDATA%\TexasRevolution\window.txt`, which the uninstall already removes with the rest of that folder; a
remembered place on a monitor that has since been unplugged is ignored.

**Nothing about how it looks may put a dialog in front of a teacher.** `TitleScene`, `PlateArt` and `Branding` each
return null rather than throw, and a window with no art is a plain coloured one with drawn plates that still works.
Under that, every custom paint swallows rather than bubbles — a paint that throws throws again on the very next
paint, which is a stream of Windows error dialogs — and `Program.Main` catches what is left and appends it to
`data/launcher-error.txt`, where [recovery](RECOVERY.md) already looks. This was not hypothetical: an early version of
this work read `Control.Font` back and disposed whatever came out, which the first time round disposes
`Control.DefaultFont` — a static shared with every control in the process, including the dialog WinForms puts up when
something goes wrong, so the failure it caused was the failure it then could not report. The owner saw those dialogs.

**Evidence, on this computer only** (`docs/evidence/launcher/`): `launcher-stopped.png` and `launcher-running.png`,
both taken from the packaged single executable running in a temporary folder with no `art` directory beside it;
`launcher-laptop-height.png`, the running window squeezed to 704 pixels tall — what a 1366 × 768 panel leaves — with
all seven plates, the notice and the uninstall link still on it; and `launcher-keyboard-focus.png`, two tabs from the
top, showing the gold focus ring on a plate. High-DPI was exercised by moving the window between a 150% monitor and a
100% one, which re-fits it. `ceiling:` it is not proved on a real 1366 × 768 machine, only by squeezing the window to
that height on this one, and `scripts/verify-launcher.ps1` tests the launch protocol rather than the window, so none
of the above is held by a gate.

### Uninstalling from the launcher, and a launcher older than its game — 2026-09-17

**Uninstall Texas Revolution…**, in small text at the bottom of the launcher (owner: *"an uninstall button that remove
everything that the game installed"*), runs the same `--uninstall` that Settings ▸ Apps runs, in a process of its own
with `--after <launcher pid>`: it asks first (Cancel is the default button, so a stray Enter removes nothing), asks
whether to keep saved classes if there are any (Yes keeps them), stops the class and Play Solo, and the launcher closes so
its folder can go. It removes the installed folder, the Start menu and desktop shortcuts, the Add/Remove entry, and what
the game leaves outside its folder: `%LOCALAPPDATA%TexasRevolution` (the install stamp, and the class data if it fell
back there and was not kept), the class view's browser profile `%TEMP%TexasRevolutionView`, the update download folder
`%TEMP%TexasRevolutionUpdate`, the files .NET unpacks for the single-file program `%TEMP%.netTexasRevolution`, and
the launch logs `%TEMP%	exas-*.log`.

The setup is now stamped with its release tag (`-p:InformationalVersion=<tag>` in `scripts/package.ps1`). When the
launcher's tag and the game's `release.txt` differ, the release line reads *Release v… · launcher v…* and the launcher
says to download the setup again and choose Update. Found 2026-09-17: the owner's second computer showed *Release
v2026.09.17.2* with no Solo Mode button - new game files beside a launcher from before 2026-09-16, which could only ever
update the game (see *Updating, launcher included*). A launcher from before this release cannot show the warning.

Proved on this computer only, against a scratch copy with the real install's shortcuts backed up and restored: the
release's setup unpacked and its launcher showed Play Solo; a launcher stamped with another tag showed the warning; the
link started `--uninstall --after`, and after OK the launcher closed and the folder, the shortcuts, the stamp and the
view profile were gone. `ceiling:` the Cancel path and the keep-classes question were not driven to completion by UI
automation (the automated presses did not find the message box's buttons); both are the unchanged dialogs Settings ▸ Apps
already used, with Cancel now the default.

## Solo Mode (playtesting)

**Closing the game, 2026-09-27 (not released).** Owner: *"solo mode needs some work. i shouldn't need to open the class view
to pause, save or shut down the server. i should be able to just X off the window and it'll automatically save, pause, and
shut down."*

*How it was.* The player plays in the launcher's **Play Solo** window (`launcher/TeacherWindow.cs`, a WebView2), against a
hidden `node server/main.mjs --solo` started by `scripts/launch.ps1 -Solo`. Closing that window did nothing to the server:
it kept running hidden, the game's clock kept going (the family set absent after two minutes and run by the director), and
the game was saved only as it went, within five seconds. Pause and Stop Server were on the **Class view** only. Closing the
launcher stopped the solo server only if that launcher had started it (`stop.ps1 -Solo`, not awaited); a launcher that had
reused a running one left it running. Continue opened a paused game running.

*How it is.* The server watches its player (`SOLO_WATCH` in `server/app.mjs`). The player's page holds an event stream open
for as long as it is open, and whatever ends the page ends the stream:

| The player... | What happens |
| --- | --- |
| presses the game window's **X** | the game is paused and written at once; the server stops itself 30 s later if the page has not come back |
| closes the **launcher** (the window goes with it) | the same; and the launcher's own stop of a server it started still runs |
| has the window or its browser **killed** (crash, Task Manager) | the same, once Windows ends the connection (under half a second for the launcher's window; 1.6 to 21 s for a killed Chrome) |
| **Windows logs off or shuts down** | the same if the window goes before the server is ended; if the server is ended first, up to five seconds of play is lost and its save may say running — Continue opens it paused either way. Not driven by any proof. |
| **reloads**, or the window goes to a new game | the page is back within the 30 s: the game goes on, nothing stops |
| presses **Play Solo** again straight away | the launcher's list holds the stop off for ten minutes while the player chooses; a game dealt and never opened stops the server after two |

The stop is the Host's own graceful stop: everything written, `paused`, the save lock released, the launcher's record
cleared; a solo server stopped any other way (Ctrl+C, `stop.ps1`) also writes its game paused first. Reopened (**Play Solo**
→ **Continue**), the game is where it was, **paused**; the player presses **Resume**. A class is never watched: a student
closing a window changes their presence and nothing else (tests/solo.test.mjs).

**The player's own controls.** The solo player's page has **Pause**, **Resume** and **Save** at the top right, in the Host's
button style, only on a solo game (`#solo-controls`, public/app.js; `solo-pause`, `solo-resume`, `solo-save` in
server/app.mjs, written at once and refused by a class). Save says when it saved; the game also saves itself every few
seconds. There is no Quit: the window's X is the quit. The paused guide says *"Press Resume, top right, to go on"* rather
than waiting for a teacher.

**The owner's answers, 2026-09-27, by multiple choice** (the questions the solo builder left open):

- **Continue opens the game paused** - kept as built; Resume is one press.
- **The wait before the solo server stops** after its window goes: **30 seconds**, as built.
- **No "Save and quit" button** - as built: the window's X is the quit.
- **A save Windows refuses for a moment: "Retry briefly"** - built 2026-09-27 (not released). Found by the solo builder: a
  save read by another program at the moment the server renames over it is refused by Windows (EPERM), and until then the
  first refusal was `SAVE_FAILED` (the class paused and put back to its last save). Any class is exposed to it from an
  antivirus or a backup tool holding the file. Now every class's save (`server/storage.mjs` `writeSave`) tries the write and
  the rename again while Windows says the file is held (EPERM, EBUSY, EACCES), at 10, 20, 40, 80 ... ms, for up to
  `SAVE_RETRY_MS` (333 ms), and only then calls it a failure, exactly as before; any other error is not retried. The class
  waits at most a third of a second, once, on a save that fails anyway. Proved: `tests/save-retry.test.mjs` (the refusals
  made by standing in for node:fs; seen failing before the retry existed).
- Still open: Windows log-off, and the Class view left open when the window closes (HANDOFF.md, *Play Solo closes itself*).

**Launcher unchanged.** Nothing under `launcher/` changed, so the launcher id is the same and the next release can still
be *Only what changed*. It was not needed: the window closing is seen from the server, and the launcher's window was proved
to end the stream in under a second (34-731 ms) by compiling its own `TeacherWindow.cs`, unchanged, into a small host and
closing it (below).

Proved (same computer): `tests/solo.test.mjs` (seven new tests) with
[`evidence/solo-close-injections.json`](evidence/solo-close-injections.json); `npm run test:solo` (the page's controls,
the page closed, relaunch and continue, the browser killed; [`evidence/solo-browser.json`](evidence/solo-browser.json));
`npm run test:solo-window` (the launcher's own window: its X, the application exiting, the process killed;
[`evidence/solo-window-close.json`](evidence/solo-window-close.json)). `ceiling:` `LauncherForm` itself was not driven:
running it from a scratch folder rewrites the real installation's Start menu shortcut and install stamp. `ceiling:` a
player whose page stays open but who has walked away is still "here"; the Pause is for that.

**Saved games, 2026-09-17.** Owner: *"When pressing Solo Game, a popup should ask if the player wants to start a new game, or
continue an old one. they can't continue a multiplayer game from there."* By multiple choice, a list of every saved solo game.
Every solo game is kept in `data/solo/games/<session>.json`: written when another game takes its place, and when the solo
server starts over a game left in its live save (`server/main.mjs`). **Play Solo** starts the server, asks it for the list
(`POST /api/solo/games` with the solo Host key), and, if there is any, asks **New game** or **Continue** with the newest
selected (`launcher/SoloGameDialog.cs`); Continue reopens that game where it was left (`POST /api/solo` with `continue`),
**paused** since 2026-09-27 (it opened running until then, when only the class view could resume it; see *Closing the
game* below). Only solo games are in that folder, so a class cannot be continued from here. Headless:
`TexasRevolution.exe --solo --list` and `--solo --continue <id>`. Proved: `tests/solo.test.mjs`;
on this computer the built launcher against a scratch data folder dealt two games, listed three (one kept from the live
save at start), continued the oldest on its own date, and after a stop and restart listed it again, paused. `ceiling:` the
dialog itself is not driven by UI automation.

**Deleting one, 2026-09-21.** Owner: *"I need a way to delete solo games"*, and asked where it should live: *"When I click
Play Solo a menu appears. This menu has the saves. That's where a little trash can emblem should appear and let me delete
the save."* So each row of that list carries a trash can at the end of it. Pressing it asks once, naming the family, and
says where the game goes; the server then **sets it aside** rather than destroying it (`POST /api/solo/games/delete` with
the solo Host key → `deleteSoloGame` in `server/app.mjs`). The file moves to `data/solo/games/deleted/`, which the listing
never reads — it takes only `*.json` from `games/` itself — so a game deleted by a mis-click is still on the disk and can
be put back by hand.

The game the server is **holding** is not a special case, by the owner's decision: deleting it sets its state aside and
the server goes on holding the world until something replaces it. What makes it leave the list is that the listing drops
any id with a file in `deleted/` — the live game is listed from memory rather than from a file, so there has to be
somewhere the listing can look, and that also survives a restart where a note kept in memory would not.

Proved: `tests/solo.test.mjs` (four tests) and [`evidence/solo-games-injections.json`](evidence/solo-games-injections.json)
— **8 of 8 caught**, with two more recorded as *not provable over HTTP*: the `if (!solo)` guards inside `soloGames` and
`deleteSoloGame` are second locks on a door the route already bolts, so removing one changes nothing a test can see. They
are kept as defence in depth and the record says why they cannot be shown to matter. `ceiling:` a deleted game that is
still the one being held is written to `games/` again next time another game replaces it; the file set aside keeps it out
of the list, and what is left behind is one file's worth of disk. **Not proved:** the trash can was never *clicked* by a
test — the dialog is drawn to a picture ([`evidence/solo-dialog.png`](evidence/solo-dialog.png), by
`scripts/solo-dialog-shot`) and read by eye. The hit region, the confirmation and the row disappearing are held up by
nothing but that picture and the server's own tests.


**Play Solo** on the launcher is for the owner trying the game, not for a class. One
click starts a solo server if none is running (or reuses it), deals a **fresh game**, joins one
player, and opens that player's page **already joined** in
a window of its own. No class code, no join form, no teacher.

**It asks what a class asks (owner, 2026-09-21, by multiple choice: "Ask, the way a class does").** The game opens in a
**lobby of its own** rather than running, so the player meets the same two questions a student meets — what the wagon
carries, and whether the family drives stock in, which decides a labor of land (177 acres) or a league and a labor
(4,606) and whether the family arrives with six cattle and twelve hogs. Both panels are sent only in the lobby, so a
solo game that opened `running` was never asked either, and a solo family always held the small grant with nobody having
chosen it. The player's own **Done packing** is the Start (`begin-solo`, a student action the server accepts only on a
solo server and only in the lobby); a class still has a teacher, and this is not another way to start one. The other families of the class
are there as automatic neighbours, exactly as in a class nobody else joined. The window has
**Class view** (the solo Host page, for inspecting what the teacher would see), **New solo game**,
and developer tools. Closing that window, or the launcher, saves the game paused and stops the solo server
(*Closing the game*, above); the launcher also still stops a solo server it started, through the same graceful stop as a
class, when it closes.

It cannot disturb a real class, by construction rather than by care:

- **Its own folder:** `<class data folder>\solo\` — its own `classroom.json`, save lock,
  `host-url.txt`, logs and launcher record (`soloPaths` in `server/deployment.mjs`). `SAVE_PATH`
  and `PORT` are deliberately ignored, because both are overrides for the real class.
- **Its own port:** 1836 (`SOLO_PORT` to change it), so a class running on 1835 is left running
  rather than having to be stopped first.
- **This computer only:** `server/main.mjs --solo` binds `127.0.0.1`, the classroom refuses to
  listen anywhere else when `solo` is set, and it answers no request from a non-loopback address.
  It advertises no join address.
- **Only a solo server has the door.** `POST /api/solo` (with the solo Host key, read from its
  own `host-url.txt`) and `GET /solo/enter?ticket=` exist only on a classroom created with
  `solo: true`. The ticket is one use and lasts two minutes; it becomes the player's cookie and
  redirects to `/`, so no credential is left in the address bar.

**On the real land, the whole game.** A solo game (and a class started from the launcher) is dealt on the real land of
the colonies (`MAP` unset means `colonies` since 2026-09-16; `MAP=gonzales` still starts the invented country). It has
to be: the winter and the spring only continue there, and until that day a solo playtest dealt the invented Gonzales
country and could never reach either. The **Class view** is where the game is continued into the winter and the spring
(*Continue to the winter of 1836*, then *Resume*), exactly as a teacher continues a class. `npm run test:solo-game` plays
one solo game from its dealt start to the road home through all three periods and then deals the next; it also starts
`server/main.mjs --solo` for real and checks what it deals.

ceiling: every Play Solo is a new game, and the last solo game is not archived or offered back;
a solo save is a scratch pad. "Continue the last solo game" would be reopening the same save.

For development without the launcher: `npm run solo` (add `-- --no-open` to print instead of
opening a browser). It starts `server/main.mjs --solo` in the terminal (Ctrl+C stops it, and so does closing the player's
page for thirty seconds) or
reuses one already answering, deals a new game and opens the play address. The solo Host address
is printed with it. `npm run test:solo` is the browser proof; `tests/solo.test.mjs` the server's.

## Updating, launcher included

From 2026-09-26 an update downloads only what changed when it can (*Only what changed*, below).
Otherwise updating downloads the release's **setup program**, runs it with `--extract` into a staging
folder, checks that what it unpacked is a Texas Revolution build stamped with the release's own
tag, and only then replaces the installation (`launcher/Updater.cs`, `launcher/UpdateSwap.cs`).
An interrupted download, a setup that will not run, or a build stamped with some other tag leaves
the working copy untouched. The launcher refuses to update while a class runs, and stops a solo
playtest first.

The swap replaces the launcher as well as the game. Windows will not overwrite a running
executable but will rename one, so `TexasRevolution.exe` becomes `TexasRevolution.exe.old`, the
new one is copied in, and the next launch deletes the old one. Every top-level folder or file the
new build carries is moved aside into `.update-backup` before its replacement is copied in, with
a journal of what was moved and added; if anything fails part way, all of it - launcher, game and
`release.txt` - is put back, and the error says the previous version is still installed. A launch
that finds a swap marker (the power went mid-swap) rolls back before anything else. `data` is not
in a build and is never touched. The installed launcher is exactly what a fresh install makes -
from 2026-10-03 the plain launcher with no game in it - and the plain
emblem is rewritten beside it on each launch, keeping the setup and installed emblems apart. A
release with no setup program falls back to the update archive, which updates the game and keeps
the launcher.

Proved on this computer by `scripts/verify-update.ps1`, which builds three setup programs around
stand-in games and has an *installed* launcher update itself through `--install-update` (the same
stage-and-swap as the button): six PASS lines covering the swap by hash, the stamp and the class
data, deletion of the old launcher, rollback of a swap that fails part way, rollback after an
interrupted swap, and an archive without a launcher. Recorded in
[evidence/launcher-update.json](evidence/launcher-update.json). It does not download from GitHub
or use a published release; the first real proof is the release after the one that ships this.

**Reinstall the setup program once, for the release that ships this.** Every launcher installed
before it downloads only the update archive and cannot replace itself, so it would update the
game and keep the old launcher - without Solo Mode and without the self-update. That release is
the last one that needs `TexasRevolutionSetup.exe` run over the top; from then on the launcher
updates itself.

### Only what changed — 2026-09-26

Owner: *"currently the entirr game is downloaded again for every update. why not just download
what's new?"* From this release an update first downloads only what changed
(`launcher/DeltaUpdate.cs`, `launcher/Updater.cs`), and the whole setup program is the fallback.

- **What a release carries for it.** `scripts/package.ps1` hashes every file it ships and writes
  the list - path, size and SHA-256 of each, the release tag, the list `format` (the oldest
  updater that can read it) and the **launcher id**, a SHA-256 over the launcher's own sources,
  which is also stamped into the setup program (`-p:LauncherId`) - into the package as
  `release-manifest.json` and beside the downloads as `TexasRevolution-manifest.json` (the same
  bytes; about 42 KB for 294 files). It also makes one **set of changes**,
  `TexasRevolution-Changes-From-<tag>.patch`, from each of the last 20 published releases that
  had the same launcher: a zip of the files whose hash differs from that release's list. The
  earlier lists are fetched read-only with `gh release download` (or taken from
  `-BaseManifests <folder>`). Sets are made newest first and stop when together they would
  outweigh the update archive. `scripts/release-changes.ps1` does all of this.
- **What the launcher does.** It asks for the latest release as before. If the release has a
  list and a set of changes from the installed tag, it downloads the list, refuses it if it is
  for another release, in a newer format, or for a different launcher, then copies every
  installed file that already hashes as listed into staging, downloads the one set of changes,
  takes out of it only the files still needed, hashes each against the list, checks that staging
  holds exactly the listed files, and swaps the result in through the same swap and rollback as
  before. The staged build is byte for byte what the setup program would have unpacked. Between
  releases with the same launcher id it keeps the running launcher; from 2026-10-03 a set between
  releases whose launchers differ carries the new plain launcher (*A launcher change rides in the
  small update*, below).
- **The whole download is the fallback**, with the reason said in one line: no list (every
  release before this one), no set of changes from the installed release (more than 20 releases
  behind, or past the budget), a changed launcher with no launcher in the set (every launcher from
  before 2026-10-03), a list for a newer launcher, a file that does
  not hash as listed, a set of changes cut off or damaged, a launcher nobody packaged (a working
  copy). A first install is the setup program as always.
- **What the teacher sees.** The check says *"Only what changed is downloaded: about 45 KB"* or
  *"(247 MB to download)"*; the confirmation says the same; the progress line reads
  *"Downloading 3 KB of changes (3 files)…"*, then *"Downloaded 45 KB instead of the whole game."*
  When it falls back: *"Downloading the whole game (247 MB), because that release brings a new
  launcher."*
- **What is preserved.** `data` (saves, class records, Solo games) is never in a list and a list
  that names it, the launcher, the emblem or the update's own backup is refused. A top-level file
  the installed build's own list shipped and the new build does not is moved into the backup
  with everything replaced, so the result is a fresh install of the new build plus `data`, and a
  rollback restores it; this applies to the whole download too.
- **Hosting, and why.** Release assets on the same GitHub release, because they come from the
  same address a school's filter already lets through for the full download
  (`github.com/.../releases/download/...`), need no service, and cost two small assets and up to
  twenty sets per release against GitHub's limit of 1,000 assets. A store of individual files
  was not chosen: the package is about 294 files, which would be hundreds of assets per release,
  and `raw.githubusercontent.com` - often filtered in schools - serves only files in the
  repository, while `runtime/node.exe` is not in it. Neither new asset ends in `.zip`: a launcher
  from before 2026-09-16 takes the release's first `.zip` without `NeedsNode` as the game.

Measured on this computer (`scripts/verify-delta-update.ps1`, [evidence](evidence/launcher-delta-update.json)):
two consecutive packages built by `package.ps1`, served from 127.0.0.1 in the shape of the GitHub
release API, an installed launcher updated with `--update --release-api`: **45,119 bytes**
downloaded (the 42,579-byte list and a 2,540-byte set of three files) instead of the
**259,169,530-byte** setup program, the installed tree then byte for byte a fresh install of the
new build, the save untouched and a removed file gone; a tampered set, a set cut off half way, a
release without a set from the installed one and a release without a list each took the whole
setup program and ended byte for byte a fresh install; the whole download cut off half way left
the old installation exactly as it was; and the launcher of v2026.09.26.1 took the new release
through its own path. The real releases of 2026-09-25 changed 5 to 35 files each: sets of changes
of **180 KB to 5 MB** against a 167-171 MB archive and a 247-259 MB setup program; four days of
releases (v2026.09.22.1 to v2026.09.26.1) add up to 99 files, 8.3 MB. Logic: `tests/launcher`
(20 tests, `dotnet run --project tests/launcher`), each seen failing under
`scripts/launcher-delta-injections.ps1` ([evidence](evidence/launcher-delta-injections.json)).
Not proved: a real GitHub release, a school network, a filtering proxy.

**Launchers already in the field** (v2026.09.16 to v2026.09.26.1) ignore the two new assets and
take the next release as they always have, by downloading `TexasRevolutionSetup.exe`; that
brings them this launcher, and the release after it is the first they can take as changes.
Launchers from before 2026-09-16 take the update archive, which is unchanged.

ceiling: an interrupted download starts again rather than resuming; the unchanged files are
copied twice on the local disk (into staging, then by the swap); sets of changes reach back only
20 releases or one archive's worth of upload, and a set that carries the launcher spends about
90 MB of that each. Each is marked in `launcher/Updater.cs`, `launcher/DeltaUpdate.cs` or
`scripts/release-changes.ps1` with what would justify more. (Until 2026-10-03 there was a fourth:
after a small update the installed launcher, carried on a memory stick, installed the older game
it was built with. The installed launcher carries no game now.)

### A launcher change rides in the small update — 2026-10-03

Owner, 2026-10-03, after v2026.10.03.1 changed the launcher (the join words) and every installed
copy downloaded the whole 690 MB again. The choice, verbatim: **"Small launcher in patch"** —
build a second launcher without the game inside (about 90 MB, mostly .NET) and put it in the
patch when the launcher changes, so a launcher change costs about 90 MB instead of 690 MB, and
everything else stays small.

- **The plain launcher.** `scripts/package.ps1` publishes the launcher first, with no game beside
  its sources (`-p:LauncherId`, `-p:InformationalVersion` as before). Then it makes both setups from
  it (*Two containers, the same install*, above): the classic `TexasRevolutionSetup.exe` by
  publishing again with `launcher/payload.zip` (the game) and `launcher/payload-launcher.exe` (the
  plain launcher) embedded, both removed straight after; the appended
  `TexasRevolutionSetup-Appended.exe` with `New-SetupProgram` (`scripts/release-changes.ps1`).
  Either installs that plain launcher (`launcher/SetupLayout.cs`, `Installer.cs`), byte for byte the
  file a set carries. A copy is left beside the outputs as `TexasRevolution-Launcher-<stamp>.exe` to
  look at; it is not attached to a release. (For one commit, f8fb8653, only the appended setup was
  made, as `TexasRevolutionSetup.exe`; owner, the same day, after ThreatDown: *"keep supporting
  both"*.)
- **The list.** `TexasRevolution-manifest.json` gains `"launcherExe": {"size", "sha256"}` - the
  plain launcher's size and hash, with no path: it only ever goes to `TexasRevolution.exe`, so a
  list cannot send it anywhere else, and `files` still may not name it. Additive, so `format`
  stays 1: an old launcher reads past it.
- **The set.** From an earlier release whose launcher differs *and whose own list has
  `launcherExe`* (so its launcher is one that can take a new one), `release-changes.ps1` makes
  `TexasRevolution-Launcher-And-Changes-From-<tag>.patch`: the changed game files and the plain
  launcher as `TexasRevolution.exe` (stored, not recompressed). From an earlier release whose
  launcher differs and whose list has no `launcherExe` - every release up to and including
  v2026.10.03.1 - it makes none: *"a launcher from before 2026-10-03, which cannot take a new
  launcher from a set of changes: it takes the whole setup program"*. The new name does not begin
  `TexasRevolution-Changes-From-`, so a launcher from before never sees it, never offers "only what
  changed" and then refuses the list; it says the setup program's size and takes it, as it always
  did. Sets carrying the launcher count against the same budget as the rest.
- **The launcher.** `DeltaUpdate.Refusal` accepts a list whose launcher differs when it names
  `launcherExe`, and still refuses one that does not ("that release brings a new launcher").
  `Updater.StageChangesAsync` adds the launcher to the files needed from the set
  (`DeltaUpdate.WithLauncher`), takes it out and hashes it against the list like every other file,
  checks staging holds exactly the listed files *and* the launcher (`VerifyStaged`), and runs the
  staged launcher once with `--launcher-id` (it must answer with the list's launcher id) before
  anything is replaced - the proof the whole download gets from running the setup program to
  unpack it. Then the same `UpdateSwap`: the running launcher renamed to `.old`, the new one copied
  in first, everything journalled, all of it put back if any later part fails. The progress line
  says *"Downloading 90 MB of changes (the new launcher and 12 files)…"*.
- **Every launcher already installed takes one more whole download.** Launchers up to
  v2026.10.03.1 compare launcher ids and know nothing of `launcherExe`; no set is made for them.
  They take the next release's `TexasRevolutionSetup.exe` as before - which now installs the plain
  launcher - and from then on a launcher change reaches them as a set of about 90 MB. Accepted by
  the owner's choice.
- **Kept**: `TexasRevolutionInstaller.exe` (websetup/) is unchanged; it downloads and runs
  `TexasRevolutionSetup.exe`, which installs as before. The update archive is unchanged (game
  only). Same-launcher sets are unchanged.

Proved on this computer: `tests/launcher` (32 tests; twelve new for this and the two containers), every one seen failing
under `scripts/launcher-delta-injections.ps1` ([evidence](evidence/launcher-delta-injections.json));
`scripts/verify-update.ps1` ([evidence](evidence/launcher-update.json)) with setups built the new
way; and `scripts/verify-delta-update.ps1` ([evidence](evidence/launcher-delta-update.json)),
which now packages a third release C with one launcher source changed and has B's installed plain
launcher take C as a set carrying C's launcher, then the same with the swap failing part way.
Numbers and what is not proved: HANDOFF.md, *A launcher change rides in the small update*.

**Publishing a release that installed launchers will take.** The launcher asks GitHub for the
latest release, compares its tag with the installed `release.txt`, and downloads its list and
set of changes when it can; otherwise the release's `TexasRevolutionSetup.exe`, or failing that
its `.zip` whose name does **not** contain `NeedsNode` (`launcher/Updates.cs`). So a release needs:

1. `scripts/package.ps1 -Stamp <yyyy.mm.dd.n> -Tag v<yyyy.mm.dd.n> -Destination <existing folder>`,
   run where `gh` is signed in (it only reads the earlier releases' lists) — the tag passed here
   is what gets stamped into `release.txt` and the list, so it must equal the release tag; an
   updating launcher refuses a build or a list whose stamp differs.
2. Every output attached: `TexasRevolutionSetup.exe` (what updates the launcher, and the fallback),
   `TexasRevolutionSetup-Appended.exe` (the same install in the appended container, for a machine whose antivirus
   refuses the classic one; *Two containers, the same install*, above),
   `TexasRevolutionInstaller.exe` (the small setup teachers pass on; *The small setup*, above — on every release, or the
   stable link to it stops answering), `TexasRevolution-Gonzales-<stamp>.zip` (the update archive older launchers take), the
   `-NeedsNode.zip`, and everything in `changes-<stamp>\` (`TexasRevolution-manifest.json`, the
   `TexasRevolution-Changes-From-<tag>.patch` sets and, when the launcher changed, the
   `TexasRevolution-Launcher-And-Changes-From-<tag>.patch` sets). Not `TexasRevolution-Launcher-<stamp>.exe`,
   which is only a copy of what those sets carry. From the destination folder:

   ```powershell
   $s = '<yyyy.mm.dd.n>'
   $assets = @('TexasRevolutionSetup.exe', 'TexasRevolutionSetup-Appended.exe', 'TexasRevolutionInstaller.exe', "TexasRevolution-Gonzales-$s.zip", "TexasRevolution-Gonzales-$s-NeedsNode.zip") + @(Get-ChildItem "changes-$s" -File | ForEach-Object FullName)
   gh release create "v$s" @assets -R AceSpartiate/texas-civilization --target main --title "..." --notes-file notes.md --latest
   ```

   `package.ps1` prints this command with the stamp filled in. A release without the
   `changes-<stamp>` files still works - every launcher takes the whole download - and the next
   release has no list to make a set of changes from.
3. The release marked latest. Only the latest release is ever offered.

A release without the update archive is invisible to every launcher installed before 2026-09-16:
the check reports a newer release and then "That release has no downloadable build attached." The
release of 2026-09-11 went out exactly that way; v2026.09.12 was the first to carry it.

## A package that came from the Internet

The development entry point is `npm start`, which runs `node server/main.mjs` from the repository root. The teacher-facing prototype entry point is `Launch.vbs`, which delegates to `scripts/launch.ps1` without exposing a terminal workflow. The launcher is designed to use `runtime/node.exe` when supplied, otherwise an installed Node runtime.

Teacher flow:

1. Open `Launch.vbs`.
2. The Host page opens on the teacher computer. It displays the student join address and lobby.
3. Students enter the displayed address in their browsers and join their households.
4. The teacher starts the session. The authoritative server and Host own subsequent progression.

Use the displayed address for the current session, rather than copying an old address from documentation. `localhost` and `127.0.0.1` refer to each student's own computer and cannot be student join addresses. `0.0.0.0` is a server listening address, not a URL to share.

The Host URL carries a private control credential in its fragment. Project the Host page, but share only the student join address shown inside it. A URL fragment is not sent as part of an HTTP request; the Host client must supply its credential explicitly when making privileged requests. The server must validate that authority regardless of what the browser shows.

## One application architecture

Keep a single authoritative Node process serving local static assets, student action requests, and per-client server-sent event (SSE) streams from one origin. Students need only a browser. The public Host is another restricted presentation of server state; owning the server process does not make its projected view omniscient.

The path to a distributable application is a small Windows launcher plus the application files and a pinned Node executable in `runtime/node.exe`. This removes a teacher Node installation prerequisite without changing the server, world, protocol, or browser clients. A signed native launcher/installer can replace the prototype VBS/PowerShell wrapper later. No simulation should depend on the wrapper.

Packaging requirements and their current state:

| Requirement | State |
| --- | --- |
| Include the tested runtime and its license; record its version and checksum in the build manifest. Recheck runtime updates during release maintenance. | **Done.** `scripts/bundle-runtime.ps1` produces `runtime/node.exe`, `runtime/LICENSE` and `runtime/manifest.json`, and copies the manifest to `docs/evidence/runtime-manifest.json` as the tracked build record. `scripts/launch.ps1` refuses a bundled runtime whose SHA-256 does not match its manifest, and refuses a bundled runtime with no manifest at all. |
| Include the read-aloud voice (owner, 2026-09-30, D15; [READ_ALOUD.md](READ_ALOUD.md)) with its licences, and the source the GPL requires. | **Done (not released).** `node scripts/bundle-voice.mjs` fetches the voice from where its makers publish it, checks every download against a pinned SHA-256, and unpacks `runtime/voice/`: sherpa-onnx's standalone `sherpa-onnx-offline-tts.exe` with ONNX Runtime, Xiph's `opusenc.exe`, Kokoro-82M v1.0 (full precision) and espeak-ng's English data, and `LICENSES/` with every licence, espeak-ng's, sherpa-onnx's and piper-phonemize's source archives and a written offer. It writes `runtime/voice/manifest.json` (every file's size and SHA-256) and the tracked record `docs/evidence/voice-runtime-manifest.json`; `--check` verifies the folder against it. `npm run build:voice` speaks every fixed sentence into `public/voice/` (made, not in git). `scripts/package.ps1` refuses a package whose voice does not match its record or whose fixed sentences are not all spoken. **Size:** see READ_ALOUD.md §4. No Python and no npm package; the NeedsNode zip keeps `runtime/voice` (it drops only Node). |
| Wait for server readiness before opening the Host browser; report startup or occupied-port errors in a useful window. | **Done.** The launcher polls an identity-checked `/health`, verifies the save and Host key agree, and writes `launcher-error.txt` plus a dialog on failure. |
| Prevent a second launch from silently creating a competing session; offer the existing Host or an explicit new-session path. | **Done.** A repeat launch reuses the verified process; an unverifiable listener on the port is refused without touching it. The explicit new-session path is the Host **New Class** control below. |
| Keep session saves in a writable application-data location; an install directory may be read-only. | **Done.** See *Where class data lives*. |
| Provide visible running/stopped/error state, a graceful stop that saves, and recovery instructions after power loss or process failure. | **Mostly done.** Graceful stop exists from the Host page and from `Stop.vbs`; the fault banner and lifecycle banner give error and stopping state. There is still **no always-visible tray or status window** while the server runs hidden: the Host page is the status surface. |
| Store every browser asset locally; no CDN, online AI service, or external font request. | **Done and enforced.** The server sends `default-src 'self'`, and no page references an external origin. |
| Validate that a standard teacher account can launch the package under district application-control policy. | **NOT DONE — district policy untested.** On this development machine, `.vbs` is associated with `WScript.exe`, and both `Launch.vbs` and `Stop.vbs` ran successfully through it. That is one unmanaged Windows 11 Pro computer, not a managed district image, and this prototype wrapper is not evidence that a signed packaged application is permitted. |
| Signed native launcher or installer. | **NOT DONE.** The VBS/PowerShell wrapper remains a prototype. |
| Generate any future QR code locally from the student URL. | **NOT DONE — optional.** No QR code is generated. A session code or QR image is a convenience; it does not make an unreachable server reachable. |

Bundling the runtime proves a viable packaging direction; this foundation does not claim to ship a signed installer or district-approved application.

## Where class data lives

The save, launcher records, logs, the private Host URL and archived classes all live in one **class data folder**, resolved in this order:

1. `TEXAS_DATA_DIR`, when set (developer or packager override).
2. `<application folder>\data`, whenever that folder is writable. This keeps ordinary development and any writable install exactly where it has always been.
3. `%LOCALAPPDATA%\TexasRevolution\data`, when the application folder is read-only — the normal case for a `Program Files` install.

`server/deployment.mjs` owns this rule. `scripts/appinfo.mjs` prints the resolved answer as JSON, and the launcher, the stop helper and the preflight script all read it from there rather than re-deriving it, so the launcher's artifacts can never land somewhere different from the save. `SAVE_PATH` still overrides the save file alone and does not move the rest of the folder.

A read-only install directory therefore no longer prevents a class from starting, and `Launch.vbs` names both possible error-file locations when it reports a failure.

## Graceful stop, and starting the next class

The hidden server previously had no way to stop except ending the process, which risks a stale save lock. Two controls now exist, and both go through the same authenticated Host command:

- **Host page → Stop Server.** Two clicks (the first arms the button, which disarms itself after six seconds). The class is checkpointed as **paused** first — a saved *running* class starts advancing again on restart, so a deliberate stop must leave a real pause — then every connected browser is told the teacher stopped the server, then the process exits and releases the save lease.
- **Host page → Stop for today** (2026-09-28, docs/HOST_PAGE.md §2.8). While a class is under way this is the stop the Host
  page offers in place of Stop Server: the same two clicks, checkpointed pause and exit, and every page is told the class was
  stopped for today and goes on from there next class. The next launch opens the class paused; **Resume** carries on.
- **Stop.vbs.** For when the Host window is already closed. It authenticates with the private Host key from the class data folder, asks the server to stop, and waits for the process to exit. **It never terminates a process**; if the server does not exit it says so and tells you not to force it, because a forced stop is what leaves a stale lock.

**Host page → Classes → Start a new class** (since 2026-09-28; until then the **New Class** button, which archived the class where nothing could open it again) makes another class without touching the server process. It asks for a name ("Period 4") and a number of families (5 to 30), refuses while the class is `running` ("Pause this class first"), archives the current save to `<class data folder>\archive\` as before, **keeps the class in `<class data folder>\classes\<session>.json`**, issues a new session ID and class code, builds a new world from a new seed, and returns to the lobby. **Open** beside any class in the list puts that class back — the same code, students, credentials and family keys, paused where it was left — and keeps the one it replaces the same way. The teacher's own Host credential is rotated in place, so the Host page keeps working without reopening the launcher. The other class's students' streams are closed; their pages go to the join screen and keep listening, and carry on by themselves when their class is opened again (public/reconnect.js). `classroom.json` is always the class that is open, so the launcher, `appinfo.mjs` and `launch.ps1`'s session check read what they always read, and **the launcher did not change**.

**Class size** (since 2026-09-28): a new class has **30 families** (`PLAYERS` still overrides it for development; Play Solo keeps 15). The Host page's lobby has **Families in this class**, 5 to 30; changing it deals the families again with the same seed, and a student who has joined keeps their place and rolls their family again. After Start the size is fixed, and a student joining late is given a family nobody plays, or the one the teacher chose under **Late students**.

**Several class days** (since 2026-09-28, owner: *"Plan for several class days"*): since 2026-12-30 the Host page asks before Start **How many class days do you have?** (2 to 8, counting 40 minutes of play a day and 15 minutes of lobby on the first) and sets the pace from the answer; once the class has begun it says which period it is in, how far through and the days left, and the number can be changed (`server/class-days.mjs`, from whole classes measured at five speeds). The pace is saved as a name when a button set it and as milliseconds a tick when the days did. The pace the teacher chose is saved with the class (`pace` in the save, since 2026-09-29), so the next launch, or **Open** in Classes, brings the class back at that pace; a class saved before then opens at Study, the launcher's pace.

**An unclean stop** (a laptop shut or restarted with the class up, End Task) no longer blocks the next start: a lock whose process has certainly gone is taken over and the save backed up into `archive` first ([RECOVERY.md](RECOVERY.md#recovering-a-stale-lock-after-an-abnormal-stop)). `docs\RECOVERY.md` ships in the installed copy, since the launcher's message for a class that still will not start names it.

Not yet built: a settings screen, choosing a seed from the Host page, deleting a kept class from the UI, and a tray or status window while the server runs hidden.

## Preflight diagnostic

`scripts/preflight.ps1` records what this computer reports — Windows and PowerShell versions, execution policy per scope, the `.vbs` association, bundled-runtime version and checksum verification, the resolved class data folder, ranked join candidates, firewall profile state, and whether a local listener answers. It writes `docs/evidence/preflight-<timestamp>.json`.

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File scripts/preflight.ps1 -Tester 'name' -Network 'which network'
```

It is **read-only**: it creates, changes and removes nothing — no firewall rule, no policy, no registry value. Reading the firewall *rule* list needs an elevated session; without elevation the report says so instead of guessing. Most importantly, **preflight cannot prove that another device can reach this server.** A local `/health` response identifies the listener on this machine and nothing more. Only the physical-device procedure below can close that gap.

## Join-address discovery and networking

Enumerate interfaces through Node's `os.networkInterfaces()`, filter loopback and non-routable candidates, and rank physical Ethernet/Wi-Fi ahead of VPN and virtual adapters. Show a primary candidate plus readable alternatives when the machine has multiple networks. Interface enumeration identifies candidates; it cannot establish that another device can reach them. This uses the documented [Node network-interface API](https://nodejs.org/api/os.html#osnetworkinterfaces).

Observed during foundation work on 2026-09-08: the development computer had an Ethernet candidate `192.168.4.38`, a NordLynx VPN candidate `10.5.0.2`, and Hyper-V/WSL adapters. These are observations of one computer, not stable deployment settings. Taking the first non-loopback address would select the wrong network on some hosts.

Bind the student server to an appropriate LAN interface, or intentionally to all interfaces with the trusted-network limitations below. Detect and display the actual listening port; an occupied-port failure should be explicit. Node exposes the bound address through `server.address()` and allows an explicit listening host. See the [Node server listening API](https://nodejs.org/api/net.html#serverlisten).

The Host's page shows the first candidate large, with the class code and a QR code of it made in the page (no network service), and names the next two under it (2026-09-29, [HOST_PAGE.md](HOST_PAGE.md) §2.13). It is the same best guess as the launcher's: which network the students can reach is still the teacher's to know. Since 2026-10-03 the teacher can say so: *Students cannot connect?* on the card lists this computer's addresses, and the chosen one becomes the card's address, QR code and join words, and the launcher's join address ([HOST_PAGE.md](HOST_PAGE.md) §2.17).

Keep the join address stable for a running class. These credentials are cookies scoped to host/path, not to port. Changing hostname/IP or browser profile can make a browser appear to have no saved credential; merely changing the port does not isolate cookies. Cookie names include the persistent session ID so distinct classes on one host do not overwrite one another. Refresh/reconnect acceptance uses the same origin and browser profile. That is why a **family key** exists: eight derived symbols shown to each household, typed at the join screen on any device, working after Start, with a Host-side lookup for a student who has lost theirs. It is the deliberate recovery flow this note used to ask for, and it covers cleared storage, a different browser profile and a replacement device. It does **not** survive **New Class**, and it is not account-based identity across classes. The procedure is in [RECOVERY.md](RECOVERY.md).

SSE is appropriate for low-frequency authoritative snapshots and keeps the first transport small. HTTP/1 SSE connections share the browser's small per-origin connection limit. Five student tabs plus the Host in one profile can consume all six connections and stall other requests. The server itself lets one family (or the Host) hold three streams; a fourth closes the oldest, which says it is open elsewhere and waits for **Play here** (since 2026-09-29). A device that sleeps with its stream open stops answering the server's 10-second `ping` and is closed 30 seconds later, so its family can be taken up on another device ([HOST_PAGE.md](HOST_PAGE.md) §2.7). Use isolated browser contexts/profiles for development multi-client tests; normal classroom devices each have their own pool. Test 30 physical clients before claiming the upper supported range. If future product requirements need many live tabs in one profile, use a shared stream or reconsider transport. The limit is documented by [MDN's SSE guide](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events).

## The join-words page, playtexas.github.io — 2026-10-03 (not released)

Owner-decided ([HOST_PAGE.md](HOST_PAGE.md) §2.17, "Fewest words, no server", then "3 words"). Students type three words at
**playtexas.github.io**; the page works out the teacher's laptop's private address from them (sim/join-words.mjs, the game's own
module) and navigates there, where the class code is asked for. There is no server and nothing to register: any number of teachers
at any number of schools use the same page, because each class's words come from its own laptop's address. The page is free
(GitHub Pages) and is the only thing of the game on the Internet; it carries no class, no student and no code, and fetches nothing.

**Its source** is `site/playtexas/` in this repository, complete and self-contained:

| File | What it is | Who changes it |
| --- | --- | --- |
| `index.html` | the markup, plain and semantic; the hooks are listed in a comment at its top | keep every id |
| `style.css`, `assets/` | **all of the look** — Astra's (2026-10-03: the game's painted creation landscape, a parchment panel) | Astra; her visuals win |
| `page.js` | the logic: reads the words, says what is wrong, goes to the class. No styling, no art | Claude |
| `join-words.js` | a byte-for-byte copy of `sim/join-words.mjs`; `tests/join-words.test.mjs` fails if they differ | never edited here: `node scripts/playtexas-site.mjs --sync` |
| `.nojekyll` | GitHub Pages serves the files as they are | — |
| `README.md` | Astra's hand-off note; not published | Astra |

**The hooks** `page.js` uses, which a new look must keep (and may style): `#join` (the form), `#words` (the word box), `#go` (the
button), `#suggest` (offered words, buttons added by `page.js`), `#read` (the words read, `<li data-place="1">`, class `unknown`
when not a word), `#say` (the error or status line, class `is-error` or `is-ok`), `#going` (the destination message; `hidden`
removed while going) with `#going-to` and `#going-link`, `#help` (the *Didn't work?* `<details>`, opened when a student comes back),
`#help-address`, `#help-tell`, and `body[data-state]` = `typing`, `going` or `came-back`. **Merging a new look:** take Astra's
`index.html` (keeping those ids and the `<script type="module" src="page.js">`), `style.css` and `assets/`; keep this branch's
`page.js` and `join-words.js`; run `node --test tests/join-words.test.mjs` (it checks the hooks, the split, the copy and that the
page asks for nothing from anywhere else) and `npm run test:join-words`.

**Publishing** (the owner approves; the coordinator runs it after merging — never run by a builder on a branch):

1. Once: the `playtexas` organization on GitHub (done by the owner, 2026-10-03), and in it a **public** repository named exactly
   `playtexas.github.io` (`gh repo create playtexas/playtexas.github.io --public`, or on github.com). For an organization site of
   that name, GitHub Pages serves the default branch's root by itself; if it does not, Settings → Pages → *Deploy from a branch*,
   `main`, `/ (root)`.
2. `git clone https://github.com/playtexas/playtexas.github.io.git <folder outside this repository>`
3. `node scripts/playtexas-site.mjs <that folder>` — syncs the module and copies the site's files (with `assets/`, without
   `README.md`), touching nothing else in the clone. Look at it there (`npx http-server <folder>` or any static server).
4. `node scripts/playtexas-site.mjs --publish <that folder>` — the same copy, then `git add`, `git commit -m "Join page from
   texas-civilization <revision>"` and `git push` in that clone. https://playtexas.github.io/ serves it within a minute or two.
5. Check: open https://playtexas.github.io/, type the words from a running Host page on the same network, and arrive at the class.

**Keep the page and the games agreeing.** Every copy of the game in every classroom makes words with the module it shipped with,
and the page decodes with the module it was last published with. The list, the forms and the check are frozen (their hash and known
words are pinned in `tests/join-words.test.mjs`). Republishing the page with a changed `page.js` or a new look is always safe; a
changed `join-words.js` scheme never is without a version the page can tell apart. **The three-word scheme of 2026-10-03
(owner: "3 words")** replaced the two-or-three-word one of the same day before any game with it was released, so there is no old
scheme to keep: publish the page from this tree, and if the earlier page was ever published, publishing this one replaces it.

**What it cannot do:** reach a laptop that the network stops students reaching. It finds the address; the network decides whether
the address answers. It never sends a browser anywhere but a private classroom address. Not yet seen on a managed Chromebook:
whether a district policy blocks the navigation from an https page to an http private address.

## Trusted-LAN boundary

This prototype is intended for a trusted local network. HTTP traffic and bearer credentials are not encrypted in transit. Household projections must still be filtered on the server: hiding private truth in CSS or in a renderer does not protect fog of war. Host controls and developer inspection must never become available merely because a student guesses a route or edits client code.

The three ways back into a class (a family key, the away list, the claim) count wrong tries per browser, by a `tr_door` cookie, with a backstop per address that a right answer never clears (100 in 30 s): a school's shared address no longer lets one student's five wrong codes shut out the room (2026-09-29, [HOST_PAGE.md](HOST_PAGE.md) §2.13). 

Do not expose the prototype directly to the public Internet. Before any hosted fallback, require HTTPS, appropriate session authorization and isolation, origin validation, request limits, and reviewed handling of stored session data. Fictional household names are sufficient; a deployment should not require student personal information.

School IT may need to approve a narrowly scoped inbound application/port rule on the correct network profile. No firewall, VPN, router, or district-policy changes were made by this documentation task. Microsoft documents application, port, scope, and profile restrictions in [Windows Firewall configuration](https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/configure). A local successful URL fetch does not prove an inbound firewall rule permits remote student computers.

## Pre-classroom acceptance checklist

Run this on the actual teacher computer, actual student device types, and classroom network. Record date, tester, app revision, runtime/browser versions, network, displayed join origin, and observed outcome. Use fictional household names in evidence.

- [ ] Launch using only the intended application entry point as a standard teacher user; Host opens without terminal commands, address discovery, or configuration edits.
- [ ] At least five independent physical student devices join the same session. Then repeat at the intended class size; verify 30 before claiming the upper supported range.
- [ ] Each receives its own household and the correct restricted state. At least 100 sequential authoritative state updates arrive in order; record the first and last revisions and missing/duplicate counts.
- [ ] Refresh one student page. Its session and household identity remain the same and the world contains no duplicate people or property.
- [ ] Disconnect a student device from the network, allow the server to notice the loss, reconnect, and verify the same identity and current state.
- [ ] Confirm the Host reads that dropped device as **away** rather than simply subtracting it, and that it returns to **here** on reconnection. Lock a phone's screen and watch the same thing happen.
- [ ] Recover a household on a **second physical device** using its family key, mid-class, and verify it arrives with the same people, stores and story. Then verify the first device is signed out.
- [ ] Recover a household whose key has also been lost, using **Recover a student** on the Host, and confirm no other family's key was displayed.
- [ ] Have two students standing in the same place trade seed for food, and confirm neither can see the other's stores.
- [ ] Pause from the Host and verify the authoritative tick is unchanged across an interval exceeding several normal ticks. Resume and verify monotonic progression. Repeat during the slice.
- [ ] Save, stop, and restart the application. Rejoin on the same origin and verify identities, world locations, seed, knowledge, and remembered consequences persist.
- [ ] Run for the intended 45-minute lesson duration with the projected Host and real student browsers; test screen lock, background tabs, and normal Wi-Fi interruptions. Record maximum reconnect time and any stalled clients.
- [ ] Inspect the student network payloads as well as the UI. Confirm unauthorized household truth, Host credentials, and private debug data are absent.
- [ ] Confirm internet loss does not prevent local assets, ongoing simulation, reconnection, or save/reload on the reachable LAN.
- [ ] District test status is explicitly **PASS**, **FAIL**, or **NOT YET TESTED**, with evidence and remaining limitations. A class must not rely on a NOT YET TESTED path.

Use separate browser-context evidence as an automated regression aid, and retain the physical-device checklist as an operational acceptance test. A healthy `/health` response, a ping, or a screenshot alone is not synchronization evidence.

## Independent-device procedure

Run this whenever a second physical device is available. It takes a few minutes and is the only way to move the first outstanding gate off **NOT YET TESTED**.

1. On the teacher computer, run the preflight and note the **preferred** join URL. Ignore VPN and virtual-adapter candidates unless the class is genuinely on that network.
   ```powershell
   powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File scripts/preflight.ps1 -Tester 'name' -Network 'which network'
   ```
2. Start the class with `Launch.vbs`, or `npm.cmd start` for a visible terminal. Read the class code from the Host page.
3. On the second device, joined to the same network, open the preferred join URL and join with any display name and that code.
4. If Windows offers a firewall prompt for `node.exe`, allow it on the **Private** profile. If no prompt appears and the page does not load, an inbound rule is probably missing; record that rather than disabling the firewall.
5. Bring the class to at least five households, press **Start**, and leave the second device connected for at least 100 ticks (about 100 seconds at the launched one-second interval).
6. On the second device, confirm: its own household appears; refresh restores the same household; turning its Wi-Fi off and on returns it to the same household and current world; Pause on the Host freezes its clock and Resume restarts it.
7. Record the result below, then copy it into [GATES.md](GATES.md).

### Evidence template

| Field | Value |
| --- | --- |
| Date and tester | |
| Network described | |
| Teacher computer, OS, runtime version | |
| Student device, OS, browser version | |
| Join URL used | |
| Firewall prompt seen / rule required | |
| Households joined, of which physically independent | |
| First and last revision received by the remote device; missing or duplicate ticks | |
| Refresh, reconnect, Pause/Resume results | |
| Verdict | **PASS / FAIL / NOT YET TESTED** |
| Observed restriction if FAIL | |

Two things this procedure does not establish, however well it goes: one independent device is not the supported thirty, and any home or office LAN is not district Wi-Fi with managed student devices. Both remain separate records.

## If the actual network blocks hosting

Record the observed restriction first: client isolation, student/teacher VLAN separation, inbound firewall policy, blocked ports, proxy buffering of streams, application execution policy, or an incorrect advertised interface. Test the actual browser-to-server path; do not infer a cause from a generic connection failure.

Choose the smallest school-approved alternative that preserves browser access: an IT-approved wired host reachable from student Wi-Fi; a dedicated approved classroom network; or an approved HTTPS server reachable by all clients. Keep the same authoritative world and per-household projections. Do not require students to install a native game or weaken information isolation to get through a network gate. Do not bypass district controls.

## Available development tooling

Local inspection on 2026-09-08 found Node `v24.18.1`, npm `11.16.0`, Chrome `152.0.7977.76`, and Edge `152.0.4191.66`. These observations are not minimum-supported-version promises. Browser automation is available through the local Codex-bundled Playwright package; regression setup must also describe how to install its own declared development dependency on a fresh machine. The game runtime should remain independent of that machine-specific tooling location.
