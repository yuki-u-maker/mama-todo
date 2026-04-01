import { useState, useEffect, useCallback, useRef } from "react";

const CATEGORIES = [
  { id: "housework", label: "家事", icon: "🏠", color: "#8B9E6B" },
  { id: "work", label: "仕事", icon: "💼", color: "#6B8E9E" },
  { id: "childcare", label: "知育", icon: "🧒", color: "#C4956A" },
  { id: "self", label: "自分時間", icon: "✨", color: "#9E8B9E" },
];

const PRIORITIES = [
  { id: "high", label: "高", points: 30, color: "#C47A6A" },
  { id: "mid", label: "中", points: 20, color: "#C4A96A" },
  { id: "low", label: "低", points: 10, color: "#8B9E6B" },
];

const getToday = () => new Date().toISOString().split("T")[0];

const defaultState = {
  todos: [],
  rewards: [
    { id: "r1", name: "アイスクリーム 🍦", target: 300, claimed: false },
    { id: "r2", name: "カフェでひと息 ☕", target: 500, claimed: false },
    { id: "r3", name: "好きな本を1冊 📖", target: 800, claimed: false },
  ],
  totalPoints: 0,
  showCelebration: null,
};

function useAppState() {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem("mama-todo-state");
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...defaultState, ...parsed, showCelebration: null };
      }
    } catch (e) {}
    return defaultState;
  });

  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      const { showCelebration, ...rest } = state;
      localStorage.setItem("mama-todo-state", JSON.stringify(rest));
    } catch (e) {}
  }, [state]);

  const update = useCallback((fn) => {
    setState((prev) => {
      const next = typeof fn === "function" ? fn(prev) : fn;
      return { ...prev, ...next };
    });
  }, []);

  return [state, update];
}

/* ─── Celebration Popup ─── */
function Celebration({ reward, onClose }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(0,0,0,0.35)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        animation: "fadeIn .3s ease",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#FFFDF8",
          borderRadius: 20,
          padding: "40px 28px",
          maxWidth: 340,
          width: "100%",
          textAlign: "center",
          boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
          animation: "popIn .4s cubic-bezier(.175,.885,.32,1.275)",
        }}
      >
        <div style={{ fontSize: 56, marginBottom: 12 }}>🎉</div>
        <div
          style={{
            fontFamily: "'Zen Maru Gothic', serif",
            fontSize: 22,
            fontWeight: 700,
            color: "#5A4A3A",
            marginBottom: 8,
          }}
        >
          大変よく頑張りました！
        </div>
        <div style={{ fontSize: 15, color: "#8A7A6A", marginBottom: 20, lineHeight: 1.6 }}>
          {reward.target}ポイント達成！
          <br />
          ご褒美「<b>{reward.name}</b>」を
          <br />
          ゲットしました！
        </div>
        <div style={{ fontSize: 40, marginBottom: 20 }}>🏆</div>
        <button
          onClick={onClose}
          style={{
            background: "#8B9E6B",
            color: "#fff",
            border: "none",
            borderRadius: 12,
            padding: "12px 32px",
            fontSize: 15,
            fontWeight: 600,
            fontFamily: "'Zen Maru Gothic', serif",
            cursor: "pointer",
          }}
        >
          やったね！
        </button>
      </div>
    </div>
  );
}

