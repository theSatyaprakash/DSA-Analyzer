/* ============================================================
   DSA ANALYZER — app.js
   Extended from FocusSphere.
   - All original features preserved (tasks, timer, gamification,
     leaderboard, drag-drop, local storage, themes).
   - New "DSA Concepts" section added with 4 algorithms,
     code views, explanations, and interactive visualizations.
   ============================================================ */

const { useState, useEffect, useRef, useCallback } = React;

// ──────────────────────────────────────────────
//  STATIC DATA (unchanged from FocusSphere)
// ──────────────────────────────────────────────
const LEADERBOARD_DATA = {
    "2nd Year": [
        { id: 1, name: "Alice Smith", focusTime: 120 },
        { id: 2, name: "Bob Johnson", focusTime: 95 },
        { id: 5, name: "Eve Davis", focusTime: 80 },
        { id: 6, name: "Frank Miller", focusTime: 50 }
    ],
    "Pre Final Year": [
        { id: 3, name: "Charlie Brown", focusTime: 150 },
        { id: 4, name: "Diana Prince", focusTime: 140 },
        { id: 7, name: "Grace Lee", focusTime: 110 },
        { id: 8, name: "Hank Pym", focusTime: 90 }
    ]
};

const THEMES = ['light', 'dark', 'ocean'];
const TIMER_OPTIONS = [10, 15, 20, 25, 30];

// ──────────────────────────────────────────────
//  HELPER FUNCTIONS (unchanged)
// ──────────────────────────────────────────────
const calculatePriority = (deadline) => {
    if (!deadline) return "low";
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffHours = (deadlineDate - now) / (1000 * 60 * 60);
    if (diffHours < 0) return "high";
    if (diffHours <= 24) return "high";
    if (diffHours <= 72) return "medium";
    return "low";
};

const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleString();
};

const isOverdue = (dateString) => {
    if (!dateString) return false;
    return new Date(dateString) < new Date();
};

const getDayCategory = (dateString) => {
    if (!dateString) return "Upcoming";
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (date <= today) return "Today";
    if (date <= tomorrow) return "Tomorrow";
    return "Upcoming";
};

