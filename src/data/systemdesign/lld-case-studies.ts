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
            quickAnswer: "Design a concurrent multi-floor parking lot that assigns compatible spots atomically across multiple entry gates, enforces dynamic tariff calculation at exit, and stays open to future EV or valet rules without editing core orchestrators.",
            mentalModel: "Like an automated multi-story garage:\n• Cars enter independent gates concurrently, claim the nearest compatible open bay atomically, stamp an entry ticket, and pay duration-based fees on exit.",
            whatItIs: "**1. Concrete Assumptions, Actors & Requirements:**\n\n**Actors:**\n• Driver (enters, parks, pays, and exits)\n• Entry & Exit Gate Terminals (issue tickets & verify payment)\n• Payment Gateway (processes card/UPI charges)\n• Garage Admin (configures floors, spots, and pricing tiers)\n\n**Functional Requirements (FR):**\n• 5 floors with 2,000 total spots (`MOTORCYCLE`, `COMPACT`, `LARGE`, `EV`)\n• 4 parallel entry and exit gates operating concurrently\n• Automated nearest-spot assignment per compatible vehicle size\n• Active parking ticket lifecycle with hourly + peak tariff billing\n\n**Non-Functional Requirements (NFR):**\n• Handle `200+ concurrent gate arrivals/min` at rush hour (`~5–10 peak QPS`)\n• `< 30ms` spot allocation latency\n• Strictly zero double-booking across parallel gates\n• Survive gate terminal reboots without losing live occupied inventory\n\n**2. API Design (Gate & Payment Contracts):**\n• `POST /v1/parking/enter` (`{ plateNumber, vehicleType, gateId }`) -> `201 { ticketId, floorId, spotId, entryTime }` (returns `409 FULL` if full)\n• `POST /v1/parking/exit` (`{ ticketId, paymentMethod }`) -> `200 { durationMins, amountCharged, receiptId }`\n\n**3. Brute-Force vs Optimized Approach:**\n• **Brute Force:** Acquire a single global `synchronized` lock on `ParkingLot` and scan `floors -> spots` linearly (`O(F * S)`)\n• **Why Brute Force Fails:** Two cars arriving at Gate 1 and Gate 4 block unnecessarily behind each other\n• **Optimized (`O(log S)` Parallel Queues):** Maintain per-gate `PriorityBlockingQueue<ParkingSpot>` sorted by walking distance\n• **Concurrency Isolation:** Lock only at the floor/spot CAS level (`O(1)` contention)\n\n**Main Execution Flow:**\n1. Driver scans at Gate 2 and strategy polls closest vacant compatible spot in `O(log S)`\n2. Spot flips `isOccupied = true` atomically and creates persistent `Ticket`\n3. On exit, payment succeeds first before marking spot free and re-inserting into gate heaps\n\n**4. Database Design (Crash Recovery Persistence):**\n• `parking_spots(spot_id PK, floor_no, spot_type, status, version)` — indexed `(status, spot_type, floor_no)`\n• `parking_tickets(ticket_id PK, plate_no, spot_id FK, gate_in, entry_ts, exit_ts, fee_cents, status)`\n• Redis mirrors live per-gate min-heaps in memory with DB write-through recovery\n\n**5. Bottlenecks & Mitigations:**\n• **Rush-Hour Gate Contention:** Shard free-spot min-heaps per entrance gate so gates never block each other\n• **Failed Exit Payment:** Clear payment authorization before calling `vacateSpot()` so unpaid exits never leak capacity\n• **Lost Physical Tickets:** Index `parking_tickets(plate_no)` so exit terminals recover active tickets via license plate",
            whyItExists: "A naive design hardcodes vehicle `if/else` sizing inside a synchronized global lot method—causing entry-gate lock contention, tight coupling when new spot sizes arrive, and fragile billing logic.",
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
            tradeoffs: "• **Global Lock:** Serializing `ParkingLot.parkVehicle()` keeps code simple but throttles parallel gate throughput\n• **Partitioned Floor Locks:** Sharding `PriorityQueue`s per entrance floor unlocks high concurrent gate speed\n• **Crash Recovery Store:** Mirror active `Ticket`s and spot states in PostgreSQL + Redis so gate restarts preserve occupancy",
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
            quickAnswer: "Design a multi-elevator skyscraper scheduling controller that assigns hall calls via proximity-plus-direction cost scoring and sweeps floors with the LOOK algorithm cleanly without starving outer floors.",
            mentalModel: "Like a commuter subway train:\n• Finish every stop heading Northbound until the top requested stop passes, then cleanly reverse direction Southbound instead of zig-zagging randomly.",
            whatItIs: "**1. Concrete Assumptions, Actors & Requirements:**\n\n**Actors:**\n• Floor Passenger (presses hall UP/DOWN call buttons)\n• Cabin Passenger (selects internal target floor)\n• Elevator Motor Worker Thread (drives car movement & door timers)\n• Building Fire Alarm System (triggers emergency recall)\n\n**Functional Requirements (FR):**\n• 50 floors served by 6 elevator shafts (`20-person / 1600kg` max load per car)\n• External UP/DOWN hall request panels on every floor\n• Internal floor selection, door open/close, and overload interlock\n• Instant emergency fire recall returning all cars to Floor 1\n\n**Non-Functional Requirements (NFR):**\n• Support `100+ simultaneous hall/cabin calls/sec` during 9 AM office rush\n• `< 5ms` dispatcher car-selection decision latency\n• Starvation-free bounded floor wait (`< 45s` average wait)\n• Thread-safe stop queues preventing race conditions between hall & cabin calls\n\n**2. API Design (Dispatcher Contracts):**\n• `pressHallButton(int floor, Direction dir)` -> dispatches lowest-cost car and illuminates hall lamp\n• `pressCabinButton(int carId, int targetFloor)` -> inserts floor into the car's sorted stop set\n• `triggerFireAlarm()` -> forces every car into `EmergencyState` immediately\n\n**3. Brute-Force vs Optimized Approach:**\n• **Brute Force (FIFO / SSTF):** FIFO zig-zags blindly across 50 floors\n• **Why SSTF Fails:** Greedy shortest-seek-time-first starves Floor 50 indefinitely during heavy Floor 1–10 traffic\n• **Optimized (`LOOK + Cost Scoring`):** Score each car via `|carFloor - reqFloor| + directionPenalty + loadFactor`\n• **Sorted Stops:** Store stops in ascending/descending `TreeSet<Integer>` (`O(log F)` deduplicated inserts)\n\n**Main Execution Flow:**\n1. Hall call evaluates all 6 cars in `O(C)` and picks the lowest-cost shaft\n2. Target floor is inserted cleanly into `upStops` or `downStops` `TreeSet`\n3. Car visits all stops in its active direction before cleanly reversing sweep\n\n**4. Database & Telemetry Design:**\n• Keep real-time shaft state strictly in RAM (`ElevatorCar` state + `TreeSet` stop queues)\n• Persist audit logs and motor fault telemetry to Time-Series DB (`car_id, ts, floor, load_kg, fault_code`)\n\n**5. Bottlenecks & Mitigations:**\n• **9 AM Up-Peak Lobby Jam:** Park idle cars automatically across Zoned Homes (Floors 1, 15, 30)\n• **Cabin Overweight Risk:** Reject new hall assignments when `currentLoadKg >= 1600` (`OverloadAlert`)",
            whyItExists: "Simple FCFS queues zig-zag elevators endlessly between floors 1 and 50, wasting electricity and causing 3-minute passenger waits under peak morning office rushes.",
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
            tradeoffs: "• **LOOK Efficiency vs Boundary Wait**: Serving all active same-direction floors lowers motor switches globally, though rare ground passengers wait during heavy top-floor surges.",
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
            quickAnswer: "Design an extensible N x N Tic-Tac-Toe game engine with O(1) instant win detection using running row/column/diagonal sum arrays, clean turn rotation, and reversible Command-based Undo.",
            mentalModel: "Think of sliding beads along one row counter, column counter, and diagonal counter per move:\n• Hitting `+N` or `-N` proves victory immediately in O(1) without rescanning board cells.",
            whatItIs: "**1. Concrete Assumptions, Actors & Requirements:**\n\n**Actors:**\n• Player 1 (`X`) and Player 2 (`O`) (extensible to `K` players)\n• GameEngine Coordinator (turn tracking, rules & undo history)\n\n**Functional Requirements (FR):**\n• Configurable `N x N` board (`N = 3..100`)\n• Strict turn-based move validation\n• Instant Win / Draw detection after every move\n• Multi-step `undoMove()` rolling back board and score counters\n\n**Non-Functional Requirements (NFR):**\n• Support `10,000+` active concurrent match rooms on one node\n• `< 1ms` move validation and winner detection\n• Strict `O(N)` extra counter memory per board\n\n**2. API Design (Game Service Contracts):**\n• `POST /v1/games/{id}/move` (`{ playerId, row, col }`) -> `200 { status: IN_PROGRESS | WON | DRAW, winnerId? }` (`409` if occupied or wrong turn)\n• `POST /v1/games/{id}/undo` -> pops `MoveCommand` stack and decrements board sums atomically\n\n**3. Brute-Force vs Optimized Approach:**\n• **Brute Force:** Scan full row, column, and both diagonals (`O(N)` per move or `O(N^2)` full scan) on every click\n• **Optimized (`O(1)` Running Sum Arrays):** Track `rowSums[N]`, `colSums[N]`, `diagSum`, and `antiDiagSum`\n• **Counter Math:** Add `+1` for Player 1 or `-1` for Player 2 in `O(1)` time (`O(N)` memory)\n\n**Main Execution Flow:**\n1. Verify player turn via `Deque<Player>` and ensure `grid[r][c] == null`\n2. Stamp piece, push `MoveCommand(r, c, val)` onto undo stack, and update row/col/diag counters\n3. Check `abs(sum) == N` in `O(1)` for instant Win; if `moves == N * N`, return Draw\n\n**4. Database Design (Multiplayer Rooms):**\n• Redis Hash stores live match state (`game:{id} -> boardJson, rowSums, turnPlayerId`) for `< 1ms` turns\n• PostgreSQL archives completed games (`game_history(game_id PK, moves_json, winner_id)`)\n\n**5. Bottlenecks & Mitigations:**\n• **Double-Click / Duplicate Network Packets:** Guard moves with `expectedMoveNumber` optimistic version checks\n• **K > 2 Players Extension:** Replace `+1/-1` integer arrays with `Map<Piece, Integer>[]` per row/col/diagonal",
            whyItExists: "Scanning N rows and diagonals after every placement wastes O(N) CPU inside loops and breaks cleanly extending to N=100 boards, K players, or Undo moves.",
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
            tradeoffs: "• **2-Player Integers:** Simple `+1/-1` int counters run ultra-fast for 2 players\n• **K-Player Maps:** K-player generalization needs `O(N * K)` counter maps.",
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
            quickAnswer: "Design a customizable Snake and Ladder game engine unifying both shortcuts and obstacles under one polymorphic Jumper portal abstraction, cycle-checked initialization, and Strategy-based dice rules.",
            mentalModel: "Think of one unified `Jumper(start, end)` portal entity:\n• Jumping up (`start < end`) is a Ladder, sliding down (`start > end`) is a Snake — uniting both in one clean rule.",
            whatItIs: "**1. Concrete Assumptions, Actors & Requirements:**\n\n**Actors:**\n• 2..6 Human or Bot Players\n• GameEngine Turn Scheduler\n• Board Initializer (loads & validates jumper portals)\n\n**Functional Requirements (FR):**\n• Configurable `10x10` (`100` cells) board\n• Custom Snake & Ladder `Jumper` portals\n• Pluggable dice strategies (`1` die vs `2` dice)\n• Roll-6 grants bonus turn (max 3 consecutive sixes), exact overshoot win on `100`\n\n**Non-Functional Requirements (NFR):**\n• `< 1ms` per-turn resolution\n• Zero infinite teleport loops on board setup\n\n**2. API Design (Game Engine Contracts):**\n• `createBoard(int size, List<Jumper> jumpers, DiceStrategy dice)` -> validates portal graph cycles on startup\n• `TurnResult playNextTurn()` -> returns `{ playerId, diceRoll, landedCell, jumpedTo?, isWinner }`\n\n**3. Brute-Force vs Optimized Approach:**\n• **Brute Force:** Separate `List<Snake>` and `List<Ladder>` scanned linearly (`O(S + L)`) every turn, risking infinite cycles (`14 -> 7 -> 14`)\n• **Optimized (`Unified HashMap + Startup DFS`):** Store all jumps inside ONE `Map<Integer, Jumper>` for `O(1)` cell lookup\n• **Cycle Safety:** Run DFS cycle detection once during board creation (`O(V + E)`)\n\n**Main Execution Flow:**\n1. Poll current player from `Deque<Player>` and roll `DiceStrategy`\n2. If `currentPos + roll <= 100`, step forward and check `board.jumpers.get(nextPos)` in `O(1)`\n3. Mark winner at `pos == 100`; otherwise re-queue (`addFirst` on Roll-6 bonus < 3, else `addLast`)\n\n**4. Database Design (Online Match Rooms):**\n• Redis stores live session state (`match:{id}:state`, 2h TTL)\n• Postgres caches reusable templates (`board_templates(template_id PK, size, jumpers_jsonb)`)\n\n**5. Bottlenecks & Mitigations:**\n• **AFK Player Stalls:** Attach a 30s turn timeout timer that auto-rolls if a player disconnects\n• **Overlapping Portals:** Validate uniqueness of `jumper.start` coordinates at board creation time",
            whyItExists: "Modeling separate Snake and Ladder maps duplicates lookup code on every move and risks infinite teleport loops if bad board config chains Snake 14->7 into Ladder 7->14.",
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
            tradeoffs: "• **Chained Jumpers vs Single Hop**: Clearly clarify with the interviewer whether landing on a ladder foot that lands on a snake head chains recursively (using cycle detection) or triggers once.",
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
            quickAnswer: "Design a precision group expense manager like Splitwise using integer cents (`BigDecimal`), validated Factory/Strategy splits (Equal, Exact, Percent), and a dual-heap Greedy Min-Cash-Flow algorithm settling debts in at most N - 1 transfers.",
            mentalModel: "Net out every friend's positive (owed money) and negative (owes money) balance first, then pair the biggest debtor directly with the biggest creditor to clear balances in at most N - 1 payments.",
            whatItIs: "**1. Concrete Assumptions, Actors & Requirements:**\n\n**Actors:**\n• Payer (logs bill & payment source)\n• Group Members (participate in split)\n• ExpenseManager & Simplification Engine\n\n**Functional Requirements (FR):**\n• Support `EQUAL`, `EXACT`, and `PERCENTAGE` split types\n• Compute net user balance sheets (`owes / owed`)\n• Group debt simplification (`Minimize Cash Flow`)\n• Concurrency-safe balance ledger updates\n\n**Non-Functional Requirements (NFR):**\n• `1,000+ expense writes/sec` during holiday travel peaks\n• Zero floating-point penny rounding leaks\n• Deterministic financial audit trail\n\n**2. API Design (Expense & Settlement Contracts):**\n• `POST /v1/groups/{id}/expenses` (`{ paidBy, amountCents, splitType, splits[] }`) -> `201 Created` (`400` if split sum mismatches)\n• `GET /v1/groups/{id}/simplify` -> `200 List<{ fromUser, toUser, amountCents }>`\n\n**3. Brute-Force vs Optimized Approach:**\n• **Brute Force:** Store floats (`double`) losing precision on `/ 3` and settle naive pairwise IOUs (up to `N * (N - 1) / 2` chaotic transfers)\n• **Optimized (`Integer Cents + Dual Max-Heaps`):** Use exact `long` cents (`BigDecimal`) so not a single penny is dropped\n• **Min-Transfer Greedy (`O(N log N)`):** Pair largest Creditor + largest Debtor via dual `PriorityQueue`s reducing edges to `<= N - 1`\n\n**Main Execution Flow:**\n1. Validate splits (`exact sum == total`, `percent == 10000 bps`), assigning remainder cents sequentially\n2. Update net payer/debtor balances inside transactional DB lock (`version` guard)\n3. On `/simplify`, pop `MaxHeap<Creditor>` and `MaxHeap<Debtor>` settling `min(owed, owes)`\n\n**4. Database Design:**\n• `expenses(expense_id PK, group_id, paid_by, amount_cents, split_type, created_at)`\n• `expense_splits(id PK, expense_id FK, user_id, share_cents)`\n• `group_balances(group_id, user_id, net_cents, version)` — PK `(group_id, user_id)` gives `O(1)` balance reads\n\n**5. Bottlenecks & Mitigations:**\n• **Concurrent Group Balance Races:** Guard updates with optimistic `@Version` locking or per-`group_id` lock\n• **NP-Hard Optimal Bounds:** Subset-Sum optimal minimum transfers is NP-Hard—greedy dual-heap (`<= N - 1`) gives ideal latency",
            whyItExists: "IEEE floating-point `double` math leaks pennies (`$100 / 3 = 33.33 * 3 = 99.99`), while settling unsimplified pairwise balances creates messy O(N^2) ping-pong transfers among friends.",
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
            tradeoffs: "• **Greedy Min-Cash-Flow vs Optimal NP-Hard**: Two-heap matching produces at most `N - 1` transfers in `O(N log N)` time, whereas absolute mathematical minimum settlement is Subset-Sum NP-Hard.",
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
            quickAnswer: "Design a high-concurrency movie ticket booking engine using sorted deadlock-free seat lock acquisition, short-TTL two-phase reservations in Redis/DB, and explicit State Pattern booking lifecycles.",
            mentalModel: "Placing a plastic `RESERVED` cone on seats for 10 minutes at the box office while a customer pays—cleaning seats automatically if payment cancels or times out.",
            whatItIs: "**1. Concrete Assumptions, Actors & Requirements:**\n\n**Actors:**\n• Movie Buyer (browses seat map, holds & pays)\n• SeatLockProvider (manages temporary Redis holds)\n• Payment Gateway Webhook\n• TTL Expiry Reaper\n\n**Functional Requirements (FR):**\n• Multi-city cinema screens with seat tiers (`SILVER`, `GOLD`, `VIP`)\n• Temporary `10-minute` checkout hold per seat\n• Dynamic weekend/evening pricing strategy\n• All-or-nothing atomic multi-seat booking\n\n**Non-Functional Requirements (NFR):**\n• Blockbuster launch surge: `50,000+` buyers racing for `200` seats simultaneously\n• `< 100ms` lock check latency\n• Zero double-booked seats and zero lock deadlocks\n\n**2. API Design (Booking Contracts):**\n• `GET /v1/shows/{showId}/seats` -> returns live `AVAILABLE / LOCKED / BOOKED` seat statuses\n• `POST /v1/bookings/hold` (`{ showId, seatIds[], userId }`) -> `201 { bookingId, lockExpiresAt, priceCents }` (`409` if taken)\n• `POST /v1/bookings/{id}/confirm` (`{ paymentId }`) -> commits seats permanently `BOOKED`\n\n**3. Brute-Force vs Optimized Approach:**\n• **Brute Force:** Check availability via `SELECT` then charge card, or lock DB rows in unsorted click order (`[E2, E1]` vs `[E1, E2]`) -> causes double-bookings and circular DB deadlocks\n• **Optimized (`Sorted Seat Locks + Redis TTL Hold`):** Sort requested `seatIds` ascending first (eliminates deadlocks completely!)\n• **Atomic Distributed Hold:** Acquire temporary `10m` Redis `SET NX EX 600` locks across every seat (rolling back on partial failure)\n\n**Main Execution Flow:**\n1. Sort `seatIds` (`[E1, E2]`) and claim atomic Redis TTL holds\n2. Calculate tier pricing and persist `Booking(PENDING)` before checkout\n3. Payment webhook confirms hold has not expired and transitions `ShowSeat -> BOOKED` inside SQL transaction\n\n**4. Database Design:**\n• `show_seats(show_id, seat_id, tier, status, booking_id, version)` — PK `(show_id, seat_id)`\n• Redis ephemeral hold key: `seat_lock:{showId}:{seatId}` (`TTL 600s`)\n• `bookings(booking_id PK, show_id, user_id, total_cents, status, expires_at)`\n\n**5. Bottlenecks & Mitigations:**\n• **Abandoned Checkouts:** Redis `10m` TTL automatically frees uncompleted holds without heavy cron sweeps\n• **Seat Map Read Stampede:** Serve show availability from short-TTL Redis/CDN cache instead of hammering Postgres",
            whyItExists: "Concurrent buyers clicking overlapping seats (`[E1, E2]` vs `[E2, E1]`) cause circular lock deadlocks or sell the same theater seat twice under slow credit-card payment windows.",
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
            tradeoffs: "**Pessimistic DB Locks vs Optimistic `@Version` vs Redis TTL:**\n• Single-app `synchronized` breaks horizontal scaling\n• Distribute holds cleanly with Redis `SETNX` TTL or DB `SELECT ... FOR UPDATE SKIP LOCKED`.",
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
            quickAnswer: "Design a non-blocking asynchronous logging framework supporting hierarchical severity filtering, pluggable structured formatters, and multi-sink appenders decoupled from app worker threads via bounded ring buffers.",
            mentalModel: "An express drop-box feeding a basement sorting belt:\n• Application threads toss log envelopes onto the belt in nanoseconds while background workers inspect severity levels and write to console, rolling files, or Splunk.",
            whatItIs: "**1. Concrete Assumptions, Actors & Requirements:**\n\n**Actors:**\n• App Request Worker Threads (high-speed log producers)\n• Background Async Writer Daemon (batched sink consumer)\n• Ops / Log Reader Pipeline\n\n**Functional Requirements (FR):**\n• 5 severity levels (`DEBUG`, `INFO`, `WARN`, `ERROR`, `FATAL`)\n• Dynamic runtime log-level threshold updates\n• Multiple pluggable sinks (Console, Rolling `50MB` File, Kafka)\n• Structured NDJSON / Pattern log formatting\n\n**Non-Functional Requirements (NFR):**\n• Sustain `500,000+ log events/sec`\n• `< 1 microsecond` overhead on calling HTTP request threads\n• Graceful backpressure handling when log queue saturates\n\n**2. API Design (Logger Contract):**\n• `Logger logger = LogManager.getLogger(OrderService.class);`\n• `logger.info(\"Order {} placed\", orderId)` / `logger.error(\"Charge failed\", ex)` — uses lazy `{}` arguments avoiding string allocation when skipped\n\n**3. Brute-Force vs Optimized Approach:**\n• **Brute Force:** Acquire `synchronized(this)` and flush `FileWriter.write()` synchronously inside every API request thread (`ms` disk IOPS stalls!)\n• **Optimized (`Non-Blocking Async RingBuffer`):** Push immutable `LogMessage` into a bounded RingBuffer (`LMAX Disruptor`) or `ArrayBlockingQueue`\n• **Batched Flush:** Background daemon drains batches cleanly and writes sinks asynchronously\n\n**Main Execution Flow:**\n1. Check `level >= minLevel` immediately (return without allocating strings if disabled)\n2. Enqueue immutable `LogMessage(ts, level, thread, body)` into ring buffer in nanoseconds\n3. Background worker drains batch, formats JSON, writes sinks, and GZIP-rotates files past `50MB`\n\n**4. Storage & Log Schema Design:**\n• Rolling NDJSON disk files (`/var/log/app/app-2026-11-29.log.gz`, rotated past `50MB`)\n• Lightweight forwarder (FluentBit / Vector) tails rotated logs into OpenSearch / ClickHouse\n\n**5. Bottlenecks & Mitigations:**\n• **Error Storm Buffer Saturation:** Under full queue load, drop `DEBUG/INFO` events (`offer()`) instead of blocking request threads (`put()`)\n• **Shutdown Data Loss:** Register a JVM `ShutdownHook` to flush remaining buffered logs cleanly on deploy restarts",
            whyItExists: "Synchronous disk `fsync()` inside application request threads stalls p99 HTTP latency under traffic spikes and can crash production pods on rolling file exhaustion.",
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
            tradeoffs: "• **Drop Logs vs Block Threads on Queue Full**: Under massive error storms, dropping low-severity `INFO/DEBUG` events keeps production latency safe rather than stalling app request threads.",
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
            quickAnswer: "Design a high-concurrency in-memory key-value cache providing O(1) `get()` and `put()`, LRU capacity eviction via HashMap plus sentinel Doubly Linked List, lazy-plus-active TTL cleanup, and striped locking.",
            mentalModel: "Like stacking reference books on your desk:\n• Picking a book moves it straight to the top (`O(1)`)\n• Exceeding shelf limit cleanly pulls the untouched bottom book (`O(1)`).",
            whatItIs: "**1. Concrete Assumptions, Actors & Requirements:**\n\n**Actors:**\n• Concurrent Application Threads (`get` / `put` callers)\n• Background TTL Expiration Reaper\n\n**Functional Requirements (FR):**\n• Fixed capacity limit (`N` entries, e.g. `100,000`)\n• `get(key)` promotes accessed entry to Most Recently Used (MRU)\n• `put(key, value, ttlMs)` inserts or updates key, evicting Least Recently Used (LRU) tail when full\n• Optional per-key TTL expiration\n\n**Non-Functional Requirements (NFR):**\n• `200,000+ ops/sec` throughput under concurrent load\n• Strict **`O(1)`** time complexity for both `get` and `put`\n• Thread-safe multi-core access without coarse lock stalls\n\n**2. API Design (Generic Cache Contract):**\n• `V get(K key)` -> returns value (moving node to MRU head) or `null` if missing/expired\n• `void put(K key, V value, long ttlMs)` -> inserts/updates key at MRU head and evicts LRU tail if over capacity\n\n**3. Brute-Force vs Optimized Approach:**\n• **Brute Force:** Scan a `Map` to find oldest timestamp on eviction (`O(N)`), OR wrap Java `LinkedHashMap` inside ONE global `synchronized` lock\n• **Optimized (`HashMap + Sentinel DLL + Striped Locks`):** Combine `HashMap<K, CacheNode>` with dummy `head`/`tail` Doubly Linked List (`O(1)` pointer swaps with zero null checks!)\n• **Concurrency Scaling:** Partition capacity across `16–64` striped `ReentrantLock` segments (`hash(k) & mask`)\n\n**Main Execution Flow:**\n1. Compute shard index from `key.hashCode()` and lock only that `1/16th` slice\n2. On `get`: check `expiresAt` lazily -> evict if expired; otherwise unlink and place right after `head` (`O(1)`)\n3. On `put`: overwrite or insert at `head`; if `size > capacity`, remove `tail.prev` (`O(1)`)\n\n**4. Memory & Data Structure Layout:**\n• Per stripe: `HashMap<K, CacheNode>` + doubly-linked `CacheNode(key, value, expiresAt, prev, next)`\n• Background timer samples `20` random keys every `100ms` (Redis-style active TTL cleanup)\n\n**5. Bottlenecks & Mitigations:**\n• **Read Mutation Contention:** Since `get()` mutates LRU list order, hot keys contend on one shard lock\n• **Production Fix:** Java **Caffeine** solves this via async per-thread read ring buffers (`W-TinyLFU`)",
            whyItExists: "HashMap alone cannot track recency order cleanly, LinkedList alone scans in O(N), and wrapping `get()` inside one global `synchronized` lock serializes all multi-core read threads.",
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
            tradeoffs: "• **Read Mutation Bottleneck**: Unlike read-only hash lookups, LRU `get()` writes list pointers—requiring exclusive per-stripe locking or batched read buffers like **Caffeine W-TinyLFU**.",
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
            quickAnswer: "Design an event-driven live cricket scoring backend enforcing exact batting strike/over rotation rules, reversible Command/Event-Sourced umpire corrections, and decoupled async Observer fan-out to millions of live scoreboards.",
            mentalModel: "Every verified scorer tap creates an immutable ball event that drives match state updates locally while firing asynchronous pub-sub updates out to WebSocket fans, push notifications, and fantasy leaderboards.",
            whatItIs: "**1. Concrete Assumptions, Actors & Requirements:**\n\n**Actors:**\n• Official Ground Scorer (commits live deliveries)\n• Live Fan UI Subscribers (`10M+` viewers)\n• Commentary Feed & Fantasy Points Consumers\n\n**Functional Requirements (FR):**\n• T20 / ODI ball-by-ball score updates\n• Legal balls vs Extras (`wide`, `no-ball`, `bye`, `leg-bye`)\n• Automatic strike swap on odd runs and over rotation after 6 legal balls\n• Umpire third-replay `undo()` + DLS target overrides\n\n**Non-Functional Requirements (NFR):**\n• Scorer `recordBall()` completes in `< 5ms` cleanly regardless of fan volume\n• Real-time scorecard propagation to `10M+` concurrent viewers within `< 1s`\n\n**2. API Design (Scoring & Fan Contracts):**\n• `POST /v1/matches/{id}/balls` (`{ runs, extraType, wicketType? }`) -> commits delivery & publishes event\n• `POST /v1/matches/{id}/undo-last` -> reverts latest ball event cleanly\n• `WS /ws/matches/{id}/scorecard` -> streams live ball deltas to fans\n\n**3. Brute-Force vs Optimized Approach:**\n• **Brute Force:** Call WebSocket/notification loops synchronously inside `recordBall()` and mutate raw score ints in-place (breaking umpire `undo()`!)\n• **Optimized (`Immutable BallEvent Log + Async Observer Bus`):** Record each delivery as an immutable `BallEvent` (supports time-travel Undo!)\n• **Decoupled Fanout:** Broadcast score snapshots asynchronously through Kafka / Redis Pub-Sub\n\n**Main Execution Flow:**\n1. Scorer appends `BallEvent` -> updates current `Over` and `Inning` atomically\n2. Odd runs (`1, 3`) swap striker/non-striker; 6th legal ball (skipping wides/no-balls) completes over and swaps ends\n3. Emit `BallEvent` asynchronously to `ScoreObserver`s (`CommentaryService`, `ScorecardDisplay`, WebSocket edge)\n\n**4. Database Design:**\n• Append-only ledger: `ball_events(match_id, inning_no, seq_no PK, runs, extra_type, wicket_json)` (Postgres/Kafka)\n• Live Redis snapshot: `match:{id}:live_score` absorbs 99.9% of fan refreshes in `< 1ms`\n\n**5. Bottlenecks & Mitigations:**\n• **10M Fan Polling Stampede:** Offload fan reads onto Edge WebSocket clusters + `1s` CDN micro-cache instead of scorer DB",
            whyItExists: "Mixing cricket domain rules (wides, no-balls, strike swaps, rain DLS adjustments) with slow WebSocket fan-out loops inside `recordBall()` causes spaghetti bugs and stalls live scorers.",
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
            tradeoffs: "• **Sync Observer Stall**: Blocking scoring threads to push WebSockets/emails stalls live scorekeepers — isolate listeners cleanly onto async event dispatch queues.",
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
            quickAnswer: "Design a resilient ATM controller enforcing valid screen transitions through State Pattern classes, calculating bill denominations cleanly with Chain of Responsibility handlers, and guarding ledger debits against hardware jams.",
            mentalModel: "Like an arcade terminal locked tightly to sequential stages:\n• Only after card insertion -> valid PIN -> withdrawal selection can physical cash eject — eliminating invalid button actions completely via State Pattern.",
            whatItIs: "**1. Concrete Assumptions, Actors & Requirements:**\n\n**Actors:**\n• Cardholder\n• ATM Hardware Dispenser & Optical Tray Sensor\n• Core Bank Switch API\n\n**Functional Requirements (FR):**\n• Card insertion + 4-digit PIN authentication (`3 strikes -> retain card`)\n• Balance Check & Cash Withdrawal (`$100 / $50 / $20 / $10` notes)\n• Mechanical dispenser jam detection & full transaction rollback\n\n**Non-Functional Requirements (NFR):**\n• Strict financial accuracy (never debit customer if bills jam)\n• Illegal UI state transitions forbidden (cannot dispense without verified PIN)\n\n**2. API Design (Hardware Controller Contracts):**\n• `insertCard(Card card)` -> validates card expiry & moves `Idle -> HasCard`\n• `authenticatePin(int pin)` -> verifies with Bank Switch API (locks card on 3rd fail)\n• `withdrawCash(int amount)` -> checks balance + cassette bill solver, dispenses cash & finalizes debit\n\n**3. Brute-Force vs Optimized Approach:**\n• **Brute Force:** Scatter boolean flags (`hasCard && pinValid && !jammed`) across `if/else` blocks and debit user account BEFORE running physical motors!\n• **Optimized (`State FSM + Chain of Responsibility + 2-Phase Confirm`):** Enforce valid UI transitions cleanly via `ATMState` subclasses\n• **Safe Dispense:** Pre-solve exact bills across `$100 -> $50 -> $20 -> $10` chain BEFORE motor movement and finalize bank debit only on optical sensor ACK\n\n**Main Execution Flow:**\n1. `HasCardState.authenticatePin()` verifies PIN via Bank Switch\n2. Dry-run `CashDispenser` verifies cassettes actually hold bills summing to `amount`\n3. Bank places provisional hold -> physical bills dispense -> optical sensor `ACK` commits debit (or instant reversal on jam)\n\n**4. State & Audit Schema Design:**\n• Cassette state: `atm_inventory(atm_id, denom_cents, bill_count)`\n• Idempotent ledger: `atm_transactions(tx_uuid PK, card_hash, amount_cents, state, sensor_ack)`\n\n**5. Bottlenecks & Mitigations:**\n• **Greedy Denomination Trap (`$60` Without `$10` Bills):** Pure greedy takes `$50` and fails even when three `$20`s exist\n• **Bounded Backtracking Solver:** Pre-compute valid bill splits with DP/backtracking before actuating motors",
            whyItExists: "Boolean flags (`isCardInserted && isPinValid && !jammed`) create dangerous state leaks allowing double-withdrawals or illegal cash dispenses, while naive bill loops freeze when cassettes run out.",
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
            tradeoffs: "• **Greedy Denominations Pitfall**: Standard Chain of Responsibility fails rare tricky amounts if e.g. ATM lacks `$10` bills for `$60` while holding one `$50` and three `$20` bills (`3 x $20` works if `$50` backtracks) — always compute valid bill combinations upfront before physically dispensing!",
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
