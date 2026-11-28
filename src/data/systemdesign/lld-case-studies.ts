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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Design a multi-floor, multi-vehicle parking lot supporting dynamic spot assignment, automated ticket pricing, and concurrent multi-gate entry and exit without double-booking.",
            mentalModel: "Like an automated multi-story garage:\n• Cars enter independent gates concurrently, claim the nearest compatible open bay atomically, stamp an entry ticket, and pay duration-based fees on exit.",
            whatItIs: "**How to Attempt This LLD Problem Step-by-Step:**\n\n1. **Clarify Scope & Vehicles**: Confirm vehicle tiers (`MOTORCYCLE`, `CAR`, `TRUCK`), spot compatibility rules, multi-gate concurrency, and dynamic pricing models.\n2. **Design Core Domain Entities**: `ParkingLot` (Singleton/Coordinator), `ParkingFloor`, `ParkingSpot` (compact/large/bike), `Vehicle`, `EntryPanel`, `ExitPanel`, and `ParkingTicket`.\n3. **Apply Design Patterns Cleanly**: Use **Strategy Pattern** for `SpotAssignmentStrategy` (nearest-to-gate `PriorityQueue` vs floor-first) and `PricingStrategy` (hourly vs flat).\n4. **Prevent Multi-Gate Double Booking**: Maintain available spots per floor/type inside thread-safe `ConcurrentHashMap` / `PriorityBlockingQueue` buckets rather than locking the whole parking lot globally.",
            whyItExists: "Evaluates OOP class cohesion, Strategy/Factory usage, and partitioned lock concurrency cleanly under time constraints.",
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
            tradeoffs: "• **Global Lot Lock vs Per-Floor Locking**: Synchronizing `parkVehicle()` globally throttles concurrent entry lanes; sharding spot queues by gate distance or floor preserves high throughput.",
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Design a multi-elevator skyscraper scheduling and dispatch controller that serves hall calls and cabin requests efficiently without starving outer floors.",
            mentalModel: "Like a commuter subway train:\n• Finish every stop heading Northbound until the top requested stop passes, then cleanly reverse direction Southbound instead of zig-zagging randomly.",
            whatItIs: "**How to Attempt This LLD Problem Step-by-Step:**\n\n1. **Clarify Hardware & Dispatch Rules**: Multi-elevator fleet count, hall (`UP`/`DOWN`) vs internal destination buttons, weight limits, and emergency override mode.\n2. **Model State & Requests**: `ElevatorCar` (`currentFloor`, `Direction`, `ElevatorState`), `Request` (`source`, `target`, `direction`), `Door`, and `ElevatorController`.\n3. **Implement LOOK / SCAN Scheduling**: Keep ascending `TreeSet` stops while moving `UP` and descending `TreeSet` stops while moving `DOWN` so stops serve cleanly without starvation.\n4. **Pick Best Car via Cost Strategy**: Dispatch whichever car minimizes `distance + directionMismatchPenalty + crowdWeight`, switching seamlessly to `EmergencyState` via **State Pattern** on fire alarms.",
            whyItExists: "Tests real-time thread coordination, Finite State Machines, and ordered priority queue algorithms together.",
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Design an extensible N x N Tic-Tac-Toe game engine supporting variable board sizes, multiple symbol pieces, and O(1) instant win detection after every move.",
            mentalModel: "Think of sliding beads along one row counter, column counter, and diagonal counter per move:\n• Hitting `+N` or `-N` proves victory immediately in O(1) without rescanning board cells.",
            whatItIs: "**How to Attempt This LLD Problem Step-by-Step:**\n\n1. **Scope Extensions Early**: Ask about board size `N`, number of players (`2` vs `K`), win rule variants, and optional Undo support.\n2. **Separate Game Entities**: `Player`, `Piece` (`X`, `O`, extensible symbol), `Board` (encapsulates `Piece[][]` grid), and `GameController` (FIFO `Deque<Player>` turn queue).\n3. **Optimize Win Check to `O(1)`**: Replace naive `O(N)` line scans with running arrays `rowSums[N]`, `colSums[N]`, `diagSum`, and `antiDiagSum` (`+1` Player 1, `-1` Player 2).\n4. **Support K-Player Extensibility & Undo**: Generalize counts into `Map<Piece, Integer>[]` for `K > 2` players, and push moves onto a **Command Pattern** `Stack` for `undo()`.",
            whyItExists: "Quickly differentiates engineers defaulting to nested O(N) loops from engineers spotting O(1) invariant counters and clean OOP turn abstraction.",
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
            tradeoffs: "• **2-Player Integers vs K-Player Maps**: Simple `+1/-1` int counters run ultra-fast for 2 players; K-player generalization needs `O(N * K)` counter maps.",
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Design an extensible Snake and Ladder engine supporting configurable board dimensions, customizable snakes and ladders, custom dice rules, and sequential multiplayer turn management.",
            mentalModel: "Think of one unified `Jumper(start, end)` portal entity:\n• Jumping up (`start < end`) is a Ladder, sliding down (`start > end`) is a Snake — uniting both in one clean rule.",
            whatItIs: "**How to Attempt This LLD Problem Step-by-Step:**\n\n1. **Unify Snakes & Ladders via DRY Abstraction**: Replace duplicate Snake/Ladder classes with a single `Jumper(start, end)` object mapped onto `Cell` positions.\n2. **Model Core Game Objects**: `Board` (`cells`, `Map<Integer, Jumper>`), `Player` (`name`, `currentPos`), `Dice` interface (**Strategy Pattern**: standard 1-6 vs crooked/multi-dice), and `GameEngine`.\n3. **Prevent Infinite Graph Cycles on Init**: Validate jumper links via DFS visited cycle detection so a snake tail and ladder base never create infinite loops.\n4. **Manage Turns with FIFO Deque**: Poll front player, roll dice, apply boundary win rules, resolve chained jumpers, and re-enqueue (`addFirst` on Roll-6 bonus, `addLast` normally).",
            whyItExists: "Measures cleanly whether a candidate spots unifying abstractions (`Jumper`) vs copy-pasting nearly identical classes.",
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Design an expense-sharing backend like Splitwise supporting Equal, Exact, and Percentage group splits, accurate ledger balances, and greedy settlement simplification minimizing transactions.",
            mentalModel: "Net out every friend's positive (owed money) and negative (owes money) balance first, then pair the biggest debtor directly with the biggest creditor to clear balances in at most N - 1 payments.",
            whatItIs: "**How to Attempt This LLD Problem Step-by-Step:**\n\n1. **Clarify Money Math & Split Types**: Enforce integer cents or `BigDecimal` (handling remainder pennies on `$100 / 3` fairly) and confirm Equal, Exact, and Percentage splits.\n2. **Model Entities & Split Hierarchy**: `User`, `Group`, `Expense`, `Split` (`EqualSplit`, `ExactSplit`, `PercentSplit`), `BalanceSheet`, and `ExpenseManager`.\n3. **Use Strategy + Factory Patterns**: `SplitFactory` constructs concrete splits while `ExpenseValidationStrategy` verifies exact sums match total or percentages total `100%` before persisting.\n4. **Simplify Group Debt with Dual Heaps**: Compute net user balances, ignore `0` balances, load `MaxHeap<Creditor>` + `MaxHeap<Debtor>`, and settle `min(owed, owes)` greedily (`<= N - 1` transactions).",
            whyItExists: "Combines financial arithmetic precision, Factory/Strategy extensibility, and greedy heap graph optimization.",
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Design a concurrent movie ticket booking platform that handles seat selection, temporary TTL reservation locks during payment checkout, and zero double-booking across competing users.",
            mentalModel: "Placing a plastic `RESERVED` cone on seats for 10 minutes at the box office while a customer pays—cleaning seats automatically if payment cancels or times out.",
            whatItIs: "**How to Attempt This LLD Problem Step-by-Step:**\n\n1. **Structure Theater Entities**: `City -> Cinema -> Hall -> Show -> ShowSeat`, plus `User`, `Booking` (`CREATED`, `CONFIRMED`, `EXPIRED` via **State Pattern**), and `Payment`.\n2. **Implement Two-Phase Seat Locking**: Step 1 grabs temporary locks (`LOCKED` for `10m` TTL) while checking out; Step 2 promotes seats permanently to `BOOKED` on verified payment.\n3. **Eliminate Multi-Seat Deadlocks**: Always sort requested `seatIds` ascending before acquiring row/Redis locks so User A `[E1, E2]` and User B `[E2, E1]` never deadlock!\n4. **Apply Pricing Strategy & Background Reaper**: Plug **Strategy Pattern** for Gold/VIP/Weekend surge fees, and clear abandoned `LOCKED` holds cleanly on TTL expiry.",
            whyItExists: "Directly mirrors real-world transactional locking, TTL reservation cleanup, and race-condition avoidance.",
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
            tradeoffs: "• **Pessimistic DB Locks vs Optimistic `@Version` vs Redis TTL**: Single-app `synchronized` breaks horizontal scaling; distribute holds cleanly with Redis `SETNX` TTL or DB `SELECT ... FOR UPDATE SKIP LOCKED`.",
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Design an asynchronous, extensible logging framework supporting severity thresholds, dynamic message formatting, and multiple output sinks without blocking application worker threads.",
            mentalModel: "An express drop-box feeding a basement sorting belt:\n• Application threads toss log envelopes onto the belt in nanoseconds while background workers inspect severity levels and write to console, rolling files, or Splunk.",
            whatItIs: "**How to Attempt This LLD Problem Step-by-Step:**\n\n1. **Clarify Severity & Sinks**: Trace `DEBUG < INFO < WARN < ERROR < FATAL`, formatters (`JSON`/`PlainText`), multiple appenders (Console, File, Kafka), and async non-blocking SLA.\n2. **Core Classes & Singleton Factory**: `LogLevel` enum, immutable `LogMessage` (`timestamp`, `level`, `threadName`, `body`), `LogManager` (Singleton), `Logger`, `LogAppender`, and `LogFormatter`.\n3. **Apply Chain of Responsibility + Observer/Strategy**: Chain level processors (`ErrorLogger -> WarnLogger -> InfoLogger`) or filter levels dynamically, broadcasting accepted events to plugged-in `LogAppender` sinks.\n4. **Decouple Disk I/O via Queue / RingBuffer**: Enqueue messages via non-blocking `offer()` into a bounded queue / **LMAX Disruptor RingBuffer** drained by background daemon writer threads.",
            whyItExists: "Reveals how candidates separate high-throughput memory queues from slow filesystem syscalls and handle backpressure gracefully.",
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Design a thread-safe in-memory cache guaranteeing O(1) `get()` and `put()`, automatic Least Recently Used (LRU) capacity eviction, and configurable entry expiration (TTL).",
            mentalModel: "Like stacking reference books on your desk:\n• Picking a book moves it straight to the top (`O(1)`); exceeding shelf limit cleanly pulls the untouched bottom book (`O(1)`).",
            whatItIs: "**How to Attempt This LLD Problem Step-by-Step:**\n\n1. **Pair Two Data Structures for `O(1)`**: Use a `HashMap<K, Node<K, V>>` for instant key lookup paired with a custom **Doubly Linked List** supporting `O(1)` move-to-head and tail removal.\n2. **Eliminate Null Branches via Sentinels**: Initialize dummy `head` and `tail` boundary nodes so inserts and evictions never need empty-list null edge checks.\n3. **Support TTL + Safe Eviction Strategy**: Attach `expiresAt` on entries for lazy expiry on `get()` + background periodic cleanup (and abstract **EvictionStrategy** cleanly for LRU/LFU swapping).\n4. **Scale Concurrency via Striped Locks**: Because `get()` mutates pointer order, replace a single global lock with striped bucket locks (`ConcurrentHashMap` segments or `W-TinyLFU` read ring buffer like Java Caffeine).",
            whyItExists: "Benchmarks clean linked-pointer invariant maintenance alongside real concurrency lock contention tuning.",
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Design a real-time sports scoring engine tracking ball-by-ball match states, automatic batting strike/over rotation rules, and pushing live scorecard and commentary streams to millions of clients.",
            mentalModel: "Every verified scorer tap creates an immutable ball event that drives match state updates locally while firing asynchronous pub-sub updates out to WebSocket fans, push notifications, and fantasy leaderboards.",
            whatItIs: "**How to Attempt This LLD Problem Step-by-Step:**\n\n1. **Model Cricket Domain Graph**: `Match`, `Team`, `Player`, `Innings`, `Over`, `Ball` (`RunType`: normal/wide/no-ball, optional `Wicket`), and live `MatchStats`.\n2. **Apply Command + Strategy Patterns**: Wrap each incoming delivery inside a `RecordBallCommand` (enabling clean **umpire review undo!**), and use `TargetStrategy` for Normal vs **DLS rain-adjusted** rules.\n3. **Automate Crisp State Transitions**: Handle odd runs (`swap striker`), legal 6th ball (`end over + swap ends`), wides/no-balls (add extra run without burning legal over ball count), and fall-of-wicket batsman swaps.\n4. **Fan Out Cleanly via Observer / Pub-Sub**: Broadcast match snapshot updates to decoupled `Observer` listeners (WebSocket feed, commentary push, fantasy points calculator) on async workers.",
            whyItExists: "Tests complex domain rule encapsulation (`swap strike`, `extras`, `undo umpire override`) cleanly separated from live client fan-out.",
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Design a fault-tolerant ATM machine controller handling card/PIN verification, atomic account withdrawals, hardware bill dispensing in greedy denominations, and strict hardware failure rollbacks.",
            mentalModel: "Like an arcade terminal locked tightly to sequential stages:\n• Only after card insertion -> valid PIN -> withdrawal selection can physical cash eject — eliminating invalid button actions completely via State Pattern.",
            whatItIs: "**How to Attempt This LLD Problem Step-by-Step:**\n\n1. **Clarify Security & Hardware Failure Cases**: Verify card/PIN retries (`max 3 wrong tries -> capture card`), insufficient ATM physical cash tray vs bank balance, and dispensing jam rollback.\n2. **Model Clean FSM with State Pattern**: Build explicit `IdleState`, `HasCardState`, `SelectionState`, `CashWithdrawalState`, and `BalanceCheckState` eliminating giant flag booleans.\n3. **Dispense Cash via Chain of Responsibility**: Link `$100Dispenser -> $50Dispenser -> $20Dispenser -> $10Dispenser` cleanly, checking combined greedy cash feasibility BEFORE dispensing physical bills!\n4. **Protect Money with Two-Phase Ledger Commit**: Debit provisionally only when hardware dispense confirmation completes (or trigger instant compensating refund on mechanical sensor jam).",
            whyItExists: "Classic benchmark combining **State Pattern** UI transitions with **Chain of Responsibility** cash breakdown algorithms cleanly.",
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