/* ─── Add Todo Modal ─── */
function AddTodoModal({ onAdd, onClose }) {
  const [text, setText] = useState("");
  const [cat, setCat] = useState("housework");
  const [pri, setPri] = useState("mid");
  const [isToday, setIsToday] = useState(true);
  const inputRef = useRef(null);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  const handleSubmit = () => {
    if (!text.trim()) return;
    onAdd({
      id: Date.now().toString(),
      text: text.trim(),
      category: cat,
      priority: pri,
      isToday,
      done: false,
      createdAt: getToday(),
    });
    setText("");
    onClose();
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 900,
        background: "rgba(0,0,0,0.3)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        animation: "fadeIn .2s ease",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#FFFDF8",
          borderRadius: "20px 20px 0 0",
          padding: "24px 20px 32px",
          width: "100%",
          maxWidth: 480,
          animation: "slideUp .3s ease",
        }}
      >
        <div
          style={{
            width: 40,
            height: 4,
            background: "#DDD5C8",
            borderRadius: 2,
            margin: "0 auto 20px",
          }}
        />
        <div
          style={{
            fontFamily: "'Zen Maru Gothic', serif",
            fontSize: 17,
            fontWeight: 700,
            color: "#5A4A3A",
            marginBottom: 16,
          }}
        >
          新しいタスク
        </div>

        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder="何をする？"
          style={{
            width: "100%",
            padding: "12px 14px",
            borderRadius: 12,
            border: "2px solid #E8E0D4",
            fontSize: 15,
            fontFamily: "'Zen Maru Gothic', serif",
            background: "#FAF7F2",
            outline: "none",
            boxSizing: "border-box",
            marginBottom: 16,
            color: "#5A4A3A",
          }}
        />

        <div style={{ fontSize: 13, color: "#8A7A6A", marginBottom: 8, fontWeight: 600 }}>
          カテゴリ
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              style={{
                padding: "8px 14px",
                borderRadius: 10,
                border: cat === c.id ? `2px solid ${c.color}` : "2px solid #E8E0D4",
                background: cat === c.id ? c.color + "18" : "#FAF7F2",
                fontSize: 13,
                fontFamily: "'Zen Maru Gothic', serif",
                color: "#5A4A3A",
                cursor: "pointer",
                fontWeight: cat === c.id ? 600 : 400,
              }}
            >
              {c.icon} {c.label}
            </button>
          ))}
        </div>

        <div style={{ fontSize: 13, color: "#8A7A6A", marginBottom: 8, fontWeight: 600 }}>
          優先度（ポイント）
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {PRIORITIES.map((p) => (
            <button
              key={p.id}
              onClick={() => setPri(p.id)}
              style={{
                flex: 1,
                padding: "8px 0",
                borderRadius: 10,
                border: pri === p.id ? `2px solid ${p.color}` : "2px solid #E8E0D4",
                background: pri === p.id ? p.color + "18" : "#FAF7F2",
                fontSize: 13,
                fontFamily: "'Zen Maru Gothic', serif",
                color: "#5A4A3A",
                cursor: "pointer",
                fontWeight: pri === p.id ? 600 : 400,
              }}
            >
              {p.label} (+{p.points}pt)
            </button>
          ))}
        </div>

        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 20,
            fontSize: 14,
            color: "#5A4A3A",
            fontFamily: "'Zen Maru Gothic', serif",
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={isToday}
            onChange={(e) => setIsToday(e.target.checked)}
            style={{ width: 18, height: 18, accentColor: "#8B9E6B" }}
          />
          今日やること
        </label>

        <button
          onClick={handleSubmit}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: 14,
            border: "none",
            background: text.trim() ? "#8B9E6B" : "#D5CEBD",
            color: "#fff",
            fontSize: 15,
            fontWeight: 700,
            fontFamily: "'Zen Maru Gothic', serif",
            cursor: text.trim() ? "pointer" : "default",
          }}
        >
          追加する
        </button>
      </div>
    </div>
  );
}

