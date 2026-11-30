import { CoreCSWorkedExample } from "@/types/core-cs";

export const ALL_WORKED_EXAMPLES: Record<string, CoreCSWorkedExample> = {
  // ================= DSA (18) =================
  "dsa-intro-adt": {
    title: "Calling `list.get(2)` on an ArrayList vs a LinkedList Containing `[10, 20, 30, 40]`",
    scenario: "Store `[10, 20, 30, 40]` behind the `List<Integer>` ADT interface and fetch index `2` (`30`).",
    expectedOutcome: "`ArrayList` jumps straight to `base + 2*4` in 1 CPU arithmetic step (`O(1)`), whereas `LinkedList` hops `head -> 10 -> 20 -> 30` (`O(n)`).",
  },
  "dsa-complexity-notations": {
    title: "Evaluating Scaling Cost Across n = 16, n = 1,000, and n = 100,000",
    scenario: "Compare an O(n log n) Merge Sort loop against an O(n^2) nested pair scan at `n = 100,000`.",
    expectedOutcome: "Merge Sort completes in `~1.7 × 10^6` steps (~15 ms), while `O(n^2)` hits `10^10` steps (~100 s Time Limit Exceeded).",
  },
  "dsa-arrays-strings": {
    title: "Fetching `arr[2]` from `int arr[5] = {10, 20, 30, 40, 50}` at Base `0x1000`",
    scenario: "Each `int` occupies `4 bytes` sequentially in RAM (`0x1000, 0x1004, 0x1008, ...`). Compute address of `arr[2]` (`30`).",
    expectedOutcome: "`0x1000 + (2 × 4) = 0x1008` in O(1), while `0x1000..0x1010` sit inside a single prefetched 64-byte L1 cache line.",
  },
  "dsa-strings-internals": {
    title: "Storing `\"REVI\"` as a C Null-Terminated `char[]` Buffer",
    scenario: "Allocate ASCII bytes `{'R', 'E', 'V', 'I', '\\0'}` from `0x200` to `0x204`.",
    expectedOutcome: "`sizeof(\"REVI\") = 5 bytes` (includes sentinel `'\\0'`), whereas `strlen(\"REVI\") = 4` stops right before `'\\0'`.",
  },
  "dsa-linked-lists": {
    title: "Removing Middle Node `[25]` & Detecting Cycle `70 -> 25` in Doubly Linked List",
    scenario: "Given `10 <-> 25 <-> 40 <-> 70` (with a cycle back-edge from `70` to `25`), splice or detect loops using pointers.",
    expectedOutcome: "Splicing updates only `10.next = 40` and `40.prev = 10` (`O(1)`); Floyd's slow (+1) and fast (+2) collide inside the loop in `O(1)` RAM.",
  },
  "dsa-stacks-core": {
    title: "Executing `push(10)`, `push(25)`, `push(42)`, then `pop()` on a LIFO Stack",
    scenario: "Insert elements sequentially at the TOP boundary and execute one `pop()`.",
    expectedOutcome: "`TOP` holds `42` (last in); `pop()` removes & returns `42` first, leaving `25` exposed on TOP.",
  },
  "dsa-stacks-queues": {
    title: "Circular Queue Ring Buffer (`Cap = 5`): Wrapping `REAR` from Index `4` to `0`",
    scenario: "Queue has `FRONT=2 (20)`, `30`, `40`, then `enqueue(50)` wraps `(4 + 1) % 5 = 0`.",
    expectedOutcome: "`50` writes safely into freed slot `0` without shifting `[20, 30, 40]` in memory (`O(1)`).",
  },
  "dsa-hash-tables": {
    title: "Hashing Keys `'cat'`, `'dog'`, `'ant'`, `'fox'` into a 4-Bucket Hash Table (`h(k) % 4`)",
    scenario: "`'cat'->0`, `'dog'->1`, then `'ant'` ALSO hashes to `1` colliding with `'dog'`, and `'fox'->3`.",
    expectedOutcome: "Separate Chaining links `['dog' -> 5] -> ['ant' -> 9]` inside Bucket 1 preserving expected `O(1)` lookup.",
  },
  "dsa-trees-traversals": {
    title: "Traversing Binary Tree `[10, 5, 15, 2, 7, 20]` via Preorder, Inorder & Postorder",
    scenario: "Root `10` branches left to `5 (2, 7)` and right to `15 (null, 20)`.",
    expectedOutcome: "Preorder = `10,5,2,7,15,20`; Inorder = `2,5,7,10,15,20`; Postorder = `2,7,5,20,15,10`.",
  },
  "dsa-bst-core": {
    title: "Searching Target `13` in BST Rooted at `15` (`L=8 [4,13], R=22 [30]`)",
    scenario: "Start at `15`, compare `13` at each node to prune non-matching subtrees.",
    expectedOutcome: "`13 < 15 -> Left (8)`, `13 > 8 -> Right (13) HIT!` — skips `{22, 30, 4}` completely in 3 hops.",
  },
  "dsa-bst-avl": {
    title: "Rebalancing Skewed Chain `30 -> 20 -> 10` (LL Imbalance `bf = +2`)",
    scenario: "Insert `30`, then `20`, then `10` sequentially into an empty AVL Tree.",
    expectedOutcome: "`rightRotate(30)` promotes `20` to root (`bf=0`) with left child `10` and right child `30`, keeping height balanced.",
  },
  "dsa-heaps-priority-queues": {
    title: "Extracting Root Minimum from Min-Heap `[5, 12, 8, 30, 20, 14]`",
    scenario: "Pop root `5`, move last array element `14` to index `0`, and sift down along smaller child `min(12, 8) = 8`.",
    expectedOutcome: "`8` swaps up to index `0` restoring Min-Heap `[8, 12, 14, 30, 20]` in `O(log n)`.",
  },
  "dsa-heaps-tries": {
    title: "Storing & Querying Prefix `'ca'` Across Words `cat`, `car`, `dog` in a Trie",
    scenario: "Insert `\"cat\"`, `\"car\"`, `\"dog\"`, then execute `startsWith(\"ca\")` and `search(\"ca\")`.",
    expectedOutcome: "`startsWith(\"ca\")` returns `true` at shared prefix node `ca`; `search(\"ca\")` returns `false` because `isEnd == false`.",
  },
  "dsa-graphs-traversal": {
    title: "Breadth-First Search (BFS) on Graph `A, B, C, D, E, F` Starting at Node `A`",
    scenario: "Edges: `A-B, A-C, B-D, B-E, C-F, E-F`. Start BFS at `A` initializing `Queue=[A]`, `Visited={A}`.",
    expectedOutcome: "Queue pops `A -> B -> C -> D -> E -> F`, producing exact level-order BFS output **`A, B, C, D, E, F`**.",
  },
  "dsa-linear-patterns": {
    title: "Max Sum Subarray of Size `K = 3` Across `[4, 7, 1, 8, 2]` Using Sliding Window",
    scenario: "Compute `[4,7,1] = 12`, then slide window `[7,1,8]` and `[1,8,2]` by subtracting exiting left and adding entering right.",
    expectedOutcome: "`12 - 4 + 8 = 16` (window `[1..3]`), then `16 - 7 + 2 = 11` -> max sum = **`16`** in `O(n)`.",
  },
  "dsa-prefix-bit-combined": {
    title: "Querying Range Sum `sum(1..3)` on `[3, 5, -2, 7, 4]` Using Cumulative `pref[]`",
    scenario: "Precompute cumulative array `pref = [3, 8, 6, 13, 17]`, then query sum from index `1` (`5`) to `3` (`7`).",
    expectedOutcome: "`pref[3] - pref[0] = 13 - 3 = 10` (`5 + (-2) + 7 = 10`) in exact `O(1)` time.",
  },
  "dsa-dsu-union-find": {
    title: "Calling `find(4)` on Chain `4 -> 2 -> 0` Using Path Compression",
    scenario: "Component `{0, 2, 4}` formed via successive merges leaving `4` two hops deep below root `0`.",
    expectedOutcome: "`find(4)` returns `0` AND sets `parent[4] = 0`, flattening all nodes straight under `0` in `O(alpha(N))`.",
  },
  "dsa-bit-dsu-range": {
    title: "Querying Dynamic Range Sum `[2..5]` on 8 Elements Using a Segment Tree",
    scenario: "Root `[0..7]=36` splits into `[0..3]=14` and `[4..7]=22`; query `sum(2..5)`.",
    expectedOutcome: "Reads only internal nodes `[2..3]=10` + `[4..5]=9` = **`19`**, skipping individual leaf queries completely (`O(log N)`).",
  },

  // ================= ALGORITHMS (12) =================
  "algo-recurrences-master-theorem": {
    title: "Solving Merge Sort Recurrence `T(n) = 2T(n/2) + cn` for `n = 8`",
    scenario: "Recursion splits 8 -> two 4s -> four 2s -> eight 1s (`log2(8) = 3` levels), combining `cn` work at every level.",
    expectedOutcome: "Summing `3` levels of `cn` gives `cn log2(n) = Theta(n log n)` matching Master Theorem Case 2.",
  },
  "algo-brute-divide-conquer": {
    title: "Merge Sorting `[38, 27, 43, 9]` via Divide-Conquer-Combine",
    scenario: "Split `[38, 27]` and `[43, 9]`, sort base halves to `[27, 38]` and `[9, 43]`, then two-pointer merge.",
    expectedOutcome: "Final sorted array **`[9, 27, 38, 43]`** in guaranteed `O(n log n)` worst-case time.",
  },
  "algo-greedy": {
    title: "Scheduling Maximum Non-Overlapping Jobs: `A[1..3], B[2..6], C[4..7], D[8..10]`",
    scenario: "Sort by earliest finish time (`3, 6, 7, 10`) and pick compatible activities sequentially.",
    expectedOutcome: "Selects **`A, C, D`** (3 jobs), discarding overlapping `B[2..6]` greedily with zero backtracking.",
  },
  "algo-dynamic-programming": {
    title: "0/1 Knapsack Optimal Value for Capacity `W = 5` & Items `{(w=2,v=3), (w=3,v=4), (w=4,v=5)}`",
    scenario: "Fill `dp[item][cap]` caching optimal subsets for every sub-capacity `0..5`.",
    expectedOutcome: "Picking Item 1 (`w=2,v=3`) + Item 2 (`w=3,v=4`) hits max value **`7`** at weight `5`.",
  },
  "algo-backtracking-bnb-random": {
    title: "Pruning Invalid Column/Diagonal Branches Early in 4-Queens Backtracking",
    scenario: "Place Queen 0 at Col 0; immediately prune Queen 1 at Col 0 (same col) and Col 1 (diagonal).",
    expectedOutcome: "Discards invalid subtrees high up, discovering valid placement `(Col 1, Col 3, ...)` rapidly without testing all `4^4` states.",
  },
  "algo-sorting-searching": {
    title: "Sorting `[38, 14, 52, 9, 41, 22]` via Quicksort Partition Around Pivot `22`",
    scenario: "Partition elements `<= 22` left (`14, 9`) and `> 22` right (`38, 41, 52`), then sort halves recursively.",
    expectedOutcome: "Transforms input in-place into **`[9, 14, 22, 38, 41, 52]`** cleanly.",
  },
  "algo-searching-binary-answer": {
    title: "Binary Search for Target = `50` on Sorted Array `[10, 20, 30, 40, 50, 60, 70]`",
    scenario: "Start with `lo=0, hi=6`, check middle element, and halve remaining search interval every step.",
    expectedOutcome: "Step 1 `mid=3 (40<50 -> lo=4)` -> Step 2 `mid=5 (60>50 -> hi=4)` -> Step 3 `mid=4 (50==50)` -> **Found at index 4!**",
  },
  "algo-shortest-paths": {
    title: "Dijkstra Shortest Path from Source `S` Across Weighted Edges `S->A(2), S->B(6), A->B(2), B->T(3)`",
    scenario: "Relax neighbors greedily via Min-Heap starting at `dist[S] = 0`.",
    expectedOutcome: "`S->A` relaxes `B` from `6` down to `2+2=4`, reaching `T` in optimal cost **`7`** (`S -> A -> B -> T`).",
  },
  "algo-mst-toposort": {
    title: "Building Kruskal's MST on Triangle+Tail Graph `{A-B:1, B-C:2, B-D:3, C-D:5, A-D:8}`",
    scenario: "Sort edges ascending and merge endpoints in DSU only when `find(u) != find(v)`.",
    expectedOutcome: "Accepts weights `1, 2, 3` connecting all 4 vertices with min total cost **`6`**, skipping cycle edges `5` and `8`.",
  },
  "algo-string-matching-kmp": {
    title: "Shifting Pattern `\"ABABC\"` Using `lps[3] = 2` on Text Mismatch `\"ABABX\"`",
    scenario: "Characters `0..3 ('ABAB')` match before mismatch at `j=4 ('C' != 'X')`.",
    expectedOutcome: "Text index stays fixed while `j` falls back cleanly to `lps[3] = 2`, guaranteeing `O(N + M)` runtime.",
  },
  "algo-math-number-theory": {
    title: "Finding All Primes <= 10 Using Sieve of Eratosthenes",
    scenario: "Cross multiples starting from `p^2`: `p=2` marks `4,6,8,10`; `p=3` starts at `3^2 = 9` (skipping `6` already crossed!).",
    expectedOutcome: "Unmarked indices reveal exact primes **`{2, 3, 5, 7}`** in `O(N log log N)`.",
  },
  "algo-p-vs-np": {
    title: "Contrasting Polynomial Shortest Path (`P`) vs Clique / 3-SAT Verification (`NP-Complete`)",
    scenario: "Checking if a given 5-vertex subset forms a Clique takes `O(5^2)` checks (`NP`), yet finding a max Clique has no known poly algorithm.",
    expectedOutcome: "Classifies 3-SAT/TSP-Decision cleanly as `NP-Complete` while guiding real builds toward heuristics or bounded DP.",
  },

  // ================= OS (11) =================
  "os-intro-kernel-syscalls": {
    title: "Writing `\"Hi\"` from a C Program via `write(1, \"Hi\", 2)` Syscall",
    scenario: "User process calls `glibc` wrapper in Ring 3, triggering `SYSCALL` trap into Kernel Ring 0 `sys_write()`.",
    expectedOutcome: "Kernel validates stdout descriptor `1`, writes safely to terminal driver, and returns to Ring 3 via `SYSRET`.",
  },
  "os-process-pcb-context": {
    title: "CPU Context Switching Between `Process P1` (Blocked on Disk) and `Process P2` (Ready)",
    scenario: "Running `P1` requests disk `read()`, forcing OS dispatcher to park `P1` and restore `P2`.",
    expectedOutcome: "Kernel saves `P1`'s registers/`PC` into `PCB_1`, sets `Waiting`, loads `PCB_2` + `CR3` onto CPU, and dispatches `P2`.",
  },
  "os-threads-ipc": {
    title: "Two Worker Threads Updating Shared Heap Counter vs Private Local Recursion",
    scenario: "Thread 1 and Thread 2 call separate functions while updating shared `OrderBook` heap object.",
    expectedOutcome: "Private stacks prevent local variable clashes while shared Heap enables instant zero-copy visibility (guarded by Mutex!).",
  },
  "os-cpu-scheduling": {
    title: "Round Robin Scheduling (`Quantum = 2 ms`) for `P1(AT=0, BT=5)`, `P2(AT=0, BT=3)`, `P3(AT=0, BT=1)`",
    scenario: "Simulate Ready Queue `[P1, P2, P3]` executing 2 ms slices sequentially and compute Gantt + WT + TAT.",
    expectedOutcome: "Gantt: `P1(0-2) -> P2(2-4) -> P3(4-5) -> P1(5-7) -> P2(7-8) -> P1(8-9)` -> **Avg WT = `4.33 ms`, Avg TAT = `7.33 ms`**.",
  },
  "os-sync-mutex-semaphore": {
    title: "Coordinating 1 Producer & 1 Consumer Over a 5-Slot Bounded Buffer",
    scenario: "Initialize `empty=5, full=0, mutex=1`. Producer calls `wait(empty) -> wait(mutex) -> push -> signal(mutex) -> signal(full)`.",
    expectedOutcome: "Zero race conditions and zero deadlocks even if Producer fills all 5 slots or Consumer drains to 0.",
  },
  "os-deadlocks": {
    title: "Deadlock Cycle Between `P1` (Holds `R1`, Wants `R2`) and `P2` (Holds `R2`, Wants `R1`)",
    scenario: "Draw the Resource Allocation Graph when `P1` locks `R1` then asks for `R2` while `P2` locks `R2` then asks for `R1`.",
    expectedOutcome: "Closed cycle `P1 -> R2 -> P2 -> R1 -> P1` freezes both permanently until Lock Ordering breaks circular wait.",
  },
  "os-paging-segmentation-tlb": {
    title: "Translating Logical Address `8240` (`4 KB` Pages) Through Page Table `{Page 2 -> Frame 9}`",
    scenario: "Divide `8240 / 4096` for Page `#` and `8240 % 4096` for Offset, then swap Page -> Frame via TLB/Page Table.",
    expectedOutcome: "Page `# = 2`, Offset `+48` -> maps to `Frame 9` -> **Physical Address = `9 × 4096 + 48 = 36912`**.",
  },
  "os-virtual-memory-replacement": {
    title: "Tracing **LRU** Page Replacement (3 RAM Frames) on `7, 0, 1, 2, 0, 3`",
    scenario: "Track frame contents and Hits/Misses sequentially keeping most-recently used pages alive.",
    expectedOutcome: "`7*, 0*, 1*, 2* (evicts 7), 0(HIT!), 3* (evicts 1 -> oldest LRU!)` yielding **5 faults & 1 hit** (`0` stays safely in RAM!).",
  },
  "os-filesystems-disk-io": {
    title: "Reading Byte Offset `50,000` inside `report.pdf` via UNIX Inode #408 (`4 KB` Blocks)",
    scenario: "Direct pointers cover first `12 × 4096 = 49,152` bytes; offset `50,000` spills to Block `#12` inside **Single Indirect**.",
    expectedOutcome: "Inode jumps via Single Indirect block pointer -> reads Disk Block `12` cleanly without loading indirect trees for small files.",
  },
  "os-shell-programming": {
    title: "Counting Top Failing Endpoints in `app.log` via `grep ERROR app.log | awk '{print $3}' | sort | uniq -c`",
    scenario: "Chain `grep` (stdout fd 1) into `awk` (stdin fd 0) then aggregate frequencies with `sort | uniq -c`.",
    expectedOutcome: "Zero intermediate temp files created; prints crisp per-endpoint error counts in one streaming pass.",
  },
  "os-ipc-mechanisms-deep": {
    title: "Streaming `100 MB` Image Buffer via `mmap` Shared Memory vs Anonymous Kernel Pipe",
    scenario: "Map physical RAM frame `0x900` simultaneously into Process A and Process B virtual address spaces.",
    expectedOutcome: "Zero kernel-to-user copies (`~10x` faster than Pipes for multi-MB telemetry), guarded via POSIX Named Semaphore.",
  },

  // ================= COA (9) =================
  "coa-functional-architectures": {
    title: "Simultaneous `IF` + `MEM` Access on Modified Harvard CPU vs Von Neumann Stall",
    scenario: "Pipeline Cycle 4 executes `LW` reading Data RAM while Cycle 4 simultaneously fetches next instruction.",
    expectedOutcome: "Split L1 I-Cache & L1 D-Cache supply both concurrently with zero structural bus collision!",
  },
  "coa-number-systems-arithmetic": {
    title: "Encoding `-18` in 8-Bit 2's Complement & Adding `+18 + (-18)`",
    scenario: "`+18 = 0001 0010` -> invert bits (`1110 1101`) -> add `1` (`1110 1110`). Now add `0001 0010 + 1110 1110`.",
    expectedOutcome: "Sum yields `1 0000 0000` (discarding carry-out leaves exact `0000 0000 = 0`) cleanly with a single binary adder.",
  },
  "coa-boolean-gates-circuits": {
    title: "Adding `A=1, B=1, Cin=0` on a Full Adder Wired into a Clocked D Flip-Flop Register",
    scenario: "Combinational gates compute `Sum = 1 ^ 1 ^ 0` and `Cout = (1&1) | ...`, latched on next clock rising edge.",
    expectedOutcome: "`Sum = 0, Cout = 1`; D Flip-Flop captures `0` stably on `CLK ↑` shielding downstream logic from glitches.",
  },
  "coa-cpu-instruction-cycle": {
    title: "Executing `ADD R1, [100]` Step-by-Step Across CPU Registers (`PC`, `MAR`, `MDR`, `IR`, `ALU`)",
    scenario: "`PC=0x1000` points to opcode in RAM. Trace Fetch -> Decode -> Execute -> Writeback.",
    expectedOutcome: "`MAR<-0x1000` fetches opcode into `IR` (`PC->0x1004`), loads `M[100]`, ALU adds `R1 + M[100]`, writes back to `R1`.",
  },
  "coa-isa-addressing-risc-cisc": {
    title: "Accessing Struct Array Element `emp[i].salary` Using Base-Displacement Addressing",
    scenario: "`R2` holds base pointer of `emp`, index offset = `+100`. Execute `LOAD R1, 100(R2)`.",
    expectedOutcome: "Hardware computes `EA = R2 + 100` in 1 instruction cleanly (0 reads for Immediate `#42`; 1 extra read for Indirect `[[500]]`).",
  },
  "coa-memory-cache-mapping": {
    title: "CPU Memory Read: Fast Cache Hit (`0x104` in L1) vs Slow Cache Miss (`0x208` in Main RAM)",
    scenario: "Trace CPU checking Cache first for cached word `0x104` (~1 ns), then uncached word `0x208` (~80 ns DRAM fetch).",
    expectedOutcome: "**Hit** returns `0x104` directly from Cache in ~1 ns; **Miss** stalls ~80 ns pulling 64B block `0x200..0x23F` from Main RAM into Cache.",
  },
  "coa-pipelining-hazards": {
    title: "Load-Use RAW Data Hazard Between `I1: LW R1, 0(R2)` and `I2: ADD R3, R1, R4`",
    scenario: "`I1` only loads `R1` at end of Cycle 4 (`MEM`), right when `I2` needs `R1` at `EX`.",
    expectedOutcome: "Hardware Hazard Unit injects **1 bubble STALL** cleanly, then forwards `MEM -> EX` saving 2 extra stalls.",
  },
  "coa-io-interrupts-dma": {
    title: "Reading a `64 KB` Disk File via DMA Controller vs Byte-by-Byte Interrupt I/O",
    scenario: "CPU programs DMA (`Src=NVMe, Dest=0x40000, Len=65536`) once and switches back to user apps.",
    expectedOutcome: "DMA transfers all `64 KB` via Cycle Stealing firing **ONLY 1 Interrupt** at the end (instead of `16,384` CPU IRQs!).",
  },
  "coa-control-unit-deep": {
    title: "Dispatching Complex `REP MOVSB` vs Simple `ADD` Across Microprogrammed vs Hardwired Control",
    scenario: "Compare fixed combinational gate latency (Hardwired) vs `uPC` Control ROM lookup.",
    expectedOutcome: "Hardwired fires signals in 1 cycle with zero ROM delay (RISC); Microprogrammed enables field BIOS microcode fixes cleanly (x86).",
  },

  // ================= CN (9) =================
  "cn-topologies-osi-tcpip": {
    title: "Tracking `GET /api` HTTP Request Down OSI Encapsulation (`L7 -> L1`) & Across 1 Router",
    scenario: "Laptop (`IP_A, MAC_A`) calls remote server (`IP_S`) via Router (`MAC_R`).",
    expectedOutcome: "`IP_S` stays constant end-to-end inside L3 Header while L2 `DstMAC` rewrites cleanly to `MAC_R` -> next hop!",
  },
  "cn-physical-datalink-mac": {
    title: "Forwarding a 100-Byte IP Packet Inside an Ethernet II Frame Through a 24-Port Switch",
    scenario: "Wrap payload with `DstMAC(6B) | SrcMAC(6B) | Type(2B)` + `4B FCS CRC`, sent into Port 1.",
    expectedOutcome: "Switch isolates collisions per port (`24 Collision Domains`), checks CRC, and forwards strictly out learned `DstMAC` port!",
  },
  "cn-ip-subnetting-cidr": {
    title: "Subnetting Host `172.16.45.130/26`: Finding Network, Broadcast & Host Bounds",
    scenario: "Compute subnet mask `255.255.255.192` -> block size `256 - 192 = 64` -> map `.130`.",
    expectedOutcome: "Network = `.128`, Usable Hosts = **`.129 .. .190` (`62` hosts)**, Broadcast = `.191`.",
  },
  "cn-arp-icmp-routing": {
    title: "Reaching External IP `93.184.216.34` from `192.168.1.10/24` (Gateway `192.168.1.1`)",
    scenario: "Target IP is outside local `/24` subnet -> host needs L2 MAC to leave LAN.",
    expectedOutcome: "Broadcasts ARP for Gateway `192.168.1.1` -> wraps packet in `MAC_GW` -> OSPF/BGP routers forward hop-by-hop to `93.184.216.34`.",
  },
  "cn-tcp-udp-handshake": {
    title: "Establishing a Reliable Connection via TCP Three-Way Handshake (`ISN_C=100, ISN_S=300`)",
    scenario: "Trace `SYN -> SYN-ACK -> ACK` packets between Client Browser and Port 443 Server.",
    expectedOutcome: "Packet 1 `SYN(seq=100)` -> Packet 2 `SYN-ACK(seq=300, ack=101)` -> Packet 3 `ACK(seq=101, ack=301)` -> **`ESTABLISHED`**!",
  },
  "cn-flow-congestion-control": {
    title: "Tracing `cwnd` Growth (`1 -> 2 -> 4 -> 8 -> 16 = ssthresh -> 17 -> 18`) Until 3 Dup ACKs",
    scenario: "Start TCP Slow Start with `ssthresh = 16 KB`; hit single packet loss detected via 3 Duplicate ACKs at `cwnd = 18 KB`.",
    expectedOutcome: "Doubles up to `16 KB`, climbs +1 linearly to `18 KB`, then Fast Recovery drops cleanly to `cwnd = 9 KB` (not `1 KB`!).",
  },
  "cn-application-protocols": {
    title: "Onboarding a Laptop on Wi-Fi (DHCP `DORA`) & Resolving `api.revizo.dev` (DNS Hierarchy)",
    scenario: "Client obtains IP via DHCP Broadcast, then queries Local DNS -> Root `.` -> `.dev` TLD -> Authoritative NS.",
    expectedOutcome: "Client leases `192.168.1.42` + DNS resolver, retrieves `A` IP record, and caches it for `TTL=300s`.",
  },
  "cn-firewalls-nat-proxies": {
    title: "Translating Two LAN Clients (`192.168.1.10` & `.22` on Port `51000`) Over One Public IP",
    scenario: "Both LAN PCs browse HTTPS `:443` behind `203.0.113.5` NAT router + Stateful Firewall.",
    expectedOutcome: "PAT maps `.10:51000 <-> :40001` and `.22:51000 <-> :40002`, routing replies back accurately while blocking scans.",
  },
  "cn-switching-vlans-stp": {
    title: "Preventing Broadcast Storm on 3 Looped Switches (`SW1`, `SW2`, `SW3`) Using STP",
    scenario: "Wire all 3 switches into a triangle loop carrying `VLAN 10` & `VLAN 20` trunks.",
    expectedOutcome: "STP elects `SW1` Root and logically puts link `SW2 <-> SW3` into **Blocked** state until an active trunk fails.",
  },

  // ================= DBMS (10) =================
  "dbms-architecture-models": {
    title: "Adding a Composite B+ Tree Index Without Modifying Application Queries or Views",
    scenario: "DBA adds `CREATE INDEX idx_emp_dept ON emp(dept_id)` inside Internal Physical Schema.",
    expectedOutcome: "**Physical Data Independence** keeps Conceptual schema and External SQL Views working unchanged — just faster!",
  },
  "dbms-er-keys-relational": {
    title: "Converting `Student <-> Course` (`M:N`) into Normalized Relational Tables",
    scenario: "Design tables where many Students take many Courses while recording each enrollment `grade`.",
    expectedOutcome: "Creates **3 tables**: `Students(student_id PK)`, `Courses(course_id PK)`, and `Enrollments(student_id PK/FK, course_id PK/FK, grade)`.",
  },
  "dbms-relational-algebra-calculus": {
    title: "Comparing Naive `σ(Emp ⋈ Dept)` vs Pushdown `(σ_dept=5(Emp)) ⋈ Dept` Over 1M Employees",
    scenario: "Only 50 of 1,000,000 employees sit in Dept 5.",
    expectedOutcome: "Pushing Selection `σ` below Join `⋈` reduces join comparisons from `1,000,000` rows cleanly down to **`50`**!",
  },
  "dbms-normalization-bcnf": {
    title: "Decomposing `(EmpID, EmpName, DeptID, DeptName)` from 2NF into Lossless 3NF",
    scenario: "Split transitive FD `DeptID -> DeptName` causing repeated `'Engineering'` strings.",
    expectedOutcome: "Splits into `Employees(EmpID, EmpName, DeptID)` & `Departments(DeptID PK, DeptName)` — lossless & anomaly-free!",
  },
  "dbms-indexing-btree-opt": {
    title: "Range Query `WHERE id BETWEEN 30 AND 80` on a 3-Level Linked B+ Tree",
    scenario: "Root `[30 | 60]` directs search straight to Leaf Page `[30, 45]`.",
    expectedOutcome: "Horizontal leaf pointer walks `Leaf 2 -> Leaf 3` sequentially reading `[30, 45, 60, 80]` without climbing root!",
  },
  "dbms-transactions-acid-serializability": {
    title: "Testing Precedence Graph Cycle on `R1(A); W2(A); R2(B); W1(B);`",
    scenario: "Draw conflict edges between conflicting ops on same items `A` and `B`.",
    expectedOutcome: "`R1(A)->W2(A)` adds `T1 -> T2` and `R2(B)->W1(B)` adds `T2 -> T1` -> **Cycle detected => NOT Conflict Serializable!**",
  },
  "dbms-locks-recovery-distributed": {
    title: "Recovering Bank Transfer After Power Crash via ARIES (`Analysis -> Redo -> Undo`)",
    scenario: "Tx1 committed before crash (dirty page still in RAM); Tx2 crashed mid-flight uncommitted.",
    expectedOutcome: "ARIES Redo replays Tx1 + Tx2 WAL safely to crash instant, then Undo rolls back Tx2 restoring exact ACID ledger!",
  },
  "dbms-sql-queries-complete": {
    title: "SQL `INNER JOIN` Between `Employee(1 Rahul 101, 2 Amit 102, 3 Priya 103)` & `Department(101 IT, 102 HR, 104 Finance)`",
    scenario: "Run `SELECT e.emp_id, e.name, d.department FROM Employee e INNER JOIN Department d ON e.dept_id = d.dept_id;`.",
    expectedOutcome: "Matches `101` (`1, Rahul, IT`) and `102` (`2, Amit, HR`) — **excludes** unmatched `Priya (103)` and `Finance (104)`!",
  },
  "dbms-data-warehousing-olap": {
    title: "Running Annual Regional Revenue Roll-Up on `Fact_Sales` Star Schema",
    scenario: "Aggregate billions of rows joining 1 hop to `Dim_Date` and `Dim_Store` via `GROUP BY ROLLUP(year, region)`.",
    expectedOutcome: "Columnar engine scans only 3 columns returning store-region totals, annual subtotals, and grand total cleanly.",
  },
  "dbms-analytics-python-r-core": {
    title: "Detecting Salary Skew (`99 Devs @ 15L` + `1 CEO @ 500Cr`) & R vs Python Slicing `v[2:3]`",
    scenario: "Compute arithmetic Mean vs Median/IQR on skewed pay and contrast `v <- c(10,20,30,40)` indexing.",
    expectedOutcome: "Median stays robust at `~15L` while Mean skews past `5 Cr`; `R v[2:3]` returns `20, 30` vs Python `[30]`.",
  },

  // ================= CYBER SECURITY (9) =================
  "sec-cia-triad-principles": {
    title: "Evaluating Intercepted HTTP Wire Tampering (`amount=100 -> 10000`) Against CIA + AAA",
    scenario: "Attacker modifies unencrypted transfer request on public Wi-Fi and sender later repudiates transaction.",
    expectedOutcome: "Violated **Confidentiality** (unencrypted), **Integrity** (altered amount), and **Non-Repudiation** -> solved via TLS + Signatures.",
  },
  "sec-authn-authz-models": {
    title: "User #10 Logged In Validly (`JWT OK`) Requesting `GET /api/invoices/99` Owned by User #99",
    scenario: "Verify Authentication vs Resource-Ownership Authorization check on API endpoint.",
    expectedOutcome: "AuthN succeeds, yet ABAC ownership (`inv.ownerId != 10`) rejects with **`403 Forbidden`** blocking IDOR!",
  },
  "sec-cryptography-hashing": {
    title: "Illustrative Symmetric Encryption & Decryption of Plaintext `\"MEET AT 5PM\"` with Key `K=3`",
    scenario: "Encrypt plaintext using Secret Key (`shift +3 -> \"PHHW DW 8SP\"`), then decrypt ciphertext using the **same** Secret Key (`-3`).",
    expectedOutcome: "Recovers exact original **`\"MEET AT 5PM\"`** (illustrative flow only — production uses `AES-256-GCM` + salted `Argon2id`!).",
  },
  "sec-signatures-pki-tls": {
    title: "Browser Verifying `bank.com` Certificate Chain + Ephemeral `ECDHE` Key Exchange in TLS 1.3",
    scenario: "Connect to HTTPS site verifying CA signature before deriving ephemeral session keys.",
    expectedOutcome: "Validates Leaf <- Intermediate <- Trusted Root CA in 1 RTT while guaranteeing Perfect Forward Secrecy.",
  },
  "sec-ids-ips-vpn": {
    title: "Blocking Inline SQLi Payloads on Allowed HTTPS Port `443` Without Blocking Healthy Checkouts",
    scenario: "Place Stateful Firewall (`Allow 443`) -> Inline IPS/WAF (`Drop SQLi`) -> Passive Mirror IDS (`SIEM Audit`).",
    expectedOutcome: "WAF/IPS drops exploit packets inline while passive IDS supplies zero-downtime full packet forensic alerts.",
  },
  "sec-malware-social-eng": {
    title: "Stopping a Lookalike Phishing Login (`g00gle-login.com`) Using FIDO2 Passkeys + DMARC",
    scenario: "Compare 6-digit SMS OTP replay risk against hardware origin-bound WebAuthn cryptographic challenge.",
    expectedOutcome: "FIDO2 rejects signature automatically because origin `g00gle-login.com != google.com`, neutralizing MiTM phishing!",
  },
  "sec-web-attacks-ddos": {
    title: "Defeating SQLi Payload `\"' OR '1'='1 --\"` with Parameterized `PreparedStatement`",
    scenario: "Pass malicious string as login `email` into raw concatenation vs JDBC `setString(1, email)`.",
    expectedOutcome: "Compiled SQL AST treats entire string strictly as inert literal parameter data returning 0 unauthorized rows!",
  },
  "sec-vapt-audit-dr": {
    title: "Validating Database Backup Strategy Against `RPO = 5 min` & `RTO = 2 hr` SLAs",
    scenario: "Audit a system running ONLY once-nightly 2:00 AM full backups that crashes at 11:00 PM.",
    expectedOutcome: "21 hours of data vanishes -> **FAILS 5-min RPO!** Requires continuous WAL shipping + immutable 3-2-1 snapshots.",
  },
  "sec-ddos-mitigation-layers": {
    title: "Absorbing a 500 Gbps DNS Amplification + L7 `/search` Flood via Anycast Edge & SYN Cookies",
    scenario: "Botnet floods DNS UDP reflections while holding half-open SYN sockets and hitting `/search?q=rand`.",
    expectedOutcome: "Anycast scrubs L3/4 floods, SYN Cookies save kernel RAM, and WAF rate-limits `/search` while VPC blocks direct origin IPs.",
  },
};
