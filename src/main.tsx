import React from "react";
import ReactDOM from "react-dom/client";
import { Pause, RefreshCw, Volume2, VolumeX } from "lucide-react";
import "./styles.css";

type ElementType = "风" | "岩" | "雷" | "草" | "水" | "火" | "冰" | "旅行者" | "伙伴";

type Character = {
  id: string;
  name: string;
  shortName: string;
  element: ElementType;
  color: string;
  image?: string;
};

type Tile = {
  uid: string;
  characterId: string;
};

type Position = {
  row: number;
  col: number;
};

const BOARD_SIZE = 8;
const STARTING_MOVES = 30;
const TARGET_SCORE = 2400;

const characters: Character[] = [
  { id: "aether", name: "空", shortName: "空", element: "旅行者", color: "#d6b15f", image: "/characters/aether.png" },
  { id: "lumine", name: "荧", shortName: "荧", element: "旅行者", color: "#ecd276", image: "/characters/lumine.png" },
  { id: "paimon", name: "派蒙", shortName: "派", element: "伙伴", color: "#c8d8ff", image: "/characters/paimon.png" },
  { id: "venti", name: "温迪", shortName: "温", element: "风", color: "#66cbbf", image: "/characters/venti.png" },
  { id: "zhongli", name: "钟离", shortName: "钟", element: "岩", color: "#c79043", image: "/characters/zhongli.png" },
  { id: "raiden", name: "雷电将军", shortName: "雷", element: "雷", color: "#a779e8", image: "/characters/raiden.png" },
  { id: "nahida", name: "纳西妲", shortName: "纳", element: "草", color: "#83c85b", image: "/characters/nahida.png" },
  { id: "furina", name: "芙宁娜", shortName: "芙", element: "水", color: "#5c9fe8", image: "/characters/furina.png" },
  { id: "hutao", name: "胡桃", shortName: "胡", element: "火", color: "#e25c4f", image: "/characters/hutao.png" },
  { id: "ganyu", name: "甘雨", shortName: "甘", element: "冰", color: "#75c7e8", image: "/characters/ganyu.png" },
  { id: "klee", name: "可莉", shortName: "可", element: "火", color: "#ed7458", image: "/characters/klee.png" },
];

const characterById = Object.fromEntries(characters.map((character) => [character.id, character]));

function randomCharacterId(exclude: string[] = []) {
  const pool = characters.filter((character) => !exclude.includes(character.id));
  return pool[Math.floor(Math.random() * pool.length)].id;
}

function createTile(characterId?: string): Tile {
  return {
    uid: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    characterId: characterId ?? randomCharacterId(),
  };
}

function samePosition(a: Position | null, b: Position | null) {
  return Boolean(a && b && a.row === b.row && a.col === b.col);
}

function isAdjacent(a: Position, b: Position) {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col) === 1;
}

function cloneBoard(board: Tile[][]) {
  return board.map((row) => row.map((tile) => ({ ...tile })));
}

function swapTiles(board: Tile[][], a: Position, b: Position) {
  const next = cloneBoard(board);
  const temp = next[a.row][a.col];
  next[a.row][a.col] = next[b.row][b.col];
  next[b.row][b.col] = temp;
  return next;
}

function positionKey(row: number, col: number) {
  return `${row}:${col}`;
}

function findMatches(board: Tile[][]) {
  const matches = new Set<string>();

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    let start = 0;
    for (let col = 1; col <= BOARD_SIZE; col += 1) {
      const current = board[row][start].characterId;
      const next = col < BOARD_SIZE ? board[row][col].characterId : null;
      if (next !== current) {
        if (col - start >= 3) {
          for (let matchCol = start; matchCol < col; matchCol += 1) {
            matches.add(positionKey(row, matchCol));
          }
        }
        start = col;
      }
    }
  }

  for (let col = 0; col < BOARD_SIZE; col += 1) {
    let start = 0;
    for (let row = 1; row <= BOARD_SIZE; row += 1) {
      const current = board[start][col].characterId;
      const next = row < BOARD_SIZE ? board[row][col].characterId : null;
      if (next !== current) {
        if (row - start >= 3) {
          for (let matchRow = start; matchRow < row; matchRow += 1) {
            matches.add(positionKey(matchRow, col));
          }
        }
        start = row;
      }
    }
  }

  return matches;
}