const getTodayString = () => {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

const defaultStats = {
    xp: 0,
    streak: 0,
    lastLoginDate: null,
    totalFocusTimeToday: 0,
    completedTasksToday: 0,
    dailyCompletions: [0, 0, 0, 0, 0, 0, 0]
};

// ──────────────────────────────────────────────
//  DSA CONCEPTS DATA
// ──────────────────────────────────────────────
const DSA_CONCEPTS = [
    {
        id: "bubble-sort",
        emoji: "🫧",
        label: "Bubble Sort",
        sub: "Sorting Algorithm",
        complexity: { time: "O(n²)", space: "O(1)" },
        explanation: `Bubble Sort is one of the simplest sorting algorithms. It repeatedly steps through the list, 
compares adjacent elements, and swaps them if they are in the wrong order. 
This process repeats until the list is fully sorted. With each pass, the largest unsorted element 
"bubbles up" to its correct position at the end of the list.`,
        analogy: `🫧 Imagine a fish tank. The heaviest fish (largest numbers) slowly sink to the bottom 
while the lightest (smallest) rise to the top — just like bubbles floating upward through water. 
Each "round" of bubbling settles one more fish in its correct place.`,
        steps: [
            "Start from the first element of the array.",
            "Compare the current element with the next one.",
            "If current > next, swap them.",
            "Move to the next pair and repeat until the end of the array.",
            "After each full pass, the largest unsorted element is in its final position.",
            "Repeat all passes until no swaps are needed — array is sorted!"
        ],
        code: `// Bubble Sort — JavaScript Implementation
function bubbleSort(arr) {
  const n = arr.length;

  // Outer loop: each pass places one more element correctly
  for (let i = 0; i < n - 1; i++) {
    let swapped = false; // Optimization: stop early if already sorted

    // Inner loop: compare adjacent pairs
    for (let j = 0; j < n - 1 - i; j++) {
      if (arr[j] > arr[j + 1]) {
        // Swap using destructuring
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }

    // If no swaps happened, array is already sorted
    if (!swapped) break;
  }
  return arr;
}

// Example usage
const nums = [64, 34, 25, 12, 22, 11, 90];
console.log(bubbleSort(nums));
// Output: [11, 12, 22, 25, 34, 64, 90]`
    },
    {
        id: "bfs",
        emoji: "🌊",
        label: "Breadth-First Search",
        sub: "Graph Traversal",
        complexity: { time: "O(V + E)", space: "O(V)" },
        explanation: `Breadth-First Search (BFS) is a graph traversal algorithm that explores all vertices 
at the current depth before moving to vertices at the next depth level. 
Starting from a source node, it visits all immediate neighbours first, 
then their neighbours, expanding outward layer by layer — like ripples on water.`,
        analogy: `🌊 Imagine dropping a pebble into a still pond. Ripples spread outward in perfect circles, 
reaching the closest bank first before touching farther shores. 
BFS works exactly like that — it visits all nodes at distance 1, then distance 2, then distance 3…`,
        steps: [
            "Start at the source node; add it to a queue and mark it visited.",
            "Dequeue the front node and process it.",
            "Add all unvisited neighbours of the current node to the queue and mark them visited.",
            "Repeat: dequeue the next node and process its unvisited neighbours.",
            "Continue until the queue is empty — all reachable nodes have been visited.",
            "Nodes are explored level by level (by distance from source)."
        ],
        code: `// BFS — JavaScript Implementation using an Adjacency List
function bfs(graph, startNode) {
  const visited = new Set();  // Track visited nodes
  const queue   = [startNode]; // Queue for BFS order
  const order   = [];          // Result: BFS traversal order

  visited.add(startNode);

  while (queue.length > 0) {
    // Dequeue front element (FIFO)
    const current = queue.shift();
    order.push(current);

    // Visit all unvisited neighbours
    for (const neighbour of graph[current]) {
      if (!visited.has(neighbour)) {
        visited.add(neighbour);
        queue.push(neighbour);
      }
    }
  }
  return order;
}

// Example graph (adjacency list)
const graph = {
  A: ['B', 'C'],
  B: ['A', 'D', 'E'],
  C: ['A', 'F'],
  D: ['B'],
  E: ['B', 'F'],
  F: ['C', 'E']
};

console.log(bfs(graph, 'A'));
// Output: ['A', 'B', 'C', 'D', 'E', 'F']`
    },
    {
        id: "mst",
        emoji: "🌲",
        label: "Minimum Spanning Tree",
        sub: "Kruskal's Algorithm",
        complexity: { time: "O(E log E)", space: "O(V + E)" },
        explanation: `A Minimum Spanning Tree (MST) of a weighted graph is a subset of edges that connects 
all vertices together with the minimum possible total edge weight and no cycles.
Kruskal's Algorithm builds the MST by greedily adding edges from smallest to largest weight, 
skipping any edge that would form a cycle (using Union-Find to detect cycles efficiently).`,
        analogy: `🌲 Imagine you need to connect 5 cities with roads using the least amount of asphalt. 
You list all possible roads sorted by length, then pave the shortest ones — 
but ONLY if they connect two currently disconnected groups of cities. 
Kruskal's Algorithm does exactly this — cheapest edges first, never creating a loop.`,
        steps: [
            "List all edges and sort them by weight (smallest first).",
            "Initialize each vertex as its own separate component (Union-Find).",
            "Pick the smallest edge: if it connects two different components, add it to the MST.",
            "If the edge connects nodes already in the same component — skip it (would form a cycle).",
            "Repeat until you have exactly V−1 edges in the MST (V = number of vertices).",
            "Result: the MST spans all vertices with minimum total weight."
        ],
        code: `// Kruskal's MST — JavaScript Implementation
class UnionFind {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank   = new Array(n).fill(0);
  }

  find(x) {
    // Path compression
    if (this.parent[x] !== x)
      this.parent[x] = this.find(this.parent[x]);
    return this.parent[x];
  }

  union(x, y) {
    const px = this.find(x), py = this.find(y);
    if (px === py) return false; // Already in same set → cycle!
    // Union by rank
    if (this.rank[px] < this.rank[py]) this.parent[px] = py;
    else if (this.rank[px] > this.rank[py]) this.parent[py] = px;
    else { this.parent[py] = px; this.rank[px]++; }
    return true;
  }
}

function kruskalMST(vertices, edges) {
  // Sort edges by weight ascending
  edges.sort((a, b) => a.weight - b.weight);
  const uf  = new UnionFind(vertices);
  const mst = [];

  for (const edge of edges) {
    if (uf.union(edge.u, edge.v)) {
      mst.push(edge); // Safe to add — no cycle
      if (mst.length === vertices - 1) break;
    }
  }
  return mst;
}

// Example: 4 vertices, 5 edges
const edges = [
  { u:0, v:1, weight:10 },
  { u:0, v:2, weight:6  },
  { u:0, v:3, weight:5  },
  { u:1, v:3, weight:15 },
  { u:2, v:3, weight:4  }
];

const mst = kruskalMST(4, edges);
console.log(mst);
// MST edges: 2-3 (4), 0-3 (5), 0-1 (10)`
    },
    {
        id: "dijkstra",
        emoji: "🗺️",
        label: "Dijkstra's Algorithm",
        sub: "Shortest Path",
        complexity: { time: "O((V + E) log V)", space: "O(V)" },
        explanation: `Dijkstra's Algorithm finds the shortest path between a source node and all other nodes 
in a weighted graph with non-negative edge weights. 
It works by always expanding the node with the currently known smallest distance, 
updating neighbours if a shorter path through the current node is found.
In the grid visualization below, you can draw walls and watch the algorithm find the shortest path around them.`,
        analogy: `🗺️ Imagine you're a GPS with a map of roads. You start at Home and want the fastest route to Work. 
At every junction, you check: "Can I reach any neighbour faster by going through where I am now?" 
If yes, update the estimate. Always explore the junction with the shortest known travel time next. 
This guarantees the shortest path when you finally reach your destination.`,
        steps: [
            "Set distance to source = 0, all other nodes = ∞.",
            "Add source to a min-priority queue.",
            "Dequeue the node with the smallest current distance.",
            "For each neighbour: if dist[current] + edge_weight < dist[neighbour], update dist[neighbour].",
            "Add updated neighbours back into the priority queue.",
            "Repeat until queue is empty or the destination is reached.",
            "Trace back the shortest path using a 'previous' pointer map."
        ],
        code: `// Dijkstra's Algorithm — JavaScript Implementation
function dijkstra(graph, source) {
  const dist = {};     // Shortest known distance to each node
  const prev = {};     // Previous node on shortest path
  const visited = new Set();

  // Initialize all distances to Infinity
  for (const node in graph) {
    dist[node] = Infinity;
    prev[node] = null;
  }
  dist[source] = 0;

  // Simple priority queue (min-heap via sorted array)
  const pq = [{ node: source, dist: 0 }];

  while (pq.length > 0) {
    // Sort to get min distance node (use a real heap for performance)
    pq.sort((a, b) => a.dist - b.dist);
    const { node: current } = pq.shift();

    if (visited.has(current)) continue;
    visited.add(current);

    // Relax edges
    for (const [neighbour, weight] of graph[current]) {
      const newDist = dist[current] + weight;
      if (newDist < dist[neighbour]) {
        dist[neighbour] = newDist;
        prev[neighbour] = current;
        pq.push({ node: neighbour, dist: newDist });
      }
    }
  }

  return { dist, prev };
}

// Example graph (adjacency list with weights)
const graph = {
  A: [['B', 4], ['C', 2]],
  B: [['D', 3], ['C', 1]],
  C: [['B', 1], ['D', 5]],
  D: []
};

const result = dijkstra(graph, 'A');
console.log(result.dist);
// { A:0, B:3, C:2, D:6 }`
    }
];

// ══════════════════════════════════════════════════════════════
//  ORIGINAL FOCUSSPHERE COMPONENTS  (unchanged logic)
// ══════════════════════════════════════════════════════════════

// 1. Toast Notification
const ToastNotification = ({ notifications }) => (
    <div className="toast-container">
        {notifications.map(notif => (
            <div key={notif.id} className="toast">
                <i className="fas fa-bell"></i>
                <div>{notif.message}</div>
            </div>
        ))}
    </div>
);

// 2. Pomodoro Timer
const Timer = ({ onSessionComplete }) => {
    const [focusDuration, setFocusDuration] = useState(30);
    const [timeLeft, setTimeLeft] = useState(30 * 60);
    const [isActive, setIsActive] = useState(false);
    const [isFocus, setIsFocus] = useState(true);

    useEffect(() => {
        let interval = null;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
        } else if (isActive && timeLeft === 0) {
            setIsActive(false);
            const sessionType = isFocus ? "Focus Session" : "Break";
            onSessionComplete(`${sessionType} completed! Great job.`);
            switchMode(!isFocus);
        }
        return () => clearInterval(interval);
    }, [isActive, timeLeft, isFocus, focusDuration, onSessionComplete]);

    const toggleTimer = () => setIsActive(!isActive);
    const resetTimer = () => { setIsActive(false); setTimeLeft(isFocus ? focusDuration * 60 : 5 * 60); };
    const switchMode = (focused) => { setIsFocus(focused); setIsActive(false); setTimeLeft(focused ? focusDuration * 60 : 5 * 60); };
    const handleDurationChange = (mins) => {
        setFocusDuration(mins);
        if (isFocus) { setIsActive(false); setTimeLeft(mins * 60); }
    };

    return (
        <div className="glass-panel timer-container">
            <h3>Pomodoro Timer</h3>
            <div className="tabs-header" style={{ marginBottom: "0.5rem", width: "100%", justifyContent: "center" }}>
                <button className={`tab-btn ${isFocus ? 'active' : ''}`} onClick={() => switchMode(true)}>Focus</button>
                <button className={`tab-btn ${!isFocus ? 'active' : ''}`} onClick={() => switchMode(false)}>Break</button>
            </div>
            {isFocus && (
                <div className="timer-options">
                    {TIMER_OPTIONS.map(mins => (
                        <button key={mins} className={`timer-option-btn ${focusDuration === mins ? 'active' : ''}`} onClick={() => handleDurationChange(mins)}>
                            {mins}m
                        </button>
                    ))}
                </div>
            )}
            <div className="timer-circle">
                <div className="timer-time">{formatTime(timeLeft)}</div>
                <div className="timer-label">{isFocus ? "Focus Session" : "Short Break"}</div>
            </div>
            <div className="timer-controls">
                <button className="btn-primary timer-btn" onClick={toggleTimer}>
                    <i className={`fas ${isActive ? 'fa-pause' : 'fa-play'}`}></i> {isActive ? 'Pause' : 'Start'}
                </button>
                <button className="btn-secondary timer-btn" onClick={resetTimer}>
                    <i className="fas fa-rotate-right"></i> Reset
                </button>
            </div>
        </div>
    );
};

