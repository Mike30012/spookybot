[i] Konsolensitzung wird aufgebaut…
[✓] Konsole verbunden
v24.22.2
:/home/container$ cd /home/container && if [ -f pa
ckage.json ]; then npm install --no-fund --no-audi
t; fi && exec node ${STARTUP_FILE}

up to date in 3s
✅ SpookyBot eingeloggt als SpookyBot#8631
(node:7) DeprecationWarning: The ready event has b
een renamed to clientReady to distinguish it from 
the gateway READY event and will only emit under t
hat name in v15. Please use clientReady instead.
(Use `node --trace-deprecation ...` to show where 
the warning was created)
[Bot-Hosting Daemon]: Checking server disk space u
sage, this could take a few seconds...
[Bot-Hosting Daemon]: Updating process configurati
on files...
[Bot-Hosting Daemon]: Ensuring file permissions ar
e set correctly, this could take a few seconds...
[Bot-Hosting Daemon]: Pulling Docker container ima
ge, this could take a few minutes to complete...
Pulling from parkervcp/yolks 
Status: Image is up to date for ghcr.io/parkervcp/
yolks:nodejs_24 
Digest: sha256:9bea7a00f841600bb163e8df89747a5a694
69c566c15d3597c10f24b6be280a9 
[Bot-Hosting Daemon]: Finished pulling Docker cont
ainer image
v24.22.2
:/home/container$ cd /home/container && if [ -f pa
ckage.json ]; then npm install --no-fund --no-audi
t; fi && exec node ${STARTUP_FILE}

up to date in 3s
/home/container/index.js:209
SyntaxError: Unexpected end of input
    at wrapSafe (node:internal/modules/cjs/loader:
1861:18)
    at Module._compile (node:internal/modules/cjs/
loader:1903:20)
    at Object..js (node:internal/modules/cjs/loade
r:2060:10)
    at Module.load (node:internal/modules/cjs/load
er:1651:32)
    at Module._load (node:internal/modules/cjs/loa
der:1443:12)
    at wrapModuleLoad (node:internal/modules/cjs/l
oader:261:19)
    at Module.executeUserEntryPoint [as runMain] (
node:internal/modules/run_main:154:5)
    at node:internal/main/run_main_module:33:47
Node.js v24.22.2
[Bot-Hosting Daemon]: ---------- Detected server p
rocess in a crashed state! ----------
[Bot-Hosting Daemon]: Exit code: 1
[Bot-Hosting Daemon]: Out of memory: false
[Bot-Hosting Daemon]: Aborting automatic restart, 
last crash occurred less than 600 seconds ago.