function collapseBoard(board: Tile[][], matches: Set<string>) {
  const next: Tile[][] = Array.from({ length: BOARD_SIZE }, () => Array<Tile>(BOARD_SIZE));

  for (let col = 0; col < BOARD_SIZE; col += 1) {
    const survivors: Tile[] = [];

    for (let row = BOARD_SIZE - 1; row >= 0; row -= 1) {
      if (!matches.has(positionKey(row, col))) {
        survivors.push(board[row][col]);
      }
    }

    for (let row = BOARD_SIZE - 1; row >= 0; row -= 1) {
      next[row][col] = survivors.shift() ?? createTile();
    }
  }

  return next;
}

function settleBoard(initialBoard: Tile[][]) {
  let board = cloneBoard(initialBoard);
  let totalRemoved = 0;
  let chainCount = 0;

  while (true) {
    const matches = findMatches(board);
    if (matches.size === 0) {
      break;
    }

    totalRemoved += matches.size;
    chainCount += 1;
    board = collapseBoard(board, matches);
  }

  return { board, totalRemoved, chainCount };
}

function createInitialBoard() {
  const board: Tile[][] = [];

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    const currentRow: Tile[] = [];
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const excluded: string[] = [];

      if (col >= 2 && currentRow[col - 1].characterId === currentRow[col - 2].characterId) {
        excluded.push(currentRow[col - 1].characterId);
      }

      if (row >= 2 && board[row - 1][col].characterId === board[row - 2][col].characterId) {
        excluded.push(board[row - 1][col].characterId);
      }

      currentRow.push(createTile(randomCharacterId(excluded)));
    }
    board.push(currentRow);
  }

  return board;
}

function scoreFor(removed: number, chains: number) {
  return removed * 80 + Math.max(0, chains - 1) * 160;
}