/* ─── Reward Setting Modal ─── */
function RewardModal({ rewards, onSave, onClose }) {
  const [list, setList] = useState(
    rewards.length > 0
      ? rewards
      : [
          { id: "r1", name: "", target: 300, claimed: false },
        ]
  );

  const updateItem = (id, field, value) => {
    setList((l) =>
      l.map((r) => (r.id === id ? { ...r, [field]: field === "target" ? Number(value) || 0 : value } : r))
    );
  };

  const addItem = () => {
    setList((l) => [...l, { id: "r" + Date.now(), name: "", target: 100, claimed: false }]);
  };

  const removeItem = (id) => {
    setList((l) => l.filter((r) => r.id !== id));
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 900,
        background: "rgba(0,0,0,0.3)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        animation: "fadeIn .2s ease",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#FFFDF8",
          borderRadius: "20px 20px 0 0",
          padding: "24px 20px 32px",
          width: "100%",
          maxWidth: 480,
          maxHeight: "80vh",
          overflowY: "auto",
          animation: "slideUp .3s ease",
        }}
      >
        <div
          style={{
            width: 40,
            height: 4,
            background: "#DDD5C8",
            borderRadius: 2,
            margin: "0 auto 20px",
          }}
        />
        <div
          style={{
            fontFamily: "'Zen Maru Gothic', serif",
            fontSize: 17,
            fontWeight: 700,
            color: "#5A4A3A",
            marginBottom: 4,
          }}
        >
          🎁 ご褒美を設定
        </div>
        <div style={{ fontSize: 13, color: "#8A7A6A", marginBottom: 20 }}>
          目標ポイントに達したらご褒美ゲット！
        </div>

        {list.map((r, i) => (
          <div
            key={r.id}
            style={{
              background: "#FAF7F2",
              borderRadius: 12,
              padding: 14,
              marginBottom: 10,
              border: "1px solid #E8E0D4",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: "#8A7A6A", minWidth: 28 }}>#{i + 1}</span>
              <input
                value={r.name}
                onChange={(e) => updateItem(r.id, "name", e.target.value)}
                placeholder="ご褒美の名前（例: アイス🍦）"
                style={{
                  flex: 1,
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #E8E0D4",
                  fontSize: 14,
                  fontFamily: "'Zen Maru Gothic', serif",
                  background: "#fff",
                  outline: "none",
                  color: "#5A4A3A",
                }}
              />
              {list.length > 1 && (
                <button
                  onClick={() => removeItem(r.id)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#C47A6A",
                    fontSize: 18,
                    cursor: "pointer",
                    padding: "0 4px",
                  }}
                >
                  ✕
                </button>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, paddingLeft: 36 }}>
              <span style={{ fontSize: 13, color: "#8A7A6A" }}>目標</span>
              <input
                type="number"
                value={r.target}
                onChange={(e) => updateItem(r.id, "target", e.target.value)}
                style={{
                  width: 80,
                  padding: "6px 8px",
                  borderRadius: 8,
                  border: "1px solid #E8E0D4",
                  fontSize: 14,
                  fontFamily: "'Zen Maru Gothic', serif",
                  background: "#fff",
                  outline: "none",
                  textAlign: "center",
                  color: "#5A4A3A",
                }}
              />
              <span style={{ fontSize: 13, color: "#8A7A6A" }}>pt</span>
            </div>
          </div>
        ))}

        <button
          onClick={addItem}
          style={{
            width: "100%",
            padding: 10,
            borderRadius: 10,
            border: "2px dashed #DDD5C8",
            background: "none",
            color: "#8A7A6A",
            fontSize: 14,
            fontFamily: "'Zen Maru Gothic', serif",
            cursor: "pointer",
            marginBottom: 16,
          }}
        >
          + ご褒美を追加
        </button>

        <button
          onClick={() => onSave(list.filter((r) => r.name.trim()))}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: 14,
            border: "none",
            background: "#C4956A",
            color: "#fff",
            fontSize: 15,
            fontWeight: 700,
            fontFamily: "'Zen Maru Gothic', serif",
            cursor: "pointer",
          }}
        >
          保存する
        </button>
      </div>
    </div>
  );
}

