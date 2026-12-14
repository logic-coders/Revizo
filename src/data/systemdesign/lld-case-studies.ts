import { Category } from "@/types";

export const lldCaseStudiesCategory: Category = {
  id: "sd-lld-case-studies",
  title: "Top 10 Low-Level Design (LLD) & Machine Coding Problems",
  subTopics: [
    {
      id: "sd-lld-core-cases",
      title: "Machine Coding Problem Blueprints",
      questions: [
        {
          id: "sd-lld-case-1",
          question: "Design a Parking Lot System",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Design a multi-floor parking lot that assigns compatible spots atomically across parallel entry gates, computes flexible exit fees with the Strategy pattern, and scales without a single global lock.",
            mentalModel: "Picture a busy multi-story airport garage: cars drive up to four independent entrance gates at the same time, claim the closest open bay for their vehicle size without two gates ever issuing the same spot, and pay based on how long they parked on the way out.",
            whatItIs: "1. **Core Requirements & Entities**: Model a multi-floor garage (e.g., 5 floors, 2,000 spots across `MOTORCYCLE`, `COMPACT`, `LARGE`, and `EV` types) with 4 parallel entry/exit gates. Core classes include `Vehicle` (subclassed by `Car`, `Truck`, `Motorcycle`), `ParkingSpot`, `Ticket`, `PricingStrategy`, and the `ParkingLot` coordinator.\n2. **Why These Patterns & Data Structures**:\n• **Polymorphism (`Vehicle` & `ParkingSpot.canFitVehicle`)**: Encapsulates size compatibility inside `ParkingSpot` so adding a new vehicle or spot type does not scatter `if/else` chains across gate logic.\n• **Strategy Pattern (`PricingStrategy`)**: Decouples hourly, weekend, or EV-charging tariff rules from the `ParkingLot` exit workflow so billing policies can swap cleanly.\n• **Per-Gate Min-Heaps (`PriorityBlockingQueue`)**: A brute-force linear scan across all floors takes `O(F × S)` time under a global lock. Maintaining a min-heap per entrance gate sorted by walking distance picks the nearest spot in `O(log S)`.\n3. **Concurrency & Locking Decisions**: A single global `synchronized` lock on `ParkingLot` forces Gate 1 and Gate 4 to wait behind each other. Instead, keep spot state atomic at the individual `ParkingSpot` level (or shard free-spot heaps per gate/floor) so parallel gates allocate spots simultaneously with zero double-booking.\n4. **Step-by-Step Request Flow**:\n• **Entry (`POST /v1/parking/enter`)**: A car arrives at Gate 2 (`plate: KA-01-1234`, `CAR`). Gate 2 polls its nearest-spot heap for `COMPACT`/`LARGE`, atomically marks that `ParkingSpot` occupied, and persists an active `Ticket`.\n• **Exit (`POST /v1/parking/exit`)**: The terminal looks up the ticket, computes duration via `PricingStrategy`, charges the payment gateway **first**, and only after payment succeeds frees the spot back into the gate heaps.\n5. **Persistence & Edge Cases**: Store `parking_spots` and `parking_tickets` (indexed by `plate_no`) in a relational DB with Redis mirroring live heaps so gate reboots preserve occupancy and lost tickets can be recovered by license plate.",
            whyItExists: "Hardcoding vehicle-sizing checks inside a single globally locked `ParkingLot` method forces parallel entry gates to queue behind one another, tangles billing rules into gate code, and risks double-booking or losing occupancy state on terminal restarts.",
            comparisonTable: {
              "title": "Parking Spot Allocation Strategies",
              "headers": [
                "Approach",
                "Pickup Time Complexity",
                "Concurrency Contention",
                "Best Trade-Off"
              ],
              "rows": [
                [
                  "Linear Scan Across Floors",
                  "O(F * S) per car",
                  "High lock hold duration",
                  "Simple prototype only"
                ],
                [
                  "Per-Type FIFO Queue",
                  "O(1)",
                  "Low (ConcurrentLinkedQueue)",
                  "Ignores walking distance to gate"
                ],
                [
                  "Min-Heap by Entrance Distance",
                  "O(log S)",
                  "Partition lock per gate/type",
                  "Nearest spot UX in large malls"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: `// --- 1. ENUMS & CORE VALUE OBJECTS ---
public enum VehicleType { MOTORCYCLE, CAR, TRUCK, ELECTRIC }
public enum SpotType { SMALL, COMPACT, LARGE, EV }

public abstract class Vehicle {
    private final String licensePlate;
    private final VehicleType type;
    public Vehicle(String licensePlate, VehicleType type) {
        this.licensePlate = licensePlate;
        this.type = type;
    }
    public String getLicensePlate() { return licensePlate; }
    public VehicleType getType() { return type; }
}

public class Car extends Vehicle {
    public Car(String plate) { super(plate, VehicleType.CAR); }
}

// --- 2. PARKING SPOT & FLOOR ---
public class ParkingSpot {
    private final String spotId;
    private final SpotType spotType;
    private volatile boolean isOccupied = false;
    private Vehicle currentVehicle;

    public ParkingSpot(String spotId, SpotType spotType) {
        this.spotId = spotId;
        this.spotType = spotType;
    }

    public synchronized boolean park(Vehicle vehicle) {
        if (isOccupied || !canFitVehicle(vehicle)) return false;
        this.currentVehicle = vehicle;
        this.isOccupied = true;
        return true;
    }

    public synchronized Vehicle unpark() {
        if (!isOccupied) return null;
        Vehicle v = this.currentVehicle;
        this.currentVehicle = null;
        this.isOccupied = false;
        return v;
    }

    public boolean canFitVehicle(Vehicle vehicle) {
        if (vehicle.getType() == VehicleType.MOTORCYCLE) return true;
        if (vehicle.getType() == VehicleType.CAR) return spotType == SpotType.COMPACT || spotType == SpotType.LARGE;
        if (vehicle.getType() == VehicleType.TRUCK) return spotType == SpotType.LARGE;
        if (vehicle.getType() == VehicleType.ELECTRIC) return spotType == SpotType.EV;
        return false;
    }

    public boolean isOccupied() { return isOccupied; }
    public String getSpotId() { return spotId; }
}

// --- 3. PRICING STRATEGY (Strategy Pattern) ---
public interface PricingStrategy {
    double calculateFee(long durationMillis, VehicleType type);
}

public class HourlyPricingStrategy implements PricingStrategy {
    @Override
    public double calculateFee(long durationMillis, VehicleType type) {
        long hours = Math.max(1, (durationMillis + 3599999) / 3600000); // Ceiling hours
        double rate = switch (type) {
            case MOTORCYCLE -> 10.0;
            case CAR -> 20.0;
            case TRUCK -> 40.0;
            case ELECTRIC -> 25.0;
        };
        return hours * rate;
    }
}

// --- 4. TICKET & PARKING LOT SERVICE ---
public class Ticket {
    private final String ticketId = UUID.randomUUID().toString();
    private final String licensePlate;
    private final ParkingSpot spot;
    private final long entryTime = System.currentTimeMillis();

    public Ticket(String plate, ParkingSpot spot) {
        this.licensePlate = plate;
        this.spot = spot;
    }
    public ParkingSpot getSpot() { return spot; }
    public long getEntryTime() { return entryTime; }
    public String getTicketId() { return ticketId; }
}

public class ParkingLot {
    private static volatile ParkingLot INSTANCE;
    private final List<ParkingSpot> spots = new CopyOnWriteArrayList<>();
    private final Map<String, Ticket> activeTickets = new ConcurrentHashMap<>();
    private final PricingStrategy pricingStrategy;

    private ParkingLot(PricingStrategy pricingStrategy) {
        this.pricingStrategy = pricingStrategy;
    }

    public static ParkingLot getInstance(PricingStrategy pricing) {
        if (INSTANCE == null) {
            synchronized (ParkingLot.class) {
                if (INSTANCE == null) INSTANCE = new ParkingLot(pricing);
            }
        }
        return INSTANCE;
    }

    public void addSpot(ParkingSpot spot) { spots.add(spot); }

    public synchronized Ticket parkVehicle(Vehicle vehicle) {
        for (ParkingSpot spot : spots) {
            if (!spot.isOccupied() && spot.canFitVehicle(vehicle)) {
                if (spot.park(vehicle)) {
                    Ticket ticket = new Ticket(vehicle.getLicensePlate(), spot);
                    activeTickets.put(ticket.getTicketId(), ticket);
                    return ticket;
                }
            }
        }
        throw new IllegalStateException("Parking Full for vehicle type: " + vehicle.getType());
    }

    public synchronized double unparkVehicle(String ticketId) {
        Ticket ticket = activeTickets.remove(ticketId);
        if (ticket == null) throw new IllegalArgumentException("Invalid Ticket ID");
        
        ticket.getSpot().unpark();
        long duration = System.currentTimeMillis() - ticket.getEntryTime();
        return pricingStrategy.calculateFee(duration, ticket.getSpot().canFitVehicle(new Car("")) ? VehicleType.CAR : VehicleType.MOTORCYCLE);
    }
}`,
              explanation: "Demonstrates Strategy Pattern for pricing, Singleton for the lot coordinator, Polymorphism for vehicle-spot sizing, and synchronized atomic spot assignment."
            },
            tradeoffs: "• **Global Lock vs Partitioned Gate Pools**: A single `synchronized` `ParkingLot` method is easy to reason about in a prototype, whereas sharding `PriorityQueue`s per gate/floor eliminates lock contention at rush hour.\n• **In-Memory Speed vs Crash Recovery**: Keeping heaps in memory gives sub-millisecond assignment, while writing tickets and spot versions to PostgreSQL prevents losing live occupancy on power loss.",
            importantTakeaways: [
              "Model `ParkingSpot` types (`Compact`, `Large`, `Handicapped`, `EV`), `Vehicle`s, and `ParkingTicket`s as separate classes to keep spot-matching rules extensible.",
              "Maintain **min-heaps (`PriorityQueue`) sharded per entry gate or floor** to assign the nearest compatible spot in `O(log N)` without a global lock.",
              "Plug in hourly, flat-rate, weekend, or EV charging fee calculations via the **Strategy pattern**.",
              "Persist ticket issuance and spot version updates in SQL so live garage occupancy survives process restarts."
            ],
            followUpQuestions: [
              {
                question: "How would you optimize spot allocation to find the nearest spot to entrance?",
                answer: "Maintain a `PriorityQueue<ParkingSpot>` per vehicle type sorted by distance to the entry gate; park operations poll in O(log N) and unpark offers back in O(log N)."
              },
              {
                question: "How do you handle multi-gate concurrent entry without lock contention?",
                answer: "Shard spots across parking floors or gate zones; each gate maintains its own local available-spot pool to eliminate a single global lock."
              }
            ],
            usedInProduction: "Standard parking garage management systems (TIBA, Skidata, Parkopedia).",
            relatedTopics: ["Strategy Pattern", "Singleton Pattern", "Object-Oriented Design", "Thread Safety"]
          }
        },
        {
          id: "sd-lld-case-2",
          question: "Design an Elevator / Lift Management System",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Design a multi-elevator skyscraper controller that scores each shaft by distance, direction, and load, and serves stops using the LOOK sweep algorithm so outer floors never starve.",
            mentalModel: "Think of a commuter train: finish every stop heading north until the last requested station, then cleanly reverse south instead of zig-zagging back and forth on every new button press.",
            whatItIs: "1. **Core Requirements & Entities**: Serve a 50-floor building with 6 elevator shafts (`1,600 kg` max load each), external hall UP/DOWN buttons, internal cabin floor buttons, door/overload checks, and emergency fire recall. Core classes include `Elevator` (worker thread), `ElevatorDispatcher` (cost scorer), `ElevatorRequest`, `Direction`, and `ElevatorState`.\n2. **Why These Patterns & Data Structures**:\n• **LOOK Algorithm via Dual `TreeSet`s**: Serving requests in First-Come-First-Served order causes extreme floor-1-to-50 thrashing, while Shortest-Seek-Time-First starves outer floors. Storing ascending `upStops` and descending `downStops` in `TreeSet<Integer>` automatically deduplicates stops and sweeps one direction cleanly before reversing in `O(log F)`.\n• **Dispatcher Cost Function**: When a hall button is pressed, `ElevatorDispatcher` scores every shaft in `O(C)`: `Cost = |carFloor - reqFloor| + directionMismatchPenalty + loadFactor`, picking the lowest-cost car.\n• **State Pattern for Safety**: An `EmergencyState` lets a fire alarm cancel pending stops, ignore hall buttons, and send all cars directly to Floor 1.\n3. **Concurrency & Locking Decisions**: Each `Elevator` runs as an independent producer-consumer worker protected by its own `synchronized` monitor (`wait()` when idle, `notifyAll()` when `addFloorRequest()` inserts a stop). Locking per shaft instead of globally ensures all 6 elevators dispatch and move concurrently.\n4. **Step-by-Step Request Flow**:\n• **Example**: Elevator 2 is at Floor 4 heading `UP` toward Floor 12, and someone presses `UP` at Floor 7. Dispatcher picks Elevator 2 (aligned direction, distance 3) and inserts `7` into `upStops`.\n• Elevator 2 polls `upStops.pollFirst()`, stops at `7` first, continues to `12`, and only then switches to `downStops`.\n5. **Edge Cases & Mitigations**: Park idle cars across zoned home floors (1, 15, 30) ahead of 9 AM lobby rushes, and exclude cars whose `currentLoadKg >= 1600` from new hall assignments.",
            whyItExists: "Naive first-come-first-served queues send elevators zig-zagging between floors 1 and 50, wasting energy and stretching wait times, while greedy nearest-floor scheduling starves passengers on the top and bottom floors.",
            comparisonTable: {
              "title": "Elevator Dispatching Algorithms Compared",
              "headers": [
                "Algorithm",
                "Behavior",
                "Starvation Risk",
                "Production Fit"
              ],
              "rows": [
                [
                  "FCFS (First-Come)",
                  "Serves strictly in button-press order",
                  "None, terrible travel thrashing",
                  "Slow / naive only"
                ],
                [
                  "SSTF (Shortest Seek First)",
                  "Picks nearest floor each step",
                  "High starvation on top/bottom floors",
                  "Unfair in tall towers"
                ],
                [
                  "SCAN / LOOK (`TreeSet` Up/Down)",
                  "Sweeps current direction to last stop then reverses",
                  "Bounded fair wait time",
                  "Standard industry dispatch baseline"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: `public enum Direction { UP, DOWN, IDLE }
public enum ElevatorState { MOVING, STOPPED, DOOR_OPEN }

public class ElevatorRequest implements Comparable<ElevatorRequest> {
    private final int targetFloor;
    private final Direction direction;

    public ElevatorRequest(int targetFloor, Direction direction) {
        this.targetFloor = targetFloor;
        this.direction = direction;
    }
    public int getTargetFloor() { return targetFloor; }
    public Direction getDirection() { return direction; }

    @Override
    public int compareTo(ElevatorRequest o) {
        return Integer.compare(this.targetFloor, o.targetFloor);
    }
}

public class Elevator implements Runnable {
    private final int id;
    private int currentFloor = 1;
    private Direction currentDirection = Direction.IDLE;
    private ElevatorState state = ElevatorState.STOPPED;

    // Up requests sorted ascending; Down requests sorted descending
    private final TreeSet<Integer> upStops = new TreeSet<>();
    private final TreeSet<Integer> downStops = new TreeSet<>(Collections.reverseOrder());

    public Elevator(int id) { this.id = id; }

    public synchronized void addFloorRequest(int floor) {
        if (floor > currentFloor) {
            upStops.add(floor);
            if (currentDirection == Direction.IDLE) currentDirection = Direction.UP;
        } else if (floor < currentFloor) {
            downStops.add(floor);
            if (currentDirection == Direction.IDLE) currentDirection = Direction.DOWN;
        }
        notifyAll(); // Wake up elevator worker thread
    }

    @Override
    public void run() {
        while (!Thread.currentThread().isInterrupted()) {
            synchronized (this) {
                while (upStops.isEmpty() && downStops.isEmpty()) {
                    currentDirection = Direction.IDLE;
                    try { wait(); } catch (InterruptedException e) { return; }
                }

                if (currentDirection == Direction.UP) {
                    processUpRequests();
                } else if (currentDirection == Direction.DOWN) {
                    processDownRequests();
                }
            }
        }
    }

    private void processUpRequests() {
        while (!upStops.isEmpty()) {
            Integer nextFloor = upStops.pollFirst();
            moveToFloor(nextFloor);
        }
        currentDirection = downStops.isEmpty() ? Direction.IDLE : Direction.DOWN;
    }

    private void processDownRequests() {
        while (!downStops.isEmpty()) {
            Integer nextFloor = downStops.pollFirst();
            moveToFloor(nextFloor);
        }
        currentDirection = upStops.isEmpty() ? Direction.IDLE : Direction.UP;
    }

    private void moveToFloor(int target) {
        state = ElevatorState.MOVING;
        System.out.printf("Elevator %d moving from %d to %d (Direction: %s)%n", id, currentFloor, target, currentDirection);
        try { Thread.sleep(500); } catch (InterruptedException ignored) {} // Simulating transit
        currentFloor = target;
        state = ElevatorState.DOOR_OPEN;
        System.out.printf("Elevator %d ARRIVED at floor %d. Doors opening.%n", id, currentFloor);
        try { Thread.sleep(200); } catch (InterruptedException ignored) {} // Simulating boarding
        state = ElevatorState.STOPPED;
    }

    public int getCurrentFloor() { return currentFloor; }
    public Direction getCurrentDirection() { return currentDirection; }
}`,
              explanation: "Using `TreeSet` with ascending and descending order naturally implements the LOOK disk-scheduling algorithm, guaranteeing fair floor servicing without starvation."
            },
            tradeoffs: "• **LOOK Efficiency vs Boundary Wait**: Sweeping all same-direction stops minimizes motor reversals and avoids starvation, though rare lobby passengers wait slightly longer during heavy upper-floor traffic.\n• **Zoned Pre-Positioning**: Staging idle shafts across zones (Floors 1, 15, 30) cuts morning wait times at the cost of occasional empty repositioning trips.",
            importantTakeaways: [
              "Enforce legal shaft behavior (`IDLE`, `MOVING_UP`, `MOVING_DOWN`, `EMERGENCY`) with the **State pattern** and ordered `TreeSet` stops.",
              "Use the **LOOK / SCAN sweep algorithm** so each elevator serves all same-direction stops before reversing, eliminating outer-floor starvation.",
              "Score candidate shafts in the `ElevatorDispatcher` by **distance, direction alignment, and current load** (plus zoned idle staging).",
              "Support **emergency fire-alarm overrides** that immediately clear pending stops and recall cars safely to the ground floor."
            ],
            followUpQuestions: [
              {
                question: "How does the Elevator Dispatcher choose which elevator to send to a hall call?",
                answer: "Calculate a cost function per elevator: `Cost = Distance + (DirectionMismatchPenalty * 10) + CurrentLoad`. Dispatch the elevator with the minimum cost score."
              },
              {
                question: "How do you handle emergency fire alarm states?",
                answer: "Apply State Pattern: Transition to `EmergencyState`, cancel all pending requests, disregard hall buttons, descend directly to Floor 1, open doors, and lock out."
              }
            ],
            usedInProduction: "Otis Compass 360, Schindler PORT destination dispatch systems.",
            relatedTopics: ["LOOK / SCAN Algorithm", "State Pattern", "Producer-Consumer", "TreeSet Ordering"]
          }
        },
        {
          id: "sd-lld-case-3",
          question: "Design an N x N Tic-Tac-Toe Game with O(1) Move Validation",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Design an extensible N x N Tic-Tac-Toe engine with O(1) win detection using running row, column, and diagonal counters, clean turn rotation via a queue, and reversible Command-based Undo.",
            mentalModel: "Think of sliding beads along one row counter, column counter, and diagonal counter per move: reaching +N or -N proves a win instantly in O(1) without rescanning the whole board.",
            whatItIs: "1. **Core Requirements & Entities**: Support a configurable `N × N` board (`N = 3..100`), strict alternating turns, instant win/draw checks, and multi-step undo across thousands of concurrent match rooms. Core classes include `TicTacToeGame`, `Player`, `PieceType`, and `MoveCommand`.\n2. **Why These Patterns & Data Structures**:\n• **`O(1)` Running Sum Arrays**: Rescanning the board after every click takes `O(N)` or `O(N^2)`. Tracking `rowCounts[N]`, `colCounts[N]`, `diagCount`, and `antiDiagCount` (`O(N)` extra space) updates scores in `O(1)` per move by adding `+1` for `X` and `-1` for `O`.\n• **Circular Queue (`ArrayDeque<Player>`)**: Polling the active player from the front and re-adding them to the back keeps turn rotation clean for 2 or `K` players without brittle index math.\n• **Command Pattern (`Stack<MoveCommand>`)**: Storing `(row, col, val)` commands lets `undo()` revert both the board cell and counters in `O(1)`.\n3. **Concurrency & Locking Decisions**: Synchronize `makeMove()` at the individual `TicTacToeGame` room instance (never globally across all games) and validate an `expectedMoveNumber` to reject duplicate double-click network retries.\n4. **Step-by-Step Request Flow**:\n• **Example (`3 × 3` board)**: Player `X` plays `(0, 2)`. `makeMove()` confirms it is `X`'s turn and `board[0][2]` is empty, places `X`, increments `rowCounts[0] += 1`, `colCounts[2] += 1`, and `antiDiagCount += 1` (since `0 + 2 == 3 - 1`).\n• If any updated counter equals `3` (`-3` for `O`), the game ends immediately with a winner; if `totalMoves == 9`, it returns a draw.\n5. **Persistence & Scaling**: Store active room state in Redis for `< 1ms` turns and archive completed move logs to PostgreSQL; to support `K > 2` players, swap integer arrays for `Map<PieceType, Integer>[]` per line.",
            whyItExists: "Scanning rows, columns, and diagonals on every placement wastes O(N) CPU per turn and becomes awkward to extend when supporting large N x N boards, K players, or move undo.",
            comparisonTable: {
              "title": "Win Validation Complexity in N x N Board Games",
              "headers": [
                "Technique",
                "Win Check Time",
                "Extra Memory",
                "K > 2 Players Support"
              ],
              "rows": [
                [
                  "Full Board Nested Scan",
                  "O(N^2)",
                  "O(1)",
                  "Yes"
                ],
                [
                  "Placed Row / Col / Diag Line Scan",
                  "O(N)",
                  "O(1)",
                  "Yes"
                ],
                [
                  "Signed Running Counter Arrays",
                  "O(1)",
                  "O(N)",
                  "Use `Map<Symbol, Integer>[]` per line"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: `public enum PieceType { X, O }

public class Player {
    private final String name;
    private final PieceType pieceType;
    public Player(String name, PieceType piece) { this.name = name; this.pieceType = piece; }
    public String getName() { return name; }
    public PieceType getPieceType() { return pieceType; }
}

public class TicTacToeGame {
    private final int n;
    private final PieceType[][] board;
    private final int[] rowCounts;
    private final int[] colCounts;
    private int diagCount = 0;
    private int antiDiagCount = 0;
    private int totalMoves = 0;
    private final Deque<Player> players = new ArrayDeque<>();
    private boolean isGameOver = false;

    public TicTacToeGame(int n, Player p1, Player p2) {
        this.n = n;
        this.board = new PieceType[n][n];
        this.rowCounts = new int[n];
        this.colCounts = new int[n];
        this.players.add(p1);
        this.players.add(p2);
    }

    public synchronized String makeMove(int row, int col) {
        if (isGameOver) throw new IllegalStateException("Game is already finished!");
        if (row < 0 || row >= n || col < 0 || col >= n || board[row][col] != null) {
            throw new IllegalArgumentException("Invalid move coordinates!");
        }

        Player current = players.poll();
        board[row][col] = current.getPieceType();
        totalMoves++;

        // O(1) Win Check logic: +1 for X, -1 for O
        int val = (current.getPieceType() == PieceType.X) ? 1 : -1;
        rowCounts[row] += val;
        colCounts[col] += val;
        if (row == col) diagCount += val;
        if (row + col == n - 1) antiDiagCount += val;

        int target = (val == 1) ? n : -n;
        if (rowCounts[row] == target || colCounts[col] == target ||
            diagCount == target || antiDiagCount == target) {
            isGameOver = true;
            return "WINNER: " + current.getName();
        }

        if (totalMoves == n * n) {
            isGameOver = true;
            return "DRAW: Game tied!";
        }

        players.add(current); // Re-queue player for next turn
        return "SUCCESS: Move accepted. Next turn: " + players.peek().getName();
    }
}`,
              explanation: "Tracking running sums in rowCounts and colCounts reduces win detection from O(N) to O(1) time and O(N) space."
            },
            tradeoffs: "• **2-Player Integers vs K-Player Maps**: Simple `+1/-1` integer arrays give the fastest `O(1)` checks for 2 players, whereas supporting `K > 2` players requires `O(N × K)` map counters per row, column, and diagonal.\n• **In-Memory Match vs Durable State**: Keeping active game state in Redis ensures `< 1ms` response times, while flushing completed games to SQL preserves history.",
            importantTakeaways: [
              "Achieve **`O(1)` win detection** on an `N × N` board using running `rows[N]`, `cols[N]`, `diag`, and `antiDiag` counters instead of scanning cells.",
              "Rotate turns cleanly with a **`Queue<Player>`** and validate bounds and cell occupancy before mutating state.",
              "Implement reversible **`undo()` via the Command pattern** by popping the last move and decrementing the same row/col/diagonal counters.",
              "Decouple player decision logic behind a `Player` / `MoveStrategy` interface so `Human` and `AI` (Minimax) players swap seamlessly."
            ],
            followUpQuestions: [
              {
                question: "How do you implement an Undo Move feature?",
                answer: "Apply the Command Pattern: maintain a `Stack<MoveCommand>`. Undoing pops the last move, sets `board[row][col] = null`, decrements the counters, and puts the previous player back at the front of the queue."
              },
              {
                question: "How would you implement an unbeatable AI opponent?",
                answer: "Implement the Minimax algorithm with Alpha-Beta pruning for N=3, or Monte Carlo Tree Search (MCTS) for larger N x N boards."
              }
            ],
            usedInProduction: "Online multiplayer gaming engines (Chess.com, BoardGameGeek).",
            relatedTopics: ["O(1) Matrix Validation", "Command Pattern (Undo/Redo)", "Circular Queue"]
          }
        },
        {
          id: "sd-lld-case-4",
          question: "Design Snake and Ladder Board Game",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Design a configurable Snake and Ladder engine that unifies snakes and ladders into one Jumper portal abstraction, validates board configs against infinite loops at startup, and plugs in custom dice rules via Strategy.",
            mentalModel: "Treat every snake and ladder as the same one-way portal `Jumper(start, end)`: if `start < end` it climbs like a ladder, and if `start > end` it slides down like a snake.",
            whatItIs: "1. **Core Requirements & Entities**: Build a configurable `10 × 10` (`100`-cell) multiplayer board game supporting custom snakes/ladders, 1 or more dice, bonus-turn rules on rolling a 6, and exact-roll win checks at cell 100. Core classes include `Jumper`, `DiceStrategy`, `Player`, and `SnakeAndLadderGame`.\n2. **Why These Patterns & Data Structures**:\n• **Unified `Jumper(start, end)` Entity**: Maintaining separate `List<Snake>` and `List<Ladder>` forces duplicate lookups on every turn. One `Map<Integer, Jumper>` gives `O(1)` lookup on every landed cell.\n• **Strategy Pattern (`DiceStrategy`)**: Abstracts `roll()` so swapping 1 die for 2 dice or weighted dice takes zero edits to the game loop.\n• **Startup DFS Cycle Detection**: Validating the `Jumper` directed graph once during board creation (`O(V + E)`) catches infinite loops (like a ladder `7 -> 14` paired with a snake `14 -> 7`) before a match begins.\n3. **Concurrency & Turn Management**: Each match room runs turn-by-turn inside its own `Deque<Player>` state; online rooms attach a 30-second turn timer so an AFK disconnect auto-rolls instead of stalling the table.\n4. **Step-by-Step Request Flow**:\n• **Example**: Alice is at cell `24` and rolls a `4` via `StandardDice`, targeting `28`. If `28 <= 100`, the engine checks `jumpers.get(28)` in `O(1)`. Suppose `Jumper(28, 76)` exists—Alice climbs to `76`.\n• If Alice reaches `100`, she wins and leaves the active queue; if she rolled a `6` (fewer than 3 consecutive times), she goes back to the front of the `Deque` for a bonus turn.\n5. **Persistence & Edge Cases**: Cache reusable board layouts in PostgreSQL (`jsonb`) and live match sessions in Redis (2h TTL), enforcing unique `jumper.start` keys at creation.",
            whyItExists: "Separating snakes and ladders into distinct collections duplicates movement logic on every turn, and unvalidated board setups can trap players in infinite jump loops such as 14 -> 7 -> 14.",
            comparisonTable: {
              "title": "Snake & Ladder Domain Abstractions",
              "headers": [
                "Component",
                "Pattern Applied",
                "Responsibility"
              ],
              "rows": [
                [
                  "`Jumper(start, end)`",
                  "Polymorphic / Unified Model",
                  "Single abstraction for both ascending Ladders and descending Snakes"
                ],
                [
                  "`DiceStrategy`",
                  "Strategy Pattern",
                  "Pluggable 1-die, 2-dice sum, or weighted bonus roll strategies"
                ],
                [
                  "Cycle Validator",
                  "DFS Directed Graph Check",
                  "Guards board config against impossible infinite jump loops"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: `// --- 1. JUMPER (Unifies Snake and Ladder) ---
public class Jumper {
    private final int start;
    private final int end;

    public Jumper(int start, int end) {
        if (start == end) throw new IllegalArgumentException("Start and End cannot be identical");
        this.start = start;
        this.end = end;
    }
    public int getStart() { return start; }
    public int getEnd() { return end; }
    public boolean isSnake() { return start > end; }
    public boolean isLadder() { return start < end; }
}

// --- 2. DICE STRATEGY ---
public interface DiceStrategy {
    int roll();
}

public class StandardDice implements DiceStrategy {
    private final int numberOfDice;
    public StandardDice(int numberOfDice) { this.numberOfDice = numberOfDice; }

    @Override
    public int roll() {
        int total = 0;
        for (int i = 0; i < numberOfDice; i++) {
            total += ThreadLocalRandom.current().nextInt(1, 7);
        }
        return total;
    }
}

// --- 3. BOARD & GAME CONTROLLER ---
public class SnakeAndLadderGame {
    private final int winningPosition;
    private final Map<Integer, Jumper> jumpers = new HashMap<>();
    private final Queue<Player> players = new LinkedList<>();
    private final Map<String, Integer> playerPositions = new HashMap<>();
    private final DiceStrategy dice;

    public SnakeAndLadderGame(int boardSize, List<Jumper> jumperList, List<Player> playerList, DiceStrategy dice) {
        this.winningPosition = boardSize;
        this.dice = dice;
        for (Jumper j : jumperList) jumpers.put(j.getStart(), j);
        for (Player p : playerList) {
            players.add(p);
            playerPositions.put(p.getId(), 0);
        }
    }

    public void play() {
        while (players.size() > 1) {
            Player current = players.poll();
            int currentPos = playerPositions.get(current.getId());
            int roll = dice.roll();
            int nextPos = currentPos + roll;

            if (nextPos <= winningPosition) {
                // Check for snake or ladder
                if (jumpers.containsKey(nextPos)) {
                    Jumper j = jumpers.get(nextPos);
                    System.out.printf("%s encountered a %s! %d -> %d%n",
                        current.getName(), j.isSnake() ? "SNAKE" : "LADDER", j.getStart(), j.getEnd());
                    nextPos = j.getEnd();
                }
                playerPositions.put(current.getId(), nextPos);
                System.out.printf("%s rolled a %d and moved to %d%n", current.getName(), roll, nextPos);

                if (nextPos == winningPosition) {
                    System.out.printf("🎉 %s HAS WON THE GAME!%n", current.getName());
                    continue; // Do not re-add winner to queue
                }
            } else {
                System.out.printf("%s rolled %d but needs exact roll to reach %d. Turn skipped.%n",
                    current.getName(), roll, winningPosition);
            }
            players.add(current); // Next turn
        }
    }
}`,
              explanation: "Treating Snakes and Ladders as instances of `Jumper` (where start > end is a snake and start < end is a ladder) eliminates redundant code and adheres to DRY."
            },
            tradeoffs: "• **Single-Hop vs Chained Jumpers**: Decide upfront whether landing on a ladder whose top meets a snake head triggers once or chains recursively (which requires startup DFS cycle detection).\n• **Unique Portal Starts**: Enforcing one jumper per starting cell guarantees deterministic moves at the cost of rejecting overlapping board definitions.",
            importantTakeaways: [
              "Unify Snakes and Ladders into a single **`Jumper` portal abstraction** (`start -> end`) to eliminate duplicate board-traversal logic.",
              "Run **DFS cycle detection at startup** if chained jumpers are allowed so misconfigured snake/ladder loops never hang the game.",
              "Inject dice variants (`StandardDice`, `CrookedDice`, roll-6-extra-turn) via the **Strategy pattern** without modifying the core game loop.",
              "Enforce at most one jumper per starting cell and track player turns with a `Queue<Player>` for deterministic state transitions."
            ],
            followUpQuestions: [
              {
                question: "How do you detect infinite loops in board configuration (e.g., Snake at 14 drops to 7, Ladder at 7 climbs to 14)?",
                answer: "Model the board as a Directed Graph where jumpers are directed edges; run Cycle Detection (DFS with visited sets or Kahn's algorithm) during board initialization."
              },
              {
                question: "How would you handle the roll 6 gets another turn rule?",
                answer: "Check `if (roll == 6)`: re-add player to the FRONT of the queue using `Deque.addFirst()` instead of the back, and track consecutive sixes (3 consecutive sixes cancels turn)."
              }
            ],
            usedInProduction: "Turn-based gaming microservices (Ludo King, Gameberry Labs).",
            relatedTopics: ["Strategy Pattern", "Directed Graph Cycle Detection", "Turn Management"]
          }
        },
        {
          id: "sd-lld-case-5",
          question: "Design Splitwise (Expense Sharing & Debt Simplification)",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Design an expense-sharing engine like Splitwise using integer cents (`BigDecimal`) to avoid rounding leaks, Strategy/Factory splits for Equal/Exact/Percent bills, and a dual-heap Greedy Min-Cash-Flow algorithm that settles debts in at most N - 1 transfers.",
            mentalModel: "First net out each friend's total owed vs owing balance into one number, then repeatedly match the person owed the most with the person who owes the most so everyone settles in at most N - 1 payments.",
            whatItIs: "1. **Core Requirements & Entities**: Support group expenses split `EQUAL`, `EXACT`, or `PERCENT`, live net balance sheets, and group debt simplification with a strict financial audit trail. Core classes include `User`, `Expense`, `Split` (`EqualSplit`, `ExactSplit`, `PercentSplit`), `SplitValidator`, and `DebtSimplifier`.\n2. **Why These Patterns & Algorithms**:\n• **Integer Cents / `BigDecimal`**: Floating-point `double` math drops pennies (`$100 / 3 = 33.33 × 3 = 99.99`). Storing exact integer cents (`10000`) and assigning remainder pennies sequentially (`3334, 3333, 3333`) keeps ledgers balanced to the cent.\n• **Strategy / Subclass Splits**: Encapsulating validation per `SplitType` (`Exact` sums to total; `Percent` sums to 100%) keeps `ExpenseManager` clean when new split types like `SHARES` are added.\n• **Dual Max-Heaps (`O(N log N)`)**: Naive pairwise settlement can trigger up to `N(N - 1)/2` back-and-forth payments. Computing each person's net balance and matching the max Creditor heap with the max Debtor heap guarantees `<= N - 1` transfers.\n3. **Concurrency & Locking Decisions**: Concurrent expense additions inside the same group can race on `group_balances`. Guard balance updates with optimistic `@Version` locking (or a per-`group_id` lock) so unrelated groups never block each other.\n4. **Step-by-Step Request Flow**:\n• **Example**: Alice pays `$90` (`9000` cents) equally for Alice, Bob, and Carol (`3000` each). Alice's net balance rises `+6000`; Bob and Carol drop `-3000` each.\n• On `/simplify`, `DebtSimplifier` pops max creditor Alice (`+6000`) and max debtor Bob (`-3000`), creating a `$30` transfer `Bob -> Alice`, re-inserts Alice (`+3000`), then pairs her with Carol (`-3000`).\n5. **Database Schema**: Persist `expenses`, `expense_splits`, and a pre-aggregated `group_balances(group_id, user_id, net_cents, version)` table for `O(1)` balance reads.",
            whyItExists: "Using floating-point `double` values drops pennies on uneven splits (`$100 / 3`), while settling unsimplified peer-to-peer IOUs leaves groups with a tangled web of O(N^2) back-and-forth payments.",
            comparisonTable: {
              "title": "Debt Settlement Simplification Approaches",
              "headers": [
                "Approach",
                "Total Payments",
                "Time Complexity",
                "Precision & Practicality"
              ],
              "rows": [
                [
                  "Naive Pairwise Balances",
                  "Up to O(N^2)",
                  "O(1) insert",
                  "Annoying flurry of ping-pong payments"
                ],
                [
                  "Greedy Creditor/Debtor Heaps",
                  "Guaranteed <= N - 1",
                  "O(N log N)",
                  "Production standard (`BigDecimal` cents math)"
                ],
                [
                  "Exact Backtracking Subset-Sum",
                  "Absolute theoretical minimum",
                  "Exponential O(2^N)",
                  "Impractical beyond tiny groups"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: `public enum SplitType { EQUAL, EXACT, PERCENT }

public abstract class Split {
    private final User user;
    protected double amount;
    public Split(User user) { this.user = user; }
    public User getUser() { return user; }
    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }
}

public class EqualSplit extends Split { public EqualSplit(User u) { super(u); } }
public class ExactSplit extends Split {
    public ExactSplit(User u, double amt) { super(u); this.amount = amt; }
}

// --- DEBT SIMPLIFICATION ALGORITHM (Min-Cash-Flow) ---
public class DebtSimplifier {
    public static List<Transaction> simplifyDebts(Map<String, Double> netBalances) {
        // Separate creditors (net > 0) and debtors (net < 0)
        PriorityQueue<Map.Entry<String, Double>> creditors = 
            new PriorityQueue<>((a, b) -> Double.compare(b.getValue(), a.getValue()));
        PriorityQueue<Map.Entry<String, Double>> debtors = 
            new PriorityQueue<>(Comparator.comparingDouble(Map.Entry::getValue));

        for (Map.Entry<String, Double> entry : netBalances.entrySet()) {
            if (entry.getValue() > 0.01) creditors.add(entry);
            else if (entry.getValue() < -0.01) debtors.add(entry);
        }

        List<Transaction> transactions = new ArrayList<>();
        while (!creditors.isEmpty() && !debtors.isEmpty()) {
            Map.Entry<String, Double> maxCredit = creditors.poll();
            Map.Entry<String, Double> maxDebit = debtors.poll();

            double settledAmount = Math.min(maxCredit.getValue(), -maxDebit.getValue());
            transactions.add(new Transaction(maxDebit.getKey(), maxCredit.getKey(), settledAmount));

            double remainingCredit = maxCredit.getValue() - settledAmount;
            double remainingDebit = maxDebit.getValue() + settledAmount;

            if (remainingCredit > 0.01) {
                maxCredit.setValue(remainingCredit);
                creditors.add(maxCredit);
            }
            if (remainingDebit < -0.01) {
                maxDebit.setValue(remainingDebit);
                debtors.add(maxDebit);
            }
        }
        return transactions;
    }
}`,
              explanation: "The Greedy Min-Cash-Flow algorithm uses two PriorityQueues (max-creditor and max-debtor) to reduce O(N^2) peer debts to at most N-1 total transactions."
            },
            tradeoffs: "• **Greedy `O(N log N)` vs Exact NP-Hard**: Matching the largest creditor and debtor guarantees at most `N - 1` transfers in milliseconds, whereas finding the absolute theoretical minimum transfer count reduces to NP-Hard Subset Sum (`O(2^N)`).\n• **Pre-Aggregated Balance Table**: Maintaining `group_balances` enables instant dashboard loads at the cost of transactional locking on concurrent writes.",
            importantTakeaways: [
              "Always store money in **integer cents or `BigDecimal`** (never `float`/`double`) and distribute remainder pennies deterministically so balances sum to zero.",
              "Model `EqualSplit`, `ExactSplit`, and `PercentSplit` validation using the **Strategy + Factory patterns**.",
              "Simplify group debts in **`O(N log N)`** with a dual-heap **Greedy Min-Cash-Flow** algorithm (matching largest creditor and debtor) to settle in at most `N - 1` transfers.",
              "Wrap concurrent expense writes in database transactions or per-group locks so net balances never drift."
            ],
            followUpQuestions: [
              {
                question: "How do you handle floating point rounding issues (e.g., $100 split equally among 3 people = $33.3333...)?",
                answer: "Always use `BigDecimal` or store values in integer cents (e.g. 10000 cents). The first person pays 3334 cents, and the remaining two pay 3333 cents."
              },
              {
                question: "How do you ensure thread-safe balance updates when multiple expenses are added concurrently?",
                answer: "Use optimistic locking on the User Balance record with a `@Version` field, or acquire a distributed lock on the `group_id`."
              }
            ],
            usedInProduction: "Splitwise, Venmo group tabs, Tricount.",
            relatedTopics: ["Min-Cash-Flow Algorithm", "Strategy Pattern", "BigDecimal Financial Math"]
          }
        },
        {
          id: "sd-lld-case-6",
          question: "Design BookMyShow / Movie Ticket Booking System",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Design a movie ticket booking engine using deadlock-free sorted seat locks, short-TTL two-phase holds in Redis or the database, and an explicit Booking state machine so seats never double-book or deadlock.",
            mentalModel: "Think of placing a 'Reserved for 10 minutes' cone on theater seats while a customer pays at the box office: if checkout succeeds, the seats become permanently booked; if they walk away, the cone vanishes automatically.",
            whatItIs: "1. **Core Requirements & Entities**: Support multi-city cinema screens, seat tiers (`SILVER`, `GOLD`, `VIP`), atomic all-or-nothing multi-seat holds for 10 minutes during checkout, and dynamic pricing under blockbuster launch surges (`50,000+` buyers racing for `200` seats). Core classes include `Show`, `ShowSeat`, `SeatLock`, `SeatLockManager`, `Booking`, and `SeatPricingStrategy`.\n2. **Why These Patterns & Mechanisms**:\n• **Two-Phase Reservation (`TEMPORARILY_LOCKED -> BOOKED`)**: Checking seat availability with a `SELECT` and holding seats only after card payment risks selling the same seat twice during slow gateway calls. Creating a 10-minute `SeatLock` before payment protects the buyer's seats.\n• **State Pattern (`BookingStatus`)**: Separates `CREATED`, `CONFIRMED`, `EXPIRED`, and `CANCELLED` transitions so expired holds can never confirm late.\n• **Strategy Pattern (`SeatPricingStrategy`)**: Isolates base tier rates and weekend/morning surge multipliers from lock management.\n3. **Concurrency & Deadlock Prevention**: If User A selects `[E2, E1]` while User B selects `[E1, E2]`, acquiring row locks in click order creates a circular deadlock. Always **sort `seatIds` ascending** (`[E1, E2]`) before locking, pre-check all seats, and claim Redis TTL locks (`SET NX EX 600`) across pods.\n4. **Step-by-Step Request Flow**:\n• **Hold (`POST /v1/bookings/hold`)**: Sort `[E2, E1] -> [E1, E2]`, verify neither seat is booked or unexpired-locked, claim 10-minute holds, and return `Booking(CREATED)`.\n• **Confirm (`POST /v1/bookings/{id}/confirm`)**: Once payment webhook arrives, verify the hold has not expired and commit `ShowSeat -> BOOKED` inside a SQL transaction.\n5. **Edge Cases & Scaling**: Abandoned browser tabs auto-release when Redis `600s` TTL expires, and seat-map reads hit a short-TTL cache so thousands of browsers do not hammer PostgreSQL.",
            whyItExists: "Buyers clicking overlapping seats in opposite order (`[E1, E2]` vs `[E2, E1]`) trigger circular lock deadlocks, and checking availability without temporary holds lets slow credit-card windows sell the exact same seat to two buyers.",
            comparisonTable: {
              "title": "Concurrent Seat Locking Strategies",
              "headers": [
                "Mechanism",
                "Contention Behavior",
                "Multi-Pod Scale?",
                "Failure Safety"
              ],
              "rows": [
                [
                  "DB Optimistic (`@Version`)",
                  "High retry churn under flash crowds",
                  "Yes",
                  "Strong ACID commit check"
                ],
                [
                  "DB Pessimistic (`FOR UPDATE`)",
                  "Blocks other buyers waiting on lock",
                  "Yes (DB bound)",
                  "Heavy lock contention on popular shows"
                ],
                [
                  "Redis TTL Lock (`SET NX EX 600`) + State Check",
                  "Instant fast fail (`Seat Locked`)",
                  "Yes (Multi-region scales fast)",
                  "Auto-releases abandoned browser tabs cleanly on TTL"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: `public enum SeatStatus { AVAILABLE, TEMPORARILY_LOCKED, BOOKED }
public enum BookingStatus { CREATED, CONFIRMED, EXPIRED, CANCELLED }

public class SeatLock {
    private final String seatId;
    private final String userId;
    private final long lockExpiryTime;

    public SeatLock(String seatId, String userId, long timeoutMillis) {
        this.seatId = seatId;
        this.userId = userId;
        this.lockExpiryTime = System.currentTimeMillis() + timeoutMillis;
    }
    public boolean isExpired() { return System.currentTimeMillis() > lockExpiryTime; }
    public String getUserId() { return userId; }
}

public class SeatLockManager {
    // ShowId -> (SeatId -> SeatLock)
    private final Map<String, Map<String, SeatLock>> locks = new ConcurrentHashMap<>();

    public synchronized boolean lockSeats(String showId, List<String> seatIds, String userId, long timeoutMillis) {
        Map<String, SeatLock> showLocks = locks.computeIfAbsent(showId, k -> new ConcurrentHashMap<>());

        // Step 1: Pre-check if any requested seat is currently locked or booked
        for (String seatId : seatIds) {
            SeatLock existing = showLocks.get(seatId);
            if (existing != null && !existing.isExpired()) {
                return false; // Collision! Another user has this seat locked
            }
        }

        // Step 2: Atomically lock all requested seats
        for (String seatId : seatIds) {
            showLocks.put(seatId, new SeatLock(seatId, userId, timeoutMillis));
        }
        return true;
    }

    public synchronized void releaseSeats(String showId, List<String> seatIds, String userId) {
        Map<String, SeatLock> showLocks = locks.get(showId);
        if (showLocks == null) return;
        for (String seatId : seatIds) {
            SeatLock lock = showLocks.get(seatId);
            if (lock != null && lock.getUserId().equals(userId)) {
                showLocks.remove(seatId);
            }
        }
    }
}`,
              explanation: "Atomically checking all seats before claiming any of them prevents deadlocks (where User A holds Seat 1 waiting for Seat 2, while User B holds Seat 2 waiting for Seat 1)."
            },
            tradeoffs: "• **In-Memory `synchronized` vs Redis TTL / DB Locks**: Synchronizing inside one JVM fails once you scale across multiple app pods—production systems use Redis `SET NX EX 600` holds or Postgres `SELECT ... FOR UPDATE SKIP LOCKED`.\n• **Optimistic `@Version` vs Explicit Hold**: Optimistic retries thrash during blockbuster drops, whereas Redis TTL locks fail fast and clean up abandoned checkouts automatically.",
            importantTakeaways: [
              "Sort requested **`seatIds` deterministically** before acquiring locks so concurrent multi-seat bookings never deadlock.",
              "Use a **Two-Phase Reservation** flow: acquire a short-TTL lock (`Redis SET NX EX 600` or `SELECT ... FOR UPDATE SKIP LOCKED`) during checkout, then confirm on payment.",
              "Manage `Booking` lifecycle (`PENDING -> CONFIRMED / EXPIRED / CANCELLED`) with an explicit **state machine** so abandoned tabs auto-release seats.",
              "Decouple seat tier pricing (`Silver`, `Gold`, `VIP`) and dynamic discounts via the **Strategy pattern**."
            ],
            followUpQuestions: [
              {
                question: "What happens if a user closes the browser tab while seats are locked?",
                answer: "The lock naturally expires after 10 minutes; an asynchronous TTL poller or Redis key expiration returns the seats to the available pool."
              },
              {
                question: "How do you handle differential pricing for different seat tiers (Silver, Gold, VIP)?",
                answer: "Implement Strategy Pattern: `SeatPricingStrategy` calculates base price per tier + weekend/morning surge multiplier."
              }
            ],
            usedInProduction: "BookMyShow, Ticketmaster, Fandango.",
            relatedTopics: ["Two-Phase Reservation", "Optimistic Locking", "Deadlock Prevention", "Redis Distributed Locks"]
          }
        },
        {
          id: "sd-lld-case-7",
          question: "Design a Logging Framework (like Log4j / SLF4J)",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Design a non-blocking asynchronous logger that filters by severity upfront, pushes events onto a bounded queue or ring buffer in nanoseconds, and lets a background worker format and write to multiple appenders.",
            mentalModel: "Picture an express mail drop-box feeding a basement sorting belt: request threads toss log envelopes onto the belt in nanoseconds while background workers format and write them to files or external sinks.",
            whatItIs: "1. **Core Requirements & Entities**: Support 5 severity levels (`DEBUG`, `INFO`, `WARN`, `ERROR`, `FATAL`), runtime log-level changes, structured formatting, and multiple output sinks (console, rolling 50MB file, Kafka) sustaining `500,000+` events/sec with `< 1 microsecond` impact on HTTP threads. Core classes include `AsyncLogger`, `LogLevel`, `LogAppender` (`ConsoleAppender`, `FileAppender`), and a bounded `BlockingQueue` (or LMAX Disruptor RingBuffer).\n2. **Why These Patterns & Data Structures**:\n• **Observer / Strategy (`LogAppender`)**: Decouples log generation from destinations so adding a Splunk or file sink requires zero changes to calling services.\n• **Producer-Consumer via Bounded Queue / RingBuffer**: Synchronous `synchronized` `FileWriter` calls block request threads on slow disk `fsync()`. Decoupling producers onto a bounded `BlockingQueue` or lock-free LMAX Disruptor RingBuffer keeps HTTP latency flat.\n• **Early Level Check & Lazy Formatting**: Checking `level.isApplicable(configuredLevel)` before building strings avoids heap allocations for disabled `DEBUG` logs.\n3. **Concurrency & Backpressure Decisions**: Application threads use non-blocking `logQueue.offer()` rather than blocking `put()`. Under a massive error storm when the buffer fills, dropping low-severity `INFO`/`DEBUG` messages protects production latency instead of freezing request threads.\n4. **Step-by-Step Request Flow**:\n• **Example**: `OrderService` calls `logger.info(\"Order {} placed\", orderId)`.\n• `AsyncLogger` verifies `INFO >= minLevel`, snapshots timestamp + thread name, and calls `logQueue.offer()` in nanoseconds.\n• A daemon worker thread drains batches with `take()`, formats NDJSON, writes to every `LogAppender`, and GZIP-rotates files past `50MB`.\n5. **Shutdown Safety**: Register a JVM `ShutdownHook` to flush any remaining buffered events before a pod exits during deployments.",
            whyItExists: "Writing and flushing logs synchronously to disk inside HTTP request threads forces every user request to wait on slow disk I/O, inflating P99 latency and stalling pods during traffic or error spikes.",
            comparisonTable: {
              "title": "Async Logging Queue Backbones",
              "headers": [
                "Queue Mechanism",
                "Throughput / Latency",
                "GC Pressure",
                "Used In"
              ],
              "rows": [
                [
                  "Synchronous Mutex Write",
                  "Low (blocked by disk `fsync`)",
                  "Low",
                  "Naive console toys only"
                ],
                [
                  "`BlockingQueue` Async Thread",
                  "High (~100k–500k logs/s)",
                  "Moderate node allocations",
                  "Logback `AsyncAppender`"
                ],
                [
                  "LMAX Disruptor Lock-Free RingBuffer",
                  "Extreme (millions/sec, zero locks)",
                  "Near Zero (pre-allocated slots)",
                  "Apache Log4j 2 Async Logger"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: `public enum LogLevel { DEBUG(1), INFO(2), WARN(3), ERROR(4);
    private final int level;
    LogLevel(int level) { this.level = level; }
    public boolean isApplicable(LogLevel configured) { return this.level >= configured.level; }
}

public interface LogAppender {
    void append(String formattedMessage);
}

public class ConsoleAppender implements LogAppender {
    @Override
    public void append(String msg) { System.out.println("[CONSOLE] " + msg); }
}

public class FileAppender implements LogAppender {
    private final String filePath;
    public FileAppender(String filePath) { this.filePath = filePath; }
    @Override
    public void append(String msg) { /* Async disk write */ }
}

// Asynchronous Logger using Producer-Consumer Pattern
public class AsyncLogger {
    private LogLevel configuredLevel = LogLevel.INFO;
    private final List<LogAppender> appenders = new CopyOnWriteArrayList<>();
    private final BlockingQueue<String> logQueue = new LinkedBlockingQueue<>(50000);
    private final Thread workerThread;

    public AsyncLogger() {
        workerThread = new Thread(this::processQueue);
        workerThread.setDaemon(true);
        workerThread.start();
    }

    public void addAppender(LogAppender appender) { appenders.add(appender); }
    public void setLevel(LogLevel level) { this.configuredLevel = level; }

    public void log(LogLevel level, String message) {
        if (!level.isApplicable(configuredLevel)) return;
        String formatted = String.format("%s [%s] [Thread-%s] %s",
            Instant.now(), level, Thread.currentThread().getName(), message);
        logQueue.offer(formatted); // Non-blocking offer!
    }

    private void processQueue() {
        while (!Thread.currentThread().isInterrupted()) {
            try {
                String msg = logQueue.take(); // Blocking wait for background write
                for (LogAppender appender : appenders) {
                    appender.append(msg);
                }
            } catch (InterruptedException e) {
                break;
            }
        }
    }
}`,
              explanation: "Application threads call `logQueue.offer()` in nanoseconds; disk writes occur on a dedicated background daemon thread, eliminating application latency spikes."
            },
            tradeoffs: "• **Drop Low-Severity Logs vs Block Request Threads**: Dropping `DEBUG`/`INFO` events with `offer()` when a bounded queue is full protects API latency, whereas blocking `put()` risks cascading request timeouts.\n• **LinkedBlockingQueue vs LMAX Disruptor**: `BlockingQueue` is simple to build, while a pre-allocated lock-free RingBuffer avoids GC pauses at millions of logs per second.",
            importantTakeaways: [
              "Filter log levels (`DEBUG`, `INFO`, `WARN`, `ERROR`) **upfront before formatting strings** to avoid wasted allocations on disabled logs.",
              "Decouple caller threads from slow disk/network I/O using an **async bounded queue or lock-free LMAX Disruptor `RingBuffer`**.",
              "Use non-blocking **`offer()`** to drop low-severity logs when full rather than blocking application request threads with `put()`.",
              "Separate routing (`Logger`), formatting (`Layout`), and destinations (`Appender`) with size/date-based file rotation."
            ],
            followUpQuestions: [
              {
                question: "How does LMAX Disruptor improve Log4j 2 performance over LinkedBlockingQueue?",
                answer: "Disruptor uses a pre-allocated lock-free Circular RingBuffer with memory cache-line padding, eliminating GC pauses and lock contention."
              },
              {
                question: "How do you handle log file rotation by size and date?",
                answer: "Maintain a byte counter in `RollingFileAppender`; when size exceeds limit (e.g. 50MB), close current file, rename with timestamp suffix, compress with GZIP asynchronously, and open a fresh file."
              }
            ],
            usedInProduction: "Log4j 2, Logback, SLF4J, Uber zap.",
            relatedTopics: ["Chain of Responsibility", "Producer-Consumer", "LMAX Disruptor", "Thread Safety"]
          }
        },
        {
          id: "sd-lld-case-8",
          question: "Design an In-Memory Key-Value Store / Cache with LRU Eviction",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Design a thread-safe in-memory cache with O(1) `get()` and `put()`, LRU eviction via a HashMap paired with a dummy-head/tail Doubly Linked List, lazy-plus-active TTL cleanup, and striped locking.",
            mentalModel: "Picture stacking reference books on a desk: pulling any book moves it straight to the top of the stack (`O(1)`), and when the shelf is full, you slide out the forgotten book at the very bottom (`O(1)`).",
            whatItIs: "1. **Core Requirements & Entities**: Support fixed capacity (`N` entries), `O(1)` `get(key)` and `put(key, value, ttlMs)`, LRU eviction when full, and per-key TTL expiration under `200,000+` concurrent ops/sec. Core structures include `LRUCache`, `Node<K, V>` (storing `key`, `value`, `expiryTime`, `prev`, `next`), `HashMap<K, Node>`, and dummy `head`/`tail` sentinel nodes.\n2. **Why These Data Structures**:\n• **`HashMap` + Sentinel Doubly Linked List**: A `HashMap` alone cannot track access order in `O(1)`, and a plain list takes `O(N)` to locate keys. Pairing them gives `O(1)` lookup via the map and `O(1)` pointer unlinking/promotion via the linked list. Dummy `head` and `tail` sentinels eliminate null checks on empty lists or single-element removals.\n• **Why `get()` Needs Write Synchronization**: Unlike read-only hash lookups, `get()` mutates the linked list by moving the accessed node to `head`, so reads must synchronize pointer updates.\n3. **Concurrency & Scaling Decisions**: A single global lock serializes every core on `get()`. Partitioning the cache into `16–64` striped segments (`hash(key) & mask`), each with its own `ReentrantLock`, lets threads access different stripes in parallel. High-throughput engines like Caffeine go further by batching read events in per-thread ring buffers (`W-TinyLFU`).\n4. **Step-by-Step Request Flow**:\n• **`get(key)`**: Locate `Node` in the map. If missing or `now > expiryTime`, unlink and delete it (`lazy expiration`). Otherwise, call `moveToHead(node)` and return `value`.\n• **`put(key, value, ttlMs)`**: If the key exists, update its value/TTL and move it to `head`. If new and `size >= capacity`, evict `tail.prev` (LRU item) from both list and map, then insert the new node at `head`.\n5. **Active TTL Cleanup**: A lightweight background timer samples 20 random keys every 100ms (Redis-style) to purge expired keys that are never read again.",
            internalWorking: "1. **Sentinel Pointer Swap (`moveToHead`)**: Unlinking a node sets `node.prev.next = node.next` and `node.next.prev = node.prev`; inserting at head wires `node.next = head.next`, `node.prev = head`, `head.next.prev = node`, and `head.next = node`—all in 6 pointer assignments with zero branching.\n2. **Dual TTL Strategy**: Passive expiry on `get()` guarantees callers never read stale data, while active random sampling bounds memory consumed by abandoned expired keys without scanning the whole map.",
            whyItExists: "A HashMap alone cannot identify the least-recently-used key in O(1) time, a list alone takes O(N) to search, and wrapping every `get()` under one global `synchronized` lock bottlenecks multi-core read throughput.",
            comparisonTable: {
              "title": "Thread-Safe In-Memory Cache Synchronization",
              "headers": [
                "Synchronization Approach",
                "Read Concurrency",
                "Implementation Complexity",
                "Production Equivalence"
              ],
              "rows": [
                [
                  "Single `ReentrantLock` / `synchronized`",
                  "Serialized (1 thread at a time)",
                  "Simple",
                  "Basic single-instance cache"
                ],
                [
                  "Lock Striping (`N` independent shards)",
                  "N parallel operations safely",
                  "Medium",
                  "Classic Guava Cache / `ConcurrentHashMap` pre-Java 8"
                ],
                [
                  "Async Read Buffer + W-TinyLFU",
                  "Near lock-free non-blocking reads",
                  "High",
                  "Java Caffeine high-throughput engine"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: `public class LRUCache<K, V> {
    private static class Node<K, V> {
        K key;
        V value;
        long expiryTime;
        Node<K, V> prev, next;
        Node(K key, V value, long ttlMillis) {
            this.key = key;
            this.value = value;
            this.expiryTime = (ttlMillis > 0) ? System.currentTimeMillis() + ttlMillis : Long.MAX_VALUE;
        }
        boolean isExpired() { return System.currentTimeMillis() > expiryTime; }
    }

    private final int capacity;
    private final Map<K, Node<K, V>> map = new HashMap<>();
    private final Node<K, V> head = new Node<>(null, null, 0); // Dummy Head
    private final Node<K, V> tail = new Node<>(null, null, 0); // Dummy Tail
    private final ReentrantReadWriteLock rwLock = new ReentrantReadWriteLock();

    public LRUCache(int capacity) {
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }

    public V get(K key) {
        rwLock.writeLock().lock(); // Write lock because LRU order mutates!
        try {
            Node<K, V> node = map.get(key);
            if (node == null) return null;
            if (node.isExpired()) {
                removeNode(node);
                map.remove(key);
                return null;
            }
            moveToHead(node);
            return node.value;
        } finally {
            rwLock.writeLock().unlock();
        }
    }

    public void put(K key, V value, long ttlMillis) {
        rwLock.writeLock().lock();
        try {
            Node<K, V> node = map.get(key);
            if (node != null) {
                node.value = value;
                node.expiryTime = (ttlMillis > 0) ? System.currentTimeMillis() + ttlMillis : Long.MAX_VALUE;
                moveToHead(node);
            } else {
                if (map.size() >= capacity) {
                    Node<K, V> lru = tail.prev;
                    removeNode(lru);
                    map.remove(lru.key);
                }
                Node<K, V> newNode = new Node<>(key, value, ttlMillis);
                map.put(key, newNode);
                addToHead(newNode);
            }
        } finally {
            rwLock.writeLock().unlock();
        }
    }

    private void addToHead(Node<K, V> node) {
        node.next = head.next;
        node.prev = head;
        head.next.prev = node;
        head.next = node;
    }

    private void removeNode(Node<K, V> node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    private void moveToHead(Node<K, V> node) {
        removeNode(node);
        addToHead(node);
    }
}`,
              explanation: "Using dummy head and tail sentinel nodes eliminates null-pointer edge cases when inserting into an empty list or deleting the last element."
            },
            tradeoffs: "• **Read Mutation Contention vs Striping**: Because LRU `get()` mutates list pointers, a single lock bottlenecks reads; lock striping splits contention across N shards, while Caffeine eliminates read locks almost completely using async buffers (`W-TinyLFU`).\n• **Memory Footprint**: Maintaining `prev`/`next` node wrappers per entry adds pointer overhead compared to flat open-addressed maps.",
            importantTakeaways: [
              "Combine a **`HashMap<K, Node>` with a Doubly Linked List** (using dummy `head`/`tail` sentinels) for `O(1)` `get()`, `put()`, and eviction.",
              "Pair **lazy TTL checks on `get()`** with a periodic background sweeper so expired entries never leak memory silently.",
              "Avoid a single global lock on `get()` (since LRU mutates list order) by using **lock striping** across shards or async read buffers (`W-TinyLFU`).",
              "Account for `prev`/`next` node pointer overhead when sizing memory limits."
            ],
            followUpQuestions: [
              {
                question: "How do you allow concurrent read operations without locking the entire cache?",
                answer: "Use Segmented LRU (like Caffeine cache) or Striped Locks where keys are hashed across N independent sub-caches, each with its own lock."
              },
              {
                question: "How do you clean up expired TTL keys without checking every key continuously?",
                answer: "Combine Passive Expiration (evict on access in `get()`) with Active Periodic Cleanup (background daemon samples 20 random keys every 100ms and purges expired ones)."
              }
            ],
            usedInProduction: "Guava Cache, Caffeine, Redis LRU, Linux Page Cache.",
            relatedTopics: ["Doubly Linked List", "HashMap", "ReadWriteLock", "Caffeine Cache"]
          }
        },
        {
          id: "sd-lld-case-9",
          question: "Design Cricbuzz / Live Cricket Scoreboard System",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Design an event-driven live cricket scoring system that tracks strike and over rotation rules, records immutable ball events for umpire undo corrections, and fans out updates asynchronously via the Observer pattern.",
            mentalModel: "Each scorer tap logs an immutable ball slip that updates the local match state and pushes an event onto a broadcast bus so live scorecards, commentary, and fantasy apps update independently.",
            whatItIs: "1. **Core Requirements & Entities**: Handle T20/ODI ball-by-ball updates, extras (`WIDE`, `NO_BALL`, byes), automatic strike rotation on odd runs and 6-ball over completions, umpire decision reversals (`undo()`), and DLS rain targets while propagating updates to `10M+` viewers within 1 second. Core classes include `MatchScore`, `BallOutcome`, `BallType`, `WicketType`, `Player`, and `ScoreObserver`.\n2. **Why These Patterns & Mechanisms**:\n• **Event Sourcing / Immutable `BallOutcome` Log**: Mutating raw `totalRuns` and `wickets` integers in place makes retrospective umpire corrections (`no-ball` reversal) error-prone. Storing an append-only list of ball events enables clean `undo()` and replay.\n• **Observer Pattern (`ScoreObserver`)**: Decouples cricket domain rules inside `MatchScore` from downstream consumers (WebSocket broadcast, commentary generator, fantasy points) so `recordBall()` stays fast and clean.\n• **Strategy Pattern (`TargetCalculationStrategy`)**: Swaps standard target math for Duckworth-Lewis-Stern (DLS) rain calculations without changing the match engine.\n3. **Concurrency & Scaling Decisions**: Synchronize `recordBall()` per match instance so concurrent scorer taps stay ordered (`< 5ms`), while keeping `observers` in a `CopyOnWriteArrayList` and dispatching fan-out asynchronously through Kafka or Redis Pub/Sub so slow fan WebSockets never block the scorer.\n4. **Step-by-Step Request Flow**:\n• **Example**: Batter A scores `1` run off a `NORMAL` delivery on ball `5` of the over.\n• `recordBall()` adds `1` to `totalRuns`, increments `legalBalls` to `6`, swaps `striker` and `nonStriker` once for the odd run, and swaps again because `legalBalls % 6 == 0`.\n• It then emits the updated snapshot asynchronously to all registered `ScoreObserver`s and updates the Redis `match:{id}:live_score` cache.\n5. **Fan Traffic Mitigation**: Serve `10M+` concurrent fan views from edge WebSocket servers and 1-second CDN micro-caches so viewer spikes never reach the scorer database.",
            whyItExists: "Mixing cricket rules like wides, strike swaps, and DLS targets directly with synchronous WebSocket fan-out loops inside `recordBall()` creates brittle spaghetti code and stalls live scorers when millions of fans watch.",
            comparisonTable: {
              "title": "Live Sports State Mutation Approaches",
              "headers": [
                "Design",
                "Umpire Correction / Undo",
                "Replay / Audit Trail",
                "Complexity"
              ],
              "rows": [
                [
                  "Mutable In-Place Counters Only",
                  "Hard (error-prone manual decrements)",
                  "None",
                  "Low"
                ],
                [
                  "Command Stack (`execute` / `undo`)",
                  "Easy last-ball revert",
                  "Limited undo stack",
                  "Medium"
                ],
                [
                  "Event Sourcing (`List<BallEvent>` + Snapshots)",
                  "Compensating/rebuilt ball log cleanly",
                  "Full exact ball-by-ball replay",
                  "Production Standard"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: `public enum BallType { NORMAL, WIDE, NO_BALL }
public enum WicketType { BOWLED, CAUGHT, RUN_OUT, LBW }

public class BallOutcome {
    private final int runsScored;
    private final BallType ballType;
    private final boolean isWicket;
    private final WicketType wicketType;

    public BallOutcome(int runs, BallType type, boolean isWicket, WicketType wType) {
        this.runsScored = runs;
        this.ballType = type;
        this.isWicket = isWicket;
        this.wicketType = wType;
    }
    public int getRunsScored() { return runsScored; }
    public boolean isLegalBall() { return ballType == BallType.NORMAL; }
    public boolean isWicket() { return isWicket; }
}

public interface ScoreObserver {
    void onScoreUpdated(MatchScore score, String commentary);
}

public class MatchScore {
    private int totalRuns = 0;
    private int wickets = 0;
    private int legalBalls = 0;
    private Player striker;
    private Player nonStriker;
    private final List<ScoreObserver> observers = new CopyOnWriteArrayList<>();

    public void registerObserver(ScoreObserver obs) { observers.add(obs); }

    public synchronized void recordBall(BallOutcome outcome, String commentary) {
        totalRuns += outcome.getRunsScored();
        if (outcome.isWicket()) wickets++;
        if (outcome.isLegalBall()) legalBalls++;

        // Strike rotation on odd runs
        if (outcome.getRunsScored() % 2 != 0) {
            rotateStrike();
        }

        // Over completion (6 legal balls) -> rotate strike again and reset bowler
        if (legalBalls % 6 == 0 && outcome.isLegalBall()) {
            rotateStrike();
        }

        notifyObservers(commentary);
    }

    private void rotateStrike() {
        Player temp = striker;
        striker = nonStriker;
        nonStriker = temp;
    }

    private void notifyObservers(String commentary) {
        for (ScoreObserver obs : observers) {
            obs.onScoreUpdated(this, commentary);
        }
    }
}`,
              explanation: "The Observer pattern completely decouples ball scoring rules from downstream consumer systems (WebSocket broadcast, push notification dispatchers, historical stats engines)."
            },
            tradeoffs: "• **Synchronous vs Async Observers**: Calling observers inline inside `recordBall()` is simple for unit tests, but in production `ScoreObserver`s must publish onto an async queue so slow WebSocket/push calls never stall the scorer.\n• **Event Log Replay Cost**: Storing every ball event enables full audit and umpire undo at the cost of periodic state snapshots for fast recovery.",
            importantTakeaways: [
              "Model every delivery as an **immutable `BallEvent`** so retrospective umpire corrections and undo can replay state cleanly.",
              "Encapsulate cricket rules (wides/no-balls, odd-run strike rotation, over-end swaps) inside the **`Match`/`Innings` domain aggregate**.",
              "Fan out score updates asynchronously via the **Observer pattern** (`ScoreObserver`s for WebSockets, push alerts, commentary) so slow clients never stall the scorer.",
              "Isolate rain-interruption formulas like **Duckworth-Lewis-Stern (DLS)** behind a swappable Strategy interface."
            ],
            followUpQuestions: [
              {
                question: "How do you calculate Duckworth-Lewis-Stern (DLS) par scores during rain interruptions?",
                answer: "Apply Strategy Pattern: Inject a `TargetCalculationStrategy` (Standard vs DLS) that adjusts required run rate based on remaining overs and lost wickets."
              },
              {
                question: "How do you correct an incorrect umpire call retrospectively?",
                answer: "Use Event Sourcing: Store every ball as an immutable event. To correct a mistake, record a compensating reversal event and replay from that snapshot."
              }
            ],
            usedInProduction: "Cricbuzz, ESPNcricinfo, Dream11 live fantasy score engine.",
            relatedTopics: ["Observer Pattern", "Event Sourcing", "Domain-Driven Design", "Strike Rotation"]
          }
        },
        {
          id: "sd-lld-case-10",
          question: "Design an ATM (Automated Teller Machine) State Machine",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Design an ATM controller that enforces legal screen transitions using the State pattern, splits bill denominations through a Chain of Responsibility pipeline, and confirms physical cash delivery before finalizing bank debits.",
            mentalModel: "Think of a strictly staged kiosk: you can only enter a PIN after inserting a card, and motors can only dispense bills after the bank approves the hold—each State object physically blocks out-of-order actions.",
            whatItIs: "1. **Core Requirements & Entities**: Support card insertion, 4-digit PIN checks (retaining the card after 3 failures), balance inquiries, cash withdrawals across `$100`, `$50`, `$20`, and `$10` cassettes, and rollback if hardware jams. Core classes include `ATMContext`, `ATMState` (`IdleState`, `HasCardState`, `PinVerifiedState`, `DispensingState`), `BillDispenser`, and `Card`.\n2. **Why These Patterns & Mechanisms**:\n• **State Pattern (`ATMState`)**: Tracking flow with boolean flags (`hasCard && pinValid && !jammed`) leaves dangerous gaps where code could accidentally dispense cash without a PIN check. Concrete state classes make illegal transitions structurally impossible.\n• **Chain of Responsibility (`BillDispenser`)**: Linking `$100 -> $50 -> $20 -> $10` handlers lets cassettes be added or removed without changing the core ATM controller.\n• **Pre-Solved Combination Check**: A pure greedy chain fails `$60` if the machine is out of `$10` bills while holding one `$50` and three `$20`s (`3 × $20` works!). Run a bounded solver across available cassette counts **before** actuating any motor.\n3. **Concurrency & Financial Safety**: Hardware terminals execute one customer session sequentially, while remote bank debits use an idempotent `tx_uuid` and a two-phase safeguard: place a provisional bank hold first, actuate motors, and commit the final debit only after optical tray sensors confirm bills passed through.\n4. **Step-by-Step Request Flow**:\n• **Example (`Withdraw $140`)**: Customer inserts card (`IdleState -> HasCardState`) and enters valid PIN (`-> PinVerifiedState`).\n• Controller dry-runs cassette counts (`1 × $100 + 2 × $20`), places a bank hold, dispenses bills down the `BillDispenser` chain, awaits optical sensor `ACK`, and commits the ledger debit (or issues an automatic reversal on jam).",
            whyItExists: "Managing ATM steps with boolean flags (`isCardInserted && isPinValid && !jammed`) creates risky state leaks, and debiting accounts before verifying physical cash delivery charges customers when bills jam in the dispenser.",
            comparisonTable: {
              "title": "ATM Architecture Design Patterns Used",
              "headers": [
                "Pattern",
                "Where Applied",
                "Key Safety Benefit"
              ],
              "rows": [
                [
                  "State Pattern",
                  "`Idle -> HasCard -> Authenticated -> Dispensing`",
                  "Makes dispensing cash before PIN check structurally impossible"
                ],
                [
                  "Chain of Responsibility",
                  "`$100 -> $50 -> $20 -> $10` Bill Handlers",
                  "Cleanly adds/removes currency cassettes without editing core controller"
                ],
                [
                  "Compensating / Two-Phase Commit",
                  "Bank Debit + Physical Optical Sensor Ack",
                  "Prevents charging users if cash tray jams mid-dispense"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: `// --- 1. STATE PATTERN INTERFACE ---
public interface ATMState {
    void insertCard(ATMContext ctx, Card card);
    void enterPin(ATMContext ctx, int pin);
    void withdrawCash(ATMContext ctx, int amount);
    void ejectCard(ATMContext ctx);
}

// --- 2. CHAIN OF RESPONSIBILITY (Cash Dispenser) ---
public abstract class BillDispenser {
    protected BillDispenser next;
    protected final int denomination;
    protected int availableBills;

    public BillDispenser(int denomination, int bills) {
        this.denomination = denomination;
        this.availableBills = bills;
    }
    public void setNext(BillDispenser next) { this.next = next; }

    public void dispense(int remainingAmount) {
        int required = remainingAmount / denomination;
        int dispensed = Math.min(required, availableBills);
        if (dispensed > 0) {
            availableBills -= dispensed;
            System.out.printf("Dispensing %d x $%d bills%n", dispensed, denomination);
        }
        int remainder = remainingAmount - (dispensed * denomination);
        if (remainder > 0) {
            if (next != null) next.dispense(remainder);
            else throw new IllegalStateException("Cannot dispense exact amount with available bills!");
        }
    }
}

public class HundredDollarDispenser extends BillDispenser { public HundredDollarDispenser(int b) { super(100, b); } }
public class FiftyDollarDispenser extends BillDispenser { public FiftyDollarDispenser(int b) { super(50, b); } }
public class TwentyDollarDispenser extends BillDispenser { public TwentyDollarDispenser(int b) { super(20, b); } }

// --- 3. CONCRETE STATE IMPLEMENTATION ---
public class IdleState implements ATMState {
    @Override
    public void insertCard(ATMContext ctx, Card card) {
        ctx.setCurrentCard(card);
        ctx.setState(new HasCardState());
        System.out.println("Card inserted. Please enter your 4-digit PIN.");
    }
    @Override public void enterPin(ATMContext ctx, int pin) { System.out.println("No card inserted!"); }
    @Override public void withdrawCash(ATMContext ctx, int amt) { System.out.println("No card inserted!"); }
    @Override public void ejectCard(ATMContext ctx) { System.out.println("No card to eject."); }
}

public class HasCardState implements ATMState {
    @Override public void insertCard(ATMContext ctx, Card card) { System.out.println("Card already inserted!"); }
    @Override
    public void enterPin(ATMContext ctx, int pin) {
        if (ctx.getCurrentCard().validatePin(pin)) {
            ctx.setState(new PinVerifiedState());
            System.out.println("PIN validated. Select transaction.");
        } else {
            System.out.println("Invalid PIN! Ejecting card.");
            ctx.setState(new IdleState());
        }
    }
    @Override public void withdrawCash(ATMContext ctx, int amt) { System.out.println("Enter PIN first!"); }
    @Override
    public void ejectCard(ATMContext ctx) {
        ctx.setCurrentCard(null);
        ctx.setState(new IdleState());
        System.out.println("Card ejected.");
    }
}`,
              explanation: "Combining State Pattern (for flow enforcement) with Chain of Responsibility (for bill dispensing) produces clean, bulletproof, extensible code."
            },
            tradeoffs: "• **Greedy Chain vs Backtracking Coin Solver**: A greedy `$100 -> $50 -> $20 -> $10` chain is fast and modular, but fails edge amounts like `$60` when `$10` notes are empty—always pre-validate the bill combination with bounded backtracking/DP before starting motors.\n• **2-Phase Hardware Confirmation**: Waiting for optical sensor confirmation adds a brief step before final debit, but prevents unfair charges on mechanical jams.",
            importantTakeaways: [
              "Enforce valid ATM screen and hardware transitions (`Idle -> HasCard -> Authenticated -> Dispensing`) with the **State pattern**.",
              "Dispense bills (`$100 -> $50 -> $20 -> $10`) via **Chain of Responsibility**, pre-validated with **bounded backtracking/DP** so edge amounts like `$60` don't fail mid-dispense.",
              "Confirm physical cash ejection via **2-phase optical sensor verification** before finalizing the bank debit, and issue compensating reversals on jams.",
              "Lock cards after **3 consecutive wrong PIN attempts** and delegate ledger calls to an external Bank Service proxy."
            ],
            followUpQuestions: [
              {
                question: "What happens if hardware jams halfway through dispensing cash?",
                answer: "The transaction must execute under a Saga or 2-Phase Commit (2PC): debit customer account only after hardware optical sensors confirm bills passed into the physical cash tray; otherwise initiate automated compensating refund."
              },
              {
                question: "How do you handle 3 consecutive wrong PIN attempts?",
                answer: "Maintain a counter on the Card object; after 3 failures, transition to `CardRetainedState`, physically seize the card into an internal retention box, and notify the card issuing bank."
              }
            ],
            usedInProduction: "Diebold Nixdorf, NCR Corporation ATM software architectures.",
            relatedTopics: ["State Pattern", "Chain of Responsibility", "Compensating Transactions"]
          }
        }
      ]
    }
  ]
};