// 3. Gamification / Insights Panel
const InsightsPanel = ({ stats }) => {
    const focusScore = Math.min(100, Math.round((stats.streak * 5) + (stats.completedTasksToday * 10) + (stats.xp / 50)));
    return (
        <div className="animate-fade">
            <div className="insights-grid">
                <div className="stat-card focus-score">
                    <i className="fas fa-bolt stat-icon"></i>
                    <span className="stat-value">{focusScore || 0}</span>
                    <span className="stat-label">Focus Score</span>
                </div>
                <div className="stat-card">
                    <i className="fas fa-fire stat-icon"></i>
                    <span className="stat-value">{stats.streak || 0} Days</span>
                    <span className="stat-label">Productivity Streak</span>
                </div>
                <div className="stat-card">
                    <i className="fas fa-clock stat-icon"></i>
                    <span className="stat-value">{stats.totalFocusTimeToday || 0}m</span>
                    <span className="stat-label">Focus Today</span>
                </div>
                <div className="stat-card">
                    <i className="fas fa-check-circle stat-icon"></i>
                    <span className="stat-value">{stats.completedTasksToday || 0}</span>
                    <span className="stat-label">Tasks Done Today</span>
                </div>
            </div>
            <div className="badges-container">
                <h4 style={{ width: "100%", marginBottom: "0.5rem" }}>Your Badges</h4>
                <div className={`badge ${stats.completedTasksToday > 0 ? 'earned' : ''}`}>🌱 First Step (1 Task)</div>
                <div className={`badge ${stats.completedTasksToday >= 5 ? 'earned' : ''}`}>🎯 High Achiever (5 Tasks)</div>
                <div className={`badge ${stats.streak >= 3 ? 'earned' : ''}`}>🔥 On Fire (3 Day Streak)</div>
                <div className={`badge ${stats.xp >= 100 ? 'earned' : ''}`}>⭐ Century Club (100 XP)</div>
            </div>
            <div className="chart-container" style={{ marginTop: "1.5rem" }}>
                <h4 style={{ marginBottom: "1rem" }}>Weekly Activity</h4>
                <div className="chart-bars">
                    {stats.dailyCompletions.map((count, i) => {
                        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                        const maxCount = Math.max(...stats.dailyCompletions, 5);
                        const heightPct = (count / maxCount) * 100;
                        const todayIndex = new Date().getDay();
                        const displayDayIndex = (todayIndex - 6 + i + 7) % 7;
                        return (
                            <div className="chart-bar-col" key={i}>
                                <div className="chart-bar-bg">
                                    <div className="chart-bar-fill" style={{ height: `${heightPct}%` }}></div>
                                </div>
                                <span className="chart-day" style={{ color: i === 6 ? 'var(--accent-primary)' : '' }}>
                                    {days[displayDayIndex]}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

// 4. Progress Indicator
const ProgressIndicator = ({ tasks }) => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    return (
        <div className="progress-container">
            <div className="progress-header">
                <span>Task Progress</span>
                <span>{completed} / {total} Completed ({percentage}%)</span>
            </div>
            <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ width: `${percentage}%` }}></div>
            </div>
        </div>
    );
};

// 5. Task Input
const TaskInput = ({ onAddTask }) => {
    const [title, setTitle] = useState('');
    const [deadline, setDeadline] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim()) return;
        onAddTask({ id: Date.now().toString(), title: title.trim(), deadline: deadline || null, completed: false, priority: calculatePriority(deadline) });
        setTitle(''); setDeadline('');
    };

    return (
        <form className="task-input-form" onSubmit={handleSubmit}>
            <div className="input-group">
                <input type="text" className="form-input" placeholder="What are you working on?" value={title} onChange={e => setTitle(e.target.value)} required />
            </div>
            <div className="input-group" style={{ flex: '0.4' }}>
                <input type="datetime-local" className="form-input" value={deadline} onChange={e => setDeadline(e.target.value)} />
            </div>
            <button type="submit" className="btn-primary"><i className="fas fa-plus"></i> Add</button>
        </form>
    );
};

// 6. Task Item
const TaskItem = ({ task, index, onToggle, onDelete, onDragStart, onDragEnter, onDragEnd }) => {
    const isTaskOverdue = !task.completed && isOverdue(task.deadline);
    return (
        <div
            className={`task-item ${task.completed ? 'completed' : ''}`}
            draggable
            onDragStart={e => onDragStart(e, index)}
            onDragEnter={e => onDragEnter(e, index)}
            onDragEnd={onDragEnd}
            onDragOver={e => e.preventDefault()}
        >
            <div className="drag-handle"><i className="fas fa-grip-vertical"></i></div>
            <div className="task-checkbox-container">
                <input type="checkbox" className="task-checkbox" checked={task.completed} onChange={() => onToggle(task.id)} />
            </div>
            <div className="task-content">
                <div className="task-title">{task.title}</div>
                <div className="task-meta">
                    <span className={`task-priority priority-${task.priority}`}>{task.priority} Priority</span>
                    {task.deadline && (
                        <span className={`task-deadline ${isTaskOverdue ? 'overdue' : ''}`}>
                            <i className="far fa-clock"></i> {formatDate(task.deadline)}{isTaskOverdue && ' (Overdue)'}
                        </span>
                    )}
                </div>
            </div>
            <div className="task-actions">
                <button className="btn-icon-danger" onClick={() => onDelete(task.id)} title="Delete Task">
                    <i className="fas fa-trash-alt"></i>
                </button>
            </div>
        </div>
    );
};

// 7. Leaderboard
const Leaderboard = () => {
    const [view, setView] = useState("groups");
    const [selectedGroup, setSelectedGroup] = useState(null);
    const medals = ["🥇", "🥈", "🥉"];

    const handleGroupClick = (groupName) => { setSelectedGroup(groupName); setView("students"); };

    if (view === "students" && selectedGroup) {
        const students = [...LEADERBOARD_DATA[selectedGroup]].sort((a, b) => b.focusTime - a.focusTime);
        return (
            <div className="leaderboard-content animate-fade">
                <button className="back-btn" onClick={() => setView("groups")}>
                    <i className="fas fa-arrow-left"></i> Back to Classes
                </button>
                <h3 style={{ marginBottom: "1.5rem" }}>Top Students — {selectedGroup}</h3>
                <table className="students-table">
                    <thead><tr><th width="80">Rank</th><th>Student Name</th><th style={{ textAlign: "right" }}>Focus Time</th></tr></thead>
                    <tbody>
                        {students.map((student, index) => (
                            <tr key={student.id} className={index === 0 ? 'top-performer' : ''}>
                                <td><span className="rank-text">{index < 3 ? medals[index] : `#${index + 1}`}</span></td>
                                <td style={{ fontWeight: index === 0 ? 700 : 500 }}>
                                    {student.name} {index === 0 && <span style={{ fontSize: '0.8em', color: 'var(--warning)', marginLeft: '0.5rem' }}><i className="fas fa-crown"></i> MVP</span>}
                                </td>
                                <td style={{ textAlign: "right", color: "var(--accent-primary)", fontWeight: 700 }}>{student.focusTime} mins</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    }

    return (
        <div className="leaderboard-content">
            <div className="leaderboard-groups">
                {Object.keys(LEADERBOARD_DATA).map(group => (
                    <div className="group-card" key={group}>
                        <div className="group-info">
                            <h3>{group}</h3>
                            <p>View top focus times for {group}</p>
                        </div>
                        <button className="btn-primary" onClick={() => handleGroupClick(group)}>View Leaderboard</button>
                    </div>
                ))}
            </div>
        </div>
    );
};

// ══════════════════════════════════════════════════════════════
//  NEW: DSA VISUALIZATION COMPONENTS
// ══════════════════════════════════════════════════════════════

// ── Bubble Sort Visualizer ──────────────────────────────────
const BubbleSortViz = () => {
    const randomArr = () => Array.from({ length: 14 }, () => Math.floor(Math.random() * 90) + 10);
    const [arr, setArr] = useState(randomArr());
    const [colors, setColors] = useState([]);
    const [running, setRunning] = useState(false);
    const [status, setStatus] = useState("Press Run to start");
    const stopRef = useRef(false);

    const sleep = (ms) => new Promise(r => setTimeout(r, ms));

    const run = async () => {
        stopRef.current = false;
        setRunning(true);
        const a = [...arr];
        const n = a.length;
        const c = new Array(n).fill('bar-default');

        for (let i = 0; i < n - 1; i++) {
            for (let j = 0; j < n - 1 - i; j++) {
                if (stopRef.current) { setRunning(false); return; }
                // Highlight comparing pair
                c[j] = 'bar-compare'; c[j + 1] = 'bar-compare';
                setColors([...c]); setArr([...a]);
                setStatus(`Comparing index ${j} (${a[j]}) and ${j + 1} (${a[j + 1]})`);
                await sleep(250);

                if (a[j] > a[j + 1]) {
                    c[j] = 'bar-swap'; c[j + 1] = 'bar-swap';
                    setColors([...c]);
                    await sleep(150);
                    [a[j], a[j + 1]] = [a[j + 1], a[j]];
                    setArr([...a]);
                    await sleep(150);
                }
                c[j] = 'bar-default'; c[j + 1] = 'bar-default';
            }
            c[n - 1 - i] = 'bar-sorted';
            setColors([...c]);
        }
        c[0] = 'bar-sorted';
        setColors([...c]);
        setStatus("✅ Sorted!");
        setRunning(false);
    };

    const reset = () => {
        stopRef.current = true;
        setRunning(false);
        const a = randomArr();
        setArr(a);
        setColors(new Array(a.length).fill('bar-default'));
        setStatus("Press Run to start");
    };

    const maxVal = Math.max(...arr);

    return (
        <div>
            <div className="viz-controls">
                <button className="viz-btn run" onClick={run} disabled={running}>
                    <i className="fas fa-play"></i> Run
                </button>
                <button className="viz-btn" onClick={reset} disabled={running}>
                    <i className="fas fa-shuffle"></i> Shuffle
                </button>
                <span className="viz-status">{status}</span>
            </div>
            <div className="viz-bubble-container">
                {arr.map((val, i) => (
                    <div
                        key={i}
                        className={`viz-bar ${colors[i] || 'bar-default'}`}
                        style={{ height: `${(val / maxVal) * 170}px` }}
                    >
                        <span className="viz-bar-label">{val}</span>
                    </div>
                ))}
            </div>
            <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                🟡 Comparing &nbsp;&nbsp; 🔴 Swapping &nbsp;&nbsp; 🟢 Sorted &nbsp;&nbsp; 🟣 Unsorted
            </p>
        </div>
    );
};

// ── BFS Graph Visualizer ────────────────────────────────────
const BFS_GRAPH = {
    nodes: [
        { id: 'A', x: 200, y: 60 },
        { id: 'B', x: 80, y: 160 },
        { id: 'C', x: 320, y: 160 },
        { id: 'D', x: 40, y: 260 },
        { id: 'E', x: 160, y: 260 },
        { id: 'F', x: 280, y: 260 },
        { id: 'G', x: 400, y: 260 },
    ],
    edges: [
        ['A', 'B'], ['A', 'C'],
        ['B', 'D'], ['B', 'E'],
        ['C', 'F'], ['C', 'G'],
        ['E', 'F'],
    ]
};

const BFSViz = () => {
    const [visited, setVisited] = useState(new Set());
    const [current, setCurrent] = useState(null);
    const [running, setRunning] = useState(false);
    const [status, setStatus] = useState("Press Run — BFS from node A");
    const [ripples, setRipples] = useState([]);
    const stopRef = useRef(false);
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));

    const adjList = {};
    BFS_GRAPH.nodes.forEach(n => { adjList[n.id] = []; });
    BFS_GRAPH.edges.forEach(([u, v]) => { adjList[u].push(v); adjList[v].push(u); });

    const run = async () => {
        stopRef.current = false;
        setRunning(true);
        setVisited(new Set());
        setCurrent(null);
        setRipples([]);

        const queue = ['A'];
        const visited = new Set(['A']);
        setVisited(new Set(visited));

        while (queue.length > 0 && !stopRef.current) {
            const node = queue.shift();
            setCurrent(node);
            setStatus(`Processing node: ${node}`);
            // Ripple effect
            setRipples(r => [...r, { id: Date.now(), nodeId: node }]);
            await sleep(700);

            for (const nb of adjList[node]) {
                if (!visited.has(nb)) {
                    visited.add(nb);
                    queue.push(nb);
                    setVisited(new Set(visited));
                    await sleep(200);
                }
            }
        }

        if (!stopRef.current) {
            setCurrent(null);
            setStatus(`✅ BFS complete! Order: ${[...visited].join(' → ')}`);
        }
        setRunning(false);
    };

    const reset = () => {
        stopRef.current = true;
        setRunning(false);
        setVisited(new Set());
        setCurrent(null);
        setRipples([]);
        setStatus("Press Run — BFS from node A");
    };

    const nodeMap = {};
    BFS_GRAPH.nodes.forEach(n => { nodeMap[n.id] = n; });

    return (
        <div>
            <div className="viz-controls">
                <button className="viz-btn run" onClick={run} disabled={running}><i className="fas fa-play"></i> Run BFS</button>
                <button className="viz-btn" onClick={reset} disabled={running}><i className="fas fa-rotate-right"></i> Reset</button>
                <span className="viz-status">{status}</span>
            </div>
            <svg className="viz-graph-svg" viewBox="0 0 440 310">
                {/* Edges */}
                {BFS_GRAPH.edges.map(([u, v], i) => (
                    <line
                        key={i}
                        className="graph-edge"
                        x1={nodeMap[u].x} y1={nodeMap[u].y}
                        x2={nodeMap[v].x} y2={nodeMap[v].y}
                    />
                ))}
                {/* Ripple animations */}
                {ripples.slice(-4).map(rip => {
                    const n = nodeMap[rip.nodeId];
                    return (
                        <circle
                            key={rip.id}
                            className="bfs-ripple"
                            cx={n.x} cy={n.y} r={18}
                        />
                    );
                })}
                {/* Nodes */}
                {BFS_GRAPH.nodes.map(node => (
                    <g
                        key={node.id}
                        className={`graph-node ${current === node.id ? 'current' : visited.has(node.id) ? 'visited' : ''}`}
                    >
                        <circle cx={node.x} cy={node.y} r={22} />
                        <text x={node.x} y={node.y}>{node.id}</text>
                    </g>
                ))}
            </svg>
            <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                🟡 Current &nbsp;&nbsp; 🟢 Visited &nbsp;&nbsp; ○ Unvisited
            </p>
        </div>
    );
};

// ── MST (Kruskal's) Visualizer ──────────────────────────────
const MST_NODES = [
    { id: 0, x: 200, y: 50 },
    { id: 1, x: 80, y: 160 },
    { id: 2, x: 340, y: 160 },
    { id: 3, x: 130, y: 280 },
    { id: 4, x: 290, y: 280 },
];
const MST_EDGES = [
    { u: 0, v: 1, w: 4 },
    { u: 0, v: 2, w: 3 },
    { u: 1, v: 2, w: 8 },
    { u: 1, v: 3, w: 5 },
    { u: 2, v: 4, w: 6 },
    { u: 3, v: 4, w: 2 },
    { u: 0, v: 3, w: 9 },
    { u: 1, v: 4, w: 7 },
];

const MSTViz = () => {
    const [edgeState, setEdgeState] = useState({});
    const [running, setRunning] = useState(false);
    const [status, setStatus] = useState("Press Run — Kruskal's MST");
    const [totalWeight, setTotalWeight] = useState(null);
    const stopRef = useRef(false);
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));

    // Union-Find
    const makeUF = (n) => {
        const p = Array.from({ length: n }, (_, i) => i);
        const find = (x) => { if (p[x] !== x) p[x] = find(p[x]); return p[x]; };
        const union = (x, y) => { const px = find(x), py = find(y); if (px === py) return false; p[px] = py; return true; };
        return { find, union };
    };

    const run = async () => {
        stopRef.current = false;
        setRunning(true);
        setTotalWeight(null);
        const state = {};
        MST_EDGES.forEach((_, i) => { state[i] = 'default'; });
        setEdgeState({ ...state });

        const sorted = [...MST_EDGES].map((e, i) => ({ ...e, idx: i })).sort((a, b) => a.w - b.w);
        const uf = makeUF(5);
        let tw = 0;

        for (const edge of sorted) {
            if (stopRef.current) { setRunning(false); return; }
            setStatus(`Checking edge ${edge.u}—${edge.v} (weight ${edge.w})`);
            await sleep(700);

            if (uf.union(edge.u, edge.v)) {
                state[edge.idx] = 'selected';
                tw += edge.w;
                setStatus(`✅ Added edge ${edge.u}—${edge.v} (w=${edge.w}). MST weight so far: ${tw}`);
            } else {
                state[edge.idx] = 'rejected';
                setStatus(`❌ Skipped edge ${edge.u}—${edge.v} — would form a cycle`);
            }
            setEdgeState({ ...state });
            await sleep(500);
        }

        setTotalWeight(tw);
        setStatus(`✅ MST complete! Total weight = ${tw}`);
        setRunning(false);
    };

    const reset = () => {
        stopRef.current = true;
        setRunning(false);
        setEdgeState({});
        setTotalWeight(null);
        setStatus("Press Run — Kruskal's MST");
    };

    const nodeMap = {};
    MST_NODES.forEach(n => { nodeMap[n.id] = n; });

    return (
        <div>
            <div className="viz-controls">
                <button className="viz-btn run" onClick={run} disabled={running}><i className="fas fa-play"></i> Run Kruskal's</button>
                <button className="viz-btn" onClick={reset} disabled={running}><i className="fas fa-rotate-right"></i> Reset</button>
                <span className="viz-status">{status}</span>
            </div>
            <svg className="viz-graph-svg" viewBox="0 0 420 320" style={{ height: 300 }}>
                {MST_EDGES.map((edge, i) => {
                    const a = nodeMap[edge.u], b = nodeMap[edge.v];
                    const s = edgeState[i] || 'default';
                    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
                    return (
                        <g key={i}>
                            <line
                                className={`mst-edge ${s}`}
                                x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                            />
                            <text className="mst-weight" x={mx} y={my - 8}>{edge.w}</text>
                        </g>
                    );
                })}
                {MST_NODES.map(node => (
                    <g key={node.id} className="graph-node visited">
                        <circle cx={node.x} cy={node.y} r={22} />
                        <text x={node.x} y={node.y}>{node.id}</text>
                    </g>
                ))}
            </svg>
            <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                🟢 MST edge &nbsp;&nbsp; 🔲 Rejected (cycle) &nbsp;&nbsp; — Default
                {totalWeight !== null && <span style={{ color: 'var(--success)', fontWeight: 700 }}> &nbsp; | Total MST weight: {totalWeight}</span>}
            </p>
        </div>
    );
};

// ── Dijkstra Grid Visualizer ────────────────────────────────
const ROWS = 15, COLS = 25;
const START_R = 7, START_C = 3, END_R = 7, END_C = 21;

const DijkstraViz = () => {
    const makeGrid = () =>
        Array.from({ length: ROWS }, (_, r) =>
            Array.from({ length: COLS }, (_, c) => ({
                r, c,
                isWall: false,
                isStart: r === START_R && c === START_C,
                isEnd: r === END_R && c === END_C,
                state: (r === START_R && c === START_C) ? 'start' : (r === END_R && c === END_C) ? 'end' : 'empty'
            }))
        );

    const [grid, setGrid] = useState(makeGrid);
    const [running, setRunning] = useState(false);
    const [status, setStatus] = useState("Draw walls (click/drag), then press Run");
    const [drawing, setDrawing] = useState(false);
    const stopRef = useRef(false);
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));

    const toggleWall = (r, c) => {
        if (running) return;
        if ((r === START_R && c === START_C) || (r === END_R && c === END_C)) return;
        setGrid(g => {
            const ng = g.map(row => row.map(cell => ({ ...cell })));
            ng[r][c].isWall = !ng[r][c].isWall;
            ng[r][c].state = ng[r][c].isWall ? 'wall' : 'empty';
            return ng;
        });
    };

    const getNeighbours = (r, c, g) => {
        const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        return dirs
            .map(([dr, dc]) => [r + dr, c + dc])
            .filter(([nr, nc]) => nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !g[nr][nc].isWall);
    };

    const run = async () => {
        stopRef.current = false;
        setRunning(true);

        // Reset visited/path states
        setGrid(g => g.map(row => row.map(cell => ({
            ...cell,
            state: cell.isWall ? 'wall' : cell.isStart ? 'start' : cell.isEnd ? 'end' : 'empty'
        }))));

        await sleep(50);

        const g = grid.map(row => row.map(cell => ({ ...cell })));
        const dist = Array.from({ length: ROWS }, () => new Array(COLS).fill(Infinity));
        const prev = Array.from({ length: ROWS }, () => new Array(COLS).fill(null));
        dist[START_R][START_C] = 0;

        // Priority queue as sorted array: [dist, r, c]
        const pq = [[0, START_R, START_C]];
        const visited = new Set();

        while (pq.length > 0 && !stopRef.current) {
            pq.sort((a, b) => a[0] - b[0]);
            const [d, r, c] = pq.shift();
            const key = `${r},${c}`;
            if (visited.has(key)) continue;
            visited.add(key);

            if (r === END_R && c === END_C) {
                // Trace path
                let cr = END_R, cc = END_C;
                const path = [];
                while (prev[cr][cc]) {
                    [cr, cc] = prev[cr][cc];
                    if (cr === START_R && cc === START_C) break;
                    path.push([cr, cc]);
                }
                for (const [pr, pc] of path) {
                    if (stopRef.current) break;
                    setGrid(g => {
                        const ng = g.map(row => row.map(cell => ({ ...cell })));
                        ng[pr][pc].state = 'path';
                        return ng;
                    });
                    await sleep(40);
                }
                setStatus(`✅ Shortest path found! Length: ${path.length + 1} steps`);
                setRunning(false);
                return;
            }

            if (!(r === START_R && c === START_C)) {
                setGrid(prev_g => {
                    const ng = prev_g.map(row => row.map(cell => ({ ...cell })));
                    ng[r][c].state = 'visited';
                    return ng;
                });
                await sleep(18);
            }

            for (const [nr, nc] of getNeighbours(r, c, g)) {
                const nkey = `${nr},${nc}`;
                if (visited.has(nkey)) continue;
                const newDist = dist[r][c] + 1;
                if (newDist < dist[nr][nc]) {
                    dist[nr][nc] = newDist;
                    prev[nr][nc] = [r, c];
                    pq.push([newDist, nr, nc]);
                    if (!(nr === END_R && nc === END_C)) {
                        setGrid(prev_g => {
                            const ng = prev_g.map(row => row.map(cell => ({ ...cell })));
                            ng[nr][nc].state = 'frontier';
                            return ng;
                        });
                    }
                }
            }
        }

        if (!stopRef.current) setStatus("⚠️ No path found — destination blocked by walls!");
        setRunning(false);
    };

    const reset = () => {
        stopRef.current = true;
        setRunning(false);
        setGrid(makeGrid());
        setStatus("Draw walls (click/drag), then press Run");
    };

    return (
        <div className="viz-grid-container">
            <div className="viz-controls" style={{ justifyContent: 'center' }}>
                <button className="viz-btn run" onClick={run} disabled={running}><i className="fas fa-play"></i> Find Path</button>
                <button className="viz-btn" onClick={reset} disabled={running}><i className="fas fa-rotate-right"></i> Clear</button>
                <span className="viz-status">{status}</span>
            </div>
            <div
                className="viz-grid"
                style={{ gridTemplateColumns: `repeat(${COLS}, 26px)` }}
                onMouseLeave={() => setDrawing(false)}
            >
                {grid.map((row, r) =>
                    row.map((cell, c) => (
                        <div
                            key={`${r}-${c}`}
                            className={`grid-cell ${cell.state}`}
                            onMouseDown={() => { if (!running) { setDrawing(true); toggleWall(r, c); } }}
                            onMouseEnter={() => { if (drawing && !running) toggleWall(r, c); }}
                            onMouseUp={() => setDrawing(false)}
                        />
                    ))
                )}
            </div>
            <div className="grid-legend">
                <div className="legend-item"><div className="legend-dot" style={{ background:'var(--dsa-node-visited)' }}></div> Start</div>
                <div className="legend-item"><div className="legend-dot" style={{ background:'var(--dsa-bar-swap)' }}></div> End</div>
                <div className="legend-item"><div className="legend-dot" style={{ background:'var(--dsa-wall-color)' }}></div> Wall</div>
                <div className="legend-item"><div className="legend-dot" style={{ background:'var(--dsa-visited-color)' }}></div> Visited</div>
                <div className="legend-item"><div className="legend-dot" style={{ background:'var(--dsa-frontier-color)' }}></div> Frontier</div>
                <div className="legend-item"><div className="legend-dot" style={{ background:'var(--dsa-path-color)' }}></div> Path</div>
            </div>
        </div>
    );
};