/* ─── Todo Item ─── */
function TodoItem({ todo, onToggle, onDelete }) {
  const cat = CATEGORIES.find((c) => c.id === todo.category) || CATEGORIES[0];
  const pri = PRIORITIES.find((p) => p.id === todo.priority) || PRIORITIES[1];
  const [swiped, setSwiped] = useState(false);

  return (
    <div
      style={{
        background: todo.done ? "#F5F2ED" : "#FFFDF8",
        borderRadius: 14,
        padding: "14px 16px",
        marginBottom: 8,
        border: `1px solid ${todo.done ? "#E8E0D4" : cat.color + "40"}`,
        display: "flex",
        alignItems: "center",
        gap: 12,
        opacity: todo.done ? 0.65 : 1,
        transition: "all .25s ease",
        position: "relative",
      }}
    >
      <button
        onClick={() => onToggle(todo.id)}
        style={{
          width: 26,
          height: 26,
          borderRadius: "50%",
          border: `2px solid ${todo.done ? "#8B9E6B" : cat.color}`,
          background: todo.done ? "#8B9E6B" : "transparent",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          transition: "all .2s ease",
        }}
      >
        {todo.done && (
          <span style={{ color: "#fff", fontSize: 14, fontWeight: 700 }}>✓</span>
        )}
      </button>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 14,
            color: todo.done ? "#A09888" : "#5A4A3A",
            fontFamily: "'Zen Maru Gothic', serif",
            textDecoration: todo.done ? "line-through" : "none",
            lineHeight: 1.4,
            wordBreak: "break-word",
          }}
        >
          {todo.text}
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 5, alignItems: "center" }}>
          <span
            style={{
              fontSize: 11,
              padding: "2px 8px",
              borderRadius: 6,
              background: cat.color + "18",
              color: cat.color,
              fontWeight: 600,
            }}
          >
            {cat.icon} {cat.label}
          </span>
          <span
            style={{
              fontSize: 11,
              padding: "2px 8px",
              borderRadius: 6,
              background: pri.color + "18",
              color: pri.color,
              fontWeight: 600,
            }}
          >
            +{pri.points}pt
          </span>
        </div>
      </div>

      <button
        onClick={() => onDelete(todo.id)}
        style={{
          background: "none",
          border: "none",
          color: "#C9B9A9",
          fontSize: 16,
          cursor: "pointer",
          padding: "4px 6px",
          flexShrink: 0,
        }}
      >
        🗑
      </button>
    </div>
  );
}

/* ─── Progress Ring ─── */
function ProgressRing({ done, total }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  const r = 38;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;

  return (
    <div style={{ position: "relative", width: 96, height: 96, flexShrink: 0 }}>
      <svg width="96" height="96" viewBox="0 0 96 96">
        <circle cx="48" cy="48" r={r} fill="none" stroke="#E8E0D4" strokeWidth="6" />
        <circle
          cx="48"
          cy="48"
          r={r}
          fill="none"
          stroke="#8B9E6B"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform="rotate(-90 48 48)"
          style={{ transition: "stroke-dashoffset .6s ease" }}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: "#5A4A3A",
            fontFamily: "'Zen Maru Gothic', serif",
          }}
        >
          {pct}%
        </span>
        <span style={{ fontSize: 10, color: "#8A7A6A" }}>達成</span>
      </div>
    </div>
  );
}

