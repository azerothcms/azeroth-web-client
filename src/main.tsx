import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { mountGame } from "./game";
import "./style.css";

function App() {
  const world = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [hint, setHint] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!world.current) return;
    try {
      return mountGame(world.current, setProgress, setHint);
    } catch (error) {
      console.error(error);
      setError("无法加载三维场景，请检查浏览器是否支持 WebGL 2。");
    }
  }, []);

  return <>
    <main ref={world} id="world" aria-label="雾岭三维场景" />
    <header><span>雾岭边境</span><h1>巡林人</h1></header>
    <aside aria-live="polite">
      <small>当前任务</small>
      <strong id="objective">{progress === 3 ? "任务完成 · 雾岭重燃" : "点亮雾岭的三座信标"}</strong>
      <span id="progress">{progress} / 3</span>
    </aside>
    <p id="prompt" role={error ? "alert" : "status"} hidden={!hint && !error}>{error || hint}</p>
    <footer><kbd>W A S D</kbd> 移动 <kbd>Shift</kbd> 奔跑 <kbd>右键拖动</kbd> 镜头 <kbd>滚轮</kbd> 缩放 <kbd>E</kbd> 交互</footer>
  </>;
}

createRoot(document.getElementById("root")!).render(<App />);
