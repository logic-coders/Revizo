import { CoreCSTopic } from "@/types/core-cs";

export const LINUX_PART2_TOPICS: CoreCSTopic[] = [
  // =========================================================================
  // MODULE 3 · Services, Logs, Networking & Storage
  // =========================================================================

  // -------------------------------------------------------------------------
  // Topic 10: Services and Systemd
  // -------------------------------------------------------------------------
  {
    id: "lnx-systemd",
    title: "10. Services and Systemd",
    moduleId: "lnx-mod-ops",
    moduleTitle: "Module 3 · Services, Logs, Networking & Storage",
    summary:
      "Managing Linux services and boot orchestration with systemd: writing unit files ([Unit], [Service], [Install]), systemctl lifecycle commands, daemon-reload, targets vs legacy SysV runlevels, and live service logs with journalctl.",
    concepts: [
      {
        id: "lnx-systemd-units",
        title: "Systemd Unit Files ([Unit]/[Service]/[Install]) & systemctl Lifecycle",
        difficulty: "Intermediate",
        estimatedReadMins: 9,
        subtopic: "Service Management & Unit Configuration",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux Admin", "Systemd", "Supporting"],
        definition:
          "systemd is the default init system (PID 1) and service manager on modern Linux distributions (RHEL/CentOS/Rocky, Ubuntu, Debian, Fedora, SUSE). It manages resources as declarative unit files—most commonly `.service` units—using three sections: `[Unit]` (metadata and ordering/dependencies), `[Service]` (how to execute and supervise the process), and `[Install]` (how the unit integrates with boot targets when enabled).",
        whyItExists:
          "Legacy SysVinit shell scripts in `/etc/init.d/` started services sequentially, lacked reliable PID tracking, could not automatically restart crashed daemons, and varied wildly across distros. systemd replaces imperative scripts with declarative unit files enabling parallel boot, cgroup-based process tracking (so child processes cannot escape), socket activation, automatic restarts, and resource limits.",
        howItWorks:
          "1. Unit File Precedence (highest to lowest):\n   • `/etc/systemd/system/` — local administrator overrides and custom units (ALWAYS place custom edits or drop-ins here).\n   • `/run/systemd/system/` — runtime-generated transient units.\n   • `/usr/lib/systemd/system/` (or `/lib/systemd/system/`) — package-vendor defaults (do NOT edit directly; `apt`/`dnf` upgrades overwrite them).\n2. Core Sections of a `.service` Unit:\n   • `[Unit]`: `Description=`, `Documentation=`, `After=`/`Before=` (ordering ONLY—does not start the other unit!), `Requires=` (hard dependency; if dependency fails/stops, this unit stops too), `Wants=` (soft dependency; recommended standard), `ConditionPathExists=`.\n   • `[Service]`: `Type=` (`simple` default: ExecStart is main PID; `exec`: waits for execve success; `forking`: daemon forks and parent exits, pair with `PIDFile=`; `oneshot`: runs and exits, use `RemainAfterExit=yes` if treated as active; `notify`: sends readiness via `sd_notify`), `User=`/`Group=`, `WorkingDirectory=`, `Environment=`/`EnvironmentFile=`, `ExecStart=` (requires absolute executable path!), `ExecStartPre=`, `ExecReload=/bin/kill -HUP $MAINPID`, `ExecStop=`, `Restart=` (`no`, `on-failure`, `always`, `on-abnormal`), `RestartSec=5s`, `TimeoutStartSec=`.\n   • `[Install]`: `WantedBy=multi-user.target` or `RequiredBy=`, `Alias=`. Read ONLY by `systemctl enable`/`disable`, which creates/removes symlinks in `/etc/systemd/system/<target>.wants/`.\n3. Common `systemctl` Lifecycle Actions:\n   • `start` / `stop` — runtime only; does NOT persist across reboot.\n   • `restart` — stops then starts (new PID, brief downtime).\n   • `reload` — sends `ExecReload` (usually SIGHUP) to re-read config without dropping active connections (fails if `ExecReload` is undefined).\n   • `reload-or-restart` — reloads if supported, otherwise restarts.\n   • `enable` / `disable` — manages boot-time symlinks; does NOT start/stop immediately unless `--now` is passed (`systemctl enable --now app`).\n   • `mask` / `unmask` — symlinks the unit to `/dev/null`, preventing even manual or dependency-triggered starts.\n   • `status` — shows `Loaded`, `Active` (`active (running)`, `active (exited)`, `inactive (dead)`, `failed`, `activating (auto-restart)`), `Main PID`, `Memory`, `CGroup` tree, and recent journal lines.\n   • `daemon-reload` — mandatory after creating or modifying unit files so PID 1 re-parses units from disk; without it, `systemctl start/restart` runs the stale cached definition.\n4. Drop-In Overrides: Instead of copying an entire vendor unit, run `systemctl edit nginx.service` to create `/etc/systemd/system/nginx.service.d/override.conf`. To clear a multi-value directive like `ExecStart=` before replacing it, put a blank `ExecStart=` line first.",
        keyDetails: [
          "`After=` controls boot ORDER only; it never starts a dependency by itself. Pair `After=network-online.target` with `Wants=network-online.target` to actually pull it in.",
          "`systemctl enable` does NOT start a service now, and `systemctl start` does NOT enable it at boot; use `enable --now` or `disable --now` to do both atomically.",
          "Whenever you create or edit a unit file on disk, run `sudo systemctl daemon-reload` before `start`/`restart`, or systemd warns that the unit changed on disk and uses the old cached version.",
          "In a `[Service]` section, `ExecStart=` must use an absolute binary path (e.g., `/usr/bin/python3`) and cannot directly use shell pipes (`|`), redirects (`>`), or globs unless wrapped in `/bin/sh -c '...'`.",
          "Overriding `ExecStart=` in a drop-in file requires an empty `ExecStart=` line first to reset the vendor directive; otherwise systemd rejects the unit with 'Service has more than one ExecStart= setting'.",
          "`systemctl mask` symlinks the unit to `/dev/null`—stronger than `disable`, because neither boot targets nor manual `systemctl start` can launch a masked service.",
          "Never edit vendor files under `/usr/lib/systemd/system/`; package upgrades silently overwrite them. Use `/etc/systemd/system/` or `systemctl edit` drop-ins.",
          "Notice `Restart=always` restarts even after a clean exit code 0 if killed abnormally or stopped by the process itself (though NOT on explicit `systemctl stop`). Prefer `Restart=on-failure` for most apps."
        ],
        workedExample: {
          title: "Deploying and Debugging a Custom Python API Service with a Drop-In Override",
          scenario:
            "You deploy `/opt/ledger/api.py` and create `/etc/systemd/system/ledger-api.service` running as non-root user `ledger`. After adding `Environment=PORT=9000`, you run `systemctl restart ledger-api`, yet the app still listens on port 8000.",
          expectedOutcome:
            "Because `daemon-reload` was skipped, PID 1 kept executing the cached unit without `PORT=9000`. Running `sudo systemctl daemon-reload && sudo systemctl restart ledger-api` loads the updated definition. Using `systemctl edit ledger-api` for future overrides automatically triggers `daemon-reload` upon save."
        },
        visual: {
          title: "Systemd Unit Structure, Precedence & Enable/Start Separation",
          caption: "Disk unit files require `daemon-reload` to enter PID 1's memory; `enable` wires boot symlinks while `start` launches the cgroup process.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "disk",
                title: "Unit File on Disk",
                subtitle: "/etc/systemd/system/",
                items: ["[Unit] After= / Wants=", "[Service] ExecStart= / Restart=", "[Install] WantedBy="],
                tone: "neutral"
              },
              {
                id: "pid1",
                title: "systemd (PID 1)",
                subtitle: "daemon-reload parses unit",
                items: ["Overrides /usr/lib/systemd/", "Merges .d/override.conf", "Tracks dependencies"],
                tone: "accent"
              },
              {
                id: "wants",
                title: "Boot Target Symlink",
                subtitle: "systemctl enable / disable",
                items: ["multi-user.target.wants/", "No process started yet", "Persists across reboot"],
                tone: "warn"
              },
              {
                id: "cgroup",
                title: "Runtime CGroup",
                subtitle: "systemctl start / stop",
                items: ["Active: active (running)", "Supervises child PIDs", "Logs -> journald"],
                tone: "success"
              }
            ],
            links: [
              { from: "disk", to: "pid1", label: "daemon-reload" },
              { from: "pid1", to: "wants", label: "enable (creates symlink)" },
              { from: "pid1", to: "cgroup", label: "start (execs process)" }
            ]
          },
          components: [
            { label: "Unit File on Disk", desc: "INI-style declarative file with [Unit], [Service], and [Install] sections; /etc overrides /usr/lib." },
            { label: "systemd (PID 1)", desc: "In-memory manager holding parsed unit graphs; must run daemon-reload after manual edits." },
            { label: "Boot Target Symlink", desc: "Symbolic link under <target>.wants/ toggled by enable/disable; governs boot-time startup only." },
            { label: "Runtime CGroup", desc: "Linux control group tracking the main PID and all forked children for clean stops and accounting." }
          ],
          walkthroughSteps: [
            "Author `/etc/systemd/system/ledger-api.service` with `[Unit]`, `[Service]`, and `[Install]` sections.",
            "Run `sudo systemctl daemon-reload` so PID 1 reads the file and checks syntax into its in-memory dependency graph.",
            "Run `sudo systemctl enable ledger-api` to create a symlink in `multi-user.target.wants/` for automatic boot startup.",
            "Run `sudo systemctl start ledger-api` (or combine steps 3–4 with `enable --now`) to launch the daemon inside its own cgroup."
          ]
        },
        comparisonTable: {
          title: "Key systemctl Commands: Runtime vs Boot Persistence vs Config Refresh",
          headers: ["Command", "Immediate Runtime Effect?", "Persists Across Reboot?", "Key Trap / Note"],
          rows: [
            ["`systemctl start svc`", "Yes (starts now)", "No", "Won't come back after reboot unless enabled"],
            ["`systemctl enable svc`", "No", "Yes (adds symlink)", "Needs `--now` flag to also start immediately"],
            ["`systemctl reload svc`", "Reloads config (no PID change)", "No", "Fails if `ExecReload=` is absent in unit file"],
            ["`systemctl restart svc`", "Stop + Start (new PID)", "No", "Brief connection drop; kills active workers"],
            ["`systemctl mask svc`", "No (use `--now` to stop too)", "Yes (links to `/dev/null`)", "Blocks manual `start` and dependency activation"],
            ["`systemctl daemon-reload`", "Re-parses unit files only", "N/A", "Does NOT restart already running services"]
          ]
        },
        examples: [
          {
            title: "Production Custom Service Unit File (`/etc/systemd/system/ledger-api.service`)",
            description: "Hardened non-root service unit with ordering, soft dependency, restart policy, and clean stop/reload behavior.",
            language: "bash",
            code: `# /etc/systemd/system/ledger-api.service
[Unit]
Description=SEBI Ledger REST API
Documentation=https://internal.example.local/docs/ledger-api
After=network-online.target postgresql.service
Wants=network-online.target

[Service]
Type=simple
User=ledger
Group=ledger
WorkingDirectory=/opt/ledger
EnvironmentFile=/etc/ledger/api.env
ExecStart=/opt/ledger/venv/bin/gunicorn --workers 4 --bind 127.0.0.1:9000 app:app
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure
RestartSec=5s
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target`,
            output: `$ sudo systemd-analyze verify /etc/systemd/system/ledger-api.service
(no output = zero syntax or dependency errors)

$ sudo systemctl daemon-reload
$ sudo systemctl enable --now ledger-api.service
Created symlink /etc/systemd/system/multi-user.target.wants/ledger-api.service -> /etc/systemd/system/ledger-api.service.`
          },
          {
            title: "Inspecting Status, Reload vs Restart, and Masking",
            description: "Checking unit health, seeing the cgroup tree, verifying warning about stale unit files, and masking a conflicting daemon.",
            language: "bash",
            code: `systemctl status ledger-api.service
systemctl is-enabled ledger-api.service
systemctl reload ledger-api.service
sudo systemctl mask sendmail.service`,
            output: `● ledger-api.service - SEBI Ledger REST API
     Loaded: loaded (/etc/systemd/system/ledger-api.service; enabled; preset: enabled)
     Active: active (running) since Tue 2026-12-22 09:14:02 IST; 2h 11min ago
   Main PID: 4128 (gunicorn)
      Tasks: 5 (limit: 4612)
     Memory: 142.8M
        CPU: 18.431s
     CGroup: /system.slice/ledger-api.service
             ├─4128 /opt/ledger/venv/bin/python3 /opt/ledger/venv/bin/gunicorn --workers 4 ...
             └─4131 /opt/ledger/venv/bin/python3 /opt/ledger/venv/bin/gunicorn --workers 4 ...

enabled
Created symlink /etc/systemd/system/sendmail.service -> /dev/null.`
          }
        ],
        prosCons: {
          advantages: [
            "Declarative, uniform unit format across major Linux distributions.",
            "Cgroup tracking guarantees stopping a service terminates all spawned worker processes cleanly.",
            "Built-in restart policies, dependency ordering, resource limits (`MemoryMax=`), and security sandboxing (`PrivateTmp=`, `NoNewPrivileges=`)."
          ],
          disadvantages: [
            "Steeper learning curve than simple init scripts; confusing distinction between `After=` and `Wants=`/`Requires=`.",
            "Forgetting `daemon-reload` or editing `/usr/lib/systemd/system/` directly leads to silent configuration bugs or overwritten changes.",
            "Centralized monolith design draws criticism from minimal/embedded distributions favoring OpenRC or runit."
          ],
          useCases: [
            "Running long-lived backend APIs, databases (PostgreSQL, Redis), reverse proxies (Nginx), and observability agents.",
            "Enforcing automatic crash recovery and boot-order guarantees on production servers.",
            "Applying drop-in overrides (`systemctl edit`) to tweak package-managed services without breaking updates."
          ]
        },
        examPoints: [
          "Three classic unit sections: `[Unit]` (metadata & dependencies), `[Service]` (execution & restart), `[Install]` (boot enablement target).",
          "`After=` is ordering only; `Wants=` (soft) and `Requires=` (hard) declare actual activation dependencies.",
          "Unit precedence: `/etc/systemd/system/` > `/run/systemd/system/` > `/usr/lib/systemd/system/`.",
          "`enable` creates symlinks under `<target>.wants/` without starting the service; `start` launches it without persisting across reboots.",
          "`daemon-reload` is mandatory after editing unit files on disk; `mask` links to `/dev/null` to block even manual starts.",
          "In a drop-in override, clear an existing `ExecStart=` with a blank `ExecStart=` line before setting a new one."
        ],
        quickRevision: [
          {
            id: "lnx-q-systemd-1",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An engineer modifies `/etc/systemd/system/payments.service` to add `Environment=LOG_LEVEL=debug` and runs `sudo systemctl restart payments`. However, the service still logs at `INFO` level. What was most likely omitted?",
            options: [
              "`sudo systemctl daemon-reload` before restarting the service",
              "`sudo systemctl enable payments` to activate environment variables",
              "`sudo systemctl mask payments` followed by `unmask`",
              "Moving the file from `/etc/systemd/system/` to `/usr/lib/systemd/system/`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. systemd caches parsed unit files in memory; PID 1 continues using the old definition until `systemctl daemon-reload` re-reads unit files from disk.",
              "Incorrect. `enable` only creates/removes symlinks for boot-time activation under `[Install]` and does not refresh unit definitions in memory.",
              "Incorrect. Masking links a unit to `/dev/null` to block starts; it is unrelated to re-reading edited unit configurations.",
              "Incorrect. `/etc/systemd/system/` is the right location for custom units and overrides and actually takes higher precedence than `/usr/lib/systemd/system/`."
            ],
            answer: "`sudo systemctl daemon-reload` before restarting the service",
            explanation:
              "Editing a unit file on disk does NOT notify PID 1 automatically. Running `systemctl daemon-reload` forces systemd to re-parse unit configurations; only then does `systemctl restart` launch the process with the updated `Environment=` line."
          },
          {
            id: "lnx-q-systemd-2",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A custom unit `app.service` contains `After=redis.service` in `[Unit]`, with no `Wants=` or `Requires=` line, and `redis.service` is stopped and disabled. What happens when you run `sudo systemctl start app.service`?",
            options: [
              "systemd automatically starts `redis.service` first, then starts `app.service`",
              "systemd starts `app.service` immediately without starting `redis.service`",
              "systemd aborts with a dependency failure because Redis is stopped",
              "systemd waits indefinitely until another admin starts `redis.service`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Automatic activation requires `Wants=` or `Requires=`, not merely `After=`.",
              "Correct. `After=` strictly specifies ordering IF both units happen to be queued in the same transaction; it never pulls in or requires `redis.service` by itself.",
              "Incorrect. That behavior only occurs with `Requires=` or `BindsTo=` when the required dependency fails to start.",
              "Incorrect. Ordering waits only while the other unit is actively in the startup job queue; since Redis is not queued, `app.service` starts immediately."
            ],
            answer: "systemd starts `app.service` immediately without starting `redis.service`",
            explanation:
              "One of the most frequent systemd mistakes is confusing ordering (`After=`/`Before=`) with activation dependencies (`Wants=`/`Requires=`). Always pair them (e.g., `After=redis.service` + `Wants=redis.service`)."
          },
          {
            id: "lnx-q-systemd-3",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "What is the critical operational difference between `systemctl disable cups.service` and `systemctl mask cups.service`?",
            options: [
              "`disable` deletes the binary on disk, whereas `mask` only comments out the unit file",
              "`disable` removes boot-time symlinks but still allows manual or dependency starts, whereas `mask` symlinks the unit to `/dev/null` blocking all starts",
              "`disable` stops the running process immediately, whereas `mask` waits until reboot",
              "`mask` only hides the unit from `systemctl status`, while `disable` blocks execution"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Neither `disable` nor `mask` deletes binaries or edits the vendor unit file contents.",
              "Correct. Disabled units remain startable manually or via another unit's `Wants=`; masked units point to `/dev/null`, so systemd refuses to launch them even manually until `unmask` is run.",
              "Incorrect. Neither command stops an already running service unless `--now` is explicitly passed.",
              "Incorrect. Masking actively prevents the unit from starting—it is not merely a display filter."
            ],
            answer: "`disable` removes boot-time symlinks but still allows manual or dependency starts, whereas `mask` symlinks the unit to `/dev/null` blocking all starts",
            explanation:
              "Use `disable` when you simply do not want a service launching at boot. Use `mask` when a service conflicts with another component or poses a security risk and must never be activated accidentally."
          },
          {
            id: "lnx-q-systemd-4",
            type: "Output-Based",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An admin runs `sudo systemctl edit nginx` to change the command-line flags and adds only the snippet below. When running `systemctl restart nginx`, what happens?",
            codeSnippet: {
              language: "bash",
              code: `[Service]
ExecStart=/usr/sbin/nginx -g 'daemon off;' -c /etc/nginx/custom.conf`
            },
            options: [
              "Nginx cleanly starts with `/etc/nginx/custom.conf`",
              "systemd refuses to load the unit because `ExecStart=` appears more than once without an empty reset line first",
              "Both `nginx` instances start in parallel on port 80",
              "systemd silently ignores the drop-in file because `/usr/lib/systemd/system/nginx.service` wins"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. For `Type=simple` or `Type=forking` services, overriding `ExecStart=` without first clearing it causes a unit verification error.",
              "Correct. Drop-in files append to list-like directives such as `ExecStart=`. You must write an empty `ExecStart=` line right before the new `ExecStart=...` line to clear the vendor value.",
              "Incorrect. systemd forbids multiple `ExecStart=` lines unless `Type=oneshot` is used, and even then they execute sequentially, not in parallel.",
              "Incorrect. Drop-ins in `/etc/systemd/system/nginx.service.d/` override `/usr/lib/systemd/system/nginx.service`—precedence is not the problem."
            ],
            answer: "systemd refuses to load the unit because `ExecStart=` appears more than once without an empty reset line first",
            explanation:
              "In a systemd drop-in override, resetting `ExecStart=` requires:\n`[Service]`\n`ExecStart=`\n`ExecStart=/usr/sbin/nginx -g 'daemon off;' -c /etc/nginx/custom.conf`"
          },
          {
            id: "lnx-q-systemd-5",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A freshly added unit file has `WantedBy=multi-user.target` inside `[Install]`. You run `sudo systemctl start report-worker.service` and confirm it works, then reboot the server. After reboot, `systemctl status report-worker` shows `inactive (dead)`. Why?",
            options: [
              "`Type=simple` services cannot start at boot without `Type=forking`",
              "You ran `start` instead of `enable`, so no symlink was created in `multi-user.target.wants/`",
              "`[Install]` only works if the target is `graphical.target`",
              "Custom units in `/etc/systemd/system/` are deleted on every reboot"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `Type=simple` is the recommended default for foreground services starting at boot.",
              "Correct. `systemctl start` activates the unit only for the current boot session. `systemctl enable` (or `enable --now`) reads `[Install]` and creates the symlink needed at boot.",
              "Incorrect. Servers typically boot to `multi-user.target`; `graphical.target` is for GUI desktops.",
              "Incorrect. `/etc/systemd/system/` is persistent storage; only `/run/systemd/system/` is volatile across reboots."
            ],
            answer: "You ran `start` instead of `enable`, so no symlink was created in `multi-user.target.wants/`",
            explanation:
              "systemd strictly decouples runtime state (`start`/`stop`) from boot persistence (`enable`/`disable`). Always verify both with `systemctl is-active` and `systemctl is-enabled`."
          }
        ]
      },
      {
        id: "lnx-systemd-targets-journal",
        title: "Systemd Targets vs SysV Runlevels & journalctl Basics",
        difficulty: "Beginner",
        estimatedReadMins: 7,
        subtopic: "Boot Targets & Structured Logging",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux Admin", "Systemd", "Supporting"],
        definition:
          "A systemd **target** (`.target` unit) is a synchronization point that groups related services and replaces traditional numeric SysV **runlevels** (0–6). `journalctl` is the query CLI for `systemd-journald`, which captures structured, indexed logs from the kernel, early boot, stdout/stderr of systemd services, and syslog into a centralized binary journal.",
        whyItExists:
          "Numeric runlevels (like runlevel 3 vs 5) were rigid, mutually exclusive integers that could not express flexible boot dependencies. Targets let administrators compose boot states declaratively and inspect any service's exact logs—complete with PID, unit name, priority, and boot ID—via `journalctl` without guessing which file under `/var/log/` a daemon wrote to.",
        howItWorks:
          "1. SysV Runlevel → Systemd Target Mapping:\n   • Runlevel `0` → `poweroff.target` (halt & power off).\n   • Runlevel `1` (or `s`/`single`) → `rescue.target` (single-user maintenance mode with local filesystems mounted).\n   • Runlevel `2, 3, 4` → `multi-user.target` (non-graphical multi-user networking mode; standard for Linux servers).\n   • Runlevel `5` → `graphical.target` (multi-user + display manager/GUI; literally `Wants=multi-user.target`).\n   • Runlevel `6` → `reboot.target` (reboot).\n   • Emergency shell (even more minimal than rescue, root mounted read-only, no units started) → `emergency.target`.\n2. Managing Targets & Inspecting Units:\n   • `systemctl get-default` / `sudo systemctl set-default multi-user.target` — updates the `/etc/systemd/system/default.target` symlink.\n   • `sudo systemctl isolate rescue.target` — switches the running system immediately to a target (stops units not wanted by it—dangerous over SSH!).\n   • `systemctl list-units --type=service --state=running` — active/loaded units in memory.\n   • `systemctl list-units --failed` — instant list of crashed/failed units.\n   • `systemctl list-unit-files --type=service` — shows `enabled`/`disabled`/`static`/`masked` for ALL installed units on disk (including inactive ones).\n   • `systemctl list-dependencies multi-user.target` — prints the dependency tree.\n3. Essential `journalctl` Flags:\n   • `journalctl -u nginx.service` — filter logs to a specific systemd unit (can pass multiple `-u` flags).\n   • `journalctl -f` — follow live logs (equivalent of `tail -f`); combine as `journalctl -u nginx -f`.\n   • `journalctl -n 50` — last 50 lines.\n   • `journalctl -b` — current boot only; `journalctl -b -1` — previous boot (lifesaver after an unexpected reboot or kernel panic!); `journalctl --list-boots`.\n   • `journalctl -p err..emerg` (or `-p 3`) — filter by syslog priority (`0` emerg, `1` alert, `2` crit, `3` err, `4` warning, `5` notice, `6` info, `7` debug).\n   • `journalctl --no-pager` / `-o json-pretty` / `-xe` (jump to end with catalog explanations).\n4. Persistence Trap: By default on some minimal distros, `journald` stores logs in volatile `/run/log/journal/` (lost on reboot!). Creating `/var/log/journal/` (or setting `Storage=persistent` in `/etc/systemd/journald.conf`) persists journals across reboots.",
        keyDetails: [
          "Runlevel 3 maps to `multi-user.target` (headless server), Runlevel 5 to `graphical.target`, Runlevel 1 to `rescue.target`, 0 to `poweroff.target`, and 6 to `reboot.target`.",
          "`systemctl set-default` edits the symlink `/etc/systemd/system/default.target` for future boots; `systemctl isolate` changes the live system right now (switching to `rescue.target` kills SSH!).",
          "`list-units` displays units currently loaded in memory; `list-unit-files` displays all unit files installed on disk with their enablement state.",
          "If `/var/log/journal/` does not exist (and `Storage=auto`), journal logs live in RAM under `/run/log/journal/` and vanish on reboot—meaning `journalctl -b -1` will report no previous boot!",
          "`static` state in `list-unit-files` means the unit has no `[Install]` section, so it cannot be directly enabled/disabled—it is pulled in automatically by another unit or socket.",
          "`journalctl -u app -f` shows stdout, stderr, and systemd lifecycle events (`Started`, `Failed`, `Main process exited`) together in chronological order."
        ],
        workedExample: {
          title: "Investigating a Crashed Service After an Unexpected Server Reboot",
          scenario:
            "A production VM rebooted at 03:12 AM and `postgresql.service` is showing `failed`. You need the exact error from both the current boot and right before the previous crash.",
          expectedOutcome:
            "Run `systemctl --failed` to confirm `postgresql.service` failed, `journalctl -b -1 -p err` to inspect errors from the prior boot before the crash, and `journalctl -u postgresql -b --no-pager -n 40` for the current startup failure (e.g., stale lock or full disk)."
        },
        visual: {
          title: "SysV Runlevels Mapped to Systemd Targets",
          caption: "Targets are declarative unit graphs; `graphical.target` explicitly pulls in `multi-user.target`, which pulls in networking and basic system targets.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Legacy SysVinit Numeric Runlevels (/etc/inittab)",
            beforeHeaders: ["Runlevel", "Traditional Meaning", "Limitation"],
            beforeRows: [
              ["0", "Halt / Power off", "Single global number"],
              ["1 / s", "Single-user maintenance", "Serial init script stop/start"],
              ["3", "Multi-user CLI + Network", "No fine-grained dependency graph"],
              ["5", "Multi-user + GUI Desktop", "Opaque script order (S10, S20...)"],
              ["6", "Reboot", "Hard to share targets across distros"]
            ],
            afterTitle: "Modern systemd Target Equivalents",
            afterTables: [
              {
                name: "Target Units & Typical Commands",
                headers: ["Systemd Target", "Legacy", "Key Role / Command"],
                rows: [
                  ["poweroff.target", "0", "Clean shutdown (`systemctl poweroff`)"],
                  ["rescue.target", "1 / s", "Local FS + root shell (no network)"],
                  ["multi-user.target", "2, 3, 4", "Standard headless production server"],
                  ["graphical.target", "5", "Adds display manager over multi-user"],
                  ["reboot.target", "6", "Clean reboot (`systemctl reboot`)"]
                ]
              }
            ]
          },
          components: [
            { label: "multi-user.target", desc: "Default server target replacing runlevels 2, 3, and 4 with parallel dependency-driven startup." },
            { label: "graphical.target", desc: "Superset of multi-user.target that adds a GUI login manager (gdm, sddm, lightdm)." },
            { label: "rescue.target vs emergency.target", desc: "Rescue mounts local filesystems and starts basic services; emergency drops straight to root shell with `/` read-only." }
          ],
          walkthroughSteps: [
            "Boot loader starts the kernel, which spawns `/sbin/init` (symlinked to `/lib/systemd/systemd`, PID 1).",
            "PID 1 reads `/etc/systemd/system/default.target` (typically pointing to `multi-user.target` on servers).",
            "systemd activates required lower targets (`local-fs.target`, `network.target`) and `.wants/` symlinks in parallel.",
            "All stdout/stderr and unit transitions are indexed in `systemd-journald` for querying via `journalctl`."
          ]
        },
        comparisonTable: {
          title: "`systemctl list-units` vs `systemctl list-unit-files` vs `journalctl` Scopes",
          headers: ["Command", "Source of Truth", "Shows Disabled/Inactive Units?", "Typical Use"],
          rows: [
            ["`systemctl list-units`", "In-memory active/loaded units", "Only if loaded/failed (`--all` widens)", "Spot running or failed services right now"],
            ["`systemctl list-unit-files`", "Unit files on disk", "Yes (enabled/disabled/static/masked)", "Audit boot enablement across all installed units"],
            ["`journalctl -u svc -f`", "systemd-journald (RAM or disk)", "Shows historical logs even if stopped", "Watch live output & crash restarts of one service"],
            ["`journalctl -b -1 -p err`", "Persistent `/var/log/journal/`", "Requires `Storage=persistent`", "Diagnose why server crashed on previous boot"]
          ]
        },
        examples: [
          {
            title: "Managing Default Target & Finding Failed Services",
            description: "Checking the boot target, switching a headless box away from GUI mode, and listing failed units.",
            language: "bash",
            code: `systemctl get-default
sudo systemctl set-default multi-user.target
systemctl list-units --type=service --failed
systemctl list-unit-files --type=service | grep -E 'nginx|ssh'`,
            output: `graphical.target
Removed /etc/systemd/system/default.target.
Created symlink /etc/systemd/system/default.target -> /lib/systemd/system/multi-user.target.

  UNIT                 LOAD   ACTIVE SUB    DESCRIPTION
● ledger-sync.service  loaded failed failed Nightly Ledger Sync Worker

1 loaded units listed.

nginx.service              enabled         enabled
ssh.service                enabled         enabled`
          },
          {
            title: "Streaming Live Logs & Checking Previous Boot Errors with `journalctl`",
            description: "Combining `-u`, `-f`, `-b -1`, and priority filtering (`-p err`).",
            language: "bash",
            code: `journalctl --list-boots
journalctl -u nginx.service -n 5 --no-pager
journalctl -u ledger-sync.service -f
journalctl -b -1 -p err..emerg --no-pager`,
            output: `-1 8f4a2c... Mon 2026-12-21 08:00:11 IST—Tue 2026-12-22 03:12:44 IST
 0 3d91b0... Tue 2026-12-22 03:13:05 IST—Tue 2026-12-22 11:20:01 IST

Dec 22 11:18:10 prod-01 systemd[1]: Starting A high performance web server...
Dec 22 11:18:10 prod-01 nginx[2910]: nginx: [emerg] bind() to 0.0.0.0:443 failed (98: Address already in use)
Dec 22 11:18:10 prod-01 systemd[1]: nginx.service: Control process exited, code=exited, status=1/FAILURE
Dec 22 11:18:10 prod-01 systemd[1]: Failed to start A high performance web server.`
          }
        ],
        prosCons: {
          advantages: [
            "Structured, indexed journals eliminate slow linear `grep` across multi-GB plain-text logs.",
            "Boot-ID filtering (`-b -1`) makes post-crash analysis far faster than reading raw syslog timestamps.",
            "Targets allow composable states (e.g., `network-online.target`, `timers.target`) beyond 7 rigid integers."
          ],
          disadvantages: [
            "Binary journal format cannot be read directly with `cat`/`less` (requires `journalctl`).",
            "Default `Storage=auto` may lose logs after reboot if `/var/log/journal/` was never created.",
            "Running `systemctl isolate rescue.target` remotely kills SSH and locks you out without console access."
          ],
          useCases: [
            "Booting production servers cleanly into `multi-user.target` without wasting RAM on a GUI.",
            "Streaming live stderr/stdout of crashing containers or microservices with `journalctl -u <svc> -f`.",
            "Inspecting kernel and service errors from a previous crashed boot (`journalctl -b -1 -p err`)."
          ]
        },
        examPoints: [
          "Runlevel mapping: `0` = `poweroff.target`, `1` = `rescue.target`, `2/3/4` = `multi-user.target`, `5` = `graphical.target`, `6` = `reboot.target`.",
          "`systemctl set-default` persists the boot target via symlink; `systemctl isolate` switches targets immediately.",
          "`journalctl -u <unit> -f` tails a single service's live logs; `-b -1` shows the previous boot (needs persistent `/var/log/journal/`).",
          "Syslog severity levels run from `0` (`emerg`, worst) down to `7` (`debug`, most verbose); `-p err` means priorities `0..3`.",
          "A `static` unit in `systemctl list-unit-files` has no `[Install]` section and is activated only as a dependency of another unit."
        ],
        quickRevision: [
          {
            id: "lnx-q-tgt-1",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which systemd target is the direct equivalent of legacy SysV runlevel 3 (multi-user CLI server with networking, no GUI)?",
            options: [
              "`graphical.target`",
              "`rescue.target`",
              "`multi-user.target`",
              "`emergency.target`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. `graphical.target` corresponds to runlevel 5 (adds a display manager/GUI on top of multi-user mode).",
              "Incorrect. `rescue.target` corresponds to runlevel 1 (single-user maintenance mode).",
              "Correct. `multi-user.target` replaces runlevels 2, 3, and 4—standard non-graphical multi-user networking mode on Linux servers.",
              "Incorrect. `emergency.target` is even more minimal than runlevel 1, dropping to a root shell with `/` mounted read-only."
            ],
            answer: "`multi-user.target`",
            explanation:
              "Remember the core mapping: 0=poweroff, 1=rescue, 2/3/4=multi-user, 5=graphical, 6=reboot."
          },
          {
            id: "lnx-q-tgt-2",
            type: "Technical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "After an unexpected server crash and reboot, you run `journalctl -b -1 -p err` and receive `Specifying boot ID or boot offset has no effect, no persistent journal was found.` What is the root cause?",
            options: [
              "`-p err` cannot be combined with `-b -1`",
              "The journal is stored only in volatile RAM (`/run/log/journal/`) because persistent storage (`/var/log/journal/` or `Storage=persistent`) is not configured",
              "`journalctl` automatically purges error logs after every clean boot",
              "You must pass `-u kernel` whenever reading a previous boot"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Combining `-b -1` and `-p err` is completely valid and standard troubleshooting practice.",
              "Correct. Without `/var/log/journal/` (when `Storage=auto`) or explicit `Storage=persistent` in `journald.conf`, journals vanish on reboot, leaving only the current boot (`-b 0`).",
              "Incorrect. Persistent journals retain past boots until disk size/retention limits trigger rotation.",
              "Incorrect. Without `-u`, `journalctl` displays logs from all units including the kernel."
            ],
            answer: "The journal is stored only in volatile RAM (`/run/log/journal/`) because persistent storage (`/var/log/journal/` or `Storage=persistent`) is not configured",
            explanation:
              "Enable persistent logging with `sudo mkdir -p /var/log/journal && sudo systemctl restart systemd-journald` (or setting `Storage=persistent` in `/etc/systemd/journald.conf`)."
          },
          {
            id: "lnx-q-tgt-3",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "You are connected via SSH to a remote production server running `graphical.target`. You want future reboots to start without a GUI, WITHOUT interrupting current sessions. Which command should you run?",
            options: [
              "`sudo systemctl isolate multi-user.target`",
              "`sudo systemctl set-default multi-user.target`",
              "`sudo systemctl isolate rescue.target`",
              "`sudo systemctl mask ssh.service`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `isolate` immediately changes the live running state and stops units not wanted by `multi-user.target` (such as GUI sessions right now).",
              "Correct. `set-default` only updates the `/etc/systemd/system/default.target` symlink so subsequent reboots enter `multi-user.target` without disrupting active workloads.",
              "Incorrect. Isolating `rescue.target` shuts down networking and SSH immediately, locking you out.",
              "Incorrect. Masking SSH breaks remote access and does nothing to the boot target."
            ],
            answer: "`sudo systemctl set-default multi-user.target`",
            explanation:
              "`set-default` configures the next boot; `isolate` transitions the running system immediately (comparable to `telinit`)."
          },
          {
            id: "lnx-q-tgt-4",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which `journalctl` command displays live error-or-worse log entries for `haproxy.service` as they occur?",
            options: [
              "`journalctl -u haproxy -p 7 -f`",
              "`journalctl -u haproxy -p err -f`",
              "`journalctl -u haproxy --list-boots`",
              "`systemctl status haproxy -f`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Priority `7` is `debug`, which displays every single log message from debug up to emerg, not just error or worse.",
              "Correct. `-u haproxy` filters to that unit, `-p err` matches priority 0–3 (`emerg`, `alert`, `crit`, `err`), and `-f` streams live entries.",
              "Incorrect. `--list-boots` prints boot IDs/timestamps rather than following service logs.",
              "Incorrect. `systemctl status` does not have a live `-f` follow flag."
            ],
            answer: "`journalctl -u haproxy -p err -f`",
            explanation:
              "Syslog numeric priorities run backwards in intuition: `0` is the most severe (`emerg`), `3` is `err`, and `7` is `debug`. `-p err` automatically includes `0..3`."
          },
          {
            id: "lnx-q-tgt-5",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In `systemctl list-unit-files`, a service appears with STATE = `static`. What does `static` mean?",
            options: [
              "The service was compiled statically with zero shared libraries",
              "The unit file lacks an `[Install]` section, so it cannot be directly enabled or disabled and is instead started on demand by another unit or socket",
              "The service is permanently crashed and must be masked",
              "The service cannot be stopped while the kernel is running"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `static` refers to systemd enablement state, not binary linking.",
              "Correct. Units without `[Install]` (no `WantedBy=`/`RequiredBy=`) cannot be enabled standalone; they are activated by dependencies, sockets, timers, or DBus.",
              "Incorrect. Failed runtime state appears as `failed` in `list-units`, not `static` in `list-unit-files`.",
              "Incorrect. Many `static` units can be stopped normally unless critical to PID 1."
            ],
            answer: "The unit file lacks an `[Install]` section, so it cannot be directly enabled or disabled and is instead started on demand by another unit or socket",
            explanation:
              "Examples include `systemd-udevd` helper services, socket-activated units, or `.service` files triggered exclusively by a `.timer` unit."
          }
        ]
      }
    ]
  },

  // -------------------------------------------------------------------------
  // Topic 11: Logs and Monitoring
  // -------------------------------------------------------------------------
  {
    id: "lnx-logs-mon",
    title: "11. Logs and Monitoring",
    moduleId: "lnx-mod-ops",
    moduleTitle: "Module 3 · Services, Logs, Networking & Storage",
    summary:
      "Classic /var/log files across Debian and RHEL families, kernel ring buffer (dmesg), journalctl time filtering, tail -f/-F, logrotate mechanics, load average interpretation vs CPU cores, and resource diagnostics with vmstat, iostat, and sar.",
    concepts: [
      {
        id: "lnx-logs-rotation",
        title: "System Logs (/var/log/*), dmesg, journalctl --since, tail -f & logrotate",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Log Architecture & Rotation",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux Admin", "Logging", "Supporting"],
        definition:
          "Linux produces telemetry across two complementary pipelines: the structured binary journal managed by `systemd-journald` (queried via `journalctl`), and classic plain-text files under `/var/log/` written by `rsyslog`/`syslog-ng` or directly by daemons. `dmesg` reads the kernel ring buffer, and `logrotate` prevents logs from filling the root filesystem by rotating, compressing, and pruning old files on schedule.",
        whyItExists:
          "Unbounded logging silently exhausts disk space (crashing databases and logins), while missing logs leave engineers blind during security breaches, SSH brute-force attempts, hardware failures, and application crashes. Knowing distro-specific log paths and rotation signals prevents subtle outage bugs like writing to an unlinked file.",
        howItWorks:
          "1. Distro-Specific `/var/log/` Files:\n   • Debian/Ubuntu: `/var/log/syslog` (general system & service logs), `/var/log/auth.log` (SSH logins, `sudo`, PAM authentication), `/var/log/kern.log` (kernel), `/var/log/dpkg.log`.\n   • RHEL/CentOS/Rocky/Fedora: `/var/log/messages` (general system logs—NO `syslog` file by default!), `/var/log/secure` (SSH, `sudo`, PAM—NO `auth.log`!).\n   • Shared: `/var/log/dmesg` (boot kernel buffer), `/var/log/cron` (cron logs on RHEL), `/var/log/nginx/` or `/var/log/httpd/`, `/var/log/audit/audit.log` (SELinux/auditd), binary login logs `/var/log/wtmp` (`last`), `/var/log/btmp` (`lastb` failed logins), `/var/log/lastlog`.\n2. Kernel Ring Buffer (`dmesg`): Reads in-memory kernel messages (device probes, disk I/O errors, NIC link flaps, **OOM killer** events). Always pass `-T` (`dmesg -T`) for human-readable wall-clock timestamps instead of raw seconds since boot, and `-l err,warn` for severity filtering. Modern kernels may restrict unprivileged users (`kernel.dmesg_restrict=1`).\n3. Time-Bounded Queries & Live Tailing:\n   • `journalctl --since \"2026-12-22 09:00:00\" --until \"2026-12-22 09:30:00\"` or relative `--since \"1 hour ago\"` / `--since today` / `--since yesterday`.\n   • `tail -f /var/log/syslog` follows by **file descriptor / inode**—if `logrotate` renames the file and creates a new one, `tail -f` STAYS stuck reading the rotated old file!\n   • `tail -F /var/log/syslog` (equivalent to `--follow=name --retry`) detects rotation/recreation and seamlessly switches to the new file.\n4. `logrotate` Internals (`/etc/logrotate.conf` + `/etc/logrotate.d/*`):\n   • Runs daily via cron or `logrotate.timer`.\n   • Key directives: `daily`/`weekly`/`size 100M`, `rotate 7` (keep 7 old archives), `compress` (gzip old logs), `delaycompress` (leave `.1` uncompressed so slow-flushing daemons finish writing safely), `missingok`, `notifempty`, `create 0640 www-data adm`.\n   • **Reopen FD vs `copytruncate`**: Moving `app.log` → `app.log.1` leaves the running daemon holding the old inode! Standard fix: `postrotate` sends `kill -USR1` or `systemctl reload` so the daemon reopens `app.log`. If a legacy app cannot reopen logs on signal, use `copytruncate` (copies data then truncates original to 0 bytes—risks losing a tiny slice of lines written between copy and truncate).",
        keyDetails: [
          "Ubuntu/Debian uses `/var/log/syslog` + `/var/log/auth.log`; RHEL/Rocky/Fedora uses `/var/log/messages` + `/var/log/secure`.",
          "Use `tail -F` (uppercase) instead of `tail -f` on rotated logs: `-f` tracks the inode (freezes on rotation), while `-F` tracks the filename and retries.",
          "`dmesg -T` converts raw seconds-since-boot to human timestamps (note: slight drift possible if the host suspended/resumed).",
          "Renaming an active log file does NOT stop a running process from writing to it, because Linux writes by open file descriptor (inode), not path—you must signal (`postrotate`) or use `copytruncate`.",
          "`delaycompress` defers gzipping `.1` until the next rotation cycle so a daemon still flushing to the old file descriptor before reload doesn't corrupt a compressed archive.",
          "Always test a new logrotate rule safely with `sudo logrotate -d /etc/logrotate.d/myapp` (dry-run debug mode) before forcing `-f`."
        ],
        workedExample: {
          title: "Tracking Down SSH Brute-Force Attempts & Testing a Logrotate Rule",
          scenario:
            "On an Ubuntu server, monitoring flags an unexpected spike in disk usage under `/var/log/` alongside suspicious SSH probes during the last 2 hours.",
          expectedOutcome:
            "Run `journalctl -u ssh --since \"2 hours ago\" | grep 'Failed password'` (or inspect `/var/log/auth.log`) to identify attacker IPs. Inspect `/etc/logrotate.d/nginx` and run `sudo logrotate -d /etc/logrotate.d/nginx` to verify rotation frequency, `rotate` retention count, `compress`, and the `postrotate` reopen signal."
        },
        visual: {
          title: "Linux Dual Logging Pipeline & Logrotate Inode Trap",
          caption: "Renaming `app.log` → `app.log.1` keeps the daemon writing to the old inode until `postrotate` sends a reload/USR1 signal.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "src",
                title: "Log Sources",
                subtitle: "Kernel & Daemons",
                items: ["Kernel ring buffer (dmesg)", "Service stdout / stderr", "Auth / PAM / SSH"],
                tone: "neutral"
              },
              {
                id: "jrn",
                title: "systemd-journald",
                subtitle: "Binary Structured Log",
                items: ["Indexed by unit & boot ID", "journalctl -u / --since", "Forwards to rsyslog"],
                tone: "accent"
              },
              {
                id: "varlog",
                title: "/var/log/* Files",
                subtitle: "Plain Text (rsyslog)",
                items: ["syslog / messages", "auth.log / secure", "tail -F follows name"],
                tone: "success"
              },
              {
                id: "rot",
                title: "logrotate",
                subtitle: "Daily / Size Trigger",
                items: ["mv app.log app.log.1", "postrotate -> USR1/HUP", "or copytruncate fallback"],
                tone: "warn"
              }
            ],
            links: [
              { from: "src", to: "jrn", label: "kmsg / socket" },
              { from: "jrn", to: "varlog", label: "rsyslog forward" },
              { from: "varlog", to: "rot", label: "rotate & compress" }
            ]
          },
          components: [
            { label: "systemd-journald", desc: "Captures kernel, boot, and service logs into structured binary files queried via journalctl." },
            { label: "/var/log/* Files", desc: "Human-readable text files split by facility/distro (syslog vs messages, auth.log vs secure)." },
            { label: "logrotate", desc: "Scheduled utility that renames, compresses, and deletes aged log files while signaling daemons to reopen FDs." }
          ],
          walkthroughSteps: [
            "A service writes a line to stdout/stderr or syslog; `systemd-journald` tags it with timestamp, PID, unit name, and boot ID.",
            "`rsyslog` forwards plain-text entries into `/var/log/syslog` (Debian) or `/var/log/messages` (RHEL) and auth events into `auth.log`/`secure`.",
            "When a log hits `daily` or `size 100M`, `logrotate` renames `app.log` → `app.log.1` and creates a fresh empty `app.log`.",
            "`postrotate` sends `USR1`/`HUP` so the daemon closes the old inode and opens the new `app.log`; `tail -F` follows seamlessly."
          ]
        },
        comparisonTable: {
          title: "Debian/Ubuntu vs RHEL/Fedora Log Paths & Log Inspection Tools",
          headers: ["Category", "Debian / Ubuntu", "RHEL / Rocky / Fedora", "Primary Inspection Command"],
          rows: [
            ["General System Log", "`/var/log/syslog`", "`/var/log/messages`", "`tail -F` or `journalctl`"],
            ["Auth / SSH / sudo", "`/var/log/auth.log`", "`/var/log/secure`", "`grep 'Failed' ...` / `journalctl -u ssh`"],
            ["Kernel Ring Buffer", "`dmesg` / `/var/log/kern.log`", "`dmesg` / `/var/log/messages`", "`dmesg -T -l err,warn`"],
            ["Cron Execution Log", "Inside `/var/log/syslog`", "`/var/log/cron`", "`journalctl -u cron` / `crond`"],
            ["Failed Logins (binary)", "`/var/log/btmp`", "`/var/log/btmp`", "`sudo lastb -n 10`"]
          ]
        },
        examples: [
          {
            title: "Log Inspection: `dmesg -T`, `journalctl --since`, and `tail -F`",
            description: "Filtering kernel errors, querying a 30-minute incident window, and tracking auth failures.",
            language: "bash",
            code: `sudo dmesg -T -l err,crit | tail -n 5
journalctl -u postgresql --since "2 hours ago" --until "now" --no-pager
sudo grep "Failed password" /var/log/auth.log | tail -n 3
tail -F /var/log/nginx/access.log`,
            output: `[Tue Dec 22 09:41:12 2026] Out of memory: Killed process 8812 (java) total-vm:9421840kB, anon-rss:6124320kB
-- No entries --
Dec 22 10:02:14 prod-01 sshd[12041]: Failed password for invalid user admin from 203.0.113.42 port 51920 ssh2
Dec 22 10:02:16 prod-01 sshd[12041]: Failed password for root from 203.0.113.42 port 51922 ssh2
10.0.1.5 - - [22/Dec/2026:10:05:01 +0530] "GET /api/health HTTP/1.1" 200 15 "-" "kube-probe/1.30"`
          },
          {
            title: "Custom `/etc/logrotate.d/ledger` Configuration & Dry-Run Check",
            description: "Rotates daily or at 100 MB, keeps 14 compressed archives, delays compression by one cycle, and signals gunicorn to reopen logs.",
            language: "bash",
            code: `# /etc/logrotate.d/ledger
/var/log/ledger/*.log {
    daily
    size 100M
    rotate 14
    compress
    delaycompress
    missingok
    notifempty
    create 0640 ledger adm
    sharedscripts
    postrotate
        systemctl kill -s USR1 ledger-api.service >/dev/null 2>&1 || true
    endscript
}

# Dry-run without touching any files
sudo logrotate -d /etc/logrotate.d/ledger`,
            output: `reading config file /etc/logrotate.d/ledger
Handling 1 logs
rotating pattern: /var/log/ledger/*.log  after 1 days (14 rotations)
considering log /var/log/ledger/api.log
  log does not need rotating (log size is below the 'size' threshold)`
          }
        ],
        prosCons: {
          advantages: [
            "Text logs work seamlessly with classic Unix filters (`grep`, `awk`, `sed`, `cut`, `sort | uniq -c`).",
            "`logrotate` prevents disk-full outages automatically while keeping predictable compressed retention windows.",
            "`journalctl --since` handles timezone-aware, second-level slicing far faster than parsing varied text date formats."
          ],
          disadvantages: [
            "Distro path differences (`syslog` vs `messages`, `auth.log` vs `secure`) trip up cross-platform scripts.",
            "`copytruncate` has a narrow race window where log lines written between copy and truncate can be permanently lost.",
            "Unbounded `tail -f` scripts silently stall on rotated log files if `-F` was not used."
          ],
          useCases: [
            "Auditing failed SSH attempts and privilege escalation (`sudo`) during security reviews.",
            "Catching hardware faults, filesystem corruption, and OOM-killer events via `dmesg -T`.",
            "Enforcing automated disk hygiene and compliance retention for application logs via `logrotate`."
          ]
        },
        examPoints: [
          "Debian/Ubuntu: `/var/log/syslog` and `/var/log/auth.log`. RHEL/CentOS/Rocky: `/var/log/messages` and `/var/log/secure`.",
          "`tail -f` follows the inode (stops seeing new lines after log rotation); `tail -F` follows the filename and reopens rotated logs.",
          "`postrotate` signals the app (`USR1`/`HUP`) to reopen the log file descriptor; `copytruncate` is the fallback for apps that cannot reopen logs (small race window for dropped lines).",
          "`delaycompress` skips compressing `.1` until the next cycle so active writers don't corrupt compressed archives.",
          "`dmesg -T` shows human timestamps from the kernel ring buffer (crucial for OOM kills and disk/NIC errors).",
          "`logrotate -d` performs a safe dry-run debug pass without modifying or rotating any files."
        ],
        quickRevision: [
          {
            id: "lnx-q-log-1",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "You migrate an SSH intrusion-detection script from Ubuntu to Rocky Linux (RHEL family), and it fails with `No such file or directory` when reading `/var/log/auth.log`. Which file should it read on Rocky Linux?",
            options: [
              "`/var/log/syslog`",
              "`/var/log/secure`",
              "`/var/log/dmesg`",
              "`/var/log/kern.log`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `/var/log/syslog` is the general system log on Debian/Ubuntu; RHEL uses `/var/log/messages`.",
              "Correct. RHEL-family distributions write SSH, sudo, and PAM authentication events to `/var/log/secure` instead of `/var/log/auth.log`.",
              "Incorrect. `/var/log/dmesg` stores kernel boot messages, not SSH authentication events.",
              "Incorrect. `/var/log/kern.log` is a Debian/Ubuntu kernel log, not an auth log."
            ],
            answer: "`/var/log/secure`",
            explanation:
              "Classic cross-distro mapping: Debian/Ubuntu (`syslog` + `auth.log`) ↔ RHEL/Rocky/Fedora (`messages` + `secure`). Alternatively, query `journalctl -u sshd`."
          },
          {
            id: "lnx-q-log-2",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An engineer leaves `tail -f /var/log/app.log` open overnight. At 02:00 AM, `logrotate` renames `app.log` to `app.log.1` and creates a new `app.log`, reloading the app. The next morning, `tail` displays zero new lines even though `app.log` is actively growing. Why?",
            options: [
              "`tail` buffers output for 24 hours when idle",
              "`tail -f` tracks the original file descriptor/inode (`app.log.1`), not the filename; `tail -F` should have been used",
              "`logrotate` permanently strips read permissions from the new `app.log`",
              "The app is writing to `/dev/null` after reload"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `tail` prints new lines immediately upon flush; it does not wait 24 hours.",
              "Correct. Lowercase `-f` watches the inode originally opened (`app.log.1`). Uppercase `-F` (`--follow=name --retry`) detects filename replacement and switches to the new `app.log`.",
              "Incorrect. `create 0640` preserves intended permissions; the app itself keeps growing `app.log`.",
              "Incorrect. The question states the new `app.log` is actively growing."
            ],
            answer: "`tail -f` tracks the original file descriptor/inode (`app.log.1`), not the filename; `tail -F` should have been used",
            explanation:
              "Always use `tail -F` on production servers for log files managed by `logrotate`."
          },
          {
            id: "lnx-q-log-3",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "When configuring `logrotate` for a closed-source legacy daemon that ignores `SIGHUP`/`SIGUSR1` and cannot reopen its log file without a full restart, which directive lets you rotate the log without restarting the daemon—and what is its trade-off?",
            options: [
              "`delaycompress` — risks filling up `/tmp`",
              "`copytruncate` — tiny race window where lines written between copying and truncating can be lost",
              "`missingok` — skips rotating files larger than 1 GB",
              "`sharedscripts` — duplicates every log entry twice"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `delaycompress` only postpones gzipping `.1` until the next rotation; it does not solve keeping an open FD on a renamed file.",
              "Correct. `copytruncate` copies the active file to `.1` and then truncates the original in place to 0 bytes so the daemon keeps writing to the same inode—at the cost of potentially dropping lines written in the brief gap between copy and truncate.",
              "Incorrect. `missingok` merely suppresses errors when a log file does not exist.",
              "Incorrect. `sharedscripts` runs `postrotate`/`prerotate` once for all matched logs rather than once per file."
            ],
            answer: "`copytruncate` — tiny race window where lines written between copying and truncating can be lost",
            explanation:
              "Prefer `create` + `postrotate` signaling whenever the daemon supports reopening log descriptors. Reserve `copytruncate` for apps that refuse to reopen logs."
          },
          {
            id: "lnx-q-log-4",
            type: "Technical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which `dmesg` command is best for checking whether the kernel OOM killer terminated a process, with readable wall-clock timestamps?",
            options: [
              "`dmesg -c`",
              "`dmesg -T | grep -i -E 'oom|killed process'`",
              "`dmesg --since '1 hour ago'`",
              "`journalctl -b > /var/log/dmesg`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `dmesg -c` prints AND CLEARS the kernel ring buffer—dangerous on production systems because you destroy evidence!",
              "Correct. `-T` translates uptime offsets into human-readable timestamps, and `grep -i -E 'oom|killed process'` isolates OOM killer lines cleanly.",
              "Incorrect. `--since` is a `journalctl` flag; use `journalctl -k --since` if you want `--since` with kernel messages.",
              "Incorrect. Overwriting `/var/log/dmesg` with the entire journal is wrong and does not filter for OOM events."
            ],
            answer: "`dmesg -T | grep -i -E 'oom|killed process'`",
            explanation:
              "Note also that `dmesg -c` wipes the kernel ring buffer! Never run `-c` during incident triage. On systemd hosts, `journalctl -k -T` or `journalctl -k --since '1 hour ago'` is also excellent."
          },
          {
            id: "lnx-q-log-5",
            type: "Scenario",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An incident happened between 14:10 and 14:25 yesterday, and you want to safely test a newly written `/etc/logrotate.d/api` rule before forcing it. Which pair of commands is right?",
            options: [
              "`journalctl --since \"yesterday 14:10\" --until \"yesterday 14:25\"` and `sudo logrotate -d /etc/logrotate.d/api`",
              "`journalctl -f \"14:10\"` and `sudo logrotate -f /etc/logrotate.d/api`",
              "`tail -n 14:10 /var/log/messages` and `sudo logrotate -v /etc/logrotate.d/api`",
              "`dmesg --window 14:10-14:25` and `rm -f /etc/logrotate.d/api`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. `journalctl --since/--until` slices the exact time window (or use explicit `YYYY-MM-DD HH:MM:SS`), and `logrotate -d` activates debug/dry-run mode so no files are actually rotated.",
              "Incorrect. `logrotate -f` FORCES actual rotation immediately rather than testing safely, and `-f` in `journalctl` means follow, not time filter.",
              "Incorrect. `tail -n` takes a line count, not a timestamp, and `logrotate -v` without `-d` still executes rotations when due.",
              "Incorrect. `dmesg` has no `--window` flag, and `rm -f` deletes the rule."
            ],
            answer: "`journalctl --since \"yesterday 14:10\" --until \"yesterday 14:25\"` and `sudo logrotate -d /etc/logrotate.d/api`",
            explanation:
              "Using explicit ISO timestamps (`journalctl --since \"2026-12-21 14:10:00\" --until \"2026-12-21 14:25:00\"`) avoids ambiguity across scripts, and `-d` always guarantees a non-destructive logrotate test."
          }
        ]
      },
      {
        id: "lnx-perf-monitoring",
        title: "Load Average vs CPU Cores, vmstat, iostat & sar",
        difficulty: "Intermediate",
        estimatedReadMins: 9,
        subtopic: "Performance Telemetry & Bottleneck Analysis",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux Admin", "Performance Monitoring", "Supporting"],
        definition:
          "Linux performance monitoring measures four core subsystems—CPU, Memory, Disk I/O, and Network—using tools from `procps` (`uptime`, `top`, `free`, `vmstat`) and `sysstat` (`iostat`, `sar`, `mpstat`). Crucially, **Linux load average** measures the exponentially damped moving average (1, 5, and 15 minutes) of processes that are either **running/runnable (`R`)** OR in **uninterruptible sleep (`D`, usually waiting for disk/NFS I/O)**—NOT simply CPU utilization percentage.",
        whyItExists:
          "CPU percentage alone misses thread queueing and disk-wait stalls: a server can show `5% CPU` yet have a load average of `40.0` and feel completely frozen if 40 processes are stuck in `D` state waiting on slow storage. Conversely, a load average of `6.0` means severe saturation on a 2-core host but idle headroom on a 16-core host.",
        howItWorks:
          "1. **Load Average Interpretation vs CPU Cores (`nproc`)**:\n   • Always divide load average by logical CPU cores (`nproc` or `lscpu`): `Load Ratio = LoadAvg / nproc`.\n   • On a **4-core** server: load `2.0` ≈ 50% capacity (healthy); load `4.0` = fully saturated (1 task per core, zero queue margin); load `8.0` = 2× oversubscribed (4 running + 4 waiting or blocked in `D`).\n   • Trend check across `1m / 5m / 15m` values (e.g., `9.2, 4.1, 1.8` = spike rapidly worsening; `1.5, 4.8, 7.2` = spike recovering).\n   • Linux quirk: **unlike BSD/macOS**, Linux load average includes **`D` (uninterruptible sleep)** tasks! Always correlate high load with `vmstat`/`top` (`%wa` iowait vs `%us`/`%sy`).\n2. **`vmstat 1 5`** (skip line 1! It is the boot-time average since power-on; lines 2–5 are real 1-second deltas):\n   • `procs`: `r` (runnable queue — compare against `nproc`!), `b` (blocked in uninterruptible sleep `D`!).\n   • `swap`: `si`/`so` (swap in/out KB/s — sustained non-zero `si`/`so` = real memory thrashing!).\n   • `io`: `bi`/`bo` (blocks in/out from disk).\n   • `cpu`: `us` (user), `sy` (kernel/system), `id` (idle), **`wa` (CPU idle waiting for I/O)**, **`st` (stolen by hypervisor on busy cloud VMs!)**.\n3. **`iostat -xz 1`** (`sysstat` package; `-x` extended stats, `-z` omit idle devices):\n   • `r/s`, `w/s` — read/write IOPS.\n   • `r_await`, `w_await` (or `await`) — average ms per I/O request (queue wait + service time; >20 ms on SSD/NVMe signals saturation!).\n   • `aqu-sz` (or `avgqu-sz`) — average queue length.\n   • `%util` — fraction of time device had at least one request in flight (**caveat**: on parallel SSD/NVMe or RAID arrays, `%util` can hit 100% even while throughput headroom remains—watch `await` too!).\n4. **`sar` (System Activity Reporter — historical flight recorder!)**:\n   • Unlike `top`/`vmstat` (live only), `sar` stores snapshots every ~10 min in `/var/log/sysstat/saXX` (or `/var/log/sa/saXX`).\n   • Flags: `sar -u` (CPU), `sar -r` (memory), `sar -d -p` (disk with readable device names), `sar -q` (load avg & run queue), `sar -n DEV` (NIC throughput), `sar -f /var/log/sysstat/sa21` (read yesterday's log!).\n5. **`free -h` Memory Trap**: Linux aggressively fills unused RAM with page cache (`buff/cache`) and immediately reclaims it when apps need memory. **Never panic at low `free`!** Always judge real headroom from the **`available`** column.",
        keyDetails: [
          "Linux load average counts BOTH runnable (`R`) AND uninterruptible sleep (`D`, typically disk/NFS I/O wait) processes—so high load with low CPU% points to an I/O bottleneck!",
          "Always normalize load average against logical CPU cores (`nproc`): load `4.0` is 100% utilized on 4 cores, overloaded on 2 cores, and only 25% on 16 cores.",
          "The **FIRST data row** of `vmstat 1 5` and `iostat -xz 1 5` is the cumulative average since boot—ALWAYS ignore row 1 and read rows 2+!",
          "In `vmstat`, sustained non-zero `si`/`so` means active swap thrashing; non-zero `st` means CPU steal time by the cloud hypervisor (noisy neighbor or exhausted burst credits).",
          "In `free -h`, check `available`, NOT `free`—Linux uses idle RAM as reclaimable `buff/cache` to speed up disk reads.",
          "`sar` is the historical system monitor (reads `/var/log/sysstat/saDD` or `/var/log/sa/saDD`), enabling post-mortem analysis of a spike that happened hours ago."
        ],
        workedExample: {
          title: "Diagnosing a 4-Core Server with Load Average 14.5 but Only 8% CPU",
          scenario:
            "`uptime` prints `load average: 14.52, 11.30, 6.18` on a 4-vCPU VM (`nproc` = 4), yet users report 30-second API timeouts. `top` shows `%us 6.0, %sy 2.0, %id 12.0, %wa 80.0`.",
          expectedOutcome:
            "Load ratio is 14.52 / 4 = 3.6× capacity and rising rapidly (1m > 5m > 15m). Low `%us` + 80% `%wa` immediately rules out CPU saturation. Running `vmstat 1 3` shows `r=1, b=13` (13 threads blocked in `D` state!), and `iostat -xz 1 3` reveals `nvme0n1` at `w_await=184ms, %util=100%`—confirming a saturated disk write bottleneck."
        },
        visual: {
          title: "Load Average vs CPU Cores & Bottleneck Signature Matrix",
          caption: "Correlate load average with `nproc`, `vmstat` columns (`r`, `b`, `wa`, `si/so`, `st`), and `iostat` latency (`await`) to pinpoint the exact subsystem.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["CPU-Bound", "I/O-Bound", "Memory Thrash", "Hypervisor Steal"],
            colHeaders: ["Load / Cores", "vmstat (r / b)", "CPU (%us/%wa/%st)", "iostat / swap"],
            cells: [
              [
                { value: "> 1.0 (rising)", highlight: "warn" },
                { value: "r >> nproc, b ≈ 0", highlight: "warn" },
                { value: "%us+%sy high, %wa low", highlight: "warn" },
                { value: "await normal, si/so = 0", highlight: "dim" }
              ],
              [
                { value: "> 1.0 (even 5% CPU)", highlight: "accent" },
                { value: "r low, b high (D-state)", highlight: "accent" },
                { value: "%us low, %wa HIGH", highlight: "accent" },
                { value: "await & %util HIGH", highlight: "accent" }
              ],
              [
                { value: "Moderate -> High", highlight: "warn" },
                { value: "r/b fluctuating", highlight: "dim" },
                { value: "%sy & %wa rise", highlight: "warn" },
                { value: "si/so >> 0, avail low", highlight: "warn" }
              ],
              [
                { value: "Elevated latency", highlight: "success" },
                { value: "r modest", highlight: "dim" },
                { value: "%st > 5–10% HIGH", highlight: "success" },
                { value: "Host CPU contention", highlight: "success" }
              ]
            ],
            footnote: "Always ignore row 1 of `vmstat` and `iostat` (boot-time cumulative averages). Use `sar -f` for past incidents."
          },
          components: [
            { label: "CPU-Bound", desc: "Many runnable (`R`) threads competing for cores; `%us` or `%sy` near 100%, `%wa` near 0." },
            { label: "I/O-Bound", desc: "Threads stuck in uninterruptible sleep (`D`); inflates load avg and `b` column while `%wa` spikes." },
            { label: "Memory Thrash", desc: "RAM exhausted (`available` near 0); kernel rapidly pages to/from swap (`si`/`so` > 0)." },
            { label: "Hypervisor Steal", desc: "Guest VM is ready to run, but the cloud host CPU is busy running neighboring VMs (`%st` spikes)." }
          ],
          walkthroughSteps: [
            "Check `nproc` and `uptime` to compute load ratio (`1m/5m/15m` divided by cores) and trend direction.",
            "Run `vmstat 1 5` (skip line 1) to separate `r` (CPU queue), `b` (disk block), `si/so` (swap), `wa` (iowait), and `st` (steal).",
            "If `b`/`wa` are high, run `iostat -xz 1 3` to spot which block device has high `await`, `aqu-sz`, and `%util`.",
            "If the alert already passed 2 hours ago, inspect historical counters with `sar -q`, `sar -u`, `sar -r`, and `sar -d -p`."
          ]
        },
        comparisonTable: {
          title: "Core Linux Monitoring Tools Compared",
          headers: ["Tool", "Package", "Historical Data?", "Primary Strength"],
          rows: [
            ["`uptime` / `w`", "procps", "No (1/5/15m avg)", "Quick load average & trend vs `nproc`"],
            ["`free -h`", "procps", "No (instant)", "RAM & swap; trust `available`, not `free`"],
            ["`vmstat 1 5`", "procps", "No (live interval)", "All-in-one `r`, `b`, `si/so`, `wa`, `st` snapshot"],
            ["`iostat -xz 1`", "sysstat", "No (live interval)", "Per-disk IOPS, throughput, queue size, `await` latency"],
            ["`sar -u/-r/-d/-q`", "sysstat", "Yes (`saDD` archive)", "Post-mortem historical CPU/RAM/disk/load telemetry"]
          ]
        },
        examples: [
          {
            title: "Live Triage Sequence: `nproc`, `uptime`, `free -h`, `vmstat 1 4`",
            description: "Notice row 1 of `vmstat` is the boot average, whereas rows 2–4 expose heavy I/O wait (`b=11`, `wa=68%`).",
            language: "bash",
            code: `nproc
uptime
free -h
vmstat 1 4`,
            output: `4
 14:22:08 up 19 days,  4:11,  2 users,  load average: 12.40, 9.85, 5.12

               total        used        free      shared  buff/cache   available
Mem:            15Gi       6.2Gi       420Mi       312Mi       8.4Gi       8.3Gi
Swap:          4.0Gi          0B       4.0Gi

procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st
 2  1      0 432100 214500 8612000   0    0   120   340  812 1420  9  3 82  6  0
 1 11      0 430820 214520 8612400   0    0 42100 18400 5412 9102  7  4 21 68  0
 1 12      0 429900 214600 8612900   0    0 39800 19200 5200 8944  6  4 19 71  0
 2 10      0 429100 214640 8613100   0    0 41050 17900 5190 8820  8  3 22 67  0`
          },
          {
            title: "Pinpointing Slow Disk Latency (`iostat -xz`) & Historical `sar`",
            description: "Skipping the boot-summary block of `iostat`, then checking historical load averages from earlier today using `sar -q`.",
            language: "bash",
            code: `iostat -xz 1 2
sar -q -s 13:30:00 -e 14:30:00`,
            output: `# (Second 1-second sample shown; row 1 omitted for clarity)
Device            r/s     rkB/s   r_await   w/s     wkB/s   w_await  aqu-sz  %util
nvme0n1         182.0   40960.0     42.6   94.0   18240.0     88.4    16.1  100.0

13:30:01      runq-sz  plist-sz   ldavg-1   ldavg-5  ldavg-15   blocked
13:40:01            2       412      1.12      1.04      0.98         0
13:50:01            1       418      1.45      1.20      1.05         0
14:00:01            3       429      6.88      3.41      1.89         7
14:10:01            2       441     11.92      8.74      4.62        11`
          }
        ],
        prosCons: {
          advantages: [
            "Lightweight, built-in CLI tools work over SSH even when heavy GUI agents or Prometheus scrapers are down.",
            "`sar` captures historical telemetry automatically, making it invaluable for post-incident root-cause analysis.",
            "`vmstat` exposes all four core symptoms (`r`, `b`, `si/so`, `wa`/`st`) on one compact line."
          ],
          disadvantages: [
            "`sysstat` (`iostat`, `sar`) is often not installed or enabled by default on minimal cloud images.",
            "First-line boot-average traps in `vmstat`/`iostat` and misunderstanding `free` vs `available` cause frequent false alarms.",
            "`%util` in `iostat` can be misleading on parallel NVMe/RAID arrays—must pair with `await` and queue depth."
          ],
          useCases: [
            "Triaging slow APIs and separating CPU saturation from storage I/O stalls or hypervisor steal.",
            "Proving whether a server actually needs more RAM (`available` near 0 + `si/so` > 0) vs harmless page caching.",
            "Auditing peak-hour resource history across past days with `sar -f /var/log/sysstat/saDD`."
          ]
        },
        examPoints: [
          "Linux load average = exponentially damped average (1m/5m/15m) of runnable (`R`) + uninterruptible sleep (`D`, I/O wait) tasks—NOT CPU%.",
          "Always compare load average against `nproc` (logical cores); trend `1m > 5m > 15m` means load is increasing.",
          "Ignore row 1 of `vmstat <interval> <count>` and `iostat <interval> <count>`—it is the average since system boot.",
          "`free -h`: `available` indicates real usable RAM; low `free` with high `buff/cache` is normal Linux caching.",
          "`vmstat` `si/so` > 0 = swap thrashing; `wa` = I/O wait; `st` = CPU steal time by hypervisor.",
          "`sar` archives historical stats via `sysstat`; `sar -q` shows load/blocked queue, `sar -r` RAM, `sar -d -p` disks."
        ],
        quickRevision: [
          {
            id: "lnx-q-mon-1",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A 16-core server reports `load average: 6.40, 6.20, 5.90`, while a 2-core server reports `load average: 4.10, 3.80, 3.20`. Which statement is accurate?",
            options: [
              "The 16-core server is more heavily saturated because 6.40 > 4.10",
              "The 2-core server is over 2× oversubscribed (ratio 2.05), while the 16-core server is only ~40% loaded (ratio 0.40)",
              "Both servers have identical CPU% because load averages are independent of core count",
              "Both servers are completely idle because load averages below 10 are always harmless"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Comparing raw load averages across different core counts is a classic mistake.",
              "Correct. Divide by logical cores: 6.40 / 16 = 0.40 (plenty of headroom), whereas 4.10 / 2 = 2.05 (more than double the capacity, threads queueing or stuck in I/O wait).",
              "Incorrect. Load average depends heavily on core count AND includes `D`-state I/O-blocked tasks, not just CPU%.",
              "Incorrect. On a 1- or 2-core box, a load of 4–9 indicates severe contention."
            ],
            answer: "The 2-core server is over 2× oversubscribed (ratio 2.05), while the 16-core server is only ~40% loaded (ratio 0.40)",
            explanation:
              "Always normalize load average by `nproc` (logical CPU cores). `Load / nproc` > 1.0 signals saturation."
          },
          {
            id: "lnx-q-mon-2",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Analyze this `vmstat 1 2` output (second row is live) from a 4-core cloud VM. What is the primary bottleneck?",
            codeSnippet: {
              language: "text",
              code: ` r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st
 1  0      0 912000 184000 4100200   0    0    40    90  410  800  8  2 88  1  1
 3  0      0 910400 184000 4100200   0    0    12    28 1900 4200 14  4 50  0 32`
            },
            options: [
              "Severe disk I/O bottleneck",
              "Swap thrashing due to exhausted RAM",
              "CPU steal time (`st=32%`) caused by hypervisor contention on the cloud host",
              "Kernel panic inside the scheduler"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. `b=0`, `wa=0`, and `bi`/`bo` are tiny—disk I/O is completely idle.",
              "Incorrect. `swpd=0` and `si=0, so=0`—zero swapping is happening.",
              "Correct. `st=32` means 32% of the time the VM wanted a physical CPU, the hypervisor withheld it to run another tenant or throttled burst credits.",
              "Incorrect. A kernel panic halts the system immediately; `vmstat` wouldn't keep reporting."
            ],
            answer: "CPU steal time (`st=32%`) caused by hypervisor contention on the cloud host",
            explanation:
              "High `%st` (steal time) points outside your Linux OS to the cloud hypervisor—typically a noisy neighbor on a shared host or depleted burstable CPU credits (e.g., AWS T-series)."
          },
          {
            id: "lnx-q-mon-3",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "`free -h` displays: `total: 16Gi, used: 3.1Gi, free: 210Mi, buff/cache: 12.7Gi, available: 12.5Gi`. An alert fires saying 'RAM 98% used!'. Should you immediately add more RAM?",
            options: [
              "Yes, because only 210Mi is free and an OOM kill is imminent",
              "No; `buff/cache` is reclaimable Linux page cache, so `12.5Gi` is actually `available` for applications",
              "Yes, because `buff/cache` can only be freed by rebooting",
              "No, because `free` measures swap space, not RAM"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. The alert mistakenly calculates `(total - free) / total` instead of checking `available`.",
              "Correct. Linux uses otherwise-idle RAM to cache disk blocks for performance and drops/reclaims that cache instantly when processes allocate memory. `available: 12.5Gi` means ~78% of RAM is genuinely usable.",
              "Incorrect. Clean page cache is reclaimed automatically under memory pressure with zero reboot.",
              "Incorrect. `free` is on the `Mem:` row (unallocated RAM), separate from the `Swap:` row."
            ],
            answer: "No; `buff/cache` is reclaimable Linux page cache, so `12.5Gi` is actually `available` for applications",
            explanation:
              "Classic Linux mantra: 'unused RAM is wasted RAM.' Always configure memory alerts against `MemAvailable` (`available` column in `free -h`)."
          },
          {
            id: "lnx-q-mon-4",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "When running `vmstat 1 5` during a live CPU spike that started 10 seconds ago, the very first output line shows `id=92%`, while lines 2–5 show `id=4%`. Why?",
            options: [
              "`vmstat` takes 1 second to warm up its random sampler",
              "The first line of `vmstat` is always the cumulative average since boot, not the current 1-second interval",
              "Line 1 measures CPU core 0 while lines 2–5 measure all cores",
              "The CPU spike only started after `vmstat` finished line 1"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `vmstat` reads deterministic kernel counters from `/proc`, not random samples.",
              "Correct. Both `vmstat` and `iostat` emit the boot-to-now cumulative average on their first sample; only subsequent rows reflect the requested interval delta.",
              "Incorrect. `vmstat` always reports aggregate totals across all CPU cores.",
              "Incorrect. Even if a spike started 10 seconds earlier on a host up for 30 days, line 1 would still show ~92% idle."
            ],
            answer: "The first line of `vmstat` is always the cumulative average since boot, not the current 1-second interval",
            explanation:
              "In scripts or live triage, remember to discard line 1 of `vmstat` and the first report block of `iostat` (recent `iostat -y 1 5` skips the first summary automatically)."
          },
          {
            id: "lnx-q-mon-5",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A scheduled report complains that the database slowed down badly yesterday at 03:00 AM, though the server looks healthy right now. Which `sysstat` tool lets you inspect yesterday's archived load average, memory, and disk activity?",
            options: [
              "`top -y 03:00`",
              "`sar` (reading `/var/log/sysstat/saDD` or `/var/log/sa/saDD` with `-f`)",
              "`iostat --history`",
              "`vmstat --yesterday`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `top` only shows live real-time metrics (unless manually run earlier in batch mode to a file).",
              "Correct. `sar` (System Activity Reporter) reads periodic snapshots written by `sadc`/`sysstat-collect.timer`, supporting flags like `-q` (load), `-r` (RAM), `-u` (CPU), `-d -p` (disk), and `-f` for past days.",
              "Incorrect. `iostat` has no `--history` flag and only reads live `/proc/diskstats` deltas.",
              "Incorrect. `vmstat` has no `--yesterday` flag."
            ],
            answer: "`sar` (reading `/var/log/sysstat/saDD` or `/var/log/sa/saDD` with `-f`)",
            explanation:
              "Ensure `sysstat` collection is enabled (`ENABLED=\"true\"` on older Debian/Ubuntu or `systemctl enable --now sysstat-collect.timer`) so historical `saDD` archives exist before incidents occur."
          }
        ]
      }
    ]
  },

  // -------------------------------------------------------------------------
  // Topic 12: Networking Commands
  // -------------------------------------------------------------------------
  {
    id: "lnx-networking",
    title: "12. Networking Commands",
    moduleId: "lnx-mod-ops",
    moduleTitle: "Module 3 · Services, Logs, Networking & Storage",
    summary:
      "Modern Linux networking stack inspection with iproute2 (ip addr, ip route, ss -tulnp vs netstat), connectivity and DNS diagnostics (ping, traceroute, mtr, dig, nslookup, curl), encrypted file transfer (scp, rsync -avz), and Netfilter firewalls (iptables, nftables, ufw).",
    concepts: [
      {
        id: "lnx-net-ip-sockets",
        title: "Interfaces, Routing & Sockets (ip addr, ip route, ss -tulnp vs netstat)",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "IP Configuration & Socket Inspection",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux Admin", "Networking", "Supporting"],
        definition:
          "Modern Linux manages IP addresses, links, ARP/neighbor tables, and routing tables through the `iproute2` suite (`ip`, `ss`), which communicates directly with the kernel via **Netlink** sockets. `ss` (socket statistics) replaces legacy `netstat` (`net-tools`), exposing listening and established TCP/UDP/Unix sockets with owning PIDs via `ss -tulnp`.",
        whyItExists:
          "Legacy `net-tools` (`ifconfig`, `route`, `arp`, `netstat`) have been deprecated for over a decade: `ifconfig` cannot display multiple secondary IPv4 addresses cleanly or advanced policy routing, and `netstat` parses slow `/proc/net/*` text files that stall on busy servers with tens of thousands of sockets. `iproute2` (`ip`, `ss`) is faster, richer, and installed by default on modern distributions.",
        howItWorks:
          "1. `ip` Suite (`iproute2`):\n   • `ip -br a` (brief `ip addr show`) — clean one-line summary of interface name, state (`UP`/`DOWN`/`UNKNOWN`), and IPv4/IPv6 CIDR addresses. Add `-c` for color.\n   • `ip link show` / `sudo ip link set eth0 up|down` — Layer 2 status, MTU (usually 1500; 9000 for jumbo frames), MAC address.\n   • `sudo ip addr add 10.0.1.25/24 dev eth0` — temporary runtime assignment (lost on reboot unless persisted via Netplan, NetworkManager/`nmcli`, or `systemd-networkd`!).\n   • `ip route` (or `ip r`) — shows kernel routing table; look for `default via 10.0.1.1 dev eth0` (default gateway). Test which interface/gateway a packet will take using **`ip route get 8.8.8.8`**!\n   • `ip neigh` — replaces `arp -n` (IP-to-MAC neighbor cache, states `REACHABLE`, `STALE`, `FAILED`).\n2. `ss` Socket Flags (`ss -tulnp`):\n   • `-t` TCP, `-u` UDP, `-l` listening sockets only, `-n` numeric (skip slow reverse-DNS & `/etc/services` lookups!), `-p` process name + PID (requires `sudo`/root to see other users' processes!), `-a` all (listening + established), `-s` summary statistics.\n   • Key columns: `State` (`LISTEN`, `ESTAB`, `TIME-WAIT`, `CLOSE-WAIT`, `SYN-RECV`), `Recv-Q` / `Send-Q` (on `LISTEN` sockets, `Recv-Q` = current queued connections awaiting `accept()`, `Send-Q` = backlog cap!), `Local Address:Port` (**`127.0.0.1:5432` = loopback only; `0.0.0.0:5432` or `[::]:5432` = all interfaces / externally reachable!**).\n3. `ss` vs `netstat` Internals: `ss` queries kernel `tcp_diag` directly over Netlink (`AF_NETLINK`) in binary form—orders of magnitude faster when 50,000+ connections are open—whereas `netstat` scans text files in `/proc/net/tcp`.",
        keyDetails: [
          "Legacy-to-modern replacements: `ifconfig` → `ip addr`, `route -n` → `ip route`, `arp -n` → `ip neigh`, `netstat -tulnp` → `ss -tulnp`.",
          "Changes made with `ip addr add` or `ip route add` are **ephemeral** (vanish on reboot); persist them with Netplan (Ubuntu), `nmcli` (RHEL), or `systemd-networkd`.",
          "Always include `-n` with `ss` (`ss -tulnp`) to prevent slow DNS timeouts and see exact port numbers (e.g., `5432` instead of `postgresql`).",
          "Run `sudo ss -tulnp`—without root privileges, the `Process` (`users:(...)`) column is blank for daemons owned by other users!",
          "Binding to `127.0.0.1:port` accepts ONLY local connections from the same host; binding to `0.0.0.0:port` (or `[::]:port`) accepts connections on all network interfaces.",
          "High `CLOSE-WAIT` counts indicate an **application bug** (remote closed, local app forgot to `close()` the socket!), whereas modest `TIME-WAIT` counts are normal TCP cleanup (2×MSL)."
        ],
        workedExample: {
          title: "Explaining Why a Database Is Unreachable Remotely Even Though the Service Is Running",
          scenario:
            "`systemctl status postgresql` reports `active (running)`, and `psql` works locally on the DB server, yet the app server gets `Connection refused` on port `5432`.",
          expectedOutcome:
            "Running `sudo ss -tulnp | grep 5432` shows `Local Address:Port = 127.0.0.1:5432` instead of `0.0.0.0:5432` (or the private LAN IP). The daemon is only listening on loopback, so remote SYNs are rejected immediately before even reaching the database logic."
        },
        visual: {
          title: "Legacy net-tools vs Modern iproute2 & Kernel Netlink Path",
          caption: "`ip` and `ss` talk directly to the kernel networking stack via binary Netlink sockets, exposing full routing, MTU, and socket queue data.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Deprecated net-tools Suite (/proc/net text parsing)",
            beforeHeaders: ["Legacy Command", "Purpose", "Limitation"],
            beforeRows: [
              ["ifconfig -a", "Interfaces & IPs", "Hides secondary IPs & policy routes"],
              ["route -n", "Routing table", "Basic main table only"],
              ["arp -n", "ARP cache", "IPv4 only"],
              ["netstat -tulnp", "Open sockets", "Slow linear /proc scan at scale"]
            ],
            afterTitle: "Modern iproute2 Equivalents (Netlink)",
            afterTables: [
              {
                name: "Recommended Production Commands",
                headers: ["Modern Command", "Key Useful Flags", "Extra Capability"],
                rows: [
                  ["ip addr", "ip -br -c a", "Compact CIDR view, multiple IPs, IPv6"],
                  ["ip route", "ip route get 8.8.8.8", "Policy tables, exact egress path lookup"],
                  ["ip neigh", "ip -6 neigh", "Unified IPv4 ARP + IPv6 NDP states"],
                  ["ss", "sudo ss -tulnp / -s", "Kernel tcp_diag speed, Recv-Q/Send-Q"]
                ]
              }
            ]
          },
          components: [
            { label: "ip addr / ip link", desc: "Inspects Layer 2 link status, MTU, MAC, and Layer 3 CIDR addresses across IPv4/IPv6." },
            { label: "ip route", desc: "Displays kernel forwarding decisions; `ip route get <ip>` resolves the exact next-hop & source IP." },
            { label: "ss -tulnp", desc: "Instant Netlink view of TCP/UDP listening sockets, ports, bind addresses, queue depths, and PIDs." }
          ],
          walkthroughSteps: [
            "Verify Layer 2/3 link state and IP address with `ip -br a` (confirm interface is `UP` and not `DOWN` or missing an IP).",
            "Confirm default gateway and exact outbound route with `ip route` and `ip route get <dest-ip>`.",
            "Inspect listening services and bind interfaces (`127.0.0.1` vs `0.0.0.0`) with `sudo ss -tulnp`.",
            "Check `ss -s` or `ss -tan state close-wait` if connection exhaustion or app socket leaks are suspected."
          ]
        },
        comparisonTable: {
          title: "Interpreting Key `ss` Bind Addresses & TCP States",
          headers: ["Observed Output", "Meaning", "Operational Implication"],
          rows: [
            ["`127.0.0.1:5432` (LISTEN)", "Bound to loopback only", "Unreachable from other hosts; safe for local-only services"],
            ["`0.0.0.0:80` / `[::]:80`", "Bound to all IPv4 / dual-stack", "Externally reachable (subject to firewall rules)"],
            ["`ESTAB`", "Active established TCP session", "Normal traffic; verify expected peer IP & port"],
            ["`TIME-WAIT`", "Local side closed first, waiting 2×MSL", "Normal TCP safeguard; only problematic if tens of thousands exhaust ephemeral ports"],
            ["`CLOSE-WAIT`", "Remote peer closed; local app hasn't", "Often an application socket-leak bug if count climbs steadily"]
          ]
        },
        examples: [
          {
            title: "Inspecting Interfaces, Exact Route Lookup & ARP Neighbors",
            description: "Fast host networking audit using `iproute2`.",
            language: "bash",
            code: `ip -br a
ip route
ip route get 8.8.8.8
ip neigh`,
            output: `lo               UNKNOWN        127.0.0.1/8 ::1/128
eth0             UP             10.0.1.25/24 fe80::a00:27ff:fe4e:66a1/64

default via 10.0.1.1 dev eth0 proto dhcp src 10.0.1.25 metric 100
10.0.1.0/24 dev eth0 proto kernel scope link src 10.0.1.25 metric 100

8.8.8.8 via 10.0.1.1 dev eth0 src 10.0.1.25 uid 1000
    cache

10.0.1.1 dev eth0 lladdr 02:1a:2b:3c:4d:5e REACHABLE`
          },
          {
            title: "Checking Listening Ports & Socket Summary with `ss`",
            description: "Comparing numeric listening sockets (`sudo ss -tulnp`) and total TCP state counts (`ss -s`).",
            language: "bash",
            code: `sudo ss -tulnp
ss -s`,
            output: `Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
udp   UNCONN 0      0      127.0.0.53%lo:53    0.0.0.0:*         users:(("systemd-resolve",pid=512,fd=13))
tcp   LISTEN 0      128    0.0.0.0:22          0.0.0.0:*         users:(("sshd",pid=782,fd=3))
tcp   LISTEN 0      511    0.0.0.0:80          0.0.0.0:*         users:(("nginx",pid=1140,fd=6),("nginx",pid=1141,fd=6))
tcp   LISTEN 0      244    127.0.0.1:5432      0.0.0.0:*         users:(("postgres",pid=905,fd=5))

Total: 194
TCP:   18 (estab 6, closed 4, orphaned 0, timewait 4)`
          }
        ],
        prosCons: {
          advantages: [
            "`ip` and `ss` communicate over binary Netlink (`tcp_diag`), staying fast even with 100,000+ open sockets.",
            "Unified tooling for IPv4, IPv6, policy routing, network namespaces (`ip netns`), and VXLAN/bridge devices.",
            "`ip -br` and `ss -tulnp` give concise, script-friendly output."
          ],
          disadvantages: [
            "Syntax differs from legacy `ifconfig`/`netstat` found in older textbooks and exam banks.",
            "Runtime `ip addr`/`ip route` edits vanish after reboot unless persisted in distro network configs.",
            "Without `sudo`, `ss -p` silently hides owning PIDs for processes belonging to other users."
          ],
          useCases: [
            "Diagnosing which process owns a conflicting port (`Address already in use`).",
            "Verifying whether a service listens on loopback (`127.0.0.1`) vs all interfaces (`0.0.0.0`).",
            "Tracing multi-homed routing paths and VPN routes with `ip route get`."
          ]
        },
        examPoints: [
          "Modern `iproute2` replaces `net-tools`: `ip addr` (`ifconfig`), `ip route` (`route`), `ip neigh` (`arp`), `ss` (`netstat`).",
          "`ss -tulnp`: `-t` TCP, `-u` UDP, `-l` listening, `-n` numeric (no DNS), `-p` PID/process (needs `sudo` for all users).",
          "`127.0.0.1:port` binds loopback only (local host); `0.0.0.0:port` or `[::]:port` binds all interfaces.",
          "`ip route get <IP>` shows the exact outgoing interface, gateway, and source IP the kernel will pick.",
          "`CLOSE-WAIT` buildup points to the local application failing to close sockets after the remote peer disconnected."
        ],
        quickRevision: [
          {
            id: "lnx-q-ip-1",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which command is the modern `iproute2` equivalent of `sudo netstat -tulnp`, and why is it significantly faster on high-traffic servers?",
            options: [
              "`sudo ss -tulnp` — reads binary kernel socket state via Netlink (`tcp_diag`) instead of scanning `/proc/net` text files",
              "`sudo ip addr -tulnp` — caches DNS lookups inside `/etc/hosts`",
              "`sudo ping -tulnp` — probes localhost ports over ICMP",
              "`sudo arp -tulnp` — reads sockets from the L2 switch table"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. `ss` (socket statistics) uses the kernel's Netlink socket interface directly, avoiding slow text parsing of massive `/proc/net/tcp` files.",
              "Incorrect. `ip addr` displays IP addresses on interfaces, not listening sockets, and has no `-tulnp` flags.",
              "Incorrect. `ping` sends ICMP echo requests and cannot list local listening sockets.",
              "Incorrect. `arp` only shows IP-to-MAC address mappings."
            ],
            answer: "`sudo ss -tulnp` — reads binary kernel socket state via Netlink (`tcp_diag`) instead of scanning `/proc/net` text files",
            explanation:
              "On servers with tens of thousands of connections, `netstat` can freeze for seconds while `ss` finishes in milliseconds."
          },
          {
            id: "lnx-q-ip-2",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Based on the `sudo ss -tulnp` line below, why does a remote client at `10.0.1.50` receive `Connection refused` when connecting to `10.0.1.25:6379` even with the firewall disabled?",
            codeSnippet: {
              language: "text",
              code: `tcp   LISTEN 0   511   127.0.0.1:6379   0.0.0.0:*   users:(("redis-server",pid=1402,fd=6))`
            },
            options: [
              "Port 6379 only accepts UDP packets",
              "Redis is bound exclusively to the loopback address `127.0.0.1`, not `0.0.0.0` or `10.0.1.25`",
              "`Send-Q = 511` means 511 clients have blocked the port",
              "The `0.0.0.0:*` Peer Address blocks all RFC 1918 private IPs"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. The Netid column explicitly shows `tcp`.",
              "Correct. Binding to `127.0.0.1:6379` tells the kernel to accept TCP handshakes only on the loopback interface `lo`; connections arriving on `eth0` (`10.0.1.25`) get RST (`Connection refused`).",
              "Incorrect. On a `LISTEN` socket, `Send-Q` is the maximum listen backlog capacity (511), not current blocked clients (`Recv-Q` is 0).",
              "Incorrect. `Peer Address 0.0.0.0:*` simply means the listening socket accepts connections from any remote IP/port."
            ],
            answer: "Redis is bound exclusively to the loopback address `127.0.0.1`, not `0.0.0.0` or `10.0.1.25`",
            explanation:
              "Fix only if remote access is genuinely intended (and authenticated/firewalled!): bind Redis to `10.0.1.25` or configure a VPN/SSH tunnel instead of exposing Redis publicly."
          },
          {
            id: "lnx-q-ip-3",
            type: "Technical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "You run `ss -tulnp` as a regular non-root user, and the `Process` column is blank for Nginx and SSHD. What is the reason?",
            options: [
              "Kernel sockets do not belong to processes",
              "Reading PID/program names for sockets owned by other users requires elevated privileges (`sudo`)",
              "The `-n` flag suppresses process names",
              "Both daemons are UDP-only"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Every user-space socket has an owning process descriptor.",
              "Correct. Linux protects `/proc/<pid>/fd` visibility across users; running `sudo ss -tulnp` reveals `users:((\"nginx\",pid=...))`.",
              "Incorrect. `-n` disables DNS/service-name resolution (port numbers and IPs), not process names.",
              "Incorrect. Nginx (80/443) and SSHD (22) are TCP services."
            ],
            answer: "Reading PID/program names for sockets owned by other users requires elevated privileges (`sudo`)",
            explanation:
              "Non-root users can still see socket states, IPs, and ports—plus PIDs for their OWN processes—but must use `sudo` to inspect root- or service-owned PIDs."
          },
          {
            id: "lnx-q-ip-4",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A multi-homed server has three interfaces (`eth0`, `eth1`, `tun0`). You want to know the exact interface, next-hop gateway, and source IP the Linux kernel will choose when sending a packet to `192.168.50.10`. Which command answers this directly?",
            options: [
              "`ip route get 192.168.50.10`",
              "`ip addr show 192.168.50.10`",
              "`ss -r 192.168.50.10`",
              "`ip link set eth0 up`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. `ip route get <dst>` executes the actual kernel route lookup (including policy rules and longest-prefix match) and prints `via <gw> dev <iface> src <ip>`.",
              "Incorrect. `ip addr show` inspects local interface addresses, not routes to a remote destination.",
              "Incorrect. `ss` inspects sockets and has no `-r` route-lookup mode like that.",
              "Incorrect. `ip link set eth0 up` changes interface state without inspecting routing."
            ],
            answer: "`ip route get 192.168.50.10`",
            explanation:
              "`ip route get` is indispensable when debugging VPN split-tunneling, Docker bridges, and asymmetric routing."
          },
          {
            id: "lnx-q-ip-5",
            type: "Debugging",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An engineer sees 4,800 sockets in `CLOSE-WAIT` owned by a Java microservice in `ss -tanp`. What does `CLOSE-WAIT` specifically indicate?",
            options: [
              "The remote client finished closing the TCP connection, and the local Java application has NOT called `close()` on its socket yet",
              "Normal 2×MSL cleanup after the Java service initiated shutdown",
              "Firewall dropping incoming SYN packets",
              "A DNS timeout during TLS handshake"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. In the TCP state machine, receiving a FIN sends the passive closer into `CLOSE-WAIT` until the local process explicitly closes its socket descriptor—a classic connection/FD leak in application code.",
              "Incorrect. Normal 2×MSL cleanup after the local side initiates close is `TIME-WAIT`, not `CLOSE-WAIT`.",
              "Incorrect. Dropped SYNs prevent connections from establishing (`SYN-SENT`/`SYN-RECV`), not `CLOSE-WAIT`.",
              "Incorrect. DNS happens before TCP socket connection states."
            ],
            answer: "The remote client finished closing the TCP connection, and the local Java application has NOT called `close()` on its socket yet",
            explanation:
              "Contrast `TIME-WAIT` (active closer waiting briefly for delayed packets—usually harmless) vs `CLOSE-WAIT` (passive closer stuck—almost always an application resource leak until `close()` is called)."
          }
        ]
      },
      {
        id: "lnx-net-diag-transfer",
        title: "Diagnostics, DNS, HTTP & Transfers (ping, traceroute, mtr, dig, curl, scp, rsync)",
        difficulty: "Intermediate",
        estimatedReadMins: 9,
        subtopic: "Connectivity, DNS, HTTP & File Sync",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux Admin", "Networking", "Supporting"],
        definition:
          "Beyond inspecting local sockets, Linux admins diagnose remote reachability and transfer artifacts with layered CLI tools: `ping` (ICMP reachability/RTT), `traceroute`/`mtr` (hop-by-hop path & packet loss), `dig`/`nslookup` (DNS resolution), `curl` (HTTP/TLS debugging), and `scp`/`rsync` (SSH-encrypted file copy & delta synchronization).",
        whyItExists:
          "Saying 'the network is down' wastes hours. Testing each layer independently—ICMP vs routing hops vs DNS vs HTTP headers/TLS—isolates whether a failure is an expired certificate, a broken DNS record, a dropped firewall hop, or a misconfigured web server. And for transferring gigabytes of backups or deploys, `rsync` saves massive bandwidth compared to naive `scp`.",
        howItWorks:
          "1. Reachability & Path Tracing:\n   • `ping -c 4 8.8.8.8` — sends ICMP Echo Requests (`-c` stops automatically; Linux `ping` runs forever unlike Windows!). **Trap**: blocked ICMP does NOT prove a web server is dead—many firewalls/cloud hosts drop ICMP while allowing TCP 443!\n   • `traceroute` / `mtr -rwzbc 20 example.com` — sends probes with incrementing IP **TTL** (1, 2, 3...) so each router returns ICMP Time Exceeded, revealing hops. `mtr` combines `ping` + `traceroute` continuously. **Trap**: 100% loss at a *middle* hop with 0% loss at the *final* destination simply means that router rate-limits ICMP replies (control-plane policing), NOT packet drops on forwarding traffic!\n2. DNS Resolution (`dig` vs `nslookup`):\n   • Order of name lookup is governed by `/etc/nsswitch.conf` (`hosts: files dns`), meaning **`/etc/hosts`** is normally checked BEFORE DNS servers in `/etc/resolv.conf`!\n   • `dig example.com +short` (clean IP output), `dig @8.8.8.8 example.com MX` (query a specific DNS server and record type like `A`, `AAAA`, `CNAME`, `MX`, `TXT`), `dig -x 8.8.8.8` (reverse PTR lookup). Note: **`dig` queries DNS directly and bypasses `/etc/hosts`**, whereas `ping`/`curl`/`getent hosts` obey `nsswitch.conf`!\n   • `nslookup` is simpler/cross-platform (exists on Windows too), though `dig` gives far richer DNSSEC/TTL/flags (`NOERROR`, `NXDOMAIN`, `SERVFAIL`).\n3. HTTP/TLS Debugging (`curl`):\n   • `curl -I https://example.com` — HTTP **HEAD** request (response headers only!).\n   • `curl -v https://example.com` — verbose DNS, TCP, TLS handshake, request & response headers.\n   • `curl -L` — follow `301`/`302` redirects (curl does NOT follow redirects by default!).\n   • `curl -sS -o /dev/null -w \"%{http_code} %{time_total}s\\n\" URL` — silent scripted health check that still prints errors (`-S`).\n   • `curl -X POST -H 'Content-Type: application/json' -d '{\"k\":\"v\"}' URL`.\n4. File Transfer (`scp` vs `rsync`):\n   • `scp -P 2222 -r ./dir user@host:/dest/` — notice **uppercase `-P`** for port in `scp` (whereas `ssh` uses **lowercase `-p`**!). Copies everything blindly over SSH.\n   • **`rsync -avz --dry-run /src/ user@host:/dest/`**: `-a` archive (recursive + preserves symlinks, perms, timestamps, owner/group), `-v` verbose, `-z` gzip compression in transit, `--delete` mirrors deletions (**dangerous—always test with `-n`/`--dry-run` first!**).\n   • **FAMOUS `rsync` TRAILING-SLASH TRAP**: `rsync -av src/ dest/` copies the **CONTENTS** of `src` directly into `dest/`; `rsync -av src dest/` (NO trailing slash!) copies the **`src` DIRECTORY itself**, creating `dest/src/`!",
        keyDetails: [
          "On Linux, `ping` runs infinitely until Ctrl+C unless you pass `-c <count>`; blocked ICMP does NOT imply TCP 80/443 is unreachable.",
          "In `mtr`/`traceroute`, packet loss at an intermediate hop that disappears at the final destination is normal ICMP rate-limiting—not real traffic loss.",
          "`dig` queries DNS servers directly and **ignores `/etc/hosts`**, whereas `getent hosts <name>`, `ping`, and `curl` follow `/etc/nsswitch.conf` (usually checking `/etc/hosts` first).",
          "`curl` does NOT follow HTTP 301/302 redirects unless `-L` is passed; `-I` sends HEAD (headers only); `-v` prints TCP, TLS, and HTTP header details.",
          "`scp` uses uppercase **`-P`** for custom SSH port (`ssh` uses lowercase **`-p`**); `rsync` uses `-e 'ssh -p 2222'`.",
          "**`rsync` trailing slash trap**: `src/` = contents inside `dest/`; `src` = creates `dest/src/`. Always preview `--delete` with `-n` / `--dry-run` first!"
        ],
        workedExample: {
          title: "Tracking Down a Mysterious DNS Mismatch (`curl` Works, `dig` Fails)",
          scenario:
            "`curl -I https://api.internal.local` returns `200 OK` connecting to `10.0.1.99`, yet `dig api.internal.local +short` returns empty (`NXDOMAIN`).",
          expectedOutcome:
            "Check `/etc/nsswitch.conf` (`hosts: files dns`) and `/etc/hosts`—a stale manual override `10.0.1.99 api.internal.local` exists in `/etc/hosts`! `curl` reads `nsswitch.conf` so it hits `/etc/hosts`, whereas `dig` talks directly to the DNS resolver in `/etc/resolv.conf`. Confirm with `getent hosts api.internal.local`."
        },
        visual: {
          title: "The rsync Trailing-Slash Trap & Layered Network Debug Flow",
          caption: "A single trailing slash on the source path in `rsync` changes whether the directory itself or only its contents are copied.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Source Path & Destination Command",
            beforeHeaders: ["Command", "Trailing `/` on Source?", "Destination Before"],
            beforeRows: [
              ["rsync -avz /data/app/ /backup/", "YES (`/data/app/`)", "/backup/ (empty)"],
              ["rsync -avz /data/app  /backup/", "NO (`/data/app`)", "/backup/ (empty)"]
            ],
            afterTitle: "Resulting Filesystem Layout",
            afterTables: [
              {
                name: "What Lands Inside /backup/",
                headers: ["Command Variant", "Contents Created", "Mental Model"],
                rows: [
                  ["/data/app/ (slash)", "/backup/index.js, /backup/config.yml", "Copy contents OF app/"],
                  ["/data/app (no slash)", "/backup/app/index.js, /backup/app/config.yml", "Copy the app directory itself"]
                ]
              }
            ]
          },
          components: [
            { label: "Trailing slash (`src/`)", desc: "Copies everything INSIDE `src/` directly into `dest/` without creating an extra nested `src` folder." },
            { label: "No trailing slash (`src`)", desc: "Copies the `src` folder itself into `dest/`, resulting in `dest/src/...`." },
            { label: "--dry-run (-n)", desc: "Prints every file rsync would copy or `--delete` without touching any data." }
          ],
          walkthroughSteps: [
            "Check connectivity layer by layer: `ping -c 3 <ip>` → `mtr -rw <ip>` → `dig +short <domain>` → `curl -vL <url>`.",
            "Remember `/etc/hosts` precedes DNS in `/etc/nsswitch.conf`, so compare `dig` with `getent hosts`.",
            "For one-off small transfers, use `scp -P 2222`; for large or repeated syncs, use `rsync -avz`.",
            "Before running `rsync --delete`, ALWAYS append `-n` (`--dry-run`) to confirm no extra trailing slash wipes destination data!"
          ]
        },
        comparisonTable: {
          title: "`scp` vs `rsync` vs `curl` vs `dig` Quick Reference",
          headers: ["Tool", "Layer / Protocol", "Custom Port Flag", "Standout Feature"],
          rows: [
            ["`ping -c 4`", "ICMP (L3)", "N/A (no ports)", "RTT latency & packet loss check"],
            ["`mtr -rwzbc 20`", "ICMP/UDP TTL", "N/A", "Live hop-by-hop loss report (traceroute + ping)"],
            ["`dig @dns name`", "DNS (UDP/TCP 53)", "`-p <port>`", "Raw DNS records, TTL, flags (bypasses `/etc/hosts`)"],
            ["`curl -vIL`", "HTTP/HTTPS (L7)", "Inside URL `:port`", "Inspect redirects, TLS cert, headers, timing"],
            ["`scp`", "SSH (TCP 22)", "`-P <port>` (UPPER!)", "Simple full copy; no resume/delta"],
            ["`rsync -avz`", "SSH / rsyncd", "`-e 'ssh -p <port>'`", "Delta sync, resumes, preserves metadata, `--dry-run`"]
          ]
        },
        examples: [
          {
            title: "Layered Diagnostics: `ping`, `dig`, and `curl -I` / `-v`",
            description: "Testing ICMP, DNS resolution status (`NOERROR` vs `NXDOMAIN`), and HTTP response headers without body clutter.",
            language: "bash",
            code: `ping -c 3 1.1.1.1
dig @8.8.8.8 example.com A +noall +answer
curl -sIL --max-time 5 https://example.com | head -n 8`,
            output: `PING 1.1.1.1 (1.1.1.1) 56(84) bytes of data.
64 bytes from 1.1.1.1: icmp_seq=1 ttl=57 time=11.4 ms
64 bytes from 1.1.1.1: icmp_seq=2 ttl=57 time=11.2 ms
64 bytes from 1.1.1.1: icmp_seq=3 ttl=57 time=11.6 ms
--- 1.1.1.1 ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2003ms

example.com.            300     IN      A       93.184.216.34

HTTP/2 200
content-type: text/html; charset=UTF-8
cache-control: max-age=604800
server: ECAcc (nyd/D11E)`
          },
          {
            title: "Safe Incremental Backup Using `rsync -avz --dry-run` Over Custom SSH Port",
            description: "Previewing a mirror sync first (`-n`) before deleting stale destination files.",
            language: "bash",
            code: `scp -P 2222 ./release.tar.gz deploy@10.0.1.40:/tmp/
rsync -avzn --delete -e "ssh -p 2222" /var/www/site/ deploy@10.0.1.40:/var/www/site/`,
            output: `release.tar.gz                                100%   14MB  42.1MB/s   00:00
sending incremental file list
deleting old-bundle.92af.js
index.html
assets/app.c41e.js

sent 418 bytes  received 31 bytes  898.00 bytes/sec
total size is 12,480,112  speedup is 27,795.35 (DRY RUN)`
          }
        ],
        prosCons: {
          advantages: [
            "`rsync` transmits only changed byte deltas, compresses on the wire (`-z`), preserves permissions (`-a`), and supports safe `--dry-run` previews.",
            "`dig` exposes authoritative DNS answers, TTLs, and error codes (`NXDOMAIN`/`SERVFAIL`) cleanly for scripting.",
            "`curl -v` exposes every step of DNS, TCP connect, TLS negotiation, and HTTP headers."
          ],
          disadvantages: [
            "`rsync --delete` with a wrong trailing slash or empty variable can irreversibly wipe a destination directory.",
            "`ping` and `traceroute` often trigger false conclusions when middle routers or cloud firewalls filter ICMP.",
            "`scp`'s uppercase `-P` vs `ssh`'s lowercase `-p` trips up admins regularly."
          ],
          useCases: [
            "Checking DNS propagation across specific resolvers (`dig @1.1.1.1` vs `dig @8.8.8.8`).",
            "Scripting API readiness probes in CI/CD or cron with `curl -fsS`.",
            "Deploying static builds or mirroring database dumps over SSH with `rsync -avz`."
          ]
        },
        examPoints: [
          "`dig` queries DNS directly (bypasses `/etc/hosts`); `ping`, `curl`, and `getent hosts` follow `/etc/nsswitch.conf` (`files` before `dns`).",
          "`mtr` showing loss at hop 3 but 0% at the final hop = ICMP rate-limiting on hop 3, NOT real transit packet loss.",
          "`curl -I` = HEAD headers only; `-L` = follow redirects; `-v` = verbose handshake + headers; `-sS` = silent except errors.",
          "`scp` uses uppercase **`-P`** for port; `ssh` uses lowercase **`-p`**; `rsync` uses `-e 'ssh -p <port>'`.",
          "**`rsync` trailing-slash rule**: `rsync -av src/ dest/` copies contents INTO `dest/`; `rsync -av src dest/` creates `dest/src/`."
        ],
        quickRevision: [
          {
            id: "lnx-q-diag-1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Directory `/srv/web` contains `index.html` and `app.js`. Directory `/tmp/bak` is empty. What is created inside `/tmp/bak` after running `rsync -av /srv/web/ /tmp/bak/` vs `rsync -av /srv/web /tmp/bak/`?",
            options: [
              "Both commands produce the exact same layout: `/tmp/bak/index.html` and `/tmp/bak/app.js`",
              "With trailing slash (`/srv/web/`): `/tmp/bak/index.html` & `app.js`. Without trailing slash (`/srv/web`): `/tmp/bak/web/index.html` & `/tmp/bak/web/app.js`",
              "With trailing slash: creates `/tmp/bak/web/`; without trailing slash: copies contents directly",
              "Without trailing slash, `rsync` refuses to copy directories and fails"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. In `rsync`, a trailing slash on the SOURCE directory is semantically significant.",
              "Correct. `src/` means 'the contents inside `src`'; `src` (no slash) means 'the directory `src` itself and its contents'.",
              "Incorrect. That reverses the actual `rsync` rule.",
              "Incorrect. `-a` includes `-r` (recursive), so directories copy cleanly either way."
            ],
            answer: "With trailing slash (`/srv/web/`): `/tmp/bak/index.html` & `app.js`. Without trailing slash (`/srv/web`): `/tmp/bak/web/index.html` & `/tmp/bak/web/app.js`",
            explanation:
              "Memorize: trailing slash on the source = 'slash opens the folder and pours its contents out'. Always run `-n` (`--dry-run`) before adding `--delete`!"
          },
          {
            id: "lnx-q-diag-2",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "`mtr -rwzc 50 db.partner.com` reports **80% packet loss at hop 4** (`core-rtr.isp.net`), **0% loss at hop 5**, and **0% loss at the final hop (hop 9)**. How should you interpret this?",
            options: [
              "Hop 4 is failing and dropping 80% of all customer packets",
              "Hop 4 is merely rate-limiting ICMP Time Exceeded replies generated by its CPU while forwarding transit packets normally at 100%",
              "DNS resolution failed between hops 4 and 5",
              "Your local NIC MTU is wrong"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. If hop 4 truly dropped 80% of transit traffic, hops 5 through 9 would also show ≥80% loss.",
              "Correct. Routers prioritize forwarding data packets over generating ICMP error replies. Loss that does NOT propagate to subsequent hops and the destination is harmless ICMP control-plane throttling.",
              "Incorrect. `mtr` already resolved the destination before sending probes along hops.",
              "Incorrect. An MTU black hole would drop large packets to the final hop too, not just hop 4."
            ],
            answer: "Hop 4 is merely rate-limiting ICMP Time Exceeded replies generated by its CPU while forwarding transit packets normally at 100%",
            explanation:
              "Real packet loss begins at some hop and **persists all the way to the destination hop**."
          },
          {
            id: "lnx-q-diag-3",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An engineer adds `10.0.0.50 staging.example.com` to `/etc/hosts`. Afterward, `curl http://staging.example.com` connects to `10.0.0.50`, yet `dig staging.example.com` still returns the old public IP `198.51.100.7`. Why?",
            options: [
              "`curl` ignores `/etc/hosts` and caches old IPs",
              "`dig` queries DNS servers directly (bypassing `/etc/nsswitch.conf` and `/etc/hosts`), whereas `curl` uses libc name resolution obeying `nsswitch.conf`",
              "`/etc/hosts` only applies after a full server reboot",
              "`dig` requires `sudo` to read `/etc/hosts`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `curl` connected to `10.0.0.50`, proving it DID read `/etc/hosts`.",
              "Correct. DNS debugging tools (`dig`, `nslookup`, `host`) intentionally query resolvers listed in `/etc/resolv.conf` directly, bypassing `/etc/hosts`. Use `getent hosts staging.example.com` to test actual OS resolution order.",
              "Incorrect. Edits to `/etc/hosts` take effect immediately without rebooting.",
              "Incorrect. `/etc/hosts` is world-readable (`0644`), and `dig` never reads it regardless of privileges."
            ],
            answer: "`dig` queries DNS servers directly (bypassing `/etc/nsswitch.conf` and `/etc/hosts`), whereas `curl` uses libc name resolution obeying `nsswitch.conf`",
            explanation:
              "When debugging weird hostname mismatches, always compare `dig <host>` (DNS only) against `getent hosts <host>` (`nsswitch.conf`: `/etc/hosts` + DNS + mDNS)."
          },
          {
            id: "lnx-q-diag-4",
            type: "Technical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which command copies `backup.sql` to remote host `10.0.2.8` over custom SSH port `2222`?",
            options: [
              "`scp -p 2222 backup.sql user@10.0.2.8:/tmp/`",
              "`scp -P 2222 backup.sql user@10.0.2.8:/tmp/`",
              "`ssh -P 2222 backup.sql user@10.0.2.8:/tmp/`",
              "`rsync -P 2222 backup.sql user@10.0.2.8:/tmp/`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. In `scp`, lowercase `-p` means 'preserve modification times, access times, and modes'—NOT port!",
              "Correct. `scp` uses uppercase **`-P`** to specify the remote SSH port (whereas `ssh` itself uses lowercase **`-p`**).",
              "Incorrect. `ssh` is for remote shell/command execution, not copying local files with that syntax, and uses `-p` for port.",
              "Incorrect. In `rsync`, `-P` means `--partial --progress`; to specify SSH port use `-e 'ssh -p 2222'`."
            ],
            answer: "`scp -P 2222 backup.sql user@10.0.2.8:/tmp/`",
            explanation:
              "Classic CLI flag collision: `ssh -p 2222`, `scp -P 2222` (lowercase `-p` = preserve timestamps), `rsync -e 'ssh -p 2222'` (`-P` = progress + partial)."
          },
          {
            id: "lnx-q-diag-5",
            type: "Technical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "You want `curl` to fetch ONLY HTTP response headers while automatically following any `301`/`302` redirects. Which flags should you pass?",
            options: [
              "`curl -X GET -v`",
              "`curl -I -L`",
              "`curl -r -s`",
              "`curl -d -o`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `-X GET` fetches the entire response body, and `-v` does not follow redirects.",
              "Correct. `-I` (`--head`) requests HTTP headers only via HEAD, and `-L` (`--location`) follows 3xx `Location` redirects.",
              "Incorrect. `-r` specifies a byte range, not redirects.",
              "Incorrect. `-d` sends POST body data, and `-o` writes output to a file."
            ],
            answer: "`curl -I -L`",
            explanation:
              "`curl -IL https://example.com` is the standard quick check for redirect chains (HTTP→HTTPS) and response headers like `Server`, `Cache-Control`, and `Strict-Transport-Security`."
          }
        ]
      },
      {
        id: "lnx-net-firewall",
        title: "Linux Firewalls (iptables, nftables & ufw)",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Packet Filtering & Netfilter",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux Admin", "Networking", "Security", "Supporting"],
        definition:
          "The Linux kernel enforces host-level packet filtering, NAT, and packet mangling through **Netfilter** hooks. Administrators configure Netfilter via three layered tools: **`iptables`** (legacy rule CLI with separate `ip6tables`), **`nftables`** (`nft`, the modern unified replacement for IPv4/IPv6/ARP/bridge), and **`ufw`** (Uncomplicated Firewall—a beginner-friendly frontend on Ubuntu/Debian that translates simple commands into `iptables`/`nftables` rules). RHEL-family distros similarly use `firewalld`.",
        whyItExists:
          "Binding a service only to trusted ports isn't enough when packages automatically listen on `0.0.0.0` or attackers scan open subnets. A host firewall drops unauthorized inbound packets in kernel space before they ever reach application sockets—and enforces stateful tracking so outgoing connections receive replies safely without opening wide inbound ports.",
        howItWorks:
          "1. Netfilter Chains (`iptables` `filter` table):\n   • **`INPUT`** — packets destined FOR this local host itself.\n   • **`OUTPUT`** — packets originating FROM this local host.\n   • **`FORWARD`** — packets merely routed THROUGH this host (routers, Docker/NAT gateways).\n   • Other tables: **`nat`** (`PREROUTING`, `POSTROUTING`, `OUTPUT` for DNAT/SNAT/MASQUERADE) and `mangle` (packet headers/TTL).\n2. Rule Evaluation (`iptables`):\n   • Evaluated **strictly top-to-bottom — FIRST MATCH WINS**! Once a packet matches `-j ACCEPT`, `-j DROP` (silent discard), or `-j REJECT` (sends TCP RST/ICMP error), later rules in that chain are skipped.\n   • If no rule matches, the chain's **default policy** applies (`-P INPUT DROP` or `ACCEPT`).\n   • **Stateful tracking**: `-m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT` allows return traffic for outbound requests without opening random ephemeral ports!\n   • **Key Trap**: Rules added via `iptables -A` are **volatile** (lost on reboot unless saved with `iptables-save` / `netfilter-persistent save`!). Appending (`-A`) a `DROP` at the end works, whereas **inserting (`-I INPUT 1`)** a `DROP` at position 1 blocks everything below it—including SSH!\n3. `nftables` (`nft`):\n   • Modern default in Debian 10+, Ubuntu 20.04+, RHEL 8/9+. Replaces `iptables`, `ip6tables`, `arptables`, and `ebtables` with ONE unified `inet` family (IPv4 + IPv6 together!).\n   • Uses atomic ruleset swaps (no half-applied rule glitches), sets/maps for O(1)/O(log n) lookups of thousands of IPs, and cleaner syntax: `nft list ruleset`.\n4. `ufw` (Uncomplicated Firewall):\n   • Simple CLI: `sudo ufw allow OpenSSH` (or `22/tcp`), `sudo ufw allow from 10.0.1.0/24 to any port 5432 proto tcp`, `sudo ufw default deny incoming`, `sudo ufw status numbered`, `sudo ufw delete <num>`.\n   • **GOLDEN LOCKOUT RULE**: ALWAYS run **`sudo ufw allow OpenSSH`** (or `22/tcp`) **BEFORE** `sudo ufw enable`! Note also: **Docker Trap**—Docker manipulates `iptables`/`FORWARD` directly and can expose container ports publicly even when `ufw` appears to block them!",
        keyDetails: [
          "`iptables` evaluates rules **top-to-bottom, first match wins**; if nothing matches, the chain's default policy (`ACCEPT`/`DROP`) decides.",
          "`DROP` silently discards packets (causes client timeouts); `REJECT` immediately sends back an ICMP error or TCP RST (causes fast `Connection refused`).",
          "`INPUT` filters traffic destined to local sockets; `FORWARD` filters routed/container traffic; `OUTPUT` filters traffic generated locally.",
          "`iptables` requires separate `ip6tables` for IPv6; `nftables` (`inet` table) unifies IPv4 and IPv6 with atomic updates and high-performance IP sets.",
          "Always allow SSH (plus loopback `lo` and `ESTABLISHED,RELATED` in raw `iptables`) **BEFORE** setting default policy `DROP` or running `ufw enable`!",
          "Raw `iptables` commands are lost on reboot unless saved (`netfilter-persistent save` / `iptables-save`). Docker bypasses `ufw` `INPUT` rules by writing to the `FORWARD`/`DOCKER` chains."
        ],
        workedExample: {
          title: "Safely Enabling `ufw` Without Locking Out Your Active SSH Session",
          scenario:
            "You SSH into a fresh Ubuntu VM (`eth0` public IP) running Nginx on ports 80/443 and PostgreSQL on port 5432 (needed only by internal subnet `10.0.1.0/24`).",
          expectedOutcome:
            "Configure rules BEFORE enabling: `sudo ufw default deny incoming`, `sudo ufw default allow outgoing`, `sudo ufw allow 22/tcp`, `sudo ufw allow 80,443/tcp`, `sudo ufw allow from 10.0.1.0/24 to any port 5432 proto tcp`, and only then `sudo ufw enable` and verify with `sudo ufw status verbose` (keep your current SSH open while testing a second login!)."
        },
        visual: {
          title: "Netfilter Packet Traversal: INPUT vs FORWARD vs OUTPUT",
          caption: "Incoming packets hit `PREROUTING`, then a routing decision splits local delivery (`INPUT`) from routed/Docker traffic (`FORWARD`).",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "nic",
                title: "NIC Ingress",
                subtitle: "PREROUTING (nat/mangle)",
                items: ["DNAT / port forward", "Checks dest IP"],
                tone: "neutral"
              },
              {
                id: "route",
                title: "Routing Decision",
                subtitle: "Local IP or Transit?",
                items: ["Own host -> INPUT", "Other host -> FORWARD"],
                tone: "accent"
              },
              {
                id: "input",
                title: "INPUT Chain",
                subtitle: "Local Processes",
                items: ["First match wins", "ACCEPT / DROP / REJECT", "Local Socket (sshd/nginx)"],
                tone: "success"
              },
              {
                id: "fwd",
                title: "FORWARD Chain",
                subtitle: "Routers / Docker",
                items: ["Bypasses INPUT!", "POSTROUTING (SNAT)", "Docker exposes here"],
                tone: "warn"
              }
            ],
            links: [
              { from: "nic", to: "route", label: "packet arrives" },
              { from: "route", to: "input", label: "for this host" },
              { from: "route", to: "fwd", label: "routed / container" }
            ]
          },
          components: [
            { label: "PREROUTING", desc: "Runs before routing decision; used by NAT (`DNAT`) to rewrite destination IP/ports." },
            { label: "INPUT Chain", desc: "Filters packets addressed to processes running on the Linux host itself (where `ufw allow` lives)." },
            { label: "FORWARD Chain", desc: "Filters packets forwarded to another interface, VM, or Docker container bridge." }
          ],
          walkthroughSteps: [
            "Packet arrives at the NIC and enters `PREROUTING` (where DNAT can rewrite destination ports, e.g., Docker `-p 8080:80`).",
            "Kernel routing checks if the destination IP belongs to this host (`INPUT`) or another host/container (`FORWARD`).",
            "In `iptables` / `nftables`, rules in the chosen chain are matched top-to-bottom; first match terminates evaluation.",
            "Matched `ACCEPT` delivers to local socket or sends to `POSTROUTING` (SNAT/MASQUERADE) and egress NIC."
          ]
        },
        comparisonTable: {
          title: "`iptables` vs `nftables` vs `ufw`",
          headers: ["Feature", "`iptables` (Legacy)", "`nftables` (`nft`)", "`ufw` (Frontend)"],
          rows: [
            ["Role", "Direct legacy Netfilter CLI", "Modern kernel Netfilter CLI", "Human-friendly wrapper (Ubuntu/Debian)"],
            ["IPv4 + IPv6", "Separate (`iptables` & `ip6tables`)", "Unified `inet` family table", "Manages both automatically"],
            ["Atomic Updates", "No (line-by-line reload)", "Yes (atomic ruleset swap)", "Delegates to backend"],
            ["Rule Performance", "Linear scan O(n) unless `ipset`", "Native sets/maps O(1)/O(log n)", "Same as backend"],
            ["Persistence", "Manual (`iptables-save`)", "`/etc/nftables.conf`", "Automatic across reboots"]
          ]
        },
        examples: [
          {
            title: "Inspecting & Writing Stateful `iptables` and `nftables` Rules",
            description: "Showing numbered rules (`-L -n -v --line-numbers`), allowing loopback + established traffic + SSH, and viewing `nft list ruleset`.",
            language: "bash",
            code: `# Inspect iptables with packet counters and line numbers (numeric!)
sudo iptables -L INPUT -n -v --line-numbers

# Stateful baseline (always allow lo, ESTABLISHED,RELATED, and SSH first!)
sudo iptables -A INPUT -i lo -j ACCEPT
sudo iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 22 -j ACCEPT
sudo iptables -P INPUT DROP

# Modern nftables equivalent inspection
sudo nft list ruleset`,
            output: `Chain INPUT (policy DROP 14 packets, 784 bytes)
num   pkts bytes target     prot opt in     out     source       destination
1      412 34820 ACCEPT     all  --  lo     *       0.0.0.0/0    0.0.0.0/0
2     8912 6120K ACCEPT     all  --  *      *       0.0.0.0/0    0.0.0.0/0   ctstate RELATED,ESTABLISHED
3       98  5880 ACCEPT     tcp  --  *      *       0.0.0.0/0    0.0.0.0/0   tcp dpt:22`
          },
          {
            title: "Safe `ufw` Setup & Deletion by Rule Number",
            description: "Whitelisting SSH and HTTP/HTTPS, restricting PostgreSQL to internal subnet, enabling safely, and auditing numbered rules.",
            language: "bash",
            code: `sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw allow 80,443/tcp
sudo ufw allow from 10.0.1.0/24 to any port 5432 proto tcp
sudo ufw enable
sudo ufw status numbered`,
            output: `Status: active

     To                         Action      From
     --                         ------      ----
[ 1] OpenSSH                    ALLOW IN    Anywhere
[ 2] 80,443/tcp                 ALLOW IN    Anywhere
[ 3] 5432/tcp                   ALLOW IN    10.0.1.0/24
[ 4] OpenSSH (v6)               ALLOW IN    Anywhere (v6)
[ 5] 80,443/tcp (v6)            ALLOW IN    Anywhere (v6)`
          }
        ],
        prosCons: {
          advantages: [
            "Kernel-space filtering drops unwanted traffic efficiently before consuming application memory or threads.",
            "Stateful `conntrack` eliminates fragile manual rules for outbound reply ephemeral ports.",
            "`nftables` unifies IPv4/IPv6 with native maps/sets and atomic reloads."
          ],
          disadvantages: [
            "Misordered `iptables` rules (or setting `INPUT DROP` before allowing SSH) cause instant remote lockout.",
            "On Ubuntu/Debian with Docker, published container ports traverse `FORWARD`/`DOCKER` chains, bypassing `ufw` `INPUT` blocks!",
            "Unpersisted `iptables` rules vanish silently on server reboot."
          ],
          useCases: [
            "Enforcing least-privilege inbound port exposure on public cloud VMs and bare-metal servers.",
            "Restricting internal databases (`5432`, `3306`, `6379`) to specific app-tier subnets.",
            "Building Linux NAT gateways (`MASQUERADE`) or transparent port redirects (`DNAT`)."
          ]
        },
        examPoints: [
          "`iptables` chains in `filter` table: `INPUT` (local host destination), `OUTPUT` (local origin), `FORWARD` (routed/Docker transit).",
          "First match wins in top-to-bottom order; if no rule matches, the chain's default policy executes.",
          "`DROP` = silent discard (timeout); `REJECT` = sends RST/ICMP error (fast `Connection refused`).",
          "`-m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT` allows return traffic for outbound connections.",
          "`nftables` replaces `iptables`/`ip6tables`/`arptables`/`ebtables` with unified `inet` tables, atomic reloads, and sets/maps.",
          "Always run `ufw allow OpenSSH` BEFORE `ufw enable`; remember Docker's `FORWARD`/`DOCKER` rules bypass `ufw` `INPUT`!"
        ],
        quickRevision: [
          {
            id: "lnx-q-fw-1",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An engineer has `iptables -A INPUT -p tcp --dport 443 -j ACCEPT` as rule #1, and wants to block a specific attacking IP `203.0.113.99` from hitting port 443. They run `sudo iptables -A INPUT -s 203.0.113.99 -j DROP`, yet requests from `203.0.113.99` still succeed! Why?",
            options: [
              "`DROP` cannot block TCP traffic; only `REJECT` can",
              "`-A` appended the `DROP` rule at the END of the `INPUT` chain, so rule #1 (`ACCEPT` on port 443) matched first—`-I INPUT 1` should have been used",
              "`iptables` requires rebooting before new rules activate",
              "`-s` only works in the `OUTPUT` chain"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `DROP` silently discards TCP, UDP, and ICMP packets alike.",
              "Correct. `iptables` uses first-match-wins top-to-bottom evaluation. Appending (`-A`) places the block AFTER the broad `ACCEPT` rule for 443, so it is never reached. Insert (`-I INPUT 1`) places it above the allow rule.",
              "Incorrect. `iptables` rules apply immediately in kernel memory (and are lost on reboot unless saved!).",
              "Incorrect. `-s` matches the source IP, which belongs in `INPUT` for inbound packets."
            ],
            answer: "`-A` appended the `DROP` rule at the END of the `INPUT` chain, so rule #1 (`ACCEPT` on port 443) matched first—`-I INPUT 1` should have been used",
            explanation:
              "Rule order trap: `-A` = append at bottom, `-I INPUT 1` = insert at top. Always audit exact order using `sudo iptables -L INPUT -n -v --line-numbers`."
          },
          {
            id: "lnx-q-fw-2",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "What is the observable difference to a client between an `iptables` rule using `-j DROP` versus `-j REJECT`?",
            options: [
              "`DROP` silently discards the packet so the client hangs until timeout; `REJECT` immediately sends back an error (ICMP unreachable or TCP RST)",
              "`REJECT` silently discards packets; `DROP` logs them and replies with HTTP 403",
              "`DROP` only affects UDP; `REJECT` only affects TCP",
              "There is no difference; they are synonyms"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. `DROP` gives no response (slow timeout, often used against external scanners), whereas `REJECT` replies immediately with TCP RST or ICMP error (cleaner on internal LANs).",
              "Incorrect. That reverses `DROP` and `REJECT`, and `iptables` operates at L3/L4, not HTTP 403.",
              "Incorrect. Both work on TCP, UDP, and ICMP.",
              "Incorrect. They produce distinct network behavior and client UX."
            ],
            answer: "`DROP` silently discards the packet so the client hangs until timeout; `REJECT` immediately sends back an error (ICMP unreachable or TCP RST)",
            explanation:
              "Use `REJECT` on internal services so clients fail fast instead of hanging on timeouts; use `DROP` on untrusted external edges."
          },
          {
            id: "lnx-q-fw-3",
            type: "Scenario",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An Ubuntu server has `ufw` enabled with `default deny incoming` and ONLY port 22 allowed. Yet after running `docker run -d -p 8080:80 nginx`, anyone on the internet can reach port 8080! Why?",
            options: [
              "`ufw` disables itself automatically whenever Docker is installed",
              "Docker writes DNAT and `ACCEPT` rules directly into `iptables` `PREROUTING`/`FORWARD`/`DOCKER` chains, bypassing `ufw`'s `INPUT` rules",
              "Port 8080 is hardcoded as exempt inside the Linux kernel",
              "`nginx` ignores firewall rules when running as root"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `ufw` stays active and continues protecting host-bound ports in `INPUT`.",
              "Correct. Published Docker container traffic is DNATed and routed through `FORWARD`, NOT `INPUT`, so Docker's `iptables` rules expose `-p 8080:80` globally unless bound to `127.0.0.1:8080:80` or restricted in the `DOCKER-USER` chain.",
              "Incorrect. No unprivileged port like 8080 is exempt by the kernel.",
              "Incorrect. Kernel Netfilter evaluates packets before they ever reach user-space `nginx`."
            ],
            answer: "Docker writes DNAT and `ACCEPT` rules directly into `iptables` `PREROUTING`/`FORWARD`/`DOCKER` chains, bypassing `ufw`'s `INPUT` rules",
            explanation:
              "Safer Docker practice: publish internal ports explicitly on loopback (`-p 127.0.0.1:8080:80`) or add firewall policies in the `DOCKER-USER` chain."
          },
          {
            id: "lnx-q-fw-4",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which advantage specifically motivated modern Linux distributions to adopt `nftables` (`nft`) over legacy `iptables`?",
            options: [
              "`nftables` operates in user space instead of the kernel",
              "`nftables` unifies IPv4, IPv6, ARP, and bridge filtering under one tool with atomic ruleset updates and native high-speed sets/maps",
              "`nftables` eliminates the need for routing tables",
              "`nftables` automatically encrypts all unencrypted HTTP traffic into TLS"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Both `iptables` and `nftables` use Netfilter hooks inside the Linux kernel.",
              "Correct. `nftables` replaces four fragmented utilities (`iptables`, `ip6tables`, `arptables`, `ebtables`), performs atomic rule swaps, and avoids redundant packet traversal overhead via built-in sets/maps.",
              "Incorrect. Routing is handled independently by the kernel FIB (`ip route`).",
              "Incorrect. `nftables` is a packet filter/NAT engine, not a TLS proxy."
            ],
            answer: "`nftables` unifies IPv4, IPv6, ARP, and bridge filtering under one tool with atomic ruleset updates and native high-speed sets/maps",
            explanation:
              "On modern Ubuntu/Debian/RHEL, even `iptables` commands are often implemented via `iptables-nft` translating rules onto the `nftables` kernel backend."
          },
          {
            id: "lnx-q-fw-5",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "You write a raw `iptables` firewall with default policy `INPUT DROP`, allow `lo`, and allow outbound DNS/HTTPS in `OUTPUT`. Outbound `curl https://example.com` STILL hangs! Which rule is missing in `INPUT`?",
            options: [
              "`iptables -A INPUT -p tcp --dport 22 -j ACCEPT`",
              "`iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT`",
              "`iptables -A INPUT -p icmp -j DROP`",
              "`iptables -A FORWARD -j ACCEPT`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Port 22 allows inbound SSH, not HTTPS return packets.",
              "Correct. Without a stateful `ESTABLISHED,RELATED` rule in `INPUT`, the remote server's reply packets (returning to your ephemeral high port) get dropped by `INPUT DROP`!",
              "Incorrect. Dropping ICMP does not let HTTPS replies back in.",
              "Incorrect. Return packets for a local `curl` process hit `INPUT`, not `FORWARD`."
            ],
            answer: "`iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT`",
            explanation:
              "Remember: `INPUT DROP` blocks reply packets too unless Netfilter connection tracking (`conntrack`) permits `ESTABLISHED,RELATED` flows."
          }
        ]
      }
    ]
  },

  // -------------------------------------------------------------------------
  // Topic 13: Disk and Storage Management
  // -------------------------------------------------------------------------
  {
    id: "lnx-disk-storage",
    title: "13. Disk and Storage Management",
    moduleId: "lnx-mod-ops",
    moduleTitle: "Module 3 · Services, Logs, Networking & Storage",
    summary:
      "Checking filesystem capacity and inode exhaustion (df -h vs df -i, du -sh), inspecting block devices and partitions (lsblk, fdisk, parted), formatting ext4 vs XFS, mounting, /etc/fstab's 6 columns, LVM (PV → VG → LV), and safe offline fsck repairs.",
    concepts: [
      {
        id: "lnx-disk-space-inodes",
        title: "Space vs Inodes (df -h, df -i, du -sh), lsblk, fdisk/parted & mkfs.ext4/xfs",
        difficulty: "Intermediate",
        estimatedReadMins: 9,
        subtopic: "Block Devices, Partitions & Filesystems",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux Admin", "Storage", "Supporting"],
        definition:
          "Linux storage separates **block devices** (`/dev/sda`, `/dev/nvme0n1`), **partitions** (MBR or GPT tables created via `fdisk`/`parted`), and **filesystems** (`ext4`, `xfs` created via `mkfs`). Crucially, every file/directory consumes both **data blocks** (measured by `df -h`) AND one **inode** storing its metadata—permissions, owner, timestamps, and block pointers (measured by **`df -i`**).",
        whyItExists:
          "Every engineer eventually faces `'No space left on device'` when `df -h` shows 60% free space! Almost always, millions of tiny files (sessions, cache, mail queues, logs) exhausted **100% of inodes**. Likewise, provisioning raw cloud volumes safely requires knowing MBR's 2 TB ceiling (`parted`/GPT), ext4 vs XFS trade-offs, and why `du -sh` can disagree with `df -h`.",
        howItWorks:
          "1. Capacity & **Inode Exhaustion Trap**:\n   • `df -hT` — reports filesystem block usage (`-h` human-readable, `-T` filesystem type like `ext4`/`xfs`). Remember ext4 reserves **5% of blocks** for `root` by default (`tune2fs -m`).\n   • **`df -i`** — reports **inode** counts (`Inodes`, `IUsed`, `IFree`, `IUse%`). On `ext4`, inode count is **fixed at `mkfs.ext4` time**! If `IUse% = 100%`, creating even a 0-byte file fails with `No space left on device` even with 100 GB free! (`XFS` allocates inodes dynamically as space permits.)\n   • `du -sh /var/*` — walks the directory tree summing visible file sizes (`-s` summary, `-h` human, `-x` stay on one filesystem, `--max-depth=1`).\n   • **Why `df -h` > `du -sh`?** Either (a) a deleted file is still held open by a running process (blocks stay allocated until the FD closes—find with `lsof +L1`!), (b) files are hidden **underneath a mount point**, or (c) ext4 root-reserved blocks.\n2. Inspecting Block Devices:\n   • `lsblk -f` — tree view of disks, partitions, LVM volumes, filesystem types, `UUID`, and mount points.\n   • `blkid` — prints persistent `UUID=` and `TYPE=` identifiers for `/etc/fstab`.\n3. Partitioning (`fdisk` vs `parted`):\n   • **MBR** (DOS): max **2 TB** disk, max **4 primary partitions** (or 3 primary + 1 extended containing logical partitions).\n   • **GPT** (GUID Partition Table): >2 TB (up to ZiB!), **128 partitions** by default, redundant backup table at disk end.\n   • `fdisk /dev/sdb` (interactive; modern `fdisk` supports GPT too) vs `parted /dev/sdb` (scriptable, classic tool for GPT & >2 TB disks, `mklabel gpt`, `mkpart primary ext4 0% 100%`).\n4. Formatting (`mkfs.ext4` vs `mkfs.xfs`):\n   • `sudo mkfs.ext4 /dev/sdb1` — default general-purpose Linux FS; supports **both growing AND offline shrinking** (`resize2fs`); fixed inode count chosen at format time.\n   • `sudo mkfs.xfs /dev/sdb1` — RHEL default; excels at huge files & parallel I/O; allocates inodes dynamically; supports **online growing (`xfs_growfs`) ONLY — CANNOT be shrunk!**",
        keyDetails: [
          "**Inode exhaustion trap**: `IUse% = 100%` in `df -i` causes `'No space left on device'` even when `df -h` shows tens of gigabytes free!",
          "On `ext4`, inodes are fixed at `mkfs.ext4` time (adjustable only via `-i`/`-N` at creation); `XFS` allocates inodes dynamically.",
          "`du -sh` sums directory entries (visible files); `df -h` asks the filesystem superblock for allocated blocks—unlinked open files (`lsof +L1`) make `df` report much higher usage than `du`.",
          "MBR caps disks at **2 TB** and 4 primary partitions; always use **GPT** (`parted` or modern `fdisk`) for disks > 2 TB.",
          "**`ext4` can shrink offline** (`umount` → `e2fsck` → `resize2fs`); **`XFS` CANNOT be shrunk** (must back up, recreate smaller, and restore!).",
          "Always verify the target device path with `lsblk` before running `mkfs.*`—formatting the wrong disk destroys data immediately with no undo!"
        ],
        workedExample: {
          title: "Solving `'No space left on device'` Caused by Millions of Tiny PHP Session Files",
          scenario:
            "A web server stops accepting logins and writes `'No space left on device'`, yet `df -h /` reports `Size: 50G, Used: 18G, Avail: 30G (38%)`.",
          expectedOutcome:
            "Run `df -i /` and see `Inodes: 3,276,800, IUsed: 3,276,800, IFree: 0, IUse%: 100%`. Locate the offending folder using `sudo find / -xdev -printf '%h\\n' | sort | uniq -c | sort -rn | head -n 5`, exposing 3.1M stale files in `/var/lib/php/sessions/`. Deleting stale session files frees inodes immediately without rebooting."
        },
        visual: {
          title: "Linux Storage Provisioning Pipeline (Disk → Partition → Filesystem)",
          caption: "Every raw block device must be partitioned (MBR/GPT) and formatted (`mkfs.ext4`/`mkfs.xfs`) before mounting onto a directory.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "disk",
                title: "Raw Block Device",
                subtitle: "lsblk /dev/sdb",
                items: ["NVMe: /dev/nvme0n1", "SCSI/VirtIO: /dev/sdb", "No FS yet"],
                tone: "neutral"
              },
              {
                id: "part",
                title: "Partition Table",
                subtitle: "fdisk / parted",
                items: ["MBR: <=2TB, 4 primary", "GPT: >2TB, 128 parts", "Creates /dev/sdb1"],
                tone: "accent"
              },
              {
                id: "fs",
                title: "Filesystem (mkfs)",
                subtitle: "ext4 vs XFS",
                items: ["Data blocks (df -h)", "Inode table (df -i)", "Assigns UUID (blkid)"],
                tone: "warn"
              },
              {
                id: "mnt",
                title: "Mount Point",
                subtitle: "mount /etc/fstab",
                items: ["e.g. /data", "Persisted via UUID=", "Verified with df -hT"],
                tone: "success"
              }
            ],
            links: [
              { from: "disk", to: "part", label: "partition" },
              { from: "part", to: "fs", label: "mkfs.ext4 / xfs" },
              { from: "fs", to: "mnt", label: "mount" }
            ]
          },
          components: [
            { label: "Raw Block Device", desc: "Unformatted physical or cloud-attached disk exposed under `/dev/`." },
            { label: "Partition Table", desc: "Maps byte ranges into logical partitions (`/dev/sdb1` or `/dev/nvme0n1p1`); prefer GPT." },
            { label: "Filesystem (mkfs)", desc: "Creates superblock, data blocks, and inode metadata structures; assigns a persistent UUID." },
            { label: "Mount Point", desc: "Directory tree path where users access the formatted filesystem." }
          ],
          walkthroughSteps: [
            "Identify the newly attached blank disk safely using `lsblk -f` (verify size & blank FSTYPE).",
            "Create a GPT partition table and partition via `parted` (or `fdisk`) producing `/dev/sdb1`.",
            "Format with `sudo mkfs.ext4 /dev/sdb1` or `sudo mkfs.xfs /dev/sdb1`, noting its `UUID` from `blkid`.",
            "Mount it to a directory (e.g., `/data`), add its `UUID=` row to `/etc/fstab`, and check both `df -hT` and `df -i`."
          ]
        },
        comparisonTable: {
          title: "`ext4` vs `XFS` & `MBR` vs `GPT` Quick Reference",
          headers: ["Property", "`ext4`", "`XFS`", "Exam Takeaway"],
          rows: [
            ["Default Distro", "Debian / Ubuntu", "RHEL / Rocky / Fedora", "Both are journaling filesystems"],
            ["Inode Allocation", "Fixed at `mkfs.ext4` time", "Dynamic (scales automatically)", "Tiny-file inode exhaustion hits `ext4` hard"],
            ["Grow Online?", "Yes (`resize2fs`)", "Yes (`xfs_growfs`)", "Need filesystem mounted for `xfs_growfs`"],
            ["Shrink Supported?", "**Yes (offline only!)**", "**NO (cannot shrink!)**", "Huge cloud/LVM exam trap"],
            ["Root Block Reserve", "5% reserved by default", "None (0%)", "Adjust ext4 via `tune2fs -m 1 /dev/sdX`"]
          ]
        },
        examples: [
          {
            title: "Detecting Inode Exhaustion vs Disk Space (`df -hT`, `df -i`, `du -sh`)",
            description: "Real-world contrast showing 60% free blocks yet 100% used inodes on `/var`.",
            language: "bash",
            code: `df -hT / /var
df -i / /var
sudo du -sh -x /var/* | sort -h | tail -n 5`,
            output: `Filesystem     Type  Size  Used Avail Use% Mounted on
/dev/nvme0n1p2 ext4   40G   12G   26G  32% /
/dev/nvme1n1p1 ext4   20G  6.8G   12G  36% /var

Filesystem      Inodes   IUsed IFree IUse% Mounted on
/dev/nvme0n1p2 2621440  182410 2439030  7% /
/dev/nvme1n1p1 1310720 1310720       0 100% /var

120M    /var/cache
410M    /var/log
6.1G    /var/lib`
          },
          {
            title: "Inspecting Disks, Partitioning >2TB with `parted`, and Formatting `ext4`",
            description: "End-to-end provisioning workflow for a new 3 TB disk `/dev/sdb`.",
            language: "bash",
            code: `lsblk -f
sudo parted -s /dev/sdb mklabel gpt mkpart primary ext4 0% 100%
sudo partprobe /dev/sdb
sudo mkfs.ext4 -L data_vol /dev/sdb1
sudo blkid /dev/sdb1`,
            output: `NAME        FSTYPE LABEL    UUID                                 MOUNTPOINT
sda
├─sda1      vfat            4A9E-112C                            /boot/efi
└─sda2      ext4            8b12c4d0-3e5f-4a1b-9c2d-7e6f5a4b3c2d /
sdb

mke2fs 1.47.0 (5-Feb-2023)
Creating filesystem with 786431488 4k blocks and 196608000 inodes
...
/dev/sdb1: LABEL="data_vol" UUID="f4e1a2b3-7c8d-4910-b123-456789abcdef" TYPE="ext4"`
          }
        ],
        prosCons: {
          advantages: [
            "`lsblk -f` and `blkid` provide unambiguous device layouts and persistent UUIDs before risky disk operations.",
            "`df -i` catches silent metadata exhaustion instantly when `df -h` looks healthy.",
            "GPT + XFS/ext4 cleanly scale past legacy 2 TB MBR limits."
          ],
          disadvantages: [
            "`ext4`'s fixed inode table cannot expand after formatting (requires backup, `mkfs.ext4 -i`, and restore).",
            "`XFS` cannot shrink under any circumstances.",
            "Typo in `mkfs` or `parted` targets wipes an entire volume irrevocably."
          ],
          useCases: [
            "Investigating `'No space left on device'` outages when `df -h` claims free space.",
            "Provisioning 3 TB+ analytics/database volumes on cloud servers using GPT and `parted`.",
            "Ranking top space-consuming folders cleanly with `du -sh -x /var/* | sort -h`."
          ]
        },
        examPoints: [
          "`df -h` measures **data blocks**; `df -i` measures **inodes** (`IUse% = 100%` triggers `'No space left on device'` even with free GBs!).",
          "`ext4` reserves 5% of blocks for root and fixes inode count at `mkfs` time; `ext4` **can shrink offline**. `XFS` allocates inodes dynamically and **CANNOT shrink**.",
          "`du -sh` sums directory entries; `df -h` reads superblock allocation—discrepancies usually mean deleted open files (`lsof +L1`) or hidden mounts.",
          "MBR = max 2 TB, max 4 primary partitions; GPT = >2 TB, 128 default partitions (use `parted` or modern `fdisk`).",
          "Remember `-x` (`--one-file-system`) in `du -sh -x` so you don't accidentally traverse mounted network shares or `/proc`."
        ],
        quickRevision: [
          {
            id: "lnx-q-disk-1",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An application fails to create a tiny 100-byte lock file with `No space left on device`, yet `df -h` confirms `/var` is only **34% used** (13 GB free). What should you check FIRST?",
            options: [
              "`df -i` to verify whether the filesystem ran out of **inodes** (`IUse% = 100%`)",
              "`free -h` to check swap utilization",
              "`uname -r` to confirm the kernel version",
              "`chmod 777 /var` to grant write access"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Every file requires one inode. Millions of small files (sessions, caches, mail spools) exhaust 100% of inodes on `ext4`, causing `ENOSPC` (`No space left on device`) even with gigabytes of free blocks.",
              "Incorrect. Running out of RAM/swap triggers `ENOMEM` or OOM kills, not `No space left on device` on disk.",
              "Incorrect. Kernel version does not cause sudden `ENOSPC` on a running FS.",
              "Incorrect. Permission errors raise `Permission denied` (`EACCES`), never `No space left on device`."
            ],
            answer: "`df -i` to verify whether the filesystem ran out of **inodes** (`IUse% = 100%`)",
            explanation:
              "When `df -h` disagrees with `No space left on device`, immediately check (1) `df -i` (inode exhaustion) and (2) `df -h` vs `du -sh` / `lsof +L1` (deleted files held open)."
          },
          {
            id: "lnx-q-disk-2",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A colleague provisioned a 500 GB **XFS** volume for `/data` and now asks you to **shrink** it to 200 GB in place without losing data. Which statement is true?",
            options: [
              "Run `xfs_shrink /data 200G` while it is mounted online",
              "Unmount `/data` and run `resize2fs /dev/sdb1 200G`",
              "XFS filesystems **cannot be shrunk**; you must back up the data, recreate a smaller 200 GB XFS filesystem (or LV), and restore",
              "Run `fsck.xfs --shrink 200G` in rescue mode"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. No `xfs_shrink` command exists; XFS only supports online growing (`xfs_growfs`).",
              "Incorrect. `resize2fs` works only on `ext2`/`ext3`/`ext4`, never on XFS.",
              "Correct. XFS does not support shrinking (online or offline). Plan partition/LV sizes conservatively and grow later, or choose `ext4` if offline shrinking might be needed.",
              "Incorrect. `fsck.xfs` is a no-op stub (XFS uses `xfs_repair`), and it cannot shrink."
            ],
            answer: "XFS filesystems **cannot be shrunk**; you must back up the data, recreate a smaller 200 GB XFS filesystem (or LV), and restore",
            explanation:
              "Classic rule: `ext4` = grow online, shrink offline (`resize2fs`). `XFS` = grow online (`xfs_growfs`), NO shrink."
          },
          {
            id: "lnx-q-disk-3",
            type: "Technical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "You attach a brand-new **4 TB** disk (`/dev/sdc`) to a Linux server. Why must you choose **GPT** instead of **MBR** when partitioning it?",
            options: [
              "MBR supports only SSDs, not HDDs",
              "MBR uses 32-bit LBA entries (512-byte sectors), capping addressable disk size at **2 TB** and 4 primary partitions",
              "Linux kernels removed MBR reading completely in kernel 5.x",
              "MBR only allows `FAT32` filesystems"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. MBR works on both HDDs and SSDs up to 2 TB.",
              "Correct. `2^32 × 512 bytes = 2 TiB` max per MBR disk (and only 4 primary partitions). GPT uses 64-bit LBAs supporting disks far larger than 2 TB and 128 default partitions.",
              "Incorrect. Modern Linux kernels still support legacy MBR disks.",
              "Incorrect. MBR can hold `ext4`, `xfs`, `NTFS`, `swap`, etc."
            ],
            answer: "MBR uses 32-bit LBA entries (512-byte sectors), capping addressable disk size at **2 TB** and 4 primary partitions",
            explanation:
              "Use `parted /dev/sdc mklabel gpt` (or modern `fdisk` with `g`) for any disk > 2 TB."
          },
          {
            id: "lnx-q-disk-4",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "`df -h /data` reports `95G Used`, while `sudo du -sh -x /data` reports only `18G`. What is the most common reason for the 77 GB gap?",
            options: [
              "`du` displays sizes in bits while `df` displays bytes",
              "One or more huge files were deleted (`rm`) while still held open by a running process (find with `lsof +L1`), so blocks aren't freed until the process closes the FD or restarts",
              "`du -sh` ignores all files larger than 1 GB",
              "`df -h` multiplies usage by 5× for RAID parity"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Both `du -h` and `df -h` display bytes in human-readable units (KiB/MiB/GiB).",
              "Correct. `rm` unlinks the directory entry immediately (so `du` stops counting it), but the kernel retains the inode and data blocks until the open file descriptor count drops to zero.",
              "Incorrect. `du` sums all accessible files regardless of size.",
              "Incorrect. `df` queries the logical filesystem superblock, not raw RAID parity."
            ],
            answer: "One or more huge files were deleted (`rm`) while still held open by a running process (find with `lsof +L1`), so blocks aren't freed until the process closes the FD or restarts",
            explanation:
              "Other possible causes include files hidden underneath an active mount point, or `ext4`'s 5% root-reserved blocks (not 77 GB on a 95G drive, though!)."
          },
          {
            id: "lnx-q-disk-5",
            type: "Technical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which command shows a clean tree of block devices, partitions, LVM volumes, filesystem types (`FSTYPE`), `UUID`, and current mount points?",
            options: [
              "`lsblk -f`",
              "`du -sh /dev`",
              "`df -i`",
              "`top -d`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. `lsblk -f` renders disks, partitions, and LVM layers together with `FSTYPE`, `LABEL`, `UUID`, and `MOUNTPOINTS`.",
              "Incorrect. `du -sh /dev` reports sizes of device nodes (mostly 0 bytes in devtmpfs), not partitions or mounts.",
              "Incorrect. `df -i` only lists inode stats for *mounted* filesystems, ignoring unmounted disks/partitions.",
              "Incorrect. `top -d` sets the refresh delay interval for process monitoring."
            ],
            answer: "`lsblk -f`",
            explanation:
              "Always run `lsblk -f` right before partitioning or formatting so you never overwrite a mounted root or data disk."
          }
        ]
      },
      {
        id: "lnx-mount-fstab-lvm",
        title: "Mounting, /etc/fstab (6 Columns), LVM (PV → VG → LV) & fsck",
        difficulty: "Intermediate",
        estimatedReadMins: 9,
        subtopic: "Persistence, Logical Volumes & Repair",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux Admin", "Storage", "LVM", "Supporting"],
        definition:
          "**Mounting** attaches a formatted filesystem onto a directory node in the unified Linux tree (`/`). **`/etc/fstab`** automates mounts at boot via 6 whitespace-separated columns. **LVM (Logical Volume Manager)** inserts a flexible virtualization layer—**Physical Volumes (PV) → Volume Groups (VG) → Logical Volumes (LV)**—so filesystems can span multiple disks and resize dynamically. **`fsck`** / **`xfs_repair`** checks and repairs corrupted filesystems.",
        whyItExists:
          "Raw partitions cannot be enlarged cleanly if another partition sits immediately after them, and device names like `/dev/sdb` can swap order across reboots (breaking `/etc/fstab`!). Using `UUID=` in `/etc/fstab` ensures deterministic booting, LVM lets you add a disk and expand `/var` live with zero downtime, and understanding offline `fsck` prevents catastrophic corruption.",
        howItWorks:
          "1. `mount` & `umount`:\n   • `sudo mount /dev/sdb1 /mnt/data` (or `mount UUID=... /mnt/data`); `sudo umount /mnt/data` (**note spelling: `umount`, no 'n'!**).\n   • **`target is busy` trap**: `umount` refuses if ANY shell `cd`'d into `/mnt/data` or a process holds an open file there. Diagnose with `sudo lsof +f -- /mnt/data` or `sudo fuser -vm /mnt/data` (don't blindly kill DBs; use `umount -l` lazy unmount only as a last resort!).\n2. **`/etc/fstab` — All 6 Columns**:\n   `[1: Device/UUID]  [2: Mount Point]  [3: FS Type]  [4: Options]  [5: dump]  [6: fsck pass]`\n   Example: `UUID=f4e1a2b3-...  /data  ext4  defaults,noatime,nofail  0  2`\n   • Col 1: Prefer **`UUID=`** (from `blkid`) over `/dev/sdb1` (device letters shift across boots!).\n   • Col 2: Mount path (or `none` for swap).\n   • Col 3: `ext4`, `xfs`, `swap`, `nfs`, `tmpfs`.\n   • Col 4: `defaults` (`rw,suid,dev,exec,auto,nouser,async`), `noatime` (skip access-time writes for speed), `ro`, `noexec` (block binary execution on `/tmp`!), **`nofail`** (CRUCIAL on external/cloud data disks—without `nofail`, a missing disk drops Linux into **emergency mode** on reboot!).\n   • Col 5 (`dump`): legacy backup flag (`0` almost always).\n   • Col 6 (`pass`): `fsck` boot check order — **`1` ONLY for root `/`**, **`2`** for other local `ext4` filesystems, **`0`** for skip (`swap`, `nfs`, and **`xfs`**!).\n   • **ALWAYS run `sudo mount -a`** (and `sudo systemctl daemon-reload` on newer systemd) immediately after editing `/etc/fstab` — a typo caught now avoids an unbootable server later!\n3. **LVM Stack (PV → VG → LV)**:\n   • **PV (Physical Volume)**: `sudo pvcreate /dev/sdb1 /dev/sdc1` — marks disks/partitions for LVM.\n   • **VG (Volume Group)**: `sudo vgcreate vg_data /dev/sdb1 /dev/sdc1` — pools PVs into one storage reservoir (add more disks later with `vgextend vg_data /dev/sdd1`).\n   • **LV (Logical Volume)**: `sudo lvcreate -L 100G -n lv_logs vg_data` (or `-l 100%FREE`) — carves a virtual block device `/dev/vg_data/lv_logs` (or `/dev/mapper/vg_data-lv_logs`), then `mkfs.ext4` / `mkfs.xfs`!\n   • **Live Grow (One-Liner!)**: **`sudo lvextend -r -L +50G /dev/vg_data/lv_logs`** — `-r` (`--resizefs`) automatically calls `resize2fs` or `xfs_growfs` right after expanding the LV! (Forgetting `-r` leaves `df -h` unchanged!)\n   • Inspect layers with `pvs` / `vgs` / `lvs` (or verbose `pvdisplay` / `vgdisplay` / `lvdisplay`).\n4. **`fsck` & `xfs_repair` Golden Safety Rule**:\n   • **NEVER run `fsck` on a mounted read-write filesystem!** Running it on a live mounted volume causes severe metadata corruption. Unmount first (`sudo umount /dev/sdb1 && sudo fsck -y /dev/sdb1`), or for root `/` boot into rescue/live media or touch `/forcefsck` / kernel param `fsck.mode=force`. For XFS use `sudo xfs_repair /dev/sdb1` (unmounted).",
        keyDetails: [
          "The 6 `/etc/fstab` columns in exact order: `<device/UUID> <mountpoint> <fstype> <options> <dump> <fsck-pass>`.",
          "`fsck-pass` values: `1` for root `/`, `2` for secondary local `ext4` volumes, `0` to skip (`swap`, `nfs`, `xfs`).",
          "Always use **`UUID=`** + **`nofail`** for optional/cloud data disks in `/etc/fstab`, and ALWAYS validate with `sudo mount -a` before rebooting!",
          "LVM hierarchy bottom-up: **PV (`pvcreate`/`pvs`) → VG (`vgcreate`/`vgs`) → LV (`lvcreate`/`lvs`) → Filesystem (`mkfs`)**.",
          "**`lvextend -r`** (`--resizefs`) grows BOTH the Logical Volume AND the filesystem; forgetting `-r` leaves `df -h` at the old size!",
          "Running `fsck` or `xfs_repair` on a **mounted read-write** filesystem risks severe corruption—ALWAYS unmount first (or use rescue media for `/`)."
        ],
        workedExample: {
          title: "Extending a Full `/var/log` LVM Volume Online Without Downtime",
          scenario:
            "`/dev/vg_sys/lv_var` (40 GB, `ext4`) hits 96% full, while `vgs` shows 60 GB `VFree` available inside `vg_sys`.",
          expectedOutcome:
            "Run `sudo lvextend -r -L +20G /dev/vg_sys/lv_var`. LVM allocates 20 GB more extents from `vg_sys` and `-r` invokes `resize2fs` online. Confirm immediately with `df -h /var/log` showing 60 GB total and `lvs` showing `LSize 60.00g`—zero reboot or unmount needed."
        },
        visual: {
          title: "LVM Abstraction Stack: PV → VG → LV → Filesystem → Mount",
          caption: "LVM pools multiple physical disks into a single Volume Group so Logical Volumes can span disks and grow online.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "pv",
                title: "Physical Volumes (PV)",
                subtitle: "pvcreate / pvs",
                items: ["/dev/sdb1 (100G)", "/dev/sdc1 (100G)", "Raw disk slices"],
                tone: "neutral"
              },
              {
                id: "vg",
                title: "Volume Group (VG)",
                subtitle: "vgcreate / vgextend",
                items: ["vg_data (200G pool)", "Combines PVs seamlessly", "Tracks VFree extents"],
                tone: "accent"
              },
              {
                id: "lv",
                title: "Logical Volumes (LV)",
                subtitle: "lvcreate / lvextend -r",
                items: ["lv_db (120G)", "lv_logs (50G)", "30G unallocated buffer"],
                tone: "warn"
              },
              {
                id: "fs",
                title: "FS & Mount Point",
                subtitle: "mkfs + /etc/fstab",
                items: ["ext4/xfs on /dev/vg_data/*", "Mounted via UUID=", "Online grow with -r"],
                tone: "success"
              }
            ],
            links: [
              { from: "pv", to: "vg", label: "pooled into" },
              { from: "vg", to: "lv", label: "carved into" },
              { from: "lv", to: "fs", label: "formatted & mounted" }
            ]
          },
          components: [
            { label: "Physical Volume (PV)", desc: "Underlying disk or partition initialized with an LVM label (`pvcreate`)." },
            { label: "Volume Group (VG)", desc: "Pooled storage container combining one or more PVs into allocatable physical extents (typically 4 MiB)." },
            { label: "Logical Volume (LV)", desc: "Virtual partition exposed at `/dev/<vg>/<lv>` that can be resized and snapshotted flexibly." },
            { label: "FS & Mount Point", desc: "Formatted `ext4`/`xfs` mounted via `/etc/fstab`; `-r` on `lvextend` resizes FS automatically." }
          ],
          walkthroughSteps: [
            "Initialize blank partitions/disks as Physical Volumes (`pvcreate /dev/sdb1 /dev/sdc1`).",
            "Group them into a single Volume Group (`vgcreate vg_data /dev/sdb1 /dev/sdc1`).",
            "Carve Logical Volumes leaving some free headroom (`lvcreate -L 120G -n lv_db vg_data`).",
            "Format (`mkfs.xfs`), add `UUID=` + `nofail` row to `/etc/fstab`, verify with `sudo mount -a`, and grow later with `lvextend -r`."
          ]
        },
        comparisonTable: {
          title: "`/etc/fstab` All 6 Columns Decoded",
          headers: ["Col #", "Field Name", "Example Value", "Rules & Common Pitfalls"],
          rows: [
            ["1", "Device / Source", "`UUID=f4e1-...`", "Avoid `/dev/sdb1` (can shift across reboots!)"],
            ["2", "Mount Point", "`/data`", "Must exist as an empty directory (`mkdir -p`); `none` for swap"],
            ["3", "Filesystem Type", "`ext4` / `xfs`", "Must match `blkid` `TYPE=`"],
            ["4", "Mount Options", "`defaults,noatime,nofail`", "`nofail` prevents emergency-shell boot hang if disk missing"],
            ["5", "dump", "`0`", "Legacy dump backup tool flag (`0` = disabled)"],
            ["6", "fsck pass", "`1` / `2` / `0`", "`1` = `/` only; `2` = other local ext4; `0` = skip (swap, nfs, xfs)"]
          ]
        },
        examples: [
          {
            title: "Safe `/etc/fstab` Entry, `mount -a` Test & Troubleshooting `'target is busy'`",
            description: "Adding a persistent cloud volume safely and diagnosing a busy unmount.",
            language: "bash",
            code: `# /etc/fstab (6 columns)
UUID=8b12c4d0-3e5f-4a1b-9c2d-7e6f5a4b3c2d  /       ext4  defaults                0 1
UUID=f4e1a2b3-7c8d-4910-b123-456789abcdef  /data   ext4  defaults,noatime,nofail 0 2

# Always test immediately before rebooting!
sudo mount -a && echo "fstab OK"

# If umount /data says "target is busy":
sudo fuser -vm /data
sudo lsof +f -- /data`,
            output: `fstab OK

                     USER        PID ACCESS COMMAND
/data:               root     kernel mount /data
                     postgres   2104 ..c.. bash`
          },
          {
            title: "Creating & Online-Expanding an LVM Volume (PV → VG → LV)",
            description: "Creating a pool from two disks, carving an LV, growing it by +20G WITH `-r`, and inspecting layers.",
            language: "bash",
            code: `sudo pvcreate /dev/sdb /dev/sdc
sudo vgcreate vg_data /dev/sdb /dev/sdc
sudo lvcreate -L 50G -n lv_app vg_data
sudo mkfs.ext4 /dev/vg_data/lv_app
sudo mkdir -p /app && sudo mount /dev/vg_data/lv_app /app

# Later: grow BOTH the LV and ext4 filesystem online!
sudo lvextend -r -L +20G /dev/vg_data/lv_app
pvs && vgs && lvs`,
            output: `  Physical volume "/dev/sdb" successfully created.
  Volume group "vg_data" successfully created
  Logical volume "lv_app" created.
  Size of logical volume vg_data/lv_app changed from 50.00 GiB to 70.00 GiB.
  resize2fs 1.47.0: The filesystem on /dev/vg_data/lv_app is now 18350080 (4k) blocks long.

  PV         VG      Fmt  Attr PSize   PFree
  /dev/sdb   vg_data lvm2 a--  100.00g 30.00g
  /dev/sdc   vg_data lvm2 a--  100.00g 100.00g
  VG      #PV #LV #SN Attr   VSize   VFree
  vg_data   2   1   0 wz--n- 200.00g 130.00g
  LV     VG      Attr       LSize  Pool Origin Data%
  lv_app vg_data -wi-ao---- 70.00g`
          }
        ],
        prosCons: {
          advantages: [
            "LVM abstracts physical disks, allowing seamless online expansion across multiple drives and snapshots for backups.",
            "Using `UUID=` + `nofail` in `/etc/fstab` makes boot resilient to device-name shifts and detached cloud volumes.",
            "`mount -a` verifies `/etc/fstab` syntax immediately while the system is still safely up."
          ],
          disadvantages: [
            "A single typo in `/etc/fstab` without `nofail` drops a server into emergency mode on reboot (no SSH!).",
            "Running `fsck` on a live mounted RW volume risks catastrophic corruption.",
            "Forgetting `-r` during `lvextend` confuses admins when `lvs` grows but `df -h` stays full."
          ],
          useCases: [
            "Pooling multiple cloud EBS/persistent disks into one expandable database volume.",
            "Safely mounting secondary backup or log drives persistently across reboots.",
            "Repairing uncleanly shut-down ext4 volumes after power loss (`umount` → `fsck`)."
          ]
        },
        examPoints: [
          "`/etc/fstab` 6 columns: `Device/UUID`, `Mount Point`, `FS Type`, `Options`, `dump (0)`, `fsck pass (1=root, 2=other local ext4, 0=skip/xfs/swap/nfs)`.",
          "Always test `/etc/fstab` edits with `sudo mount -a` before rebooting; add `nofail` for non-root data disks.",
          "LVM hierarchy: **PV** (`pvcreate`) → **VG** (`vgcreate`) → **LV** (`lvcreate`) → `mkfs` → `mount`.",
          "Always run `lvextend -r` (`--resizefs`) to expand both the LV and the filesystem (or manually run `resize2fs`/`xfs_growfs` afterward).",
          "Unmounting command is **`umount`** (no `n`); use `fuser -vm` or `lsof +f --` to solve `'target is busy'`.",
          "**NEVER** run `fsck` or `xfs_repair` on a mounted read-write filesystem—unmount first!"
        ],
        quickRevision: [
          {
            id: "lnx-q-lvm-1",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "What is the correct bottom-up creation order in Linux LVM (Logical Volume Manager)?",
            options: [
              "LV → VG → PV → Filesystem",
              "PV → VG → LV → Filesystem",
              "VG → PV → Filesystem → LV",
              "Filesystem → PV → LV → VG"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. You cannot carve a Logical Volume until a Volume Group exists.",
              "Correct. Initialize Physical Volumes (`pvcreate`), pool them into a Volume Group (`vgcreate`), carve Logical Volumes (`lvcreate`), then format with `mkfs.*` and mount.",
              "Incorrect. Volume Groups require underlying PVs first.",
              "Incorrect. Formatting happens on top of the LV, not before LVM creation."
            ],
            answer: "PV → VG → LV → Filesystem",
            explanation:
              "Remember the acronym order from hardware up to mount: **P**hysical Volume → **V**olume Group → **L**ogical Volume → **F**ilesystem."
          },
          {
            id: "lnx-q-lvm-2",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An engineer runs `sudo lvextend -L +50G /dev/vg_data/lv_app` (without `-r`). `lvs` now displays `100.00g`, yet `df -h /app` still shows only `50G`! What happened?",
            options: [
              "The Volume Group was out of free extents so `lvextend` rolled back silently",
              "Only the underlying Logical Volume (block device) grew; the **filesystem** inside it was not resized yet—run `resize2fs` (ext4) or `xfs_growfs` (XFS)",
              "`df -h` only updates after a full server reboot",
              "`lvextend` cannot grow mounted volumes"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `lvs` already shows `100.00g`, confirming the LV grew successfully.",
              "Correct. LVM operates below the filesystem layer. Without `-r` (`--resizefs`), you must run `sudo resize2fs /dev/vg_data/lv_app` (ext4) or `sudo xfs_growfs /app` (XFS) so the filesystem claims the new space.",
              "Incorrect. Online filesystem growth updates `df -h` immediately with zero reboot.",
              "Incorrect. Both `ext4` and `XFS` support online growing while mounted."
            ],
            answer: "Only the underlying Logical Volume (block device) grew; the **filesystem** inside it was not resized yet—run `resize2fs` (ext4) or `xfs_growfs` (XFS)",
            explanation:
              "Save yourself the extra step by always including `-r`: `sudo lvextend -r -L +50G /dev/vg_data/lv_app`."
          },
          {
            id: "lnx-q-lvm-3",
            type: "Technical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Examine this `/etc/fstab` line: `UUID=abc-123  /data  ext4  defaults,nofail  0  2`. What do the final two columns (`0` and `2`) represent?",
            options: [
              "Owner UID `0` and group GID `2`",
              "Column 5 (`0`) = `dump` backup flag (disabled); Column 6 (`2`) = `fsck` boot check order (`1` reserved for `/`, `2` for secondary local filesystems)",
              "Minimum free space `0%` and maximum retries `2`",
              "RAID level `0` and replication factor `2`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Ownership is stored inside the filesystem root inode, not columns 5 and 6 of `fstab`.",
              "Correct. `dump` (col 5, legacy backup flag, normally `0`) and `pass` (col 6, `fsck` order: `1` for `/`, `2` for other local `ext4` mounts, `0` to skip e.g. swap/nfs/xfs).",
              "Incorrect. Mount retries and reserved blocks are not controlled by columns 5 and 6.",
              "Incorrect. RAID is configured below the filesystem layer, not in `/etc/fstab`."
            ],
            answer: "Column 5 (`0`) = `dump` backup flag (disabled); Column 6 (`2`) = `fsck` boot check order (`1` reserved for `/`, `2` for secondary local filesystems)",
            explanation:
              "Also notice `nofail`: if the `/data` disk is detached, Linux still boots cleanly into SSH instead of hanging in emergency mode!"
          },
          {
            id: "lnx-q-lvm-4",
            type: "Debugging",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "You try to unmount `/mnt/usb` with `sudo umount /mnt/usb`, and get `umount: /mnt/usb: target is busy.` Which commands reveal which user or process is holding the mount open?",
            options: [
              "`sudo fuser -vm /mnt/usb` or `sudo lsof +f -- /mnt/usb`",
              "`sudo fsck -y /mnt/usb`",
              "`sudo mount -a`",
              "`df -i /mnt/usb`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Both `fuser -vm` and `lsof +f --` list PIDs, users, and open files/CWDs preventing clean unmount.",
              "Incorrect. Never run `fsck` on a mounted read-write filesystem!",
              "Incorrect. `mount -a` mounts unmounted entries from `/etc/fstab`; it does not inspect open handles.",
              "Incorrect. `df -i` reports inode counts, not processes holding files open."
            ],
            answer: "`sudo fuser -vm /mnt/usb` or `sudo lsof +f -- /mnt/usb`",
            explanation:
              "The #1 harmless cause of `'target is busy'` is literally your own shell having `cd /mnt/usb` as its working directory!"
          },
          {
            id: "lnx-q-lvm-5",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Why is running `sudo fsck -y /dev/nvme0n1p2` while `/dev/nvme0n1p2` is **mounted read-write** as `/` extremely dangerous?",
            options: [
              "`fsck` permanently converts `ext4` to `XFS`",
              "The live kernel caches metadata and writes changes simultaneously, so `fsck` modifies on-disk structures behind the kernel's back, causing severe filesystem corruption",
              "`fsck` only works over SSH, never on local disks",
              "It slows down DNS resolution permanently"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `fsck` checks and repairs a filesystem in place; it never converts filesystem types.",
              "Correct. `fsck` assumes exclusive offline ownership of the block device. Running it against an actively mounted RW filesystem creates conflicting metadata writes and can wipe files or corrupt the entire superblock.",
              "Incorrect. `fsck` runs on unmounted block devices locally (often via rescue/live ISO for `/`).",
              "Incorrect. Unrelated to networking/DNS."
            ],
            answer: "The live kernel caches metadata and writes changes simultaneously, so `fsck` modifies on-disk structures behind the kernel's back, causing severe filesystem corruption",
            explanation:
              "Golden rule: **unmount first**, or mount read-only / boot into rescue mode when repairing the root (`/`) filesystem."
          }
        ]
      }
    ]
  },

  // =========================================================================
  // MODULE 4 · Environment, I/O, SSH, Scheduling & Troubleshooting
  // =========================================================================

  // -------------------------------------------------------------------------
  // Topic 14: Environment Variables
  // -------------------------------------------------------------------------
  {
    id: "lnx-env-vars",
    title: "14. Environment Variables",
    moduleId: "lnx-mod-access",
    moduleTitle: "Module 4 · Environment, I/O, SSH, Scheduling & Troubleshooting",
    summary:
      "Shell vs exported environment variables (env, printenv, set, export, unset), critical system variables (PATH, HOME, SHELL, IFS, LD_LIBRARY_PATH), and the exact Bash startup file loading order across login vs non-login and interactive vs non-interactive shells.",
    concepts: [
      {
        id: "lnx-env-scope",
        title: "Shell vs Environment Variables (env, printenv, set, export, unset & PATH)",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Variable Scope & Process Inheritance",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux Admin", "Environment", "Shell", "Supporting"],
        definition:
          "Linux tracks two variable scopes inside a shell: **shell variables** (private to the current shell process only, e.g., `FOO=bar`) and **environment variables** (marked with `export`, inherited by child processes across `fork()`/`execve()`—readable via `/proc/<pid>/environ`). Core environment variables like `PATH`, `HOME`, `SHELL`, `USER`, `LANG`, and `PWD` tell every command where to find binaries, user files, and locale settings.",
        whyItExists:
          "Hardcoding paths, credentials, and feature flags inside scripts breaks portability across dev/staging/prod hosts. Environment variables let operators configure runtime behavior dynamically for child processes—while keeping unexported local scratch variables isolated inside the parent shell so they don't pollute external binaries.",
        howItWorks:
          "1. Scope & Inheritance Commands:\n   • `FOO=bar` (**NO spaces around `=`!**) — creates a **shell-local** variable; child scripts/programs do NOT see it!\n   • `export FOO=bar` (or `export FOO` after assigning) — promotes `FOO` into the **environment** so child processes inherit a **copy** (**Trap**: children can NEVER modify a parent shell's variable!).\n   • `FOO=bar ./run.sh` — **command-scoped** inline override: sets `FOO` inside `./run.sh`'s environment ONLY, leaving the current shell untouched after it exits.\n   • `env` — prints exported environment variables; also runs a command with a clean/modified environment (`env -i ./app` strips all inherited env vars!).\n   • `printenv` — prints all exported env vars OR a single value cleanly (`printenv PATH` exits `1` if unset!).\n   • `set` — (with no arguments) dumps **ALL shell variables + exported env vars + shell functions**! (With flags like `set -euo pipefail`, controls shell options.)\n   • `unset FOO` — removes a variable completely (contrast with `FOO=\"\"`, which keeps it *set* as an empty string!).\n   • `export -n FOO` — un-exports `FOO` (demotes it back to shell-local without deleting it).\n2. Critical Environment Variables:\n   • `PATH` — colon-separated directories searched left-to-right when running a bare command (e.g., `/usr/local/bin:/usr/bin:/bin`). **Security trap**: NEVER put `.` (current directory) or an empty entry (`::` or leading/trailing `:`, which POSIX treats as `.`!) inside `PATH`—an attacker's fake `ls` script in `/tmp` would run as you!\n   • `HOME` — user's home directory (expanded by `~`).\n   • `SHELL` — user's configured default login shell from `/etc/passwd` (note: NOT necessarily the currently running script interpreter!).\n   • `USER` / `LOGNAME`, `PWD` / `OLDPWD`, `LANG` / `LC_ALL` (locale/UTF-8 & sort order!), `LD_LIBRARY_PATH` (extra `.so` shared library paths), `IFS` (word-splitting delimiter, default space/tab/newline).\n3. Sudo Environment Trap: `sudo` strips most user environment variables (`env_reset` in `/etc/sudoers`) and replaces `PATH` with `secure_path`—pass `-E` (`sudo -E`) only when allowed, or set variables explicitly (`sudo VAR=val cmd`).",
        keyDetails: [
          "`FOO=bar` is visible ONLY in the current shell; `export FOO=bar` makes it inherited by child processes (child edits never propagate back up to the parent!).",
          "`set` lists shell vars + env vars + functions; `env` and `printenv` list **exported environment variables only**.",
          "In POSIX shells, NO spaces are allowed around `=` (`FOO = bar` tries to run a command named `FOO` with args `=` and `bar`!).",
          "`unset FOO` deletes the variable; `FOO=\"\"` leaves it defined as empty—crucial difference in `${FOO-default}` vs `${FOO:-default}`!",
          "Never add `.` (or an empty entry `::` / trailing `:`) to `PATH`; it allows trojan binaries in shared directories like `/tmp` to hijack standard commands.",
          "`PATH` is searched strictly **left-to-right**—if `/usr/local/bin/python3` precedes `/usr/bin/python3`, the first match wins (verify with `which -a python3` or `type -a python3`)."
        ],
        workedExample: {
          title: "Debugging Why a Python Script Sees an Empty `API_MODE` Variable",
          scenario:
            "In your terminal you type `API_MODE=staging`, verify `echo $API_MODE` prints `staging`, and then run `./deploy.py`—yet `os.environ.get('API_MODE')` returns `None`!",
          expectedOutcome:
            "`API_MODE` was created as a shell-local variable without `export`, so `fork()`/`execve()` did not pass it to `./deploy.py`. Run `printenv API_MODE` (empty, exit code 1) to prove it is unexported. Fix with `export API_MODE=staging` (persistent in session) or `API_MODE=staging ./deploy.py` (single command only)."
        },
        visual: {
          title: "Parent Shell vs Child Process Environment Inheritance",
          caption: "Exported variables are copied downward across `fork()`/`execve()`; shell-local variables stay behind, and child edits never flow upward.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "parent",
                title: "Parent Bash Shell",
                subtitle: "Visible via `set`",
                items: ["LOCAL=secret (unexported)", "export ENV_VAR=prod", "PATH=/usr/local/bin:/usr/bin"],
                tone: "accent"
              },
              {
                id: "fork",
                title: "fork() + execve()",
                subtitle: "Kernel copies envp[]",
                items: ["Only exported vars copied", "LOCAL is DROPPED", "Inspect: env / printenv"],
                tone: "warn"
              },
              {
                id: "child",
                title: "Child Process (script/app)",
                subtitle: "/proc/<pid>/environ",
                items: ["Sees ENV_VAR=prod", "LOCAL is UNSET (empty)", "export ENV_VAR=dev (local copy)"],
                tone: "success"
              }
            ],
            links: [
              { from: "parent", to: "fork", label: "runs ./script.sh" },
              { from: "fork", to: "child", label: "one-way copy (no upward sync)" }
            ]
          },
          components: [
            { label: "Parent Bash Shell", desc: "Holds both private shell variables and exported environment variables; `set` prints both plus functions." },
            { label: "fork() + execve()", desc: "Passes only the exported `envp[]` array to the child; inline `K=V cmd` injects `K=V` only for this call." },
            { label: "Child Process", desc: "Receives its own isolated copy of `envp[]`; modifying variables inside the child cannot alter the parent shell." }
          ],
          walkthroughSteps: [
            "Define `LOCAL=123` (shell-only) and `export MODE=prod` (exported) in the parent Bash shell.",
            "Execute `./child.sh` (NOT `source ./child.sh`). The kernel passes only `MODE=prod` in `envp[]`.",
            "Inside `child.sh`, `LOCAL` is empty, and setting `MODE=changed` alters only the child's copy.",
            "When `child.sh` exits, the parent shell still has `MODE=prod`!"
          ]
        },
        comparisonTable: {
          title: "Comparing `env`, `printenv`, `set`, `export`, and `unset`",
          headers: ["Command", "Shows Shell-Local Vars?", "Shows Exported Env Vars?", "Primary Use"],
          rows: [
            ["`env`", "No", "Yes", "List env vars OR run command in clean env (`env -i`)"],
            ["`printenv [VAR]`", "No", "Yes", "Script-safe lookup of one exported variable"],
            ["`set`", "Yes (+ functions!)", "Yes", "Dump everything inside current shell / set flags (`-e`)"],
            ["`export VAR=val`", "Promotes to env", "Yes", "Expose variable to all subsequent child processes"],
            ["`VAR=val cmd`", "No (temp)", "Only for `cmd`", "One-shot override without polluting current shell"],
            ["`unset VAR`", "Deletes variable", "Deletes variable", "Completely remove from shell & environment"]
          ]
        },
        examples: [
          {
            title: "Proving Shell-Local vs Exported Scope & Inline Overrides",
            description: "Running a child subshell (`bash -c`) demonstrates what crosses the process boundary.",
            language: "bash",
            code: `LOCAL_ONLY="hidden"
export SHARED="visible"

echo "Parent: LOCAL=$LOCAL_ONLY SHARED=$SHARED"
bash -c 'echo "Child:  LOCAL=$LOCAL_ONLY SHARED=$SHARED"'

SHARED="temp" bash -c 'echo "Inline: SHARED=$SHARED"'
echo "After:  SHARED=$SHARED"

printenv LOCAL_ONLY; echo "exit=$?"
unset SHARED`,
            output: `Parent: LOCAL=hidden SHARED=visible
Child:  LOCAL= SHARED=visible
Inline: SHARED=temp
After:  SHARED=visible
exit=1`
          },
          {
            title: "Inspecting `PATH` Order, `env -i`, and Checking Live Process Environments",
            description: "Debugging binary shadowing and reading what env vars a running PID actually inherited.",
            language: "bash",
            code: `echo "$PATH"
type -a python3
env -i PATH=/usr/bin:/bin bash -c 'env'
sudo tr '\\0' '\\n' < /proc/1/environ | head -n 4`,
            output: `/usr/local/bin:/usr/bin:/bin
python3 is /usr/local/bin/python3
python3 is /usr/bin/python3
PATH=/usr/bin:/bin
PWD=/home/ubuntu
SHLVL=1
HOME=/
init=/sbin/init
TERM=linux`
          }
        ],
        prosCons: {
          advantages: [
            "Decouples runtime configuration (12-Factor App style) from immutable application code and container images.",
            "Inline `KEY=val cmd` enables zero-side-effect overrides for single commands.",
            "`env -i` lets admins test scripts under a minimal environment resembling `cron`."
          ],
          disadvantages: [
            "Any local user or child process may inspect inherited env vars (and secrets leak into crash dumps, logs, or `/proc/<pid>/environ`).",
            "Child-to-parent isolation confuses beginners who try to write a script that `export`s variables into their interactive shell without `source`.",
            "Careless `PATH` edits (forgetting `:$PATH`!) wipe access to `ls`, `sudo`, and `vi` inside that shell."
          ],
          useCases: [
            "Configuring `JAVA_HOME`, `PYTHONPATH`, `TZ=Asia/Kolkata`, or `NODE_ENV=production`.",
            "Testing which executable runs first via `PATH` precedence (`which -a` / `type -a`).",
            "Simulating clean `cron` environments with `env -i`."
          ]
        },
        examPoints: [
          "`env`/`printenv` display exported env vars only; `set` displays shell-local vars + env vars + functions.",
          "Unexported `FOO=bar` is NOT inherited by child processes; `export FOO=bar` IS inherited—one-way only (child cannot modify parent!).",
          "To apply variable changes written inside a script to your *current* shell, run `source script.sh` (or `. script.sh`), NOT `./script.sh`.",
          "Overwriting `PATH=/my/bin` instead of `PATH=\"/my/bin:$PATH\"` breaks all standard commands until you use `/usr/bin/...` or restart the shell.",
          "Never include `.` or an empty `::` segment in `PATH` (command-hijacking vulnerability)."
        ],
        quickRevision: [
          {
            id: "lnx-q-env-1",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does the following command sequence print?",
            codeSnippet: {
              language: "bash",
              code: `X=10
export Y=20
bash -c 'echo "[$X][$Y]"; Y=99'
echo "[$X][$Y]"`
            },
            options: [
              "`[10][20]` then `[10][99]`",
              "`[][20]` then `[10][20]`",
              "`[10][20]` then `[10][20]`",
              "`[][99]` then `[10][99]`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `X` was never exported, so the child `bash -c` cannot see `10`, and modifying `Y=99` inside the child never alters the parent.",
              "Correct. Only exported `Y=20` crosses into the child (`[][20]`). The child's `Y=99` updates only its own private copy, so the parent prints `[10][20]`.",
              "Incorrect. `X` is shell-local and is empty in the child process.",
              "Incorrect. First line prints `Y`'s initial value `20` before `Y=99`, and parent keeps `20`."
            ],
            answer: "`[][20]` then `[10][20]`",
            explanation:
              "Environment inheritance is strictly one-way (parent → child) and applies strictly to `export`ed variables."
          },
          {
            id: "lnx-q-env-2",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which command prints **shell-local variables, exported environment variables, AND shell functions** in the current Bash session?",
            options: [
              "`env`",
              "`printenv`",
              "`set`",
              "`unset`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. `env` prints only exported environment variables.",
              "Incorrect. `printenv` prints only exported environment variables.",
              "Correct. Running `set` with no arguments dumps all shell variables (local + exported) along with defined shell functions.",
              "Incorrect. `unset` deletes variables/functions rather than listing them."
            ],
            answer: "`set`",
            explanation:
              "Contrast: `env`/`printenv` = exported environment only; `set` = full shell state (local + exported + functions)."
          },
          {
            id: "lnx-q-env-3",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An admin writes a script `setup.sh` containing `export APP_ENV=prod` and runs `./setup.sh`. Right afterward, `echo $APP_ENV` prints nothing! How must `setup.sh` be invoked so `APP_ENV` persists in the current terminal?",
            options: [
              "`chmod +x setup.sh && ./setup.sh`",
              "`source ./setup.sh` (or `. ./setup.sh`)",
              "`export ./setup.sh`",
              "`env ./setup.sh`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Executing `./setup.sh` spawns a child subshell; its `export` disappears as soon as the child exits.",
              "Correct. `source` (POSIX `.`) executes the commands **inside the current shell process itself**, so variables and `cd` changes persist.",
              "Incorrect. `export` operates on variable names, not executing script files.",
              "Incorrect. `env` runs a program in a child process."
            ],
            answer: "`source ./setup.sh` (or `. ./setup.sh`)",
            explanation:
              "That's the exact reason you run `source ~/.bashrc` or `source venv/bin/activate` instead of `./venv/bin/activate`!"
          },
          {
            id: "lnx-q-env-4",
            type: "Technical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Why is adding `.` or an empty segment (`::`) to `PATH` (e.g., `PATH=:/usr/bin:/bin` or `PATH=.:$PATH`) considered a serious security vulnerability?",
            options: [
              "It slows down disk I/O across NFS mounts",
              "POSIX treats both `.` and an empty `PATH` segment as the current working directory—so running `ls` inside a shared directory like `/tmp` could execute an attacker's malicious `./ls` script",
              "It causes `sudo` to disable password prompts permanently",
              "It clears the `HOME` environment variable"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. It is primarily a privilege/command-hijacking security flaw, not an NFS performance issue.",
              "Correct. Leading `:`, trailing `:`, `::`, or explicit `.` all instruct the shell to search the current working directory for commands, allowing trojan binaries to hijack everyday commands.",
              "Incorrect. `sudo` uses `secure_path` specifically to defend against untrusted user `PATH` entries.",
              "Incorrect. `PATH` has no effect on `HOME`."
            ],
            answer: "POSIX treats both `.` and an empty `PATH` segment as the current working directory—so running `ls` inside a shared directory like `/tmp` could execute an attacker's malicious `./ls` script",
            explanation:
              "Always run scripts in the current folder explicitly via `./myscript.sh` instead of adding `.` to `PATH`."
          },
          {
            id: "lnx-q-env-5",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A developer accidentally runs `export PATH=/opt/node/bin` (forgetting `:$PATH`) and now typing `ls`, `cat`, or `nano` returns `command not found`. Which command immediately restores standard binaries in that shell?",
            options: [
              "`export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:$PATH`",
              "`unset PATH`",
              "`ls --reset-path`",
              "`reboot`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. `export` is a **shell builtin**, so it still works even when `PATH` is broken! Restoring standard system directories plus `:$PATH` recovers everything instantly.",
              "Incorrect. `unset PATH` removes `PATH` entirely so no external commands can be found by bare name.",
              "Incorrect. `ls` is itself an external binary that cannot be found while `PATH` is broken.",
              "Incorrect. Rebooting is completely unnecessary—`export` is a builtin and opening a new shell also reloads default `PATH`."
            ],
            answer: "`export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:$PATH`",
            explanation:
              "Because `export` and `echo` are Bash builtins (no `PATH` lookup needed), you can fix a clobbered `PATH` right inside the affected shell!"
          }
        ]
      },
      {
        id: "lnx-shell-startup",
        title: "Shell Startup Files & Loading Order (Login vs Non-Login, Interactive vs Non-Interactive)",
        difficulty: "Advanced",
        estimatedReadMins: 8,
        subtopic: "Profile & RC File Precedence",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux Admin", "Environment", "Bash", "Supporting"],
        definition:
          "Bash loads different initialization files depending on TWO independent axes: **(1) Login vs Non-Login** (did you authenticate into a new session like SSH/console/TTY/`su -`?) and **(2) Interactive vs Non-Interactive** (is a human typing at a prompt, or is a script/cron job running automatically?). Understanding this 2×2 matrix explains why an alias or `PATH` works in your SSH terminal yet vanishes inside `cron` or `ssh host cmd`!",
        whyItExists:
          "Putting slow environment exports inside `~/.bashrc` or putting aliases/prompts inside `~/.bash_profile` causes maddening bugs: cron jobs fail with `'command not found'`, GUI terminal tabs miss `PATH` updates, and `scp`/`rsync` break if `~/.bashrc` prints text unconditionally during non-interactive logins.",
        howItWorks:
          "1. **Four Shell Modes**:\n   • **Interactive Login** (`ssh user@host`, console/TTY login, `su - user`, `bash -l`): Reads **`/etc/profile`** (which usually loops through `/etc/profile.d/*.sh`), THEN looks for the **FIRST ONE THAT EXISTS** among **`~/.bash_profile`**, **`~/.bash_login`**, **`~/.profile`** (if `~/.bash_profile` exists, Bash **SKIPS** `~/.bash_login` AND `~/.profile` completely!). Most distros make `~/.bash_profile` manually `source ~/.bashrc`.\n   • **Interactive Non-Login** (opening a new terminal tab in GNOME/macOS GUI, typing `bash` inside an existing shell, `su user` without `-`): Skips `/etc/profile` and `~/.bash_profile`! Reads **`/etc/bash.bashrc`** (or `/etc/bashrc` on RHEL) and **`~/.bashrc`**.\n   • **Non-Interactive Non-Login** (running `./script.sh`, `cron` jobs, systemd units, subshells): Reads **NONE** of the above files! Only reads the file named by **`$BASH_ENV`** (if set).\n   • **Non-Interactive Login** (`bash -l script.sh`, rare remote commands): Reads `/etc/profile` and first of `~/.bash_profile` → `~/.bash_login` → `~/.profile`.\n2. How to Test Your Current Shell Mode:\n   • `shopt -q login_shell && echo login || echo non-login`\n   • `[[ $- == *i* ]] && echo interactive || echo non-interactive`\n3. **Rule of Thumb (Where to Put What)**:\n   • One-time session environment vars (`export PATH`, `JAVA_HOME`, `EDITOR`): `/etc/profile.d/*.sh` (system-wide) or `~/.bash_profile` / `~/.profile` (per user).\n   • Interactive customizations (aliases, `PS1` prompt, shell functions, completions): `~/.bashrc` — and have `~/.bash_profile` source `~/.bashrc`.\n4. **CRITICAL Non-Interactive SSH/`scp` Trap**: Never run `echo \"Welcome!\"` unconditionally in `~/.bashrc` without guarding `[[ $- != *i* ]] && return`—stray stdout breaks `scp`, `rsync`, and `sftp` handshakes!",
        keyDetails: [
          "Interactive Login shells read `/etc/profile` (+ `/etc/profile.d/*.sh`), then **ONLY the FIRST** existing file in: `~/.bash_profile` → `~/.bash_login` → `~/.profile`.",
          "If `~/.bash_profile` exists, Bash completely **ignores `~/.profile`** unless `~/.bash_profile` explicitly sources it!",
          "Interactive Non-Login shells (GUI terminal tabs, running `bash`, `su user` without `-`) read `/etc/bash.bashrc` (RHEL: `/etc/bashrc`) and `~/.bashrc` — skipping `/etc/profile` and `~/.bash_profile`!",
          "Non-interactive scripts and `cron` jobs skip ALL profile/bashrc files—reading only `$BASH_ENV` if set.",
          "`su - user` (or `su -l user`) starts a **login shell** (loads target user's profile & resets `env`/`HOME`); `su user` keeps the caller's environment and cwd!",
          "Guard `~/.bashrc` with `case $- in *i*) ;; *) return;; esac` so non-interactive tools (`scp`, `rsync`, `ssh host cmd`) never choke on echoed banner text."
        ],
        workedExample: {
          title: "Solving Why `nvm` / Custom `PATH` Disappears in `~/.profile` After Creating `~/.bash_profile`",
          scenario:
            "On Ubuntu, a user had custom `export PATH=\"$HOME/tools:$PATH\"` in `~/.profile` and everything worked over SSH. Later, an installer creates `~/.bash_profile` containing only `export FOO=1`. On the next SSH login, `FOO` is set—but `$HOME/tools` vanished from `PATH`!",
          expectedOutcome:
            "Bash stops at the FIRST existing personal login file in order `~/.bash_profile` → `~/.bash_login` → `~/.profile`. Creating `~/.bash_profile` shadowed `~/.profile` completely! Fix by adding `[[ -f ~/.profile ]] && source ~/.profile` (and `[[ -f ~/.bashrc ]] && source ~/.bashrc`) inside `~/.bash_profile`."
        },
        visual: {
          title: "Bash Startup File Loading Matrix (2×2 Shell Modes)",
          caption: "Login vs non-login controls `/etc/profile` + `~/.bash_profile` (first-match only!), whereas interactive non-login reads `~/.bashrc`.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["Interactive", "Non-Interactive"],
            colHeaders: ["Login Shell (ssh, su -, bash -l)", "Non-Login Shell (bash, GUI tab, cron)"],
            cells: [
              [
                { value: "/etc/profile → 1st of: ~/.bash_profile, ~/.bash_login, ~/.profile", highlight: "accent" },
                { value: "/etc/bash.bashrc (or /etc/bashrc) → ~/.bashrc", highlight: "success" }
              ],
              [
                { value: "/etc/profile → 1st of: ~/.bash_profile, ~/.bash_login, ~/.profile", highlight: "warn" },
                { value: "NONE (only $BASH_ENV if set!)", highlight: "dim" }
              ]
            ],
            footnote: "Note: On Debian/Ubuntu, ~/.bashrc is commonly sourced BY ~/.profile (or ~/.bash_profile) so login SSH sessions get aliases too."
          },
          components: [
            { label: "Interactive Login", desc: "SSH session, Linux TTY login, `su -`, `bash -l`. Loads global `/etc/profile` + first existing personal login file." },
            { label: "Interactive Non-Login", desc: "Opening a new desktop terminal or typing `bash`. Loads `/etc/bash.bashrc` + `~/.bashrc` only." },
            { label: "Non-Interactive Non-Login", desc: "Shell scripts (`./job.sh`), `cron`, `systemd`. Loads NO profile or bashrc files (only `$BASH_ENV`)." }
          ],
          walkthroughSteps: [
            "Check login status with `shopt -q login_shell` and interactivity with `[[ $- == *i* ]]`.",
            "Login shells execute `/etc/profile` (and `/etc/profile.d/*.sh`), then stop at the FIRST match among `~/.bash_profile`, `~/.bash_login`, `~/.profile`.",
            "Interactive non-login shells bypass profile files and source `/etc/bash.bashrc` then `~/.bashrc`.",
            "Non-interactive scripts skip profile/bashrc entirely—always explicitly set `PATH` or `source` config inside cron/automation scripts!"
          ]
        },
        comparisonTable: {
          title: "Bash Startup Files & Recommended Contents",
          headers: ["File", "Scope", "When Loaded", "What Belongs Here"],
          rows: [
            ["`/etc/profile` & `/etc/profile.d/*.sh`", "All users", "Login shells", "System-wide `PATH`, `JAVA_HOME`, `umask`, env vars"],
            ["`~/.bash_profile`", "Single user (Bash)", "Login shells (1st priority)", "User env vars + `source ~/.bashrc`"],
            ["`~/.profile`", "Single user (POSIX)", "Login shells (if no `.bash_profile`/`.bash_login`)", "Portable POSIX user env vars (Debian/Ubuntu default)"],
            ["`~/.bashrc`", "Single user (Bash)", "Interactive non-login (or sourced by profile)", "Aliases, `PS1`, functions, bash-completion"],
            ["`$BASH_ENV`", "Scripted env", "Non-interactive Bash only", "Rarely used; better to source explicitly inside scripts"]
          ]
        },
        examples: [
          {
            title: "Detecting Shell Mode & Properly Chaining `~/.bash_profile` → `~/.bashrc`",
            description: "Quick diagnostic commands and the canonical safe chaining snippet.",
            language: "bash",
            code: `# Check current shell mode
shopt -q login_shell && echo "login" || echo "non-login"
[[ $- == *i* ]] && echo "interactive" || echo "non-interactive"

# Canonical ~/.bash_profile
if [ -f "$HOME/.bashrc" ]; then
    . "$HOME/.bashrc"
fi
export PATH="$HOME/.local/bin:$PATH"

# Reload immediately in current shell (without logging out)
source ~/.bash_profile`,
            output: `login
interactive`
          },
          {
            title: "Why `su - alice` Differs from `su alice`",
            description: "Demonstrating environment/profile differences between login and non-login user switching.",
            language: "bash",
            code: `# Non-login switch (keeps caller's PWD and much of caller's env!)
su alice -c 'echo "su:  $PWD | $PATH"'

# Login switch (loads alice's profile, resets HOME/PWD/env)
su - alice -c 'echo "su-: $PWD | $PATH"'`,
            output: `su:  /root | /usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
su-: /home/alice | /home/alice/.local/bin:/usr/local/bin:/usr/bin:/bin`
          }
        ],
        prosCons: {
          advantages: [
            "Separating one-time env setup (`profile`) from interactive cosmetics (`bashrc`) keeps non-interactive scripts fast and deterministic.",
            "`/etc/profile.d/*.sh` lets packages drop modular env configs without editing `/etc/profile` directly."
          ],
          disadvantages: [
            "First-match precedence (`.bash_profile` hiding `.profile`) surprises users when automated installers create `.bash_profile`.",
            "Different distro defaults (`/etc/bash.bashrc` vs `/etc/bashrc`, `ssh host cmd` quirks) frequently break assumptions."
          ],
          useCases: [
            "Adding system-wide tool paths cleanly via `/etc/profile.d/custom-tools.sh`.",
            "Debugging missing aliases or `PATH` entries between SSH logins, GUI terminals, and `cron`.",
            "Safely switching user contexts in admin runbooks with `su - <user>`."
          ]
        },
        examPoints: [
          "Login shell personal file order (FIRST MATCH WINS): `~/.bash_profile` → `~/.bash_login` → `~/.profile`.",
          "Creating `~/.bash_profile` silently **prevents `~/.profile` from loading** unless explicitly sourced!",
          "Interactive non-login shells read `/etc/bash.bashrc` (RHEL: `/etc/bashrc`) + `~/.bashrc`; they skip `/etc/profile` and `~/.bash_profile`.",
          "Non-interactive non-login shells (`cron`, `./script.sh`) read **none** of those files—only `$BASH_ENV` if set.",
          "`su - user` starts a clean login shell (cd to target `$HOME`, loads profile); `su user` does NOT."
        ],
        quickRevision: [
          {
            id: "lnx-q-start-1",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "When you log into a Linux server via SSH (an interactive Bash login shell), which sequence describes the personal startup files Bash reads?",
            options: [
              "Bash reads ALL three in order: `~/.profile`, then `~/.bash_login`, then `~/.bash_profile`",
              "After `/etc/profile`, Bash reads **only the FIRST existing file** among: `~/.bash_profile`, `~/.bash_login`, `~/.profile`",
              "Bash reads `~/.bashrc` first and skips `/etc/profile` completely",
              "Bash reads only `$BASH_ENV`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Bash stops at the first existing personal login file—it does NOT read all three.",
              "Correct. First-match order is `~/.bash_profile` → `~/.bash_login` → `~/.profile`; subsequent files are skipped unless manually sourced.",
              "Incorrect. Login shells read `/etc/profile` and the personal login file; `~/.bashrc` is read only if sourced by one of them (or Debian's `/etc/profile`).",
              "Incorrect. `$BASH_ENV` applies strictly to non-interactive Bash shells."
            ],
            answer: "After `/etc/profile`, Bash reads **only the FIRST existing file** among: `~/.bash_profile`, `~/.bash_login`, `~/.profile`",
            explanation:
              "That is why creating a brand-new `~/.bash_profile` breaks existing `PATH` exports inside `~/.profile` until you source `~/.profile` explicitly."
          },
          {
            id: "lnx-q-start-2",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A developer puts `export JAVA_HOME=/opt/jdk21` and `alias ll='ls -la'` in `~/.bash_profile`, then schedules a script using `cron`. The cron script complains `JAVA_HOME: unbound variable`. Why?",
            options: [
              "`cron` runs with a non-interactive, non-login shell, so it skips `/etc/profile`, `~/.bash_profile`, and `~/.bashrc` entirely",
              "`cron` only reads `~/.bash_login`",
              "`export` only works on integers inside cron",
              "Aliases disable environment variables in cron"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Non-interactive non-login shells (`cron`, `./script.sh`) skip all profile/bashrc files. Define `JAVA_HOME` directly inside the crontab or at the top of the script!",
              "Incorrect. `cron` skips `~/.bash_login` as well.",
              "Incorrect. `export` works identically on strings once executed in that shell.",
              "Incorrect. Unrelated; neither aliases nor exports are loaded from `~/.bash_profile`."
            ],
            answer: "`cron` runs with a non-interactive, non-login shell, so it skips `/etc/profile`, `~/.bash_profile`, and `~/.bashrc` entirely",
            explanation:
              "Never rely on interactive profile files for scheduled jobs or systemd services. Set explicit `PATH` and env vars right inside the script or unit `EnvironmentFile=`."
          },
          {
            id: "lnx-q-start-3",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "What is the practical difference between running `su postgres` versus `su - postgres`?",
            options: [
              "`su postgres` deletes postgres's home directory",
              "`su - postgres` starts a **login shell** (loads postgres's profile, resets environment and `PATH`, changes to postgres's `$HOME`); `su postgres` inherits the caller's environment and working directory",
              "`su - postgres` does not ask for a password even for non-root users",
              "Both are 100% identical aliases"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `su` never deletes directories.",
              "Correct. The `-` (or `-l`/`--login`) flag spawns a clean login shell for the target user, preventing root's `PWD`, `PATH`, or temp env vars from leaking into the target user's session.",
              "Incorrect. Non-root users must authenticate for either form.",
              "Incorrect. Omitting `-` frequently causes permission errors when commands try writing inside the previous user's `$PWD`."
            ],
            answer: "`su - postgres` starts a **login shell** (loads postgres's profile, resets environment and `PATH`, changes to postgres's `$HOME`); `su postgres` inherits the caller's environment and working directory",
            explanation:
              "Prefer `su - <user>` (or `sudo -iu <user>`) whenever switching accounts so you get a clean target environment."
          },
          {
            id: "lnx-q-start-4",
            type: "Debugging",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Ever since an admin added `echo \"Logged into PROD!\"` at the top of `~/.bashrc`, `scp` and `rsync` transfers to that server started failing immediately with `protocol error: unexpected <newline>` or corrupted handshake! Why?",
            options: [
              "`scp` forbids connecting to servers whose hostname contains `PROD`",
              "Stray stdout printed unconditionally by `~/.bashrc` during a non-interactive SSH connection injects text into `scp`/`rsync`'s binary protocol stream",
              "`echo` is blocked over TCP port 22",
              "`~/.bashrc` changes file permissions to `777`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Hostnames have no restriction like that.",
              "Correct. `scp`/`rsync` run over SSH non-interactively and expect clean protocol bytes on stdout. Always guard interactive output in `~/.bashrc` with `[[ $- != *i* ]] && return` (or put login banners in `/etc/motd`).",
              "Incorrect. `echo` runs on the remote server normally; that's precisely why it pollutes stdout.",
              "Incorrect. `echo` does not change permissions."
            ],
            answer: "Stray stdout printed unconditionally by `~/.bashrc` during a non-interactive SSH connection injects text into `scp`/`rsync`'s binary protocol stream",
            explanation:
              "Note: Debian's default `~/.bashrc` starts with `case $- in *i*) ;; *) return;; esac` specifically to prevent this exact breakage!"
          },
          {
            id: "lnx-q-start-5",
            type: "Technical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Where should a Linux administrator place a custom system-wide script exporting `OPT_BIN=/opt/tools/bin` for ALL users on login—without editing `/etc/profile` directly?",
            options: [
              "`/etc/profile.d/opt-tools.sh`",
              "`/root/.bashrc`",
              "`/etc/fstab`",
              "`/tmp/env.sh`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. `/etc/profile` automatically sources readable `*.sh` drop-ins inside `/etc/profile.d/`, keeping custom edits upgrade-safe.",
              "Incorrect. `/root/.bashrc` applies only to the `root` user's interactive shells.",
              "Incorrect. `/etc/fstab` defines filesystem mounts, not shell environment variables.",
              "Incorrect. `/tmp` is volatile and never sourced by login shells."
            ],
            answer: "`/etc/profile.d/opt-tools.sh`",
            explanation:
              "Using `/etc/profile.d/*.sh` follows the same clean drop-in principle as `/etc/systemd/system/*.d/` and `/etc/logrotate.d/`."
          }
        ]
      }
    ]
  },

  // -------------------------------------------------------------------------
  // Topic 15: Pipes and Redirection
  // -------------------------------------------------------------------------
  {
    id: "lnx-pipes-redir",
    title: "15. Pipes and Redirection",
    moduleId: "lnx-mod-access",
    moduleTitle: "Module 4 · Environment, I/O, SSH, Scheduling & Troubleshooting",
    summary:
      "Standard file descriptors (0/1/2), redirection operators (>, >>, <, 2>, &>, /dev/null), the classic > out.txt 2>&1 vs 2>&1 > out.txt ordering trap, pipelines (|), tee, subshell variable traps, pipefail, and PIPESTATUS.",
    concepts: [
      {
        id: "lnx-redir-fds",
        title: "File Descriptors (0/1/2), Redirection, /dev/null & the 2>&1 Ordering Trap",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Standard Streams & FD Table Mechanics",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux Admin", "I/O Redirection", "Shell", "Supporting"],
        definition:
          "Every Linux process opens three standard **file descriptors (FDs)** by default: **FD `0` (`stdin`)**, **FD `1` (`stdout`)**, and **FD `2` (`stderr`)**. Redirection operators (`<`, `>`, `>>`, `2>`, `2>&1`, `&>`) rewire where those FDs point inside the kernel *before* the command executes—letting you save output, silence noise via `/dev/null`, or combine stdout and stderr.",
        whyItExists:
          "Separating normal data (`stdout`) from diagnostics/errors (`stderr`) prevents error messages from corrupting data pipelines (like JSON or CSV output). Mastering exact left-to-right FD evaluation avoids the #1 shell redirection bug where `cmd 2>&1 > out.txt` leaks errors straight to the screen instead of the log file!",
        howItWorks:
          "1. Core Redirection Operators:\n   • `cmd > out.txt` (`1>`) — redirects `stdout` to `out.txt`, **truncating** existing contents first (use `>|` to override `set -o noclobber`).\n   • `cmd >> out.txt` (`1>>`) — redirects `stdout` in **append** mode.\n   • `cmd < in.txt` (`0<`) — feeds `in.txt` into `stdin`.\n   • `cmd << 'EOF' ... EOF` — **here-document** (quoting `'EOF'` disables `$VAR` expansion inside the body!). `cmd <<< \"hello\"` — **here-string** (passes one string as `stdin`).\n   • `cmd 2> err.log` / `cmd 2>> err.log` — redirects `stderr` only.\n   • `cmd > /dev/null 2>&1` — discards **both** `stdout` and `stderr` to `/dev/null` (the kernel black hole).\n   • **`cmd &> all.log`** (or `&>>`) — **Bash shorthand** equivalent to `cmd > all.log 2>&1` (**NOT POSIX `/bin/sh`!** Never use `&>` in `#!/bin/sh` scripts or default cron!).\n2. **THE CLASSIC `2>&1` ORDERING TRAP (Evaluated Strictly Left-to-Right!)**:\n   Start state: `FD 1 → terminal`, `FD 2 → terminal`.\n   • **RIGHT: `cmd > out.txt 2>&1`**:\n     1. `> out.txt` rewires **`FD 1 → out.txt`**.\n     2. `2>&1` copies *where FD 1 currently points* → **`FD 2 → out.txt`**!\n     Result: **BOTH stdout & stderr go to `out.txt`!**\n   • **WRONG: `cmd 2>&1 > out.txt`**:\n     1. `2>&1` copies *where FD 1 currently points* (still the **terminal**!) → **`FD 2 → terminal`**!\n     2. `> out.txt` rewires **`FD 1 → out.txt`** (FD 2 does NOT retroactively follow FD 1!).\n     Result: **stdout → `out.txt`, stderr STILL leaks to terminal!**\n3. **Truncation Trap (`cat file > file`)**: The shell opens and **truncates `file` to 0 bytes** *BEFORE* starting `cat`! Result: your file is wiped empty! Always write to a temp file (`sort file -o file` or `cmd file > file.tmp && mv file.tmp file`).",
        keyDetails: [
          "Standard FDs: `0` = `stdin`, `1` = `stdout`, `2` = `stderr`.",
          "Redirections are processed **strictly left-to-right** *before* the command executes: `> out.txt 2>&1` sends BOTH to `out.txt`; `2>&1 > out.txt` sends stdout to `out.txt` and leaves stderr on the terminal!",
          "`2>&1` copies the *current target* of FD 1 into FD 2—it does NOT create a permanent pointer/link to FD 1.",
          "`&> file` is a **Bash-only** shorthand for `> file 2>&1`; use portable `> file 2>&1` inside `#!/bin/sh` scripts and `crontab`!",
          "Writing `cmd file.txt > file.txt` **wipes `file.txt` empty** because `>` truncates the file before `cmd` reads a single byte!",
          "Single-quoting the heredoc delimiter (`<< 'EOF'`) disables `$var` and `$(cmd)` expansion inside the block—essential for writing configs/scripts safely."
        ],
        workedExample: {
          title: "Step-by-Step FD Table Trace: `ls /etc/hosts /nope 2>&1 > out.txt`",
          scenario:
            "You run `ls /etc/hosts /nope` where `/etc/hosts` succeeds (stdout) and `/nope` fails (stderr). Compare `> out.txt 2>&1` vs `2>&1 > out.txt`.",
          expectedOutcome:
            "With `> out.txt 2>&1`: FD 1→`out.txt`, then FD 2→copy(FD 1)=`out.txt`, so `out.txt` captures BOTH lines and terminal is silent. With `2>&1 > out.txt`: FD 2→copy(FD 1)=`tty`, then FD 1→`out.txt`, so `out.txt` gets only `/etc/hosts` while `ls: cannot access '/nope'` leaks to the terminal!"
        },
        visual: {
          title: "Exact FD Table Trace: `> out.txt 2>&1` vs `2>&1 > out.txt`",
          caption: "`2>&1` copies where FD 1 points AT THAT INSTANT—it does not dynamically bind FD 2 to FD 1.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Initial State (Before Redirections)",
                statusNote: "Both output streams point to terminal",
                cells: [
                  { label: "FD 0 -> tty (in)", highlight: "dim" },
                  { label: "FD 1 -> tty (stdout)", highlight: "accent" },
                  { label: "FD 2 -> tty (stderr)", highlight: "warn" }
                ]
              },
              {
                stepTitle: "RIGHT: `> out.txt 2>&1` (Step 1: `> out.txt`, Step 2: `2>&1`)",
                statusNote: "FD 1 switches first; FD 2 copies FD 1's new target",
                cells: [
                  { label: "FD 1 -> out.txt", highlight: "success" },
                  { label: "FD 2 -> copy(FD 1) = out.txt", highlight: "success" },
                  { label: "Terminal: silent", highlight: "dim" }
                ]
              },
              {
                stepTitle: "WRONG: `2>&1 > out.txt` (Step 1: `2>&1`, Step 2: `> out.txt`)",
                statusNote: "FD 2 copied tty BEFORE FD 1 moved to out.txt!",
                cells: [
                  { label: "FD 2 -> copy(FD 1) = tty", highlight: "error" },
                  { label: "FD 1 -> out.txt", highlight: "accent" },
                  { label: "Terminal: stderr LEAKS!", highlight: "error" }
                ]
              }
            ]
          },
          components: [
            { label: "FD 0 (stdin)", desc: "Input stream; redirected with `< file`, `<< 'EOF'`, or `<<< str`." },
            { label: "FD 1 (stdout)", desc: "Normal data output stream; default target of `>` (truncate) and `>>` (append)." },
            { label: "FD 2 (stderr)", desc: "Error/diagnostic stream; redirected independently with `2>` or merged via `2>&1`." }
          ],
          walkthroughSteps: [
            "Before executing the command, the shell forks and parses redirection tokens strictly from left to right.",
            "In `> out.txt 2>&1`, `FD 1` is redirected to `out.txt` first; then `2>&1` duplicates `FD 1` onto `FD 2` so both point to `out.txt`.",
            "In `2>&1 > out.txt`, `FD 2` duplicates the original `FD 1` (the terminal); changing `FD 1` afterward leaves `FD 2` stuck on the terminal.",
            "Finally, `execve()` launches the command with the modified FD table."
          ]
        },
        comparisonTable: {
          title: "Redirection Operators Cheat Sheet (POSIX vs Bash)",
          headers: ["Syntax", "Effect on FDs", "POSIX `/bin/sh` Safe?", "Common Use / Trap"],
          rows: [
            ["`> file`", "FD 1 → `file` (truncate)", "Yes", "Wipes file BEFORE command runs (`cat f > f` trap!)"],
            ["`>> file`", "FD 1 → `file` (append)", "Yes", "Safe log accumulation"],
            ["`2> err`", "FD 2 → `err` (truncate)", "Yes", "Separate errors from stdout data"],
            ["`> f 2>&1`", "FD 1 & FD 2 → `f`", "Yes (portable!)", "Standard cron/script logging"],
            ["`2>&1 > f`", "FD 1 → `f`, FD 2 → tty!", "Yes (trap!)", "Error output leaks to terminal (or mail in cron!)"],
            ["`&> f` / `&>> f`", "FD 1 & FD 2 → `f`", "**No (Bash only)**", "Breaks under `/bin/sh` (creates background job `&`!)"],
            ["`> /dev/null 2>&1`", "Discard both streams", "Yes", "Silence noisy commands cleanly"]
          ]
        },
        examples: [
          {
            title: "Demonstrating the `2>&1` Ordering Trap Live",
            description: "Running `ls` against one valid path and one missing path proves the exact difference.",
            language: "bash",
            code: `# RIGHT: both stdout and stderr captured inside both.log
ls /etc/hosts /nonexistent > both.log 2>&1
echo "--- both.log ---"
cat both.log

# WRONG: stderr leaks to screen, only stdout lands in only_out.log!
ls /etc/hosts /nonexistent 2>&1 > only_out.log
echo "--- only_out.log ---"
cat only_out.log`,
            output: `--- both.log ---
ls: cannot access '/nonexistent': No such file or directory
/etc/hosts
ls: cannot access '/nonexistent': No such file or directory
--- only_out.log ---
/etc/hosts`
          },
          {
            title: "Quoted vs Unquoted Heredocs & Avoiding `cat file > file`",
            description: "Safely generating a config file with literal `$HOME` and safely filtering a file in place.",
            language: "bash",
            code: `# Single-quoted 'EOF' prevents variable expansion
cat << 'EOF' > /tmp/sample.conf
log_dir=$HOME/logs
EOF
cat /tmp/sample.conf

# Safe in-place update (write temp file, then atomic mv)
grep -v '^#' /tmp/sample.conf > /tmp/sample.conf.tmp && mv /tmp/sample.conf.tmp /tmp/sample.conf`,
            output: `log_dir=$HOME/logs`
          }
        ],
        prosCons: {
          advantages: [
            "Decoupling `stdout` (FD 1) and `stderr` (FD 2) keeps data pipes clean while preserving errors in separate logs.",
            "Heredocs (`<< 'EOF'`) cleanly embed multi-line configs inside deployment scripts with zero quote-escaping mess.",
            "`/dev/null` discards unwanted output natively at the kernel level."
          ],
          disadvantages: [
            "Left-to-right FD evaluation trips up even experienced engineers (`2>&1 > file`).",
            "Using Bash-only `&>` inside `#!/bin/sh` scripts silently forks the command in the background!",
            "`>` truncates immediately—self-redirection (`sed 's/a/b/' f > f`) destroys data instantaneously."
          ],
          useCases: [
            "Capturing cron stdout + stderr cleanly: `>> /var/log/job.log 2>&1`.",
            "Filtering stderr separately (`find / -name '*.conf' 2>/dev/null`) to suppress `Permission denied` noise.",
            "Writing config files inside provisioning scripts with quoted heredocs."
          ]
        },
        examPoints: [
          "FDs: `0`=`stdin`, `1`=`stdout`, `2`=`stderr`.",
          "`cmd > out.txt 2>&1` sends BOTH to `out.txt`; `cmd 2>&1 > out.txt` leaves stderr on the terminal!",
          "`&> out.txt` is **Bash-only**; inside `/bin/sh` (e.g., Debian `dash`, `cron`), `&` backgrounds `cmd` and redirects `> out.txt` separately!",
          "`cmd file > file` truncates `file` to 0 bytes BEFORE `cmd` runs—always use a temp file + `mv` (or `sponge`).",
          "Single-quoting `<< 'EOF'` prevents `$VAR`, `$(cmd)`, and backslash expansion inside the heredoc."
        ],
        quickRevision: [
          {
            id: "lnx-q-redir-1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Assuming `/etc/hosts` exists and `/no_such` does NOT exist, where do the stdout and stderr lines go for `ls /etc/hosts /no_such 2>&1 > out.txt`?",
            options: [
              "Both lines go into `out.txt`; nothing prints on the terminal",
              "`/etc/hosts` goes into `out.txt`; the error message prints on the **terminal**",
              "The error message goes into `out.txt`; `/etc/hosts` prints on the terminal",
              "Nothing goes into `out.txt`; both print on the terminal"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. That requires `> out.txt 2>&1`, NOT `2>&1 > out.txt`.",
              "Correct. Evaluated left-to-right: `2>&1` copies FD 1's *current* target (the terminal) to FD 2; then `> out.txt` moves FD 1 alone to `out.txt`.",
              "Incorrect. `> out.txt` redirects FD 1 (stdout), not FD 2.",
              "Incorrect. FD 1 is redirected to `out.txt`, so `/etc/hosts` is written there."
            ],
            answer: "`/etc/hosts` goes into `out.txt`; the error message prints on the **terminal**",
            explanation:
              "Always put the target file redirection FIRST and duplication SECOND: `> out.txt 2>&1`."
          },
          {
            id: "lnx-q-redir-2",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A developer writes `#!/bin/sh` at the top of a script on Debian/Ubuntu (where `/bin/sh` is `dash`) and runs `/opt/job.sh &> /var/log/job.log`. Why does `/opt/job.sh` run in the background with an empty log file?",
            options: [
              "`dash` ignores `/var/log/` permissions",
              "`&>` is a **Bashism**, NOT POSIX `/bin/sh` syntax—`dash` interprets `&` as 'run `/opt/job.sh` in the background' and `> /var/log/job.log` as a separate command!",
              "`&>` always sends jobs to the background in Bash too",
              "Cron forbids redirecting to `/var/log/`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Permissions are not why `&` detached the job.",
              "Correct. In POSIX `/bin/sh`, `&>` parses as `cmd &` followed by `> file`! Always use portable `>> /var/log/job.log 2>&1` (or `> /var/log/job.log 2>&1`).",
              "Incorrect. In Bash (not `/bin/sh`), `&>` cleanly redirects both stdout and stderr in the foreground.",
              "Incorrect. Redirecting to writable `/var/log/` paths is completely standard."
            ],
            answer: "`&>` is a **Bashism**, NOT POSIX `/bin/sh` syntax—`dash` interprets `&` as 'run `/opt/job.sh` in the background' and `> /var/log/job.log` as a separate command!",
            explanation:
              "Always use the POSIX-portable `> file 2>&1` in `crontab` and `#!/bin/sh` scripts."
          },
          {
            id: "lnx-q-redir-3",
            type: "Debugging",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A user wants to sort a 10 MB text file in place and runs `sort data.txt > data.txt`. Afterward, `data.txt` is **0 bytes**! Why?",
            options: [
              "`sort` deletes duplicates and had no unique lines",
              "The shell sets up `> data.txt` and **truncates** `data.txt` to 0 bytes *before* invoking `sort`, so `sort` reads an empty file",
              "`sort` only writes to stderr",
              "`data.txt` exceeded the maximum pipe buffer of 64 KB"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Even unique lines vanish completely because truncation happens before `sort` runs.",
              "Correct. Output redirection opens with `O_TRUNC` prior to `execve()`. Fix with `sort data.txt -o data.txt` or `sort data.txt > data.tmp && mv data.tmp data.txt`.",
              "Incorrect. `sort` outputs sorted lines to stdout.",
              "Incorrect. Redirection writes directly to disk without a 64 KB pipe."
            ],
            answer: "The shell sets up `> data.txt` and **truncates** `data.txt` to 0 bytes *before* invoking `sort`, so `sort` reads an empty file",
            explanation:
              "Never redirect a command's stdout directly back onto its own input file!"
          },
          {
            id: "lnx-q-redir-4",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assuming `USER=alice`, what does this heredoc write to `/tmp/cfg`?",
            codeSnippet: {
              language: "bash",
              code: `cat << 'EOF' > /tmp/cfg
owner=$USER
EOF
cat /tmp/cfg`
            },
            options: [
              "`owner=alice`",
              "`owner=$USER`",
              "`owner=`",
              "Syntax error because `EOF` cannot be quoted"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Variable expansion occurs only when `EOF` is *unquoted* (`<< EOF`).",
              "Correct. Quoting the delimiter (`'EOF'`, `\"EOF\"`, or `\\EOF`) suppresses parameter expansion, command substitution, and backslash escapes inside the heredoc body.",
              "Incorrect. `$USER` is kept literally rather than expanded to empty.",
              "Incorrect. Quoting the heredoc delimiter is standard POSIX syntax."
            ],
            answer: "`owner=$USER`",
            explanation:
              "Use `<< 'EOF'` when generating scripts/Nginx configs containing `$host`, `$uri`, or other variables that should NOT be expanded early."
          },
          {
            id: "lnx-q-redir-5",
            type: "Technical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which command searches `/etc` for files ending in `.conf`, prints matches normally, and silences all `Permission denied` error messages?",
            options: [
              "`find /etc -name '*.conf' > /dev/null`",
              "`find /etc -name '*.conf' 2> /dev/null`",
              "`find /etc -name '*.conf' < /dev/null`",
              "`find /etc -name '*.conf' > /dev/null 2>&1`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. That discards matching results (`stdout`) and still prints errors to the terminal!",
              "Correct. `2> /dev/null` redirects ONLY `stderr` (FD 2) to the discard device while keeping normal matches on `stdout` (FD 1).",
              "Incorrect. `< /dev/null` redirects empty `stdin`, doing nothing to error messages.",
              "Incorrect. That discards BOTH matches and errors—you'd see nothing at all."
            ],
            answer: "`find /etc -name '*.conf' 2> /dev/null`",
            explanation:
              "Always match the FD number to the stream you want silenced: `1>` (stdout), `2>` (stderr), `> /dev/null 2>&1` (both)."
          }
        ]
      },
      {
        id: "lnx-pipes-tee",
        title: "Pipelines (|), tee, Subshell Trap, pipefail & PIPESTATUS",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Inter-Process Pipes & Exit Status",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux Admin", "Pipes", "Shell", "Supporting"],
        definition:
          "A **pipe (`|`)** creates a unidirectional kernel buffer connecting **FD `1` (`stdout`)** of the left command directly into **FD `0` (`stdin`)** of the right command so both run **concurrently** in separate processes. **`tee`** reads `stdin` and duplicates it simultaneously to BOTH one or more files AND `stdout` (letting a pipeline both log AND continue processing!).",
        whyItExists:
          "Pipelines embody the Unix philosophy of composing tiny single-purpose tools without writing bloated temporary files. Yet three subtle traps bite production scripts daily: `stderr` bypassing pipes silently, **subshell variable loss** in `cmd | while read`, and **masked failure exit codes** when an early command crashes inside a pipeline!",
        howItWorks:
          "1. Pipe Mechanics:\n   • `cmd1 | cmd2` connects ONLY `cmd1`'s **stdout** (FD 1) to `cmd2`'s **stdin** (FD 0)—`cmd1`'s **`stderr` (FD 2) bypasses the pipe** and prints straight to the terminal!\n   • To pipe BOTH stdout and stderr: `cmd1 2>&1 | cmd2` (POSIX portable!) or `cmd1 |& cmd2` (Bash 4+ shorthand).\n   • Both commands run **concurrently** over a kernel pipe buffer (~64 KiB on Linux by default): if `cmd2` stops reading early (e.g., `head -n 1`), `cmd1` receives **`SIGPIPE`** (exit 141)!\n2. **`tee` (T-Splitter)**:\n   • `cmd | tee out.log | grep ERROR` — saves the full output to `out.log` AND forwards it downstream to `grep`.\n   • Use **`tee -a`** to **append** instead of overwriting!\n   • **`sudo tee` Permission Trick**: `sudo echo \"x\" > /etc/sysctl.d/99.conf` **FAILS** with `Permission denied` because your *unprivileged shell* opens `>`, NOT `sudo`! Fix: **`echo \"x\" | sudo tee /etc/sysctl.d/99.conf > /dev/null`** (or `tee -a`)!\n3. **Masked Exit Codes (`pipefail` & `PIPESTATUS`)**:\n   • By default, a pipeline's exit code `$?` is **ONLY the exit code of the LAST command**! `false | true` exits **`0`** (success)—hiding `false`'s crash!\n   • Fix: **`set -o pipefail`** (Bash/Zsh/Ksh; NOT POSIX `/bin/sh`) returns the exit code of the rightmost **non-zero** command (or `0` if all succeed). Inspect every stage individually in Bash via **`${PIPESTATUS[@]}`** (copy into a variable immediately before another command resets it!).\n4. **Subshell Variable Trap**:\n   • In Bash, each stage of a pipe runs in a **subshell**! So `count=0; seq 5 | while read n; do ((count++)); done; echo $count` prints **`0`**, NOT `5`! Fix with process substitution: **`while read n; do ((count++)); done < <(seq 5)`** (runs `while` in the current shell!) or `shopt -s lastpipe` (non-interactive Bash).",
        keyDetails: [
          "A plain pipe `|` sends **stdout (FD 1) only**; `stderr` (FD 2) bypasses the pipe unless you write `2>&1 |` (portable) or `|&` (Bash 4+).",
          "`sudo cmd > /root/file` fails because the **current shell** evaluates `>` before invoking `sudo`! Use `cmd | sudo tee /root/file > /dev/null` instead.",
          "By default, `false | true` returns exit status **`0`** (the last command only). Enable **`set -o pipefail`** or inspect `${PIPESTATUS[@]}` to catch earlier failures!",
          "In Bash, `count=0; cmd | while read line; do count=$((count+1)); done` leaves `count=0` because the `while` loop executes in a **subshell**; use `< <(cmd)` instead.",
          "`tee` overwrites files by default; always pass `-a` (`tee -a`) when appending to an existing log or `/etc/hosts`!",
          "To handle filenames containing spaces or newlines safely in pipelines, pair `find ... -print0 | xargs -0 ...`."
        ],
        workedExample: {
          title: "Fixing Both `sudo echo > /etc/...` and Silent Backup Pipeline Failures",
          scenario:
            "A backup script runs `pg_dump mydb | gzip > backup.sql.gz` and prints `Backup OK!` even when `pg_dump` fails due to a wrong password (producing a tiny 20-byte empty `.gz` file!). Separately, `sudo echo 'net.ipv4.ip_forward=1' > /etc/sysctl.d/99-ip.conf` fails with `Permission denied`.",
          expectedOutcome:
            "1. Add `set -o pipefail` at the top of the Bash backup script so `pg_dump`'s non-zero exit code fails the entire pipeline (preventing false 'OK!' alerts). 2. Replace `sudo echo ... > /etc/...` with `echo 'net.ipv4.ip_forward=1' | sudo tee /etc/sysctl.d/99-ip.conf > /dev/null` so `tee` opens the root-owned file with `sudo`."
        },
        visual: {
          title: "Pipeline Data Flow with `tee` & `stderr` Bypass",
          caption: "`tee` splits FD 1 to both a file and the next pipe stage; meanwhile FD 2 (`stderr`) bypasses `|` unless explicitly merged with `2>&1`.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "c1",
                title: "cmd1 (e.g. pg_dump)",
                subtitle: "Exit: 1 (if error!)",
                items: ["FD 1 -> pipe", "FD 2 -> tty (bypasses!)"],
                tone: "warn"
              },
              {
                id: "tee",
                title: "tee -a raw.log",
                subtitle: "T-Junction Splitter",
                items: ["Writes copy -> raw.log", "Passes stdin -> FD 1"],
                tone: "accent"
              },
              {
                id: "c2",
                title: "cmd2 (e.g. grep / gzip)",
                subtitle: "Exit: 0 (masks cmd1!)",
                items: ["Reads from pipe FD 0", "Default $? = cmd2 exit", "pipefail catches cmd1"],
                tone: "success"
              }
            ],
            links: [
              { from: "c1", to: "tee", label: "FD 1 stdout (64KB buf)" },
              { from: "tee", to: "c2", label: "FD 1 stdout + raw.log" }
            ]
          },
          components: [
            { label: "cmd1", desc: "Produces stdout into the kernel pipe; stderr bypasses the pipe unless `2>&1 |` is used." },
            { label: "tee -a raw.log", desc: "Duplicates incoming stdin simultaneously to a file (append with `-a`) and stdout." },
            { label: "cmd2", desc: "Consumes the stream; by default its exit code hides upstream failures unless `set -o pipefail` is active." }
          ],
          walkthroughSteps: [
            "Shell creates an anonymous kernel pipe and forks `cmd1`, `tee`, and `cmd2` concurrently.",
            "`cmd1`'s stdout flows into `tee`, which writes a copy to `raw.log` and forwards the exact bytes to `cmd2`.",
            "Any `cmd1` stderr bypasses the pipe unless `cmd1 2>&1 | tee ...` merges FD 2 into FD 1 first.",
            "Without `set -o pipefail`, `$?` reflects only `cmd2` (`0`), silently hiding a failed `cmd1`!"
          ]
        },
        comparisonTable: {
          title: "Common Pipeline Patterns & Classic Traps",
          headers: ["Pattern", "What Actually Happens", "Better / Correct Form"],
          rows: [
            ["`sudo echo hi > /etc/x`", "Shell opens `/etc/x` as non-root → `Permission denied`", "`echo hi | sudo tee /etc/x > /dev/null`"],
            ["`cmd1 | grep err`", "Ignores `cmd1` errors written to stderr", "`cmd1 2>&1 | grep err` (or `|&` in Bash)"],
            ["`false | true; echo $?`", "Prints `0` (masks failure!)", "`set -o pipefail` or check `PIPESTATUS`"],
            ["`n=0; seq 3 | while read x; do n=$((n+1)); done`", "`n` stays `0` (subshell!)", "`while read x; do n=$((n+1)); done < <(seq 3)`"],
            ["`find . -name '*.log' | xargs rm`", "Breaks on filenames with spaces!", "`find . -name '*.log' -print0 | xargs -0 rm`"]
          ]
        },
        examples: [
          {
            title: "Proving `pipefail`, `PIPESTATUS`, and `sudo tee -a`",
            description: "Observing masked exit codes vs `set -o pipefail`, inspecting per-stage exit statuses, and safely writing root-owned files.",
            language: "bash",
            code: `# Masked failure vs PIPESTATUS vs pipefail
false | grep foo | true
echo "Default \$?=\$?  PIPESTATUS=(\${PIPESTATUS[@]})"

set -o pipefail
false | true
echo "With pipefail \$?=\$?"

# Appending to root-owned file safely with tee -a
echo "10.0.1.99 internal.local" | sudo tee -a /etc/hosts > /dev/null`,
            output: `Default \$?=0  PIPESTATUS=(1 1 0)
With pipefail \$?=1`
          },
          {
            title: "Subshell Variable Trap vs Process Substitution `< <(...)`",
            description: "Why incrementing a counter after a pipe stays 0 in Bash, and how `< <(...)` keeps the loop in the parent shell.",
            language: "bash",
            code: `# TRAP: while runs in a subshell!
n=0
printf "a\\nb\\nc\\n" | while read -r line; do n=$((n + 1)); done
echo "Pipe count = $n"

# FIX: process substitution runs while in the current shell!
n=0
while read -r line; do n=$((n + 1)); done < <(printf "a\\nb\\nc\\n")
echo "ProcSub count = $n"`,
            output: `Pipe count = 0
ProcSub count = 3`
          }
        ],
        prosCons: {
          advantages: [
            "Zero temp files and streaming memory usage—even 50 GB logs filter through `grep | awk | sort` seamlessly.",
            "`tee` captures raw intermediate outputs for debugging without breaking downstream stages.",
            "`set -o pipefail` makes Bash CI/backup pipelines fail loud instead of silently corrupting backups."
          ],
          disadvantages: [
            "Subshell scoping in Bash pipes breaks naive loop counters.",
            "Default exit-code masking hides fatal crashes in upstream tools like `pg_dump` or `curl`.",
            "Unquoted `xargs` chokes on spaces/quotes in filenames without `-print0` / `-0`."
          ],
          useCases: [
            "Appending/writing root-owned config files cleanly via `| sudo tee -a`.",
            "Building reliable CI/CD & backup scripts using `set -euo pipefail`.",
            "Log mining live output while saving full transcripts (`./deploy.sh 2>&1 | tee deploy.log`)."
          ]
        },
        examPoints: [
          "Pipe `|` forwards **FD 1 (`stdout`) only**; use `2>&1 |` (portable) or `|&` (Bash 4+) to include `stderr`.",
          "`sudo cmd > /etc/file` fails with `Permission denied`; use `cmd | sudo tee /etc/file > /dev/null` (add `-a` to append!).",
          "Default pipeline exit code is the **LAST command only**; use `set -o pipefail` or `${PIPESTATUS[@]}` in Bash.",
          "In Bash, `cmd | while read ...` runs the loop in a subshell, discarding variable edits—fix with `while read ...; do ...; done < <(cmd)`.",
          "Always pair `find -print0 | xargs -0` when filenames may contain spaces."
        ],
        quickRevision: [
          {
            id: "lnx-q-pipe-1",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A non-root user with full `sudo` rights runs `sudo echo \"127.0.0.1 demo.local\" >> /etc/hosts` and gets `bash: /etc/hosts: Permission denied`. Why, and what fixes it?",
            options: [
              "`echo` cannot print IP addresses under `sudo`",
              "The unprivileged parent shell evaluates `>> /etc/hosts` *before* launching `sudo`; fix with `echo \"127.0.0.1 demo.local\" | sudo tee -a /etc/hosts > /dev/null`",
              "`/etc/hosts` is immutable on every Linux system",
              "Replace `>>` with `2>>`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `echo` prints any string regardless of `sudo`.",
              "Correct. Redirection belongs to the calling shell (not `sudo`). Piping into `sudo tee -a` runs the actual file write operation under root privileges (and `-a` appends instead of wiping `/etc/hosts`!).",
              "Incorrect. `/etc/hosts` is normally writable by `root` (`0644`).",
              "Incorrect. `2>>` redirects stderr, not the string output, and still opens `/etc/hosts` as non-root."
            ],
            answer: "The unprivileged parent shell evaluates `>> /etc/hosts` *before* launching `sudo`; fix with `echo \"127.0.0.1 demo.local\" | sudo tee -a /etc/hosts > /dev/null`",
            explanation:
              "Bonus trap: forgetting `-a` on `sudo tee /etc/hosts` would **overwrite** the entire `/etc/hosts` file! Always verify `-a` when appending."
          },
          {
            id: "lnx-q-pipe-2",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In Bash (with default options, `pipefail` OFF), what does this snippet print?",
            codeSnippet: {
              language: "bash",
              code: `false | true
echo "A=$?"
set -o pipefail
false | true
echo "B=$?"`
            },
            options: [
              "`A=1` then `B=1`",
              "`A=0` then `B=1`",
              "`A=1` then `B=0`",
              "`A=0` then `B=0`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. With default Bash options, `$?` reflects only the rightmost command (`true` = `0`).",
              "Correct. Without `pipefail`, `false`'s exit `1` is masked by `true`'s exit `0` (`A=0`). Once `set -o pipefail` is enabled, the pipeline returns the rightmost non-zero status (`B=1`).",
              "Incorrect. Reverses default vs `pipefail` behavior.",
              "Incorrect. `set -o pipefail` explicitly propagates `false`'s exit status `1`."
            ],
            answer: "`A=0` then `B=1`",
            explanation:
              "This is why production Bash scripts almost universally start with `set -euo pipefail`—so failed `pg_dump`, `curl`, or `tar` stages cannot hide behind `gzip` or `tee`."
          },
          {
            id: "lnx-q-pipe-3",
            type: "Code-Tracing",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does this Bash script print?",
            codeSnippet: {
              language: "bash",
              code: `count=0
printf "one\\ntwo\\nthree\\n" | while read -r line; do
  count=$((count + 1))
done
echo "$count"`
            },
            options: [
              "`3`",
              "`0`",
              "`1`",
              "`three`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. In Bash (default, without `lastpipe`), the right-hand side of a pipe runs in a forked **subshell**.",
              "Correct. Each increment happens inside the subshell's private copy of `count`. Once the loop ends and the subshell exits, the parent shell still prints `0`! Use `while ...; do ...; done < <(printf ...)` instead.",
              "Incorrect. `count` never propagates back out of the subshell.",
              "Incorrect. It echoes `$count`, not `$line`."
            ],
            answer: "`0`",
            explanation:
              "Classic Bash interview & exam trap! Use process substitution (`< <(...)`) or a heredoc/herestring to keep the `while` loop in the current shell."
          },
          {
            id: "lnx-q-pipe-4",
            type: "Technical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "You run `./deploy.sh | tee deploy.log`, and notice errors still appear on screen yet are **MISSING** from `deploy.log`. How do you fix it portably?",
            options: [
              "`./deploy.sh 2>&1 | tee deploy.log`",
              "`./deploy.sh | 2>&1 tee deploy.log`",
              "`./deploy.sh | tee -e deploy.log`",
              "`./deploy.sh > deploy.log | tee`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. `2>&1` merges stderr (FD 2) into stdout (FD 1) *before* the pipe, so `tee` captures and displays both streams.",
              "Incorrect. Placing `2>&1` after `|` redirects `tee`'s own stderr, not `deploy.sh`'s stderr!",
              "Incorrect. `tee` has no `-e` flag to intercept upstream stderr.",
              "Incorrect. Redirecting `> deploy.log` before `|` sends nothing down the pipe to `tee`."
            ],
            answer: "`./deploy.sh 2>&1 | tee deploy.log`",
            explanation:
              "In Bash 4+ you can also shorten `2>&1 |` to `|&`, though `2>&1 |` works universally across POSIX shells too."
          },
          {
            id: "lnx-q-pipe-5",
            type: "Technical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Why is `find /data -name '*.tmp' -print0 | xargs -0 rm -f` preferred over `find /data -name '*.tmp' | xargs rm -f`?",
            options: [
              "`-print0` compresses file paths to save RAM",
              "`-print0` and `-0` delimit paths with **NUL (`\\0`) bytes** instead of whitespace/newlines, safely handling filenames containing spaces, quotes, or newlines",
              "`xargs -0` runs `rm` as `root` automatically",
              "Standard `xargs` cannot delete files older than 7 days"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. NUL delimiting is about parsing safety, not compression.",
              "Correct. Since `\\0` (NUL) is illegal inside Linux filenames, `-print0 | xargs -0` prevents `my report.tmp` from splitting into two dangerous arguments (`my` and `report.tmp`)!",
              "Incorrect. `xargs -0` never elevates privileges.",
              "Incorrect. Age filtering is done by `find -mtime`, not `xargs`."
            ],
            answer: "`-print0` and `-0` delimit paths with **NUL (`\\0`) bytes** instead of whitespace/newlines, safely handling filenames containing spaces, quotes, or newlines",
            explanation:
              "Filename word-splitting bugs are notorious for deleting unintended files (e.g., `important` when targeting `important notes.tmp`). Always use NUL delimiting."
          }
        ]
      }
    ]
  },

  // -------------------------------------------------------------------------
  // Topic 16: SSH and Remote Access
  // -------------------------------------------------------------------------
  {
    id: "lnx-ssh",
    title: "16. SSH and Remote Access",
    moduleId: "lnx-mod-access",
    moduleTitle: "Module 4 · Environment, I/O, SSH, Scheduling & Troubleshooting",
    summary:
      "Asymmetric Ed25519 key authentication, ssh-keygen and ssh-copy-id, strict SSH directory/file permissions (700/600), ~/.ssh/config aliases and ProxyJump, local/remote/dynamic port forwarding (-L, -R, -D), and /etc/ssh/sshd_config hardening.",
    concepts: [
      {
        id: "lnx-ssh-keys-config",
        title: "SSH Asymmetric Ed25519 Keys, Permissions (700/600) & ~/.ssh/config",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Key Authentication & Client Config",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux Admin", "SSH", "Security", "Supporting"],
        definition:
          "OpenSSH provides encrypted remote shell, file transfer (`scp`/`sftp`), and tunneling over TCP port 22. **Asymmetric key authentication** (recommended: **`Ed25519`**) uses a private key that **never leaves your laptop** and a public key appended to the server's `~/.ssh/authorized_keys`. Separately, **host keys** stored in `~/.ssh/known_hosts` verify the *server's* identity (Trust On First Use / TOFU) to block Man-in-the-Middle (MITM) attacks.",
        whyItExists:
          "Passwords can be brute-forced, phished, reused, or keylogged, and typing `ssh -i ~/.ssh/prod -p 2222 deploy@198.51.100.12` fifty times a day invites error. Ed25519 keys eliminate password brute-forcing while offering tiny, fast, modern cryptography, and `~/.ssh/config` turns complex bastion jumps into `ssh prod-db`.",
        howItWorks:
          "1. **Generating & Installing Keys**:\n   • `ssh-keygen -t ed25519 -C \"chandan@laptop\"` — creates `~/.ssh/id_ed25519` (private key — protect with a strong **passphrase**!) and `~/.ssh/id_ed25519.pub` (public key). Ed25519 is shorter, faster, and stronger than legacy RSA-2048.\n   • `ssh-copy-id -i ~/.ssh/id_ed25519.pub deploy@server` — safely creates `~/.ssh/`, appends the public key to `~/.ssh/authorized_keys`, and fixes permissions automatically!\n   • Use **`eval \"$(ssh-agent -s)\"` && `ssh-add ~/.ssh/id_ed25519`** so you unlock a passphrase-protected key only once per session.\n2. **Authentication Challenge (Zero Private Key Transmission!)**:\n   1. Client offers its public key ID to `sshd`.\n   2. `sshd` checks if that public key sits in `~/.ssh/authorized_keys`.\n   3. `sshd` sends a random nonce/challenge bound to the session hash.\n   4. Client **signs** the challenge locally using its private key (never sends the private key!).\n   5. `sshd` verifies the signature using the public key and grants access.\n3. **MANDATORY `StrictModes` Permissions (Top Exam & Real-World Trap!)**:\n   If any other user could overwrite your key folder or `authorized_keys`, they could inject their own key! So `sshd` (`StrictModes yes`) **silently refuses key auth** and falls back to password unless:\n   • `chmod 700 ~/.ssh` (`drwx------`)\n   • `chmod 600 ~/.ssh/authorized_keys` (`-rw-------`)\n   • `chmod 600 ~/.ssh/id_ed25519` (`-rw-------` — `ssh` client refuses `'UNPROTECTED PRIVATE KEY FILE!'` if group/world-readable!)\n   • `chmod 644 ~/.ssh/id_ed25519.pub` (`-rw-r--r--`)\n   • `chmod 755 ~` (or `750` / `700` — home dir must NOT be group/world-writable `g+w`/`o+w`!)\n4. **`~/.ssh/config` Aliases & `ProxyJump` (Bastion)**:\n   Supports `Host` aliases specifying `HostName`, `User`, `Port`, `IdentityFile`, `IdentitiesOnly yes` (prevents offering 6 cached keys and hitting `Too many authentication failures`!), and **`ProxyJump bastion`** (replaces legacy unsafe agent forwarding `ForwardAgent yes`!).\n5. **Host Key Warning (`REMOTE HOST IDENTIFICATION HAS CHANGED`)**: Means either the server was rebuilt/re-imaged OR a MITM attack is happening! Verify fingerprint out-of-band before running `ssh-keygen -R <host>`.",
        keyDetails: [
          "Prefer **Ed25519** (`ssh-keygen -t ed25519`) over RSA-2048; your private key NEVER leaves the client machine—only a signature over a session nonce is sent.",
          "**Mandatory SSH permissions (`StrictModes yes`)**: `~` not writable by group/others, `~/.ssh` = **`700`**, `authorized_keys` = **`600`**, private key (`id_ed25519`) = **`600`**, public key (`.pub`) = **`644`**.",
          "`known_hosts` verifies the **server's** host key (prevents MITM); `authorized_keys` lists **clients'** allowed public keys (user auth).",
          "Use **`ssh-copy-id`** to install keys cleanly without typos or broken permissions.",
          "In `~/.ssh/config`, set `IdentitiesOnly yes` when using multiple keys to prevent `Too many authentication failures`, and prefer **`ProxyJump`** over `ForwardAgent yes`!",
          "Debug stubborn key auth failures instantly with **`ssh -vvv user@host`** (and inspect server-side `/var/log/auth.log` or `/var/log/secure`)."
        ],
        workedExample: {
          title: "Fixing Key Auth That Silently Prompts for a Password",
          scenario:
            "You manually pasted your public key into `/home/deploy/.ssh/authorized_keys` on a server, yet `ssh deploy@10.0.1.25` keeps asking for a password.",
          expectedOutcome:
            "Running `ls -ld ~deploy ~deploy/.ssh ~deploy/.ssh/authorized_keys` reveals `~/.ssh` is `775` and `authorized_keys` is `664` (group-writable!). `sshd` logs `Authentication refused: bad ownership or modes for directory /home/deploy/.ssh` in `/var/log/auth.log`. Fixing with `chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys` immediately restores passwordless key login."
        },
        visual: {
          title: "SSH Handshake: Server Host Key vs Client Ed25519 Challenge-Response",
          caption: "First the client verifies the server (`known_hosts`); then the server challenges the client to prove possession of its private key (`authorized_keys`).",
          spec: {
            kind: "sequence",
            actors: ["Client (id_ed25519)", "Server (sshd)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "TCP 22 + SSH version", tone: "neutral" },
              { step: 2, from: 1, to: 0, label: "Server Host Key + KEX", note: "Checked vs ~/.ssh/known_hosts (anti-MITM)", tone: "accent" },
              { step: 3, from: 0, to: 1, label: "Offer public key (id_ed25519.pub)", note: "Looked up in authorized_keys (StrictModes 700/600!)", tone: "neutral" },
              { step: 4, from: 1, to: 0, label: "Challenge / session hash", tone: "warn" },
              { step: 5, from: 0, to: 1, label: "Signature (signed locally!)", note: "Private key NEVER crosses the wire", tone: "success" },
              { step: 6, from: 1, to: 0, label: "Verify signature -> Shell OK", tone: "success" }
            ]
          },
          components: [
            { label: "known_hosts (Client)", desc: "Stores trusted server host public keys to detect server impersonation / MITM." },
            { label: "authorized_keys (Server)", desc: "Stores allowed client public keys; must be mode `600` inside a `700` `~/.ssh` folder." },
            { label: "Private Key Signature", desc: "Client proves ownership by signing the session challenge—private key stays strictly on disk." }
          ],
          walkthroughSteps: [
            "Client connects to TCP 22 and negotiates encrypted channel (Diffie-Hellman / Curve25519).",
            "Server proves identity via its host key; client validates against `~/.ssh/known_hosts` (TOFU).",
            "Client offers its public key; `sshd` verifies `StrictModes` permissions (`700`/`600`) and finds a match in `authorized_keys`.",
            "Client signs the unique session challenge locally with `id_ed25519`; server verifies signature and opens the shell."
          ]
        },
        comparisonTable: {
          title: "Mandatory SSH File Locations, Owners & Permissions",
          headers: ["Path", "Side", "Required Mode", "What Happens If Too Open (`644`/`777`)?"],
          rows: [
            ["`~` (home dir)", "Server", "`755` or `750` (not `g+w`/`o+w`)", "`sshd` rejects key auth (`bad ownership or modes`)"],
            ["`~/.ssh/`", "Both", "**`700` (`drwx------`)**", "`sshd` silently falls back to password auth"],
            ["`~/.ssh/authorized_keys`", "Server", "**`600` (`-rw-------`)**", "`sshd` refuses keys (security risk: key injection)"],
            ["`~/.ssh/id_ed25519`", "Client", "**`600` (`-rw-------`)**", "`ssh` aborts: `UNPROTECTED PRIVATE KEY FILE!`"],
            ["`~/.ssh/id_ed25519.pub`", "Client", "`644` (`-rw-r--r--`)", "Public key (safe to share/copy freely)"]
          ]
        },
        examples: [
          {
            title: "Generating an Ed25519 Key, Installing It & Enforcing Strict Permissions",
            description: "Full setup plus checking verbose auth failures with `-vvv`.",
            language: "bash",
            code: `ssh-keygen -t ed25519 -C "ops@laptop" -f ~/.ssh/id_ed25519
ssh-copy-id -i ~/.ssh/id_ed25519.pub deploy@198.51.100.10

# Manual permission repair on server if pasted by hand:
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
chmod 600 ~/.ssh/id_ed25519 && chmod 644 ~/.ssh/id_ed25519.pub

# Troubleshoot key rejection cleanly:
ssh -vvv deploy@198.51.100.10`,
            output: `Generating public/private ed25519 key pair.
Your identification has been saved in /home/ops/.ssh/id_ed25519
Your public key has been saved in /home/ops/.ssh/id_ed25519.pub
/usr/bin/ssh-copy-id: INFO: 1 key(s) remain to be installed -- if you are prompted now it is to install the new keys
deploy@198.51.100.10's password:

Number of key(s) added: 1
Now try logging into the machine, with:   "ssh 'deploy@198.51.100.10'"`
          },
          {
            title: "`~/.ssh/config` with Bastion `ProxyJump` & `IdentitiesOnly`",
            description: "Connecting directly to a private DB server through a jump host using `ssh prod-db`.",
            language: "bash",
            code: `# ~/.ssh/config (chmod 600 ~/.ssh/config)
Host bastion
    HostName 198.51.100.10
    User ops
    Port 2222
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes

Host prod-db
    HostName 10.0.2.50
    User dbadmin
    ProxyJump bastion
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
    ServerAliveInterval 60

# Now connect in one command (even works with scp/rsync!):
ssh prod-db`,
            output: `Welcome to Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0 x86_64)
dbadmin@prod-db:~$`
          }
        ],
        prosCons: {
          advantages: [
            "Ed25519 keys resist brute-force completely, verify faster than RSA, and stay tiny (~68 bytes public key).",
            "`ProxyJump` chains through bastions cleanly while keeping your private key strictly on your laptop.",
            "`~/.ssh/config` eliminates repetitive flags and works transparently for `ssh`, `scp`, `sftp`, and `rsync`."
          ],
          disadvantages: [
            "Losing an unbacked-up private key (with password login disabled) locks you out unless cloud serial console access exists.",
            "Strict permission checks trip up users who manually copy `authorized_keys` with permissive `umask`.",
            "Stale `known_hosts` entries trigger scary warnings whenever cloud IPs are recycled."
          ],
          useCases: [
            "Passwordless automated deployments and Ansible/Terraform server provisioning.",
            "Accessing private-subnet application/DB servers safely through a single hardened bastion (`ProxyJump`).",
            "Managing dozens of SSH environments effortlessly with `~/.ssh/config` aliases."
          ]
        },
        examPoints: [
          "Prefer **Ed25519** (`ssh-keygen -t ed25519`); private key NEVER leaves the client machine.",
          "Mandatory modes (`StrictModes yes`): `~/.ssh` = **`700`**, `authorized_keys` = **`600`**, private key = **`600`**, `.pub` = **`644`**, home dir not group/world-writable.",
          "`known_hosts` verifies the **server** (MITM protection); `authorized_keys` authorizes **clients**.",
          "Use `ssh -vvv` (client) and `/var/log/auth.log` or `/var/log/secure` (server) to diagnose refused keys.",
          "Prefer `ProxyJump` over `ForwardAgent yes` (forwarding an agent lets a compromised bastion impersonate you to other servers!)."
        ],
        quickRevision: [
          {
            id: "lnx-q-ssh-1",
            type: "Debugging",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "You manually append a public key to `/home/app/.ssh/authorized_keys`, set `chmod 644 ~/.ssh/authorized_keys`, and `chmod 755 ~/.ssh`. Passwordless SSH STILL asks for a password. What is wrong?",
            options: [
              "Public keys must be stored in `/etc/ssh/known_hosts`",
              "Permissions are too open—with `StrictModes yes`, `sshd` requires **`chmod 700 ~/.ssh`** and **`chmod 600 ~/.ssh/authorized_keys`**",
              "`authorized_keys` must be executable (`755`)",
              "You must restart the entire server after editing `authorized_keys`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `known_hosts` stores *server* host keys on the *client*.",
              "Correct. `sshd` enforces `StrictModes` to prevent other users from tampering with SSH configs or injecting unauthorized keys. Tighten with `chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys`.",
              "Incorrect. `authorized_keys` is a plain-text data file, never executable.",
              "Incorrect. `sshd` reads `authorized_keys` dynamically on every login attempt—no restart needed."
            ],
            answer: "Permissions are too open—with `StrictModes yes`, `sshd` requires **`chmod 700 ~/.ssh`** and **`chmod 600 ~/.ssh/authorized_keys`**",
            explanation:
              "Note also that `~/.ssh/config` and private key files (`id_ed25519`) should always be `600` (`-rw-------`)."
          },
          {
            id: "lnx-q-ssh-2",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "What is the distinct purpose of `~/.ssh/known_hosts` compared to `~/.ssh/authorized_keys`?",
            options: [
              "`known_hosts` stores client passwords; `authorized_keys` stores server IP addresses",
              "`known_hosts` (on the client) verifies the **server's identity** against MITM attacks; `authorized_keys` (on the server) lists **client public keys** permitted to log in",
              "`known_hosts` replaces `/etc/hosts` for DNS",
              "Both files hold the exact same content and mirror each other"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. SSH never stores plaintext client passwords in `known_hosts`.",
              "Correct. Mutual authentication: `known_hosts` authenticates the *server* to the client; `authorized_keys` authenticates the *user/client* to the server.",
              "Incorrect. DNS/hosts resolution uses `/etc/hosts` and `/etc/resolv.conf`.",
              "Incorrect. They serve opposite sides and opposite authentication directions."
            ],
            answer: "`known_hosts` (on the client) verifies the **server's identity** against MITM attacks; `authorized_keys` (on the server) lists **client public keys** permitted to log in",
            explanation:
              "If a server's host key changes unexpectedly, verify the new fingerprint out-of-band before clearing the stale line with `ssh-keygen -R <host>`."
          },
          {
            id: "lnx-q-ssh-3",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "During SSH public-key authentication, which piece of cryptographic material crosses the network from the client to the server?",
            options: [
              "The client's raw private key (`id_ed25519`)",
              "A digital **signature** created locally by the private key over a unique session challenge (plus the public key identifier)",
              "The SHA-256 hash of the passphrase",
              "The server's private key encrypted with Base64"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Sending the private key would completely defeat asymmetric cryptography!",
              "Correct. The client proves possession of the private key by signing a fresh challenge tied to the session hash; the server verifies it using the public key stored in `authorized_keys`.",
              "Incorrect. Passphrases decrypt the private key locally on the client and are never transmitted.",
              "Incorrect. Private keys on either side never leave their own machine."
            ],
            answer: "A digital **signature** created locally by the private key over a unique session challenge (plus the public key identifier)",
            explanation:
              "Because the signed challenge includes the unique TLS/SSH session hash, an eavesdropper cannot replay the signature in another session."
          },
          {
            id: "lnx-q-ssh-4",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "You connect to a private internal VM through a bastion host. Why is **`ProxyJump`** (`ssh -J bastion internal`) strongly preferred over agent forwarding (`ssh -A bastion`, then `ssh internal`)?",
            options: [
              "`ProxyJump` disables encryption between the client and bastion for faster speed",
              "`ProxyJump` tunnels the end-to-end encrypted SSH connection straight from your laptop to `internal`—the bastion never sees decrypted traffic or gains access to your SSH agent socket",
              "Agent forwarding only works on port 80",
              "`ProxyJump` stores your private key permanently on the bastion"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Both hops are fully encrypted; the inner session is end-to-end encrypted between your laptop and `internal`.",
              "Correct. With `ForwardAgent yes` (`-A`), a compromised root user on the bastion can hijack your forwarded agent socket to authenticate as you to *any* other server that trusts your key! `ProxyJump` prevents that.",
              "Incorrect. Agent forwarding runs inside the SSH channel on port 22 (or custom SSH port).",
              "Incorrect. Your private key never leaves your laptop with `ProxyJump`."
            ],
            answer: "`ProxyJump` tunnels the end-to-end encrypted SSH connection straight from your laptop to `internal`—the bastion never sees decrypted traffic or gains access to your SSH agent socket",
            explanation:
              "Modern OpenSSH makes `ProxyJump` effortless both on CLI (`ssh -J bastion db`) and inside `~/.ssh/config`."
          },
          {
            id: "lnx-q-ssh-5",
            type: "Debugging",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A developer has 7 keys loaded in `ssh-agent`. When connecting to a server with `MaxAuthTries 6`, SSH immediately rejects them with `Received disconnect: Too many authentication failures` before even asking for a password. Which `~/.ssh/config` directive fixes it?",
            options: [
              "`StrictHostKeyChecking no`",
              "`IdentitiesOnly yes` (paired with the exact `IdentityFile`)",
              "`Compression yes`",
              "`PermitRootLogin yes`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. That disables MITM host-key verification and does not restrict which keys are offered.",
              "Correct. By default `ssh` tries every key in `ssh-agent` one by one until hitting `MaxAuthTries`. `IdentitiesOnly yes` forces SSH to offer ONLY the specified `IdentityFile`.",
              "Incorrect. Compression only reduces bandwidth on slow links.",
              "Incorrect. `PermitRootLogin` is a server-side `sshd_config` option, unrelated to client key cycling."
            ],
            answer: "`IdentitiesOnly yes` (paired with the exact `IdentityFile`)",
            explanation:
              "Adding `IdentitiesOnly yes` per `Host` entry (or passing `-o IdentitiesOnly=yes -i key`) is standard hygiene for engineers working across multiple accounts/keys."
          }
        ]
      },
      {
        id: "lnx-ssh-tunnel-hardening",
        title: "SSH Port Forwarding (-L / -R / -D) & sshd_config Hardening",
        difficulty: "Advanced",
        estimatedReadMins: 9,
        subtopic: "Tunneling & Daemon Security",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux Admin", "SSH", "Security", "Supporting"],
        definition:
          "SSH encrypts arbitrary TCP traffic over **three tunneling modes**: **Local (`-L`)** forwards a local port to a remote destination; **Remote (`-R`)** exposes a service from your local network onto a remote server's port; and **Dynamic (`-D`)** starts a local **SOCKS5 proxy** routing browser/CLI traffic out through the SSH server. On the server side, **`/etc/ssh/sshd_config`** locks down authentication, root access, and attack surface.",
        whyItExists:
          "Exposing PostgreSQL (`5432`), Redis (`6379`), or admin dashboards to `0.0.0.0` invites instant exploitation. SSH tunneling lets engineers reach loopback-only internal services securely over port 22 with zero extra VPN setup, while properly hardening `sshd_config` (and testing with `sshd -t`!) eliminates credential stuffing and root brute-force risk.",
        howItWorks:
          "1. **SSH Port Forwarding Modes (add `-N` = no remote shell, `-f` = background if desired)**:\n   • **Local Forwarding (`-L`)** — *'Pull a remote service to my laptop'*: \n     `ssh -N -L 15432:127.0.0.1:5432 ops@bastion` \n     Traffic to `localhost:15432` on your laptop travels encrypted through `bastion`, then connects from `bastion` to `127.0.0.1:5432` (or an internal IP `10.0.2.50:5432` reachable ONLY by `bastion`!).\n   • **Remote Forwarding (`-R`)** — *'Push my local service to a remote server'*: \n     `ssh -N -R 8080:127.0.0.1:3000 ops@public-vps` \n     Lets `public-vps:8080` reach your laptop's local dev app on `3000` (binds `127.0.0.1` on the VPS by default unless `GatewayPorts yes` is enabled in `sshd_config`!).\n   • **Dynamic Forwarding (`-D`)** — *'SOCKS5 Proxy'*: \n     `ssh -N -D 1080 ops@bastion` \n     Opens a SOCKS5 proxy at `localhost:1080`; any app pointed at it can reach ANY internal host/port as if browsing from `bastion`!\n2. **Hardening `/etc/ssh/sshd_config`** (or drop-ins under `/etc/ssh/sshd_config.d/*.conf`):\n   • `PermitRootLogin no` (or `prohibit-password` only if automation genuinely needs root keys).\n   • `PasswordAuthentication no` (**ONLY AFTER** confirming key-based login + `sudo` work in a second SSH session!).\n   • `KbdInteractiveAuthentication no` (formerly `ChallengeResponseAuthentication no`).\n   • `PubkeyAuthentication yes`.\n   • `AllowUsers ops deploy` (explicit whitelist of permitted accounts).\n   • `MaxAuthTries 3`, `LoginGraceTime 30`, `X11Forwarding no`, `PermitEmptyPasswords no`.\n   • `Port 2222` (optional obscurity to reduce automated bot noise—does NOT replace keys/firewall!).\n   • Pair with **`fail2ban`** to auto-ban repeated brute-force IPs.\n3. **THE NEVER-LOCK-YOURSELF-OUT WORKFLOW**:\n   1. Edit `/etc/ssh/sshd_config`.\n   2. Run **`sudo sshd -t`** (syntax validator — exits 0 on valid config!).\n   3. Run **`sudo systemctl reload ssh`** (`sshd` on RHEL) — reload does NOT drop existing SSH sessions!\n   4. **KEEP your original SSH session open**, and test logging in from a **brand-new second terminal**!",
        keyDetails: [
          "Memory trick: **`-L` = Local → Remote** (reach an internal DB from your laptop); **`-R` = Remote → Local** (expose a local dev port on a VPS); **`-D` = Dynamic SOCKS5 proxy**.",
          "In `-L local_port:target_host:target_port ssh_server`, **`target_host` is resolved from the perspective of `ssh_server`**, NOT your laptop!",
          "Pass `-N` when tunneling only (prevents executing a remote shell); `-R` binds only `127.0.0.1` on the remote host unless `GatewayPorts yes` is set.",
          "Disable **both** `PermitRootLogin no` AND `PasswordAuthentication no` (plus `KbdInteractiveAuthentication no`) ONLY *after* verifying key login + `sudo` works!",
          "**ALWAYS run `sudo sshd -t`** before `sudo systemctl reload ssh`, AND keep your current SSH session open while testing a new login in a second terminal!",
          "In newer OpenSSH (Ubuntu 22.04+/24.04), `Include /etc/ssh/sshd_config.d/*.conf` puts cloud-init overrides like `50-cloud-init.conf` **FIRST**—remember OpenSSH uses **FIRST-MATCH-WINS**, so an earlier file setting `PasswordAuthentication yes` overrides your later edit in `sshd_config`!"
        ],
        workedExample: {
          title: "Tunneling Safely to a Private Database & Avoiding the Ubuntu `sshd_config.d` First-Match Trap",
          scenario:
            "1. PostgreSQL runs on `10.0.2.50:5432` inside a private VPC reachable only from `bastion` (`198.51.100.10`). 2. Later you set `PasswordAuthentication no` at the bottom of `/etc/ssh/sshd_config` on Ubuntu 24.04, reload SSH, yet password login STILL works!",
          expectedOutcome:
            "1. Run `ssh -N -L 15432:10.0.2.50:5432 ops@198.51.100.10` and point your local SQL client at `127.0.0.1:15432`. 2. For `sshd_config`, run `sudo sshd -T | grep passwordauthentication` to reveal the effective value! Because Ubuntu's `sshd_config` includes `/etc/ssh/sshd_config.d/50-cloud-init.conf` at the **TOP** and OpenSSH applies the **FIRST** occurrence of any option, override it in `/etc/ssh/sshd_config.d/01-hardening.conf` and verify with `sudo sshd -t && sudo sshd -T | grep passwordauth`."
        },
        visual: {
          title: "SSH Local Port Forwarding (`-L 15432:10.0.2.50:5432 ops@bastion`)",
          caption: "Your local app connects to `127.0.0.1:15432`; traffic rides encrypted through `bastion`, which opens the real connection to `10.0.2.50:5432`.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "app",
                title: "Local Client (Laptop)",
                subtitle: "psql -h 127.0.0.1 -p 15432",
                items: ["Binds localhost:15432", "Thinks DB is local"],
                tone: "neutral"
              },
              {
                id: "sshc",
                title: "SSH Client (-L)",
                subtitle: "Encrypts TCP -> port 22",
                items: ["ssh -N -L 15432:10.0.2.50:5432", "Encrypted tunnel"],
                tone: "accent"
              },
              {
                id: "bastion",
                title: "Bastion (sshd)",
                subtitle: "198.51.100.10",
                items: ["Terminates SSH tunnel", "Resolves 10.0.2.50 HERE!"],
                tone: "warn"
              },
              {
                id: "db",
                title: "Private PostgreSQL",
                subtitle: "10.0.2.50:5432",
                items: ["No public IP needed!", "Sees src = bastion"],
                tone: "success"
              }
            ],
            links: [
              { from: "app", to: "sshc", label: "plain local TCP" },
              { from: "sshc", to: "bastion", label: "SSH encrypted (TCP 22)" },
              { from: "bastion", to: "db", label: "private LAN TCP 5432" }
            ]
          },
          components: [
            { label: "Local Client", desc: "Connects to `127.0.0.1:15432`; never needs direct routing to `10.0.2.50`." },
            { label: "Encrypted SSH Tunnel", desc: "Carries forwarded bytes over port 22 between laptop and bastion." },
            { label: "Bastion (sshd)", desc: "Resolves and connects to `10.0.2.50:5432` from inside the private network." }
          ],
          walkthroughSteps: [
            "Start `ssh -N -L 15432:10.0.2.50:5432 ops@198.51.100.10` on your laptop (no shell opened due to `-N`).",
            "Point `psql` or DBeaver to `127.0.0.1:15432`.",
            "The SSH client encrypts the PostgreSQL packets and ships them over TCP 22 to `bastion`.",
            "`bastion` decrypts and forwards them onto the private VPC to `10.0.2.50:5432`; DB replies travel back the same encrypted tunnel."
          ]
        },
        comparisonTable: {
          title: "Comparing SSH Port Forwarding Modes (`-L` vs `-R` vs `-D`)",
          headers: ["Flag", "Syntax", "Listening Side", "Typical Use Case"],
          rows: [
            ["`-L` (Local)", "`-L 15432:db:5432 host`", "Your local machine", "Access private DB / Redis / web UI securely"],
            ["`-R` (Remote)", "`-R 8080:localhost:3000 vps`", "Remote SSH server", "Expose local webhook/dev server through a VPS"],
            ["`-D` (Dynamic)", "`-D 1080 host`", "Your local machine (SOCKS5)", "Browse multiple internal VPC services via proxy"]
          ]
        },
        examples: [
          {
            title: "All Three Tunnel Types in Practice (`-L`, `-R`, `-D`)",
            description: "Common one-liners using `-N` (no remote command) and keeping the tunnel alive with `ServerAliveInterval`.",
            language: "bash",
            code: `# 1. Local: reach private VPC Postgres via localhost:15432
ssh -N -o ServerAliveInterval=60 -L 15432:10.0.2.50:5432 ops@bastion

# 2. Remote: let VPS port 8080 reach my laptop's port 3000
ssh -N -R 8080:127.0.0.1:3000 ops@public-vps

# 3. Dynamic: start local SOCKS5 proxy on 127.0.0.1:1080
ssh -N -D 1080 ops@bastion
curl --socks5-hostname 127.0.0.1:1080 http://internal-metrics.vpc/`,
            output: `HTTP/1.1 200 OK
Content-Type: text/plain; charset=utf-8
# HELP process_cpu_seconds_total Total user and system CPU time spent in seconds.`
          },
          {
            title: "Hardening `/etc/ssh/sshd_config.d/01-hardening.conf` & Verifying Safely",
            description: "Checking syntax (`sshd -t`), dumping effective settings (`sshd -T`), and reloading without dropping active sessions.",
            language: "bash",
            code: `# /etc/ssh/sshd_config.d/01-hardening.conf
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
PermitEmptyPasswords no
X11Forwarding no
MaxAuthTries 3
LoginGraceTime 30
AllowUsers ops deploy

# Validate syntax, inspect EFFECTIVE settings, then reload (keep old session open!)
sudo sshd -t && echo "Syntax OK"
sudo sshd -T | grep -E '^(permitrootlogin|passwordauthentication|allowusers|maxauthtries)'
sudo systemctl reload ssh`,
            output: `Syntax OK
permitrootlogin no
passwordauthentication no
maxauthtries 3
allowusers ops deploy`
          }
        ],
        prosCons: {
          advantages: [
            "Zero extra firewall openings needed to inspect private databases, Prometheus UIs, or staging apps.",
            "Hardened `sshd_config` + key-only auth + `fail2ban` shuts down automated brute-force bots effectively.",
            "`sshd -t` and `sshd -T` catch syntax errors and first-match precedence bugs before reloading."
          ],
          disadvantages: [
            "SSH tunnels carry TCP only (not UDP directly) and aren't designed as full site-to-site VPN replacements (use WireGuard for that).",
            "Forgetting `sudo sshd -t` or disabling passwords before testing keys risks total remote lockout.",
            "`First-match-wins` in `sshd_config` + `sshd_config.d/*.conf` surprises admins editing the bottom of `/etc/ssh/sshd_config`."
          ],
          useCases: [
            "Connecting local GUI tools (pgAdmin, DBeaver) securely to firewalled RDS/PostgreSQL instances.",
            "Testing local webhook handlers against public SaaS callbacks via `-R`.",
            "Hardening every internet-facing Linux VM during server bootstrapping."
          ]
        },
        examPoints: [
          "`-L` = Local port → Remote target (pull DB to laptop); `-R` = Remote port → Local app (push dev app to VPS); `-D` = Dynamic SOCKS5 proxy.",
          "In `-L local:target:tport sshhost`, **`target` is resolved from `sshhost`'s network**, NOT the client's!",
          "OpenSSH config is **first-match-wins**: verify effective active values with **`sudo sshd -T`** (watch out for `50-cloud-init.conf`!).",
          "Always run **`sudo sshd -t`** before `sudo systemctl reload ssh`, and test a second terminal BEFORE closing your existing session!",
          "Harden `sshd`: `PermitRootLogin no`, `PasswordAuthentication no`, `KbdInteractiveAuthentication no`, `MaxAuthTries 3`, `AllowUsers ...`, `fail2ban`."
        ],
        quickRevision: [
          {
            id: "lnx-q-tun-1",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "PostgreSQL runs on private server `10.0.5.20:5432`, unreachable directly from your laptop but reachable from bastion `198.51.100.8`. Which command lets you connect `psql -h 127.0.0.1 -p 15432` from your laptop?",
            options: [
              "`ssh -N -L 15432:10.0.5.20:5432 ops@198.51.100.8`",
              "`ssh -N -R 15432:10.0.5.20:5432 ops@198.51.100.8`",
              "`ssh -N -L 10.0.5.20:15432:5432 ops@198.51.100.8`",
              "`ssh -N -D 15432:10.0.5.20:5432 ops@198.51.100.8`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Local forwarding syntax is `-L <local_port>:<target_host_from_bastion>:<target_port> <user>@<bastion>`. `127.0.0.1:15432` tunnels through `198.51.100.8` straight to `10.0.5.20:5432`.",
              "Incorrect. `-R` listens on the *bastion's* port 15432 instead of your laptop.",
              "Incorrect. Field order is reversed—first arg is local port (or bind_addr:local_port), not the remote DB IP.",
              "Incorrect. `-D` takes only a single local SOCKS5 port (e.g., `-D 1080`), not a target host/port pair."
            ],
            answer: "`ssh -N -L 15432:10.0.5.20:5432 ops@198.51.100.8`",
            explanation:
              "`-N` tells SSH not to launch a remote interactive shell, keeping the terminal purely as a secure port-forwarding tunnel."
          },
          {
            id: "lnx-q-tun-2",
            type: "Debugging",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "On Ubuntu 24.04, an admin appends `PasswordAuthentication no` at the **very bottom** of `/etc/ssh/sshd_config` and runs `sudo systemctl reload ssh`. Yet password logins STILL succeed! Why?",
            options: [
              "`PasswordAuthentication` takes effect only after a full kernel reboot",
              "OpenSSH uses **first-match-wins**, and an `Include /etc/ssh/sshd_config.d/*.conf` line near the top loads `50-cloud-init.conf` containing `PasswordAuthentication yes` BEFORE the bottom of `sshd_config`!",
              "`reload` ignores security directives; only `mask` applies them",
              "`no` must be written in ALL CAPS (`NO`)"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `systemctl reload ssh` applies `sshd_config` immediately to all new connections.",
              "Correct. Always inspect the effective config with **`sudo sshd -T | grep passwordauthentication`**! Override in `/etc/ssh/sshd_config.d/01-hardening.conf` (sorts alphabetically before `50-`).",
              "Incorrect. `reload` cleanly re-reads all `sshd_config` options.",
              "Incorrect. `sshd_config` option values are case-insensitive (`no` is standard)."
            ],
            answer: "OpenSSH uses **first-match-wins**, and an `Include /etc/ssh/sshd_config.d/*.conf` line near the top loads `50-cloud-init.conf` containing `PasswordAuthentication yes` BEFORE the bottom of `sshd_config`!",
            explanation:
              "Unlike most config files (where last line wins!), **`sshd_config` obeys FIRST match wins**—a notorious modern Ubuntu/cloud-init trap."
          },
          {
            id: "lnx-q-tun-3",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "You want a local SOCKS5 proxy on `localhost:1080` so your browser can dynamically reach *multiple* internal web dashboards inside a VPC via an SSH bastion. Which flag do you use?",
            options: [
              "`ssh -N -L 1080 bastion`",
              "`ssh -N -R 1080 bastion`",
              "`ssh -N -D 1080 bastion`",
              "`ssh -X 1080 bastion`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. `-L` forwards to one fixed destination host:port only (and requires `local:target:port`).",
              "Incorrect. `-R` forwards from the remote server back to a local port.",
              "Correct. `-D 1080` opens a Dynamic SOCKS5 proxy on `127.0.0.1:1080` that forwards connections to any host/port requested dynamically.",
              "Incorrect. `-X` enables X11 GUI forwarding, not a SOCKS5 proxy."
            ],
            answer: "`ssh -N -D 1080 bastion`",
            explanation:
              "Pair `curl --socks5-hostname 127.0.0.1:1080 http://internal-name/` so DNS resolution happens remotely on the bastion too!"
          },
          {
            id: "lnx-q-tun-4",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Before running `sudo systemctl reload ssh` after hardening `/etc/ssh/sshd_config`, which safety sequence guarantees you won't accidentally lock yourself out?",
            options: [
              "Close your active SSH session first, then ask someone to reload",
              "Run **`sudo sshd -t`** to validate syntax, reload `ssh`, **keep your current SSH session open**, and verify a brand-new login in a second terminal",
              "Run `systemctl restart ssh && exit` immediately",
              "Run `rm -f /etc/ssh/sshd_config.d/*` before testing"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Closing your only working session before verifying leaves you locked out if a typo broke `sshd`.",
              "Correct. `sshd -t` catches typos before reload; keeping session #1 alive guarantees you can revert changes if session #2 fails due to `AllowUsers`, `PasswordAuthentication`, or firewall port mismatches.",
              "Incorrect. Exiting immediately cuts off recovery access!",
              "Incorrect. Deleting vendor drop-ins blindly may break cloud-init or Match blocks."
            ],
            answer: "Run **`sudo sshd -t`** to validate syntax, reload `ssh`, **keep your current SSH session open**, and verify a brand-new login in a second terminal",
            explanation:
              "Even `sshd -t` passing cannot catch logic errors like misspelling your own username in `AllowUsers`—testing a second live connection is mandatory!"
          },
          {
            id: "lnx-q-tun-5",
            type: "Technical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "You run `ssh -N -R 8080:127.0.0.1:3000 ops@public-vps`, and curl works on `public-vps` (`http://127.0.0.1:8080`), yet external browsers hitting `http://public-vps:8080` time out even with port 8080 allowed in the firewall. Why?",
            options: [
              "By default, `sshd` binds `-R` forwarded ports strictly to **`127.0.0.1` (loopback)** unless `GatewayPorts yes` (or `clientspecified`) is enabled in `/etc/ssh/sshd_config`",
              "`-R` only works over UDP",
              "Remote forwarding cannot listen on port 8080",
              "`-N` disables inbound connections"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. For security, OpenSSH forces `GatewayPorts no` by default, binding remote forwarded ports only to loopback (`127.0.0.1:8080`). Enable `GatewayPorts yes` (and verify with `ss -tulnp`) or put Nginx in front to reverse-proxy `127.0.0.1:8080`!",
              "Incorrect. SSH forwarding is TCP-only.",
              "Incorrect. Unprivileged ports >1024 like 8080 are fine for `-R`.",
              "Incorrect. `-N` only skips launching an interactive shell; forwarding stays active."
            ],
            answer: "By default, `sshd` binds `-R` forwarded ports strictly to **`127.0.0.1` (loopback)** unless `GatewayPorts yes` (or `clientspecified`) is enabled in `/etc/ssh/sshd_config`",
            explanation:
              "Safer than `GatewayPorts yes` is keeping `127.0.0.1:8080` internal and terminating HTTPS with Nginx reverse proxy in front."
          }
        ]
      }
    ]
  },
  {
    id: "lnx-cron",
    title: "17. Cron and Scheduling",
    moduleId: "lnx-mod-access",
    moduleTitle: "4. Environment, I/O, SSH, Scheduling & Troubleshooting",
    summary:
      "5-field crontab syntax, special strings (@daily/@reboot), one-shot at jobs, systemd timers, minimal-PATH traps, and stderr logging.",
    concepts: [
      {
        id: "lnx-cron-scheduling",
        title: "Cron, at & Systemd Timers (Scheduling Recurring Jobs)",
        difficulty: "Intermediate",
        estimatedReadMins: 14,
        subtopic: "17. Cron and Scheduling",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux", "Cron", "Scheduling", "Systemd Timers"],
        definition:
          "**Cron** (`crond` / `cron`) is a background daemon that wakes up once every minute to execute recurring commands listed in **crontab** tables, while **`at`** schedules one-shot future jobs and **systemd timers** provide modern journald-logged, dependency-aware scheduling with missed-run catch-up (`Persistent=true`).",
        whyItExists:
          "Production servers constantly automate backups, log rotation, SSL renewals, market-data ETL drops, and health checks. Manually running recurring tasks fails at 3 AM and leaves no consistent schedule or audit trail.",
        howItWorks:
          "### 1. The 5-Field Crontab Syntax\n```\n┌───────────── minute (0 – 59)\n│ ┌─────────── hour (0 – 23)\n│ │ ┌───────── day of month (1 – 31)\n│ │ │ ┌─────── month (1 – 12 or jan–dec)\n│ │ │ │ ┌───── day of week (0 – 7; both 0 & 7 = Sunday!)\n│ │ │ │ │\n* * * * *  /usr/bin/python3 /opt/jobs/eod_report.py >> /var/log/eod.log 2>&1\n```\n\n### 2. Operators & Special Strings\n- **`*`**: every value\n- **`,`**: list (`0,30` = at :00 and :30)\n- **`-`**: inclusive range (`1-5` = Mon–Fri)\n- **`/`**: step (`*/15` = every 15 minutes)\n- **Shortcuts**: `@reboot`, `@hourly`, `@daily` (`0 0 * * *`), `@weekly`, `@monthly`\n\n### 3. The Classic Cron OR Trap (DOM vs DOW!)\nWhen **both** Day-of-Month (field 3) AND Day-of-Week (field 5) are restricted (not `*`), cron treats them as **logical OR**, NOT AND! So `0 9 13 * 5` runs on **every 13th of the month AND every Friday** — not just Friday the 13th! Guard the command with `[ \"$(date +\\%u)\" -eq 5 ] && ...` (note: **escape `%` as `\\%`** in crontab because cron converts unescaped `%` into a newline!).\n\n### 4. Where Crontabs Live\n- **Per-user:** `crontab -e` / `-l` / `-r` (stored in `/var/spool/cron/crontabs/<user>`)\n- **System:** `/etc/crontab` & `/etc/cron.d/*` (contain an **extra `user` column** before the command!)\n- **Drop-ins:** `/etc/cron.hourly`, `/etc/cron.daily`, `/etc/cron.weekly`\n- **Access control:** `/etc/cron.allow` (if present, only listed users) else `/etc/cron.deny`.\n\n### 5. Top 3 Production Cron Failure Traps\n1. **Minimal `PATH`**: cron runs with `/usr/bin:/bin` only — `python`, `node`, `aws`, or virtualenv binaries fail with `command not found` unless you pass **absolute paths** or set `PATH=` at top of crontab.\n2. **Unescaped `%`**: `date +%Y-%m-%d` silently breaks mid-command in crontab — always write `date +\\%Y-\\%m-\\%d`.\n3. **Working directory**: cron starts in `$HOME` (or `/`), not your project folder — always `cd /opt/app && ...` or use absolute paths.",
        keyDetails: [
          "5 fields = `min hour dom month dow` (`0` and `7` both mean Sunday).",
          "System `/etc/crontab` and `/etc/cron.d/*` include a 6th `username` column before the command — user `crontab -e` does NOT.",
          "When both DOM and DOW are non-`*`, cron uses **OR** (either condition fires).",
          "Unescaped `%` inside crontab commands turns into a newline (stdin to the command) — escape as `\\%`.",
          "Cron skips missed runs during downtime; **systemd timers** with `Persistent=true` or **anacron** catch up after reboot.",
          "Always redirect `>> /var/log/job.log 2>&1` and use `flock -n /tmp/job.lock` to prevent overlapping long runs.",
        ],
        workedExample: {
          title: "Preventing Overlapping EOD Backup Jobs With flock + Full Paths",
          scenario:
            "A backup script normally takes 4 minutes and runs every 5 minutes (`*/5 * * * *`). One evening S3 stalls and the job runs 12 minutes, spawning 3 competing tar processes that fill disk.\n\n**Fix:**\n`*/5 * * * * /usr/bin/flock -n /var/lock/backup.lock /opt/scripts/backup.sh >> /var/log/backup.log 2>&1`",
          expectedOutcome:
            "If the previous backup still holds `/var/lock/backup.lock`, `flock -n` exits immediately without queuing overlapping copies.",
        },
        visual: {
          title: "5-Field Crontab Schedule Anatomy",
          caption: "Every minute cron evaluates all 5 fields (note OR semantics when both DOM and DOW are restricted).",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "Field 1", value: "*/15", address: "min (0–59)", highlight: "accent" },
              { index: "Field 2", value: "9-17", address: "hour (0–23)", highlight: "accent" },
              { index: "Field 3", value: "*", address: "dom (1–31)", highlight: "dim" },
              { index: "Field 4", value: "*", address: "month (1–12)", highlight: "dim" },
              { index: "Field 5", value: "1-5", address: "dow (Mon–Fri)", highlight: "success" },
              { index: "Command", value: "/usr/bin/flock ...", address: "full paths + 2>&1", highlight: "warn" },
            ],
            pointers: [{ label: "Every 15m, 9 AM–5 PM, Mon–Fri", cellIndex: 0, color: "accent" }],
          },
          components: [
            { label: "Field 1–2", desc: "Minute and 24-hour clock windows (`*/15 9-17`)." },
            { label: "Field 3 & 5", desc: "When both are non-`*`, cron applies logical OR." },
            { label: "Command", desc: "Use absolute binaries, escaped `\\%`, and `>> log 2>&1`." },
          ],
          walkthroughSteps: [
            "Cron wakes at second 00 of each minute and reads active crontabs.",
            "If `min` ∈ {0,15,30,45} AND `hour` ∈ {9..17} AND `dow` ∈ {Mon..Fri}, it spawns `/bin/sh -c`.",
            "`flock -n` acquires non-blocking lock so stalled runs never pile up.",
            "Both stdout and stderr append to `/var/log/backup.log` for audit.",
          ],
        },
        comparisonTable: {
          title: "Cron vs at vs Systemd Timers",
          headers: ["Tool", "Schedule Type", "Missed-Run Catch-Up?", "Logging & Resource Limits"],
          rows: [
            ["`crontab`", "Recurring calendar", "No (unless anacron)", "Manual redirect / mail"],
            ["`at` / `batch`", "One-shot future time", "Yes (runs when `atd` starts)", "Local mail spool"],
            ["Systemd Timer", "Recurring + monotonic (`OnBootSec`)", "Yes (`Persistent=true`)", "Built-in `journalctl` + cgroups!"],
          ],
        },
        examples: [
          {
            title: "Safe Production Crontab + Systemd Timer Equivalent",
            description: "Compare a defensive user crontab entry with a modern systemd timer unit.",
            language: "bash",
            code: `# Inspect & edit current user's crontab
crontab -l
# Entry inside crontab -e:
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
30 2 * * 1-5 /usr/bin/flock -n /tmp/eod.lock /opt/app/eod.sh \\
  >> /var/log/eod_$(date +\\%F).log 2>&1

# Modern systemd timer inspection
systemctl list-timers --all
journalctl -u eod-report.service --since "today"

# One-shot scheduled job with at
echo "/opt/scripts/cleanup.sh" | at 23:30`,
            output: `NEXT                         LEFT       UNIT                ACTIVATES
Mon 2026-12-28 02:30:00 IST  15h left   eod-report.timer    eod-report.service
job 4 at Sun Dec 27 23:30:00 2026`,
          },
        ],
        prosCons: {
          advantages: [
            "Universal across every UNIX/Linux server with near-zero memory footprint.",
            "Trivial 1-line schedule syntax for recurring batch automation.",
          ],
          disadvantages: [
            "Minimal environment (`PATH`), no built-in retry/backoff, and silently drops missed runs after reboots.",
            "Systemd timers require two unit files (`.timer` + `.service`) but give far cleaner observability.",
          ],
          useCases: [
            "Nightly DB dumps, certificate renewals (`certbot`), log compaction, and periodic health checks.",
          ],
        },
        examPoints: [
          "`min hour dom month dow`: memorize field order (0/7 = Sunday).",
          "DOM + DOW both specified = **OR**, not AND!",
          "Unescaped `%` breaks crontab commands (converted to newline).",
          "`crontab -r` deletes the entire crontab immediately without prompting on many systems — always back up with `crontab -l > cron.bak`!",
          "Prefer **systemd timers** with `Persistent=true` when missed runs and cgroup memory caps matter.",
        ],
        quickRevision: [
          {
            id: "lnx-q-cron-1",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How often does the cron expression `*/20 9-11 * * 1-5` execute?",
            options: [
              "9 times per weekday (at 09:00, 09:20, 09:40, 10:00, 10:20, 10:40, 11:00, 11:20, 11:40)",
              "6 times per weekday (stops at 11:00)",
              "3 times per weekday",
              "Every 20 hours on Monday–Friday",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. `*/20` hits minutes 0, 20, 40 in EACH of the 3 hours (9, 10, 11) → `3 × 3 = 9` runs per weekday.",
              "Incorrect. `9-11` includes the entire hour 11 (11:00 through 11:59).",
              "Incorrect. That would require a fixed minute like `0 9-11 * * 1-5`.",
              "Incorrect. Field 1 is minutes, not hours.",
            ],
            answer: "9 times per weekday (at 09:00, 09:20, 09:40, 10:00, 10:20, 10:40, 11:00, 11:20, 11:40)",
            explanation: "Both endpoints of `9-11` are inclusive hours, giving 3 triggers per hour × 3 hours = 9 triggers/weekday.",
          },
          {
            id: "lnx-q-cron-2",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A script works manually in bash (`./sync.sh`), yet fails in crontab with `python3: command not found` and stops mid-argument at `date +%F`. Which two fixes resolve BOTH bugs?",
            options: [
              "Use absolute binary paths (or set `PATH=`) AND escape `%` as `\\%` (`date +\\%F`)",
              "Add `sudo` inside user crontab and wrap command in brackets",
              "Change minute field from `*` to `0`",
              "Reboot `crond` after saving",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Cron uses a minimal `PATH=/usr/bin:/bin` and treats unescaped `%` as newlines.",
              "Incorrect. `sudo` prompts for password and fails in non-interactive cron unless NOPASSWD is configured.",
              "Incorrect. Schedule timing does not fix PATH or `%` parsing.",
              "Incorrect. Cron reloads modified crontabs automatically.",
            ],
            answer: "Use absolute binary paths (or set `PATH=`) AND escape `%` as `\\%` (`date +\\%F`)",
            explanation: "Always test cron scripts under `env -i PATH=/usr/bin:/bin /bin/sh -c '...'` to reproduce cron's stripped environment.",
          },
          {
            id: "lnx-q-cron-3",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "When does `0 8 15 * 1 /opt/job.sh` execute?",
            options: [
              "At 08:00 on every 15th of the month AND on every Monday (logical OR between DOM and DOW)",
              "Only when the 15th of a month falls on a Monday",
              "At 08:15 every January",
              "Only on Mondays in week 15",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. In standard Vixie cron, specifying both Day-of-Month (`15`) and Day-of-Week (`1` = Monday) triggers on EITHER condition (OR).",
              "Incorrect. That is the #1 cron myth; you must guard with `date +%d` or `date +%u` inside the command for AND behavior.",
              "Incorrect. Field 1 is minute (`0`), field 2 is hour (`8`).",
              "Incorrect. Cron has no week-of-year field.",
            ],
            answer: "At 08:00 on every 15th of the month AND on every Monday (logical OR between DOM and DOW)",
            explanation: "Always remember: if both DOM and DOW are non-`*`, cron applies logical **OR**.",
          },
          {
            id: "lnx-q-cron-4",
            type: "Technical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which feature lets a systemd timer automatically execute a missed nightly backup right after a server reboots from downtime?",
            options: [
              "`Persistent=true` inside the `[Timer]` section",
              "`Restart=always` inside the `[Service]` section",
              "`OnFailure=reboot`",
              "`crontab -e --catchup`",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. `Persistent=true` stores the last trigger timestamp on disk and fires missed runs immediately at boot.",
              "Incorrect. `Restart=always` restarts crashed services, not missed calendar triggers.",
              "Incorrect. That is not a catch-up directive.",
              "Incorrect. Standard `crontab` has no `--catchup` flag.",
            ],
            answer: "`Persistent=true` inside the `[Timer]` section",
            explanation: "Unlike classic cron, systemd timers with `Persistent=true` handle server power-offs gracefully.",
          },
          {
            id: "lnx-q-cron-5",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What extra column appears in `/etc/crontab` and `/etc/cron.d/*` that does NOT appear in a user's `crontab -e`?",
            options: [
              "The `user` account name under which the command executes",
              "The timezone offset column",
              "The exit-code retry limit",
              "The memory limit in MB",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. System crontabs run tasks for multiple users, so field 6 specifies the username (e.g., `root`, `postgres`).",
              "Incorrect. Timezone is set via `CRON_TZ=` env var, not a field column.",
              "Incorrect. Classic cron has no retry-count column.",
              "Incorrect. Classic cron has no memory-limit column.",
            ],
            answer: "The `user` account name under which the command executes",
            explanation: "Accidentally pasting a user crontab line (without username) into `/etc/cron.d/` causes cron to treat your binary name as a username and silently fail!",
          },
        ],
      },
    ],
  },
  {
    id: "lnx-troubleshooting",
    title: "18. Linux Troubleshooting Playbook",
    moduleId: "lnx-mod-access",
    moduleTitle: "4. Environment, I/O, SSH, Scheduling & Troubleshooting",
    summary:
      "Structured triage runbook for high CPU/load, disk-full vs inode/open-file exhaustion, OOM kills, port conflicts, DNS/firewall drops, and broken systemd services.",
    concepts: [
      {
        id: "lnx-troubleshooting-playbook",
        title: "Production Linux Troubleshooting (USE Method & 7 Classic Outages)",
        difficulty: "Advanced",
        estimatedReadMins: 16,
        subtopic: "18. Linux Troubleshooting",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux", "Troubleshooting", "SRE", "Incident Response"],
        definition:
          "Systematic Linux troubleshooting isolates root causes in minutes using Brendan Gregg's **USE Method** (Utilization, Saturation, Errors across CPU, Memory, Disk, Network) rather than guessing or blindly rebooting servers.",
        whyItExists:
          "During outages, rebooting destroys volatile evidence (`/proc`, open sockets, unlinked log files) and guarantees the bug returns. Knowing the exact 6 commands for each failure signature solves 90% of real Linux incidents.",
        howItWorks:
          "### 1. First-60-Seconds Triage Sequence\n1. `uptime` → load avg (1/5/15m) vs `nproc` (load > cores means runnable + **D-state disk-I/O wait** queue!).\n2. `dmesg -T | tail -n 30` → kernel OOM kills, disk errors, segfaults.\n3. `vmstat 1 5` → `r` (CPU queue), `si/so` (swap thrash), `wa` (I/O wait).\n4. `free -h` → inspect `available` column (NOT `free`!).\n5. `df -h` AND `df -i` → both byte usage and inode usage.\n6. `ss -tulnp` → listening sockets & owning PIDs.\n\n### 2. The 7 Classic Production Outages & Exact Fixes\n| Symptom | Hidden Root Cause | Exact Proof Command | Fix |\n| --- | --- | --- | --- |\n| `No space left on device` (`df -h` shows 40% free!) | **Inode exhaustion** (millions of tiny files) | `df -i` (100% IUse!) | Delete tiny cache/session files |\n| `No space left on device` (`du -sh` << `df -h`!) | **Deleted file still held open by a running PID** | `lsof +L1` | Truncate via `: > /proc/<pid>/fd/<n>` or restart PID |\n| `Address already in use` | Old process or orphan worker bound to port | `ss -ltnp 'sport = :8080'` | Stop/kill owning PID or fix stale socket |\n| Process suddenly vanishes (`Exit 137`) | **Linux OOM Killer** (`SIGKILL`) | `dmesg -T \\| grep -i oom` | Raise memory limit / fix heap leak |\n| High Load Avg (e.g. `24.0` on 4 cores), low CPU% | **Uninterruptible I/O wait (`D` state)** | `ps aux \\| awk '$8~/D/'` + `iostat -xz 1` | Fix slow disk / hung NFS mount |\n| `Permission denied` despite `chmod 777` | Parent dir missing `+x`, SELinux/AppArmor, or `noexec` mount | `namei -l /path`, `mount`, `ausearch` | Fix dir `+x` / SELinux context / mount opts |\n| Service fails immediately on boot | Bad unit config, missing env file, or port conflict | `systemctl status -l` + `journalctl -xeu svc` | Fix unit → `daemon-reload` → `restart` |",
        keyDetails: [
          "Load average on Linux includes BOTH runnable (`R`) AND uninterruptible disk-I/O wait (`D`) tasks — so high load with low CPU% means **disk/NFS stall**!",
          "Always check `df -h` **AND** `df -i` **AND** `lsof +L1` whenever you see `No space left on device`.",
          "Deleting an open log file frees the directory entry immediately, NOT the disk blocks — the kernel reclaims space only after the last process closes the FD (`kill -HUP` / restart / truncate).",
          "Check `Exit Code 137` (`128 + 9 = SIGKILL`) in `dmesg -T` for OOM-killer messages.",
          "Never run `chmod 777` blindly to 'fix' permissions — use `namei -l <path>` to inspect every parent directory's execute (`+x`) bit and owner.",
        ],
        workedExample: {
          title: "Mystery Missing 90 GB on /var",
          scenario:
            "Monitoring alerts `/var` is 99% full (`df -h` shows `98G / 100G`). Yet `du -sh /var/*` sums to only `8G`!\n\nRunning `lsof +L1 /var` reveals:\n`nginx  1421  www-data  5w  REG  253,0  90G  0  /var/log/nginx/access.log (deleted)`\n\nSomeone ran `rm /var/log/nginx/access.log` instead of rotating + signaling nginx!",
          expectedOutcome:
            "Run `nginx -s reopen` (or truncate/restart PID 1421) so nginx closes the unlinked FD — `df -h` instantly drops back from 98G to 8G!",
        },
        visual: {
          title: "First-60-Seconds Linux Outage Triage Flow",
          caption: "Check symptoms top-down without rebooting away kernel evidence.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "t1", title: "1. Load & CPU", subtitle: "uptime / vmstat", items: ["Load > nproc?", "Check R vs D state"], tone: "accent" },
              { id: "t2", title: "2. Memory / OOM", subtitle: "free -h / dmesg", items: ["available < 10%?", "Exit 137 = SIGKILL"], tone: "warn" },
              { id: "t3", title: "3. Disk & Inodes", subtitle: "df -h / df -i", items: ["Bytes or Inodes?", "lsof +L1 unlinked"], tone: "error" },
              { id: "t4", title: "4. Net & Service", subtitle: "ss / journalctl", items: ["Port bound?", "Unit logs & DNS"], tone: "success" },
            ],
            links: [
              { from: "t1", to: "t2", label: "CPU OK?" },
              { from: "t2", to: "t3", label: "RAM OK?" },
              { from: "t3", to: "t4", label: "Disk OK?" },
            ],
          },
          components: [
            { label: "vmstat / iostat", desc: "Separates CPU saturation (`us`/`sy`) from disk wait (`wa`)." },
            { label: "lsof +L1", desc: "Finds deleted files whose disk blocks stay pinned by open FDs." },
            { label: "journalctl -xeu", desc: "Shows exact unit startup failure line and exit status." },
          ],
          walkthroughSteps: [
            "Start with `uptime` + `dmesg -T` to catch obvious OOMs or hardware errors immediately.",
            "Run `vmstat 1 5` to classify CPU-bound vs memory-swap vs I/O-bound stalls.",
            "Check both `df -h` and `df -i`, plus `lsof +L1` if `du` and `df` disagree.",
            "Confirm listening ports (`ss -tulnp`), DNS (`dig`), and unit logs (`journalctl -xeu`).",
          ],
        },
        comparisonTable: {
          title: "Three Ways 'No Space Left on Device' Happens",
          headers: ["Cause", "df -h", "df -i", "Diagnostic & Fix"],
          rows: [
            ["Real large files", "100% full", "Low %", "`du -xhd 1 /var | sort -h` → compress/prune"],
            ["Inode exhaustion", "May show free!", "100% IUse", "Find dir with most files → delete temp/cache files"],
            ["Deleted open file", "100% full (`du` small!)", "Low %", "`lsof +L1` → reload/restart PID holding deleted FD"],
          ],
        },
        examples: [
          {
            title: "Complete Outage Diagnostic One-Liner Set",
            description: "Safe read-only commands to run during the first 2 minutes of any Linux incident.",
            language: "bash",
            code: `# 1. High load / CPU vs I/O wait
uptime && vmstat 1 3

# 2. Check OOM kills & disk errors in kernel ring buffer
dmesg -T | grep -iE "oom|killed process|i/o error" | tail -n 10

# 3. Disk bytes vs inodes vs deleted open files
df -h /var && df -i /var
lsof +L1 2>/dev/null | head -n 10

# 4. Find who owns port 8080 & inspect failed unit
ss -ltnp 'sport = :8080'
systemctl --failed
journalctl -xeu api.service -n 20 --no-pager`,
            output: `14:02:11 up 42 days, 3 users, load average: 12.40, 9.81, 4.12
procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st
 2  8      0 420120  18400 890210    0    0 48200  1200 4100 7200 11  4 12 73  0
# -> wa=73%, b=8 blocked tasks: DISK/NFS I/O BOTTLENECK, not CPU!`,
          },
        ],
        prosCons: {
          advantages: [
            "Read-only evidence gathering finds root causes fast without worsening live outages.",
            "Separates misleading metrics (e.g., load avg vs CPU%, `df` vs `du`, `free` vs `available`).",
          ],
          disadvantages: [
            "Requires root/sudo privileges for full `lsof +L1`, `ss -p`, and `dmesg` visibility.",
          ],
          useCases: [
            "On-call incident triage, postmortems, container exit-137 debugging, and performance tuning.",
          ],
        },
        examPoints: [
          "`du` shows 8 GB used while `df -h` shows 98 GB used → **deleted file still held open (`lsof +L1`)**!",
          "`df -h` shows free space yet writes fail with `No space left on device` → **check `df -i` (inode exhaustion)**!",
          "High load average + low CPU% + high `wa` in `vmstat` → **I/O wait (`D`-state blocked tasks)**!",
          "Process exit code **`137`** (`128 + 9`) → `SIGKILL`, most commonly the **Linux OOM Killer**.",
          "Inspect parent directory execute (`+x`) bits with `namei -l <path>` when debugging `Permission denied`.",
        ],
        quickRevision: [
          {
            id: "lnx-q-trb-1",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An app fails with `No space left on device`, yet `df -h` shows 60 GB free on `/var`. Which command immediately confirms the most likely cause?",
            options: [
              "`df -i /var` (checking for 100% inode exhaustion from millions of tiny files)",
              "`free -h` (checking swap space)",
              "`ss -tulnp` (checking open TCP ports)",
              "`chmod 777 /var`",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Every file/directory consumes one inode; running out of inodes triggers `ENOSPC` even when gigabytes of data blocks remain free.",
              "Incorrect. `free -h` inspects RAM/swap, not filesystem metadata.",
              "Incorrect. Open ports do not cause `ENOSPC`.",
              "Incorrect. Changing permissions never frees inodes or blocks and is insecure.",
            ],
            answer: "`df -i /var` (checking for 100% inode exhaustion from millions of tiny files)",
            explanation: "Always check both `df -h` (blocks) and `df -i` (inodes) when troubleshooting disk-full errors.",
          },
          {
            id: "lnx-q-trb-2",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "After someone ran `rm /var/log/app.log` on a 50 GB active log file, `df -h` STILL shows the disk is 100% full. Which command identifies the process holding the unlinked file open?",
            options: [
              "`lsof +L1`",
              "`ls -la /var/log`",
              "`df -h --sync`",
              "`cat /etc/fstab`",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. `lsof +L1` lists open files with link count < 1 (deleted on disk yet still held open by a live PID).",
              "Incorrect. The directory entry is already gone, so `ls` will not show it.",
              "Incorrect. `sync` flushes buffers; it does not close open file descriptors.",
              "Incorrect. `/etc/fstab` only lists mount configurations.",
            ],
            answer: "`lsof +L1`",
            explanation: "POSIX releases a file's data blocks only when BOTH link count AND open-FD count reach zero.",
          },
          {
            id: "lnx-q-trb-3",
            type: "Technical",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "On a 4-core server, `uptime` reports load average `16.0`, yet `vmstat 1` shows `us=8%`, `sy=3%`, `id=14%`, `wa=75%`. What is the bottleneck?",
            options: [
              "Disk or NFS I/O wait (many processes blocked in uninterruptible `D` state inflating load average)",
              "CPU saturation from heavy crypto computation",
              "Insufficient TCP listen backlog",
              "Too many zombie (`Z`) processes consuming CPU",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Linux load average counts both runnable (`R`) and uninterruptible I/O-wait (`D`) tasks; `wa=75%` proves storage/NFS latency is stalling execution.",
              "Incorrect. CPU-bound load would show high `us`/`sy` and low `wa`.",
              "Incorrect. Listen backlog drops connections without driving `wa=75%`.",
              "Incorrect. Zombie processes consume a PID entry only, not I/O wait or CPU.",
            ],
            answer: "Disk or NFS I/O wait (many processes blocked in uninterruptible `D` state inflating load average)",
            explanation: "Check `iostat -xz 1` and `ps aux | awk '$8 ~ /D/'` to pinpoint the slow block device or hung NFS mount.",
          },
          {
            id: "lnx-q-trb-4",
            type: "Debugging",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A Java microservice container restarts with exit code `137`. Which check confirms whether the Linux OOM killer terminated it?",
            options: [
              "`dmesg -T | grep -i oom` (or `journalctl -k | grep -i 'killed process'`)",
              "`cat /etc/resolv.conf`",
              "`df -i /`",
              "`crontab -l`",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Exit code `137 = 128 + 9 (SIGKILL)`, which the kernel logs in the ring buffer (`dmesg`) whenever the OOM killer terminates a process.",
              "Incorrect. `/etc/resolv.conf` configures DNS servers.",
              "Incorrect. `df -i` checks inodes, not memory kills.",
              "Incorrect. `crontab -l` lists scheduled jobs.",
            ],
            answer: "`dmesg -T | grep -i oom` (or `journalctl -k | grep -i 'killed process'`)",
            explanation: "Exit `137` always means `SIGKILL` (`9`); check `dmesg` for OOM killer logs first before guessing app bugs.",
          },
          {
            id: "lnx-q-trb-5",
            type: "Technical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "You need to trace EVERY parent directory's ownership and execute (`+x`) bit along `/srv/app/data/report.csv` to diagnose `Permission denied`. Which command does this in one step?",
            options: [
              "`namei -l /srv/app/data/report.csv`",
              "`whoami --path`",
              "`chmod -R 777 /srv`",
              "`grep perm /etc/passwd`",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. `namei -l` prints the mode, owner, and group of every component (`/`, `srv`, `app`, `data`, `report.csv`) so a missing `+x` bit jumps right out.",
              "Incorrect. `whoami` takes no `--path` flag.",
              "Incorrect. Blanket `777` is a severe security vulnerability and avoids diagnosing the cause.",
              "Incorrect. `/etc/passwd` does not store directory permissions.",
            ],
            answer: "`namei -l /srv/app/data/report.csv`",
            explanation: "Even a `644` file returns `Permission denied` if any ancestor directory lacks traverse (`+x`) permission for the user.",
          },
        ],
      },
    ],
  },
];