/* ─── Reward Progress Card ─── */
function RewardCard({ reward, points, onClaim }) {
  const pct = Math.min(100, Math.round((points / reward.target) * 100));
  const achieved = points >= reward.target && !reward.claimed;
  const claimed = reward.claimed;

  return (
    <div
      style={{
        background: claimed ? "#F0EDE6" : achieved ? "#FFF8ED" : "#FFFDF8",
        borderRadius: 14,
        padding: "14px 16px",
        border: achieved ? "2px solid #C4956A" : "1px solid #E8E0D4",
        marginBottom: 8,
        opacity: claimed ? 0.6 : 1,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <span
          style={{
            fontSize: 14,
            fontFamily: "'Zen Maru Gothic', serif",
            color: "#5A4A3A",
            fontWeight: 600,
            textDecoration: claimed ? "line-through" : "none",
          }}
        >
          {reward.name}
        </span>
        <span style={{ fontSize: 12, color: "#8A7A6A" }}>
          {Math.min(points, reward.target)}/{reward.target}pt
        </span>
      </div>
      <div
        style={{
          height: 8,
          borderRadius: 4,
          background: "#E8E0D4",
          overflow: "hidden",
          marginBottom: achieved ? 10 : 0,
        }}
      >
        <div
          style={{
            height: "100%",
            width: pct + "%",
            borderRadius: 4,
            background: claimed ? "#B5AD9E" : achieved ? "#C4956A" : "#8B9E6B",
            transition: "width .6s ease",
          }}
        />
      </div>
      {achieved && (
        <button
          onClick={() => onClaim(reward.id)}
          style={{
            width: "100%",
            padding: "10px",
            borderRadius: 10,
            border: "none",
            background: "#C4956A",
            color: "#fff",
            fontSize: 13,
            fontWeight: 700,
            fontFamily: "'Zen Maru Gothic', serif",
            cursor: "pointer",
            animation: "pulse 1.5s ease infinite",
          }}
        >
          🎁 ご褒美をもらう！
        </button>
      )}
      {claimed && (
        <div style={{ fontSize: 12, color: "#8A7A6A", textAlign: "center", marginTop: 6 }}>
          ✅ 達成済み！
        </div>
      )}
    </div>
  );
}

/* ─── Main App ─── */
export default function MamaTodo() {
  const [state, update] = useAppState();
  const { todos, rewards, totalPoints, showCelebration } = state;

  const [showAdd, setShowAdd] = useState(false);
  const [showRewards, setShowRewards] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [filterCat, setFilterCat] = useState("all");
  const [tab, setTab] = useState("todo");

  const todayTodos = todos.filter((t) => t.isToday || t.createdAt === getToday());
  const displayTodos = (focusMode ? todayTodos : todos)
    .filter((t) => filterCat === "all" || t.category === filterCat)
    .sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      const priOrder = { high: 0, mid: 1, low: 2 };
      return (priOrder[a.priority] || 1) - (priOrder[b.priority] || 1);
    });

  const doneTodos = (focusMode ? todayTodos : todos).filter((t) => t.done);
  const allFiltered = focusMode ? todayTodos : todos;

  const addTodo = (todo) => {
    update((s) => ({ todos: [...s.todos, todo] }));
  };

  const toggleTodo = (id) => {
    update((s) => {
      const todo = s.todos.find((t) => t.id === id);
      if (!todo) return {};
      const wasDone = todo.done;
      const pri = PRIORITIES.find((p) => p.id === todo.priority) || PRIORITIES[1];
      const pointsDelta = wasDone ? -pri.points : pri.points;
      const newPoints = Math.max(0, s.totalPoints + pointsDelta);

      return {
        todos: s.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
        totalPoints: newPoints,
      };
    });
  };

  const deleteTodo = (id) => {
    update((s) => {
      const todo = s.todos.find((t) => t.id === id);
      if (!todo) return {};
      const pri = PRIORITIES.find((p) => p.id === todo.priority) || PRIORITIES[1];
      const pointsDelta = todo.done ? -pri.points : 0;
      return {
        todos: s.todos.filter((t) => t.id !== id),
        totalPoints: Math.max(0, s.totalPoints + pointsDelta),
      };
    });
  };

  const claimReward = (id) => {
    const reward = rewards.find((r) => r.id === id);
    if (!reward) return;
    update((s) => ({
      rewards: s.rewards.map((r) => (r.id === id ? { ...r, claimed: true } : r)),
      showCelebration: reward,
    }));
  };

  const saveRewards = (newRewards) => {
    update({ rewards: newRewards });
    setShowRewards(false);
  };

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 6) return "おつかれさま 🌙";
    if (h < 11) return "おはよう ☀️";
    if (h < 14) return "お昼だよ 🍙";
    if (h < 18) return "午後もファイト 💪";
    return "おつかれさま 🌙";
  })();

  const unclaimedRewards = rewards.filter((r) => !r.claimed && totalPoints >= r.target);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@400;500;700&display=swap');
        
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        @keyframes fadeIn {
          from { opacity: 0 } to { opacity: 1 }
        }
        @keyframes slideUp {
          from { transform: translateY(100%) } to { transform: translateY(0) }
        }
        @keyframes popIn {
          from { transform: scale(0.8); opacity: 0 }
          to { transform: scale(1); opacity: 1 }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1) }
          50% { transform: scale(1.02) }
        }
        
        .tab-btn {
          flex: 1;
          padding: 10px 0;
          border: none;
          background: none;
          font-family: 'Zen Maru Gothic', serif;
          font-size: 13px;
          font-weight: 500;
          color: #A09888;
          cursor: pointer;
          border-bottom: 2px solid transparent;
          transition: all .2s;
        }
        .tab-btn.active {
          color: #5A4A3A;
          border-bottom-color: #8B9E6B;
          font-weight: 700;
        }
        
        .cat-chip {
          padding: 6px 12px;
          border-radius: 20px;
          border: 1.5px solid #E8E0D4;
          background: #FFFDF8;
          font-size: 12px;
          font-family: 'Zen Maru Gothic', serif;
          color: #8A7A6A;
          cursor: pointer;
          white-space: nowrap;
          transition: all .2s;
        }
        .cat-chip.active {
          border-color: #8B9E6B;
          background: #8B9E6B15;
          color: #5A4A3A;
          font-weight: 600;
        }
      `}</style>

      <div
        style={{
          maxWidth: 480,
          margin: "0 auto",
          minHeight: "100vh",
          background: "linear-gradient(180deg, #F5F0E6 0%, #FFFDF8 30%)",
          fontFamily: "'Zen Maru Gothic', serif",
          paddingBottom: 100,
        }}
      >
        {/* ── Header ── */}
        <div style={{ padding: "24px 20px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#5A4A3A" }}>{greeting}</div>
              <div style={{ fontSize: 13, color: "#8A7A6A", marginTop: 2 }}>
                今日もすこしずつ、えらい！
              </div>
            </div>
            <div
              style={{
                background: "#C4956A20",
                borderRadius: 12,
                padding: "8px 14px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: 18, fontWeight: 700, color: "#C4956A" }}>{totalPoints}</div>
              <div style={{ fontSize: 10, color: "#8A7A6A" }}>ポイント</div>
            </div>
          </div>

          {/* Stats */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              marginTop: 20,
              background: "#FFFDF8",
              borderRadius: 16,
              padding: 16,
              border: "1px solid #E8E0D4",
            }}
          >
            <ProgressRing done={doneTodos.length} total={allFiltered.length} />
            <div>
              <div style={{ fontSize: 14, color: "#5A4A3A", fontWeight: 600, marginBottom: 4 }}>
                {focusMode ? "今日のタスク" : "全タスク"}
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, color: "#5A4A3A" }}>
                {doneTodos.length}
                <span style={{ fontSize: 15, fontWeight: 400, color: "#8A7A6A" }}>
                  {" "}
                  / {allFiltered.length}
                </span>
              </div>
              {doneTodos.length > 0 && doneTodos.length === allFiltered.length && allFiltered.length > 0 && (
                <div
                  style={{
                    fontSize: 13,
                    color: "#8B9E6B",
                    fontWeight: 600,
                    marginTop: 4,
                  }}
                >
                  🌟 全部できた！すごい！
                </div>
              )}
              {doneTodos.length > 0 && doneTodos.length < allFiltered.length && (
                <div style={{ fontSize: 12, color: "#8A7A6A", marginTop: 4 }}>
                  あと{allFiltered.length - doneTodos.length}つ、がんばれ！
                </div>
              )}
            </div>
          </div>

          {/* Focus toggle */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 16 }}>
            <button
              onClick={() => setFocusMode(!focusMode)}
              style={{
                padding: "8px 16px",
                borderRadius: 20,
                border: focusMode ? "2px solid #6B8E9E" : "2px solid #E8E0D4",
                background: focusMode ? "#6B8E9E15" : "transparent",
                fontSize: 13,
                fontFamily: "'Zen Maru Gothic', serif",
                color: focusMode ? "#6B8E9E" : "#8A7A6A",
                cursor: "pointer",
                fontWeight: focusMode ? 700 : 400,
              }}
            >
              {focusMode ? "🎯 今日モード ON" : "🎯 今日モード"}
            </button>

            {unclaimedRewards.length > 0 && (
              <div
                style={{
                  fontSize: 12,
                  color: "#C4956A",
                  fontWeight: 700,
                  animation: "pulse 2s ease infinite",
                }}
              >
                🎁 ご褒美がもらえるよ！
              </div>
            )}
          </div>
        </div>

        {/* ── Tabs ── */}
        <div
          style={{
            display: "flex",
            margin: "16px 20px 0",
            borderBottom: "1px solid #E8E0D4",
          }}
        >
          <button className={`tab-btn ${tab === "todo" ? "active" : ""}`} onClick={() => setTab("todo")}>
            📝 タスク
          </button>
          <button className={`tab-btn ${tab === "reward" ? "active" : ""}`} onClick={() => setTab("reward")}>
            🎁 ご褒美
          </button>
        </div>

        {/* ── Tab Content ── */}
        <div style={{ padding: "12px 20px 0" }}>
          {tab === "todo" && (
            <>
              {/* Category filter */}
              <div
                style={{
                  display: "flex",
                  gap: 6,
                  overflowX: "auto",
                  paddingBottom: 12,
                  WebkitOverflowScrolling: "touch",
                }}
              >
                <button
                  className={`cat-chip ${filterCat === "all" ? "active" : ""}`}
                  onClick={() => setFilterCat("all")}
                >
                  すべて
                </button>
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    className={`cat-chip ${filterCat === c.id ? "active" : ""}`}
                    onClick={() => setFilterCat(c.id)}
                  >
                    {c.icon} {c.label}
                  </button>
                ))}
              </div>

              {/* Todo list */}
              {displayTodos.length === 0 && (
                <div
                  style={{
                    textAlign: "center",
                    padding: "40px 0",
                    color: "#B5AD9E",
                  }}
                >
                  <div style={{ fontSize: 36, marginBottom: 8 }}>🌿</div>
                  <div style={{ fontSize: 14 }}>
                    {focusMode ? "今日のタスクはまだないよ" : "タスクを追加しよう"}
                  </div>
                </div>
              )}
              {displayTodos.map((todo) => (
                <TodoItem key={todo.id} todo={todo} onToggle={toggleTodo} onDelete={deleteTodo} />
              ))}
            </>
          )}

          {tab === "reward" && (
            <>
              <div
                style={{
                  background: "#FAF7F2",
                  borderRadius: 14,
                  padding: "16px",
                  marginBottom: 16,
                  border: "1px solid #E8E0D4",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 12, color: "#8A7A6A", marginBottom: 4 }}>現在のポイント</div>
                <div style={{ fontSize: 32, fontWeight: 700, color: "#C4956A" }}>{totalPoints} pt</div>
              </div>

              {rewards.length === 0 && (
                <div style={{ textAlign: "center", padding: "20px 0", color: "#B5AD9E" }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>🎁</div>
                  <div style={{ fontSize: 14, marginBottom: 12 }}>
                    ご褒美を設定してモチベーションUP！
                  </div>
                </div>
              )}

              {rewards
                .slice()
                .sort((a, b) => a.target - b.target)
                .map((r) => (
                  <RewardCard key={r.id} reward={r} points={totalPoints} onClaim={claimReward} />
                ))}

              <button
                onClick={() => setShowRewards(true)}
                style={{
                  width: "100%",
                  padding: 12,
                  borderRadius: 12,
                  border: "2px dashed #DDD5C8",
                  background: "none",
                  color: "#8A7A6A",
                  fontSize: 14,
                  fontFamily: "'Zen Maru Gothic', serif",
                  cursor: "pointer",
                  marginTop: 8,
                }}
              >
                ✏️ ご褒美を編集する
              </button>
            </>
          )}
        </div>

        {/* ── FAB ── */}
        <button
          onClick={() => setShowAdd(true)}
          style={{
            position: "fixed",
            bottom: 24,
            right: "calc(50% - 210px)",
            width: 56,
            height: 56,
            borderRadius: "50%",
            border: "none",
            background: "#8B9E6B",
            color: "#fff",
            fontSize: 28,
            fontWeight: 300,
            boxShadow: "0 4px 20px rgba(139,158,107,0.4)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
          }}
        >
          +
        </button>

        {/* ── Modals ── */}
        {showAdd && <AddTodoModal onAdd={addTodo} onClose={() => setShowAdd(false)} />}
        {showRewards && (
          <RewardModal rewards={rewards} onSave={saveRewards} onClose={() => setShowRewards(false)} />
        )}
        {showCelebration && (
          <Celebration
            reward={showCelebration}
            onClose={() => update({ showCelebration: null })}
          />
        )}
      </div>
    </>
  );
}