// Render helper for code with syntax highlighting via spans
const CodeBlock = ({ code }) => {
    // Simple keyword highlighter — no library needed
    const highlighted = code
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/(\/\/[^\n]*)/g, '<span class="cmt">$1</span>')
        .replace(/\b(const|let|var|function|return|new|for|while|if|else|of|in|break|class|this)\b/g, '<span class="kw">$1</span>')
        .replace(/\b(\d+)\b/g, '<span class="num">$1</span>')
        .replace(/'([^']*)'/g, "<span class='str'>'$1'</span>")
        .replace(/"([^"]*)"/g, '<span class="str">"$1"</span>')
        .replace(/\b(bubbleSort|bfs|dijkstra|kruskalMST|find|union|sort|push|shift|filter|map|forEach|log|has|add|join)\b/g, '<span class="fn">$1</span>');

    return (
        <div className="dsa-code-block" dangerouslySetInnerHTML={{ __html: highlighted }} />
    );
};

// ── DSA Concept Detail Panel ────────────────────────────────
const DSADetail = ({ concept }) => {
    const [tab, setTab] = useState('explain');

    // Reset tab when concept changes
    useEffect(() => { setTab('explain'); }, [concept.id]);

    const VizComponent = {
        'bubble-sort': BubbleSortViz,
        'bfs':         BFSViz,
        'mst':         MSTViz,
        'dijkstra':    DijkstraViz,
    }[concept.id];

    return (
        <div className="dsa-detail glass-panel animate-fade" key={concept.id}>
            {/* Header */}
            <div className="dsa-detail-header">
                <div className="dsa-detail-emoji">{concept.emoji}</div>
                <div>
                    <div className="dsa-detail-title">{concept.label}</div>
                    <div className="dsa-detail-subtitle">{concept.sub}</div>
                </div>
            </div>

            {/* Complexity chips */}
            <div className="dsa-complexity-row">
                <span className="dsa-complexity-chip chip-time">⏱ Time: {concept.complexity.time}</span>
                <span className="dsa-complexity-chip chip-space">💾 Space: {concept.complexity.space}</span>
            </div>

            {/* Inner tabs */}
            <div className="tabs-header" style={{ marginBottom:'1rem' }}>
                {[['explain','📘 Explanation'],['code','💻 Code'],['example','🔍 Example'],['viz','🎥 Visualization']].map(([key, label]) => (
                    <button key={key} className={`tab-btn ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>
                        {label}
                    </button>
                ))}
            </div>

            {/* Tab content */}
            {tab === 'explain' && (
                <div className="dsa-section-card animate-fade">
                    <div className="dsa-section-title"><i className="fas fa-book-open"></i> How it works</div>
                    <p className="dsa-explanation-text">{concept.explanation}</p>
                    <div className="dsa-analogy-box">
                        <strong>Real-World Analogy: </strong>{concept.analogy}
                    </div>
                </div>
            )}

            {tab === 'code' && (
                <div className="dsa-section-card animate-fade">
                    <div className="dsa-section-title"><i className="fas fa-code"></i> JavaScript Implementation</div>
                    <CodeBlock code={concept.code} />
                </div>
            )}

            {tab === 'example' && (
                <div className="dsa-section-card animate-fade">
                    <div className="dsa-section-title"><i className="fas fa-list-ol"></i> Step-by-Step Walkthrough</div>
                    <div className="dsa-steps-list">
                        {concept.steps.map((step, i) => (
                            <div className="dsa-step" key={i}>
                                <div className="dsa-step-num">{i + 1}</div>
                                <div className="dsa-step-text">{step}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'viz' && (
                <div className="dsa-section-card animate-fade">
                    <div className="dsa-section-title"><i className="fas fa-clapperboard"></i> Interactive Visualization</div>
                    {VizComponent && <VizComponent />}
                </div>
            )}
        </div>
    );
};

// ── DSA Concepts Section (full page) ───────────────────────
const DSAConcepts = () => {
    const [selected, setSelected] = useState(null);

    return (
        <div className="dsa-layout">
            {/* Sidebar: concept list */}
            <div className="dsa-sidebar">
                <div className="dsa-sidebar-title">Choose a Concept</div>
                {DSA_CONCEPTS.map(concept => (
                    <div
                        key={concept.id}
                        className={`dsa-concept-card ${selected?.id === concept.id ? 'active' : ''}`}
                        onClick={() => setSelected(concept)}
                    >
                        <div className="dsa-card-icon">{concept.emoji}</div>
                        <div>
                            <div className="dsa-card-label">{concept.label}</div>
                            <div className="dsa-card-sub">{concept.sub}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Main detail panel */}
            {selected ? (
                <DSADetail concept={selected} />
            ) : (
                <div className="glass-panel">
                    <div className="dsa-placeholder">
                        <div className="dsa-placeholder-icon">🧠</div>
                        <div className="dsa-placeholder-title">Select a concept to explore</div>
                        <p style={{ color:'var(--text-secondary)', maxWidth:360 }}>
                            Choose any algorithm from the left panel to view its explanation, JavaScript code, 
                            step-by-step example, and interactive visualization.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

// ══════════════════════════════════════════════════════════════
//  MAIN APP COMPONENT
// ══════════════════════════════════════════════════════════════
const App = () => {
    // ── State ──
    const [tasks, setTasks]           = useState([]);
    const [themeIndex, setThemeIndex] = useState(0);
    const [activeTab, setActiveTab]   = useState('tasks');  // tasks | insights | leaderboard
    const [mainView, setMainView]     = useState('focus');  // focus | dsa
    const draggedTaskIndex            = useRef(null);
    const [notifications, setNotifications] = useState([]);
    const [stats, setStats]           = useState(defaultStats);

    // ── Effects: Load from localStorage ──
    useEffect(() => {
        const savedTasks = localStorage.getItem('focusSphereTasks');
        if (savedTasks) {
            try { setTasks(JSON.parse(savedTasks).map(t => ({ ...t, priority: calculatePriority(t.deadline) }))); } catch (e) {}
        }

        const savedTheme = localStorage.getItem('focusSphereTheme');
        if (savedTheme && THEMES.includes(savedTheme)) {
            setThemeIndex(THEMES.indexOf(savedTheme));
            document.documentElement.setAttribute('data-theme', savedTheme);
        }

        const savedStats = localStorage.getItem('focusSphereStats');
        let currentStats = { ...defaultStats };
        if (savedStats) { try { currentStats = JSON.parse(savedStats); } catch (e) {} }

        const todayStr = getTodayString();
        if (currentStats.lastLoginDate !== todayStr) {
            if (currentStats.lastLoginDate) {
                const last = new Date(currentStats.lastLoginDate);
                const today = new Date(todayStr);
                const diffDays = Math.floor((today - last) / (1000 * 60 * 60 * 24));
                if (diffDays === 1) currentStats.streak += 1;
                else if (diffDays > 1) currentStats.streak = 1;
            } else {
                currentStats.streak = 1;
            }
            currentStats.totalFocusTimeToday = 0;
            currentStats.completedTasksToday = 0;
            currentStats.lastLoginDate = todayStr;
        }
        setStats(currentStats);
    }, []);

    useEffect(() => { localStorage.setItem('focusSphereTasks', JSON.stringify(tasks)); }, [tasks]);
    useEffect(() => {
        if (stats.lastLoginDate) localStorage.setItem('focusSphereStats', JSON.stringify(stats));
    }, [stats]);

    // ── Handlers ──
    const toggleTheme = () => {
        const nextIndex = (themeIndex + 1) % THEMES.length;
        setThemeIndex(nextIndex);
        const newTheme = THEMES[nextIndex];
        localStorage.setItem('focusSphereTheme', newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
    };

    const addNotification = (message) => {
        const id = Date.now();
        setNotifications(prev => [...prev, { id, message }]);
        setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 5000);
    };

    const handleAddTask = (newTask) => setTasks([newTask, ...tasks]);

    const handleToggleTask = (id) => {
        setTasks(tasks.map(task => {
            if (task.id === id) {
                const isNowCompleted = !task.completed;
                if (isNowCompleted) {
                    setStats(s => { const nd=[...s.dailyCompletions]; nd[6]+=1; return {...s,xp:s.xp+5,completedTasksToday:s.completedTasksToday+1,dailyCompletions:nd}; });
                } else {
                    setStats(s => { const nd=[...s.dailyCompletions]; nd[6]=Math.max(0,nd[6]-1); return {...s,xp:Math.max(0,s.xp-5),completedTasksToday:Math.max(0,s.completedTasksToday-1),dailyCompletions:nd}; });
                }
                return { ...task, completed: isNowCompleted };
            }
            return task;
        }));
    };

    const handleDeleteTask  = (id) => setTasks(tasks.filter(task => task.id !== id));

    const handleSessionComplete = (message) => {
        addNotification(message);
        if (message.includes('Focus Session')) {
            setStats(s => ({ ...s, xp: s.xp + 10, totalFocusTimeToday: s.totalFocusTimeToday + 30 }));
        }
    };

    // Drag & Drop
    const onDragStart = (e, index) => { draggedTaskIndex.current = index; e.target.classList.add('dragging'); };
    const onDragEnter = (e, targetIndex) => {
        if (draggedTaskIndex.current === null || draggedTaskIndex.current === targetIndex) return;
        const newTasks = [...tasks];
        const draggedItem = newTasks[draggedTaskIndex.current];
        newTasks.splice(draggedTaskIndex.current, 1);
        newTasks.splice(targetIndex, 0, draggedItem);
        draggedTaskIndex.current = targetIndex;
        setTasks(newTasks);
    };
    const onDragEnd = (e) => { draggedTaskIndex.current = null; e.target.classList.remove('dragging'); };

    // Theme icon
    const themeIcons = { light: 'fa-sun', dark: 'fa-moon', ocean: 'fa-water' };
    const currentThemeName = THEMES[themeIndex];

    return (
        <>
            <ToastNotification notifications={notifications} />

            {/* ── Header ── */}
            <header className="glass-panel app-header">
                <div className="logo">
                    <i className="fas fa-code-branch"></i> DSA Analyzer
                </div>
                <div className="header-actions">
                    {/* Main navigation */}
                    <div className="main-nav">
                        <button
                            className={`main-nav-btn ${mainView === 'focus' ? 'active' : ''}`}
                            onClick={() => setMainView('focus')}
                        >
                            <i className="fas fa-bullseye"></i> <span>Focus Tools</span>
                        </button>
                        <button
                            className={`main-nav-btn ${mainView === 'dsa' ? 'active' : ''}`}
                            onClick={() => setMainView('dsa')}
                        >
                            <i className="fas fa-diagram-project"></i> <span>DSA Concepts</span>
                        </button>
                    </div>
                    {/* Theme toggle */}
                    <button className="icon-btn" onClick={toggleTheme} title={`Theme: ${currentThemeName}`}>
                        <i className={`fas ${themeIcons[currentThemeName]}`}></i>
                    </button>
                </div>
            </header>

            {/* ── Focus Tools view (original FocusSphere layout) ── */}
            {mainView === 'focus' && (
                <div className="main-grid">
                    {/* Sidebar: Timer */}
                    <aside className="sidebar">
                        <Timer onSessionComplete={handleSessionComplete} />
                    </aside>

                    {/* Main: Tasks / Gamification / Leaderboard */}
                    <main className="glass-panel task-manager">
                        <div className="tabs-header">
                            <button className={`tab-btn ${activeTab === 'tasks' ? 'active' : ''}`} onClick={() => setActiveTab('tasks')}>
                                <i className="fas fa-tasks"></i> Tasks
                            </button>
                            <button className={`tab-btn ${activeTab === 'insights' ? 'active' : ''}`} onClick={() => setActiveTab('insights')}>
                                <i className="fas fa-chart-line"></i> Gamification
                            </button>
                            <button className={`tab-btn ${activeTab === 'leaderboard' ? 'active' : ''}`} onClick={() => setActiveTab('leaderboard')}>
                                <i className="fas fa-trophy"></i> Leaderboard
                            </button>
                        </div>

                        {activeTab === 'tasks' && (
                            <>
                                <ProgressIndicator tasks={tasks} />
                                <div style={{ marginTop:'1.5rem' }}>
                                    <TaskInput onAddTask={handleAddTask} />
                                    <div className="task-list">
                                        {tasks.length > 0 ? (
                                            <>
                                                {["Today","Tomorrow","Upcoming"].map(category => {
                                                    const groupTasks = tasks.map((t,idx) => ({ ...t, originalIndex:idx }))
                                                        .filter(t => getDayCategory(t.deadline) === category);
                                                    if (groupTasks.length === 0) return null;
                                                    return (
                                                        <div key={category} style={{ marginBottom:'1rem' }}>
                                                            <h4 className="calendar-header">
                                                                <i className={`far ${category === 'Today' ? 'fa-calendar-day' : category === 'Tomorrow' ? 'fa-calendar-plus' : 'fa-calendar-alt'}`}></i> {category}
                                                            </h4>
                                                            <div className="task-list">
                                                                {groupTasks.map(item => (
                                                                    <TaskItem
                                                                        key={item.id}
                                                                        index={item.originalIndex}
                                                                        task={item}
                                                                        onToggle={handleToggleTask}
                                                                        onDelete={handleDeleteTask}
                                                                        onDragStart={onDragStart}
                                                                        onDragEnter={onDragEnter}
                                                                        onDragEnd={onDragEnd}
                                                                    />
                                                                ))}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </>
                                        ) : (
                                            <div className="empty-state">
                                                <i className="fas fa-clipboard-check"></i>
                                                <h3>No tasks yet</h3>
                                                <p>Add a task above to get started with your focus session.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === 'insights'    && <InsightsPanel stats={stats} />}
                        {activeTab === 'leaderboard' && <Leaderboard />}
                    </main>
                </div>
            )}

            {/* ── DSA Concepts view ── */}
            {mainView === 'dsa' && <DSAConcepts />}
        </>
    );
};

// ── Mount React App ──
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