function App() {
  const [board, setBoard] = React.useState<Tile[][]>(() => createInitialBoard());
  const [selected, setSelected] = React.useState<Position | null>(null);
  const [dragStart, setDragStart] = React.useState<Position | null>(null);
  const [score, setScore] = React.useState(0);
  const [moves, setMoves] = React.useState(STARTING_MOVES);
  const [chainMessage, setChainMessage] = React.useState("凑齐 3 个相同角色即可消除");
  const [busy, setBusy] = React.useState(false);
  const [soundOn, setSoundOn] = React.useState(true);
  const [paused, setPaused] = React.useState(false);
  const [invalidTile, setInvalidTile] = React.useState<Position | null>(null);
  const messageTimer = React.useRef<number | null>(null);

  const gameOver = moves <= 0 || score >= TARGET_SCORE;
  const won = score >= TARGET_SCORE;

  React.useEffect(() => {
    return () => {
      if (messageTimer.current) {
        window.clearTimeout(messageTimer.current);
      }
    };
  }, []);

  function resetGame() {
    setBoard(createInitialBoard());
    setSelected(null);
    setDragStart(null);
    setScore(0);
    setMoves(STARTING_MOVES);
    setChainMessage("新一局开始，向目标分数出发");
    setBusy(false);
    setPaused(false);
    setInvalidTile(null);
  }

  function flashMessage(message: string) {
    setChainMessage(message);
    if (messageTimer.current) {
      window.clearTimeout(messageTimer.current);
    }
    messageTimer.current = window.setTimeout(() => {
      setChainMessage("继续寻找可交换的相邻角色");
    }, 1800);
  }

  function attemptSwap(first: Position, second: Position) {
    if (busy || paused || gameOver || samePosition(first, second)) {
      return;
    }

    if (!isAdjacent(first, second)) {
      setSelected(second);
      flashMessage("只能交换上下左右相邻的角色");
      return;
    }

    setBusy(true);
    setSelected(null);
    const swapped = swapTiles(board, first, second);
    setBoard(swapped);

    window.setTimeout(() => {
      const immediateMatches = findMatches(swapped);

      if (immediateMatches.size === 0) {
        setBoard(board);
        setInvalidTile(second);
        flashMessage("这一步没有形成消除，已换回");
        window.setTimeout(() => setInvalidTile(null), 450);
        setBusy(false);
        return;
      }

      setMoves((current) => current - 1);
      const settled = settleBoard(swapped);
      const gainedScore = scoreFor(settled.totalRemoved, settled.chainCount);
      setScore((current) => current + gainedScore);
      setBoard(settled.board);
      flashMessage(
        settled.chainCount > 1
          ? `连锁 ${settled.chainCount} 次，获得 ${gainedScore} 分`
          : `消除 ${settled.totalRemoved} 个角色，获得 ${gainedScore} 分`,
      );
      setBusy(false);
    }, 180);
  }

  function handleTilePress(position: Position) {
    if (!selected) {
      setSelected(position);
      return;
    }

    if (samePosition(selected, position)) {
      setSelected(null);
      return;
    }

    attemptSwap(selected, position);
  }

  function handleDragEnd(position: Position) {
    if (!dragStart) {
      return;
    }

    attemptSwap(dragStart, position);
    setDragStart(null);
  }

  return (
    <main className="app-shell">
      <section className="game-stage" aria-label="提瓦特消消乐游戏">
        <header className="top-bar">
          <div>
            <p className="eyebrow">Fan Match Prototype</p>
            <h1>提瓦特消消乐</h1>
          </div>
          <div className="controls">
            <button className="icon-button" type="button" onClick={() => setPaused((value) => !value)} title="暂停/继续">
              <Pause size={20} aria-hidden="true" />
              <span className="sr-only">暂停/继续</span>
            </button>
            <button className="icon-button" type="button" onClick={() => setSoundOn((value) => !value)} title="音效开关">
              {soundOn ? <Volume2 size={20} aria-hidden="true" /> : <VolumeX size={20} aria-hidden="true" />}
              <span className="sr-only">音效开关</span>
            </button>
            <button className="icon-button primary" type="button" onClick={resetGame} title="重新开始">
              <RefreshCw size={20} aria-hidden="true" />
              <span className="sr-only">重新开始</span>
            </button>
          </div>
        </header>

        <div className="score-row" aria-label="游戏状态">
          <div className="stat">
            <span>分数</span>
            <strong>{score}</strong>
          </div>
          <div className="stat">
            <span>步数</span>
            <strong>{moves}</strong>
          </div>
          <div className="stat">
            <span>目标</span>
            <strong>{TARGET_SCORE}</strong>
          </div>
        </div>

        <div className="board-wrap">
          <div className="board" aria-label="8乘8消除棋盘">
            {board.map((row, rowIndex) =>
              row.map((tile, colIndex) => {
                const character = characterById[tile.characterId];
                const position = { row: rowIndex, col: colIndex };
                const isSelected = samePosition(selected, position);
                const isInvalid = samePosition(invalidTile, position);

                return (
                  <button
                    className={`tile ${isSelected ? "selected" : ""} ${isInvalid ? "invalid" : ""}`}
                    draggable={!busy && !paused && !gameOver}
                    key={tile.uid}
                    onClick={() => handleTilePress(position)}
                    onDragStart={() => setDragStart(position)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={() => handleDragEnd(position)}
                    style={{ "--tile-color": character.color } as React.CSSProperties}
                    type="button"
                    aria-label={`${character.name}，${character.element}元素`}
                  >
                    <span className="tile-glow" />
                    <img
                      className="character-image"
                      src={character.image}
                      alt=""
                      draggable="false"
                      onError={(event) => {
                        event.currentTarget.classList.add("hidden");
                      }}
                    />
                    <span className="character-fallback" aria-hidden="true">
                      {character.shortName}
                    </span>
                    <span className="element-badge">{character.element}</span>
                  </button>
                );
              }),
            )}
          </div>

          {(paused || gameOver) && (
            <div className="overlay" role="status" aria-live="polite">
              <strong>{gameOver ? (won ? "目标达成" : "步数用完") : "已暂停"}</strong>
              <span>{gameOver ? "点击重新开始再来一局" : "再次点击暂停按钮继续"}</span>
            </div>
          )}
        </div>

        <footer className="status-panel">
          <p>{chainMessage}</p>
          <small>
            非官方粉丝向原型，不包含官方图片或商标素材。可将自备头像放入 public/characters，并按角色 id 命名。
          </small>
        </footer>
      </section>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
