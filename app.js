// ===== IMPORT ALGORITHMS =====
import { bfs } from "./algorithms/bfs.js";
import { dfs } from "./algorithms/dfs.js";
import { dijkstra } from "./algorithms/dijkstra.js";
import { astar } from "./algorithms/astar.js";
import { bellmanFord } from "./algorithms/bellmanford.js";

// ===== GLOBAL CONSTANTS =====
const rows = 20;
const cols = 40;
const gridContainer = document.getElementById("grid");
const startBtn = document.getElementById("startBtn");
const clearBtn = document.getElementById("clearBtn");
const algoSelect = document.getElementById("algorithm");
const speedInput = document.getElementById("speed");
const statsDisplay = document.getElementById("stats");

let grid = [];
let startNode = null;
let targetNode = null;
let performanceData = {}; // store stats for comparison

// ===== GRID CREATION =====
function createGrid() {
  grid = [];
  gridContainer.innerHTML = "";
  gridContainer.style.gridTemplateColumns = `repeat(${cols}, 25px)`;
  gridContainer.oncontextmenu = (e) => e.preventDefault();

  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      const cell = document.createElement("div");
      cell.classList.add("cell");
      cell.dataset.row = r;
      cell.dataset.col = c;

      cell.addEventListener("mousedown", (event) =>
        handleCellClick(r, c, event)
      );

      gridContainer.appendChild(cell);

      row.push({
        row: r,
        col: c,
        isWall: false,
        isStart: false,
        isTarget: false,
        visited: false,
        distance: Infinity,
        weight: 1,
        prev: null,
        f: 0,
        g: 0,
        h: 0,
      });
    }
    grid.push(row);
  }
}

// ===== HANDLE CLICKS =====
function handleCellClick(r, c, event) {
  event.preventDefault();
  const cell = grid[r][c];
  const div = document.querySelector(`[data-row="${r}"][data-col="${c}"]`);

  // Left click
  if (event.button === 0 && !event.shiftKey) {
    if (!startNode) {
      cell.isStart = true;
      startNode = cell;
      div.classList.add("start");
      return;
    }

    if (!targetNode && !cell.isStart) {
      cell.isTarget = true;
      targetNode = cell;
      div.classList.add("target");
      return;
    }

    if (!cell.isStart && !cell.isTarget) {
      cell.isWall = !cell.isWall;
      div.classList.toggle("wall");
    }
  }

  // Right click or Shift + Left click to add weight
  if (event.button === 2 || event.shiftKey) {
    if (!cell.isStart && !cell.isTarget && !cell.isWall) {
      cell.weight++;
      div.textContent = cell.weight;
      div.style.backgroundColor = `rgba(255, 255, 0, ${0.2 + cell.weight * 0.1})`;
    }
  }
}

// ===== CLEAR GRID =====
function clearGrid() {
  gridContainer.innerHTML = "";
  startNode = null;
  targetNode = null;
  statsDisplay.textContent = "";
  createGrid();
  performanceData = {};
  updateComparisonTable();
}

// ===== RANDOM MAZE GENERATOR =====
function generateMaze() {
  clearGrid();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (Math.random() < 0.25) {
        const cell = grid[r][c];
        cell.isWall = true;
        document
          .querySelector(`[data-row="${r}"][data-col="${c}"]`)
          .classList.add("wall");
      }
    }
  }
}

// ===== ANIMATION =====
function animate(visited, path, speed, runtime, algo) {
  let i = 0;
  function visitNext() {
    if (i >= visited.length) {
      animatePath(path, speed, runtime, algo);
      return;
    }

    const node = visited[i++];
    const div = document.querySelector(
      `[data-row="${node.row}"][data-col="${node.col}"]`
    );

    if (!div.classList.contains("start") && !div.classList.contains("target")) {
      div.classList.add("visited");
    }

    setTimeout(visitNext, speed);
  }
  visitNext();
}

function animatePath(path, speed, runtime, algo) {
  let i = 0;
  function drawPath() {
    if (i >= path.length) {
      performanceData[algo] = {
        runtime: runtime.toFixed(2),
        visited: path.length,
        path: path.length,
      };
      updateComparisonTable(algo, runtime, path.length);
      return;
    }

    const node = path[i++];
    const div = document.querySelector(
      `[data-row="${node.row}"][data-col="${node.col}"]`
    );

    if (!div.classList.contains("start") && !div.classList.contains("target")) {
      div.classList.add("path");
    }

    setTimeout(drawPath, speed);
  }

  drawPath();
}

// ===== COMPLEXITY INFO =====
const complexities = {
  bfs: "O(V + E)",
  dfs: "O(V + E)",
  dijkstra: "O(V²)",
  astar: "O(V log V)",
  bellman: "O(VE)",
};

// ===== UPDATE COMPARISON TABLE =====
function updateComparisonTable(algo, runtime, pathLength) {
  let html = `<h3>Algorithm Performance Comparison</h3>
  <table border="1" style="margin: auto; border-collapse: collapse;">
  <tr><th>Algorithm</th><th>Visited Nodes</th><th>Path Length</th><th>Runtime (ms)</th><th>Complexity</th></tr>`;

  for (const [name, data] of Object.entries(performanceData)) {
    html += `<tr>
      <td>${name.toUpperCase()}</td>
      <td>${data.visited}</td>
      <td>${data.path}</td>
      <td>${data.runtime}</td>
      <td>${complexities[name]}</td>
    </tr>`;
  }

  html += "</table>";
  statsDisplay.innerHTML = html;
}

// ===== START BUTTON EVENT =====
startBtn.addEventListener("click", () => {
  if (!startNode || !targetNode) {
    alert("Please select both START and TARGET nodes first!");
    return;
  }

  const algo = algoSelect.value;
  const speed = parseInt(speedInput.value);
  statsDisplay.innerHTML = "";

  const startTime = performance.now();
  let visitedOrder = [];
  let shortestPath = [];

  if (algo === "bfs") {
    ({ visitedOrder, shortestPath } = bfs(grid, startNode, targetNode));
  } else if (algo === "dfs") {
    ({ visitedOrder, shortestPath } = dfs(grid, startNode, targetNode));
  } else if (algo === "dijkstra") {
    ({ visitedOrder, shortestPath } = dijkstra(grid, startNode, targetNode));
  } else if (algo === "astar") {
    ({ visitedOrder, shortestPath } = astar(grid, startNode, targetNode));
  } else if (algo === "bellman") {
    ({ visitedOrder, shortestPath } = bellmanFord(grid, startNode, targetNode));
  } else {
    alert("Algorithm not implemented!");
    return;
  }

  const endTime = performance.now();
  const runtime = endTime - startTime;

  animate(visitedOrder, shortestPath, speed, runtime, algo);
});

// ===== BUTTON EVENTS =====
clearBtn.addEventListener("click", clearGrid);

// Add a "Generate Maze" button dynamically
const mazeBtn = document.createElement("button");
mazeBtn.textContent = "Generate Maze";
mazeBtn.id = "mazeBtn";
mazeBtn.style.marginLeft = "10px";
document.getElementById("controls").appendChild(mazeBtn);
mazeBtn.addEventListener("click", generateMaze);

// ===== INITIAL GRID =====
createGrid();
