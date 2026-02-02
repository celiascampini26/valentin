import React, { useRef, useState } from "react";

type Pos = { x: number; y: number };

export default function App() {
  const zoneRef = useRef<HTMLDivElement | null>(null);
  const noBtnRef = useRef<HTMLButtonElement | null>(null);

  const [saidYes, setSaidYes] = useState(false);

  // bouton NON: au départ côte à côte, puis "active" => il fuit
  const [noActive, setNoActive] = useState(false);
  const [noPos, setNoPos] = useState<Pos>({ x: 0, y: 0 });

  // Image: AC.jpeg dans /public => accès via "/AC.jpeg"
  const funnyImage = "\nodebox\src\AC.jpeg";

  const AVOID_RADIUS = 110; // plus grand => plus impossible
  const PADDING = 10;

  function teleportNo(from?: { cx: number; cy: number }) {
    const zone = zoneRef.current;
    const btn = noBtnRef.current;
    if (!zone || !btn) return;

    const w = zone.clientWidth;
    const h = zone.clientHeight;
    const bw = btn.offsetWidth;
    const bh = btn.offsetHeight;

    const maxX = Math.max(PADDING, w - bw - PADDING);
    const maxY = Math.max(PADDING, h - bh - PADDING);

    let best: Pos = { x: Math.random() * maxX, y: Math.random() * maxY };

    // évite de se replacer trop proche du curseur
    if (from) {
      for (let i = 0; i < 30; i++) {
        const x = Math.random() * maxX;
        const y = Math.random() * maxY;

        const bx = x + bw / 2;
        const by = y + bh / 2;
        const d = Math.hypot(bx - from.cx, by - from.cy);

        if (d > AVOID_RADIUS + 60) {
          best = { x, y };
          break;
        }
        best = { x, y };
      }
    }

    setNoPos({ x: Math.round(best.x), y: Math.round(best.y) });
  }

  const onMouseMove: React.MouseEventHandler<HTMLDivElement> = (e) => {
    if (!noActive) return;
    const zone = zoneRef.current;
    const btn = noBtnRef.current;
    if (!zone || !btn) return;

    const rZone = zone.getBoundingClientRect();
    const rBtn = btn.getBoundingClientRect();

    const mx = e.clientX;
    const my = e.clientY;

    const bx = rBtn.left + rBtn.width / 2;
    const by = rBtn.top + rBtn.height / 2;

    const d = Math.hypot(bx - mx, by - my);

    if (d < AVOID_RADIUS) {
      teleportNo({ cx: mx - rZone.left, cy: my - rZone.top });
    }
  };

  const activateNo = () => {
    if (!noActive) {
      setNoActive(true);
      teleportNo();
    }
  };

  const onNoTouchStart: React.TouchEventHandler<HTMLButtonElement> = (e) => {
    e.preventDefault();
    const zone = zoneRef.current;
    if (!zone) return;

    const rZone = zone.getBoundingClientRect();
    const t = e.touches[0];
    if (!t) return;

    setNoActive(true);
    teleportNo({ cx: t.clientX - rZone.left, cy: t.clientY - rZone.top });
  };

  return (
    <div className="page">
      <div className="card">
        {!saidYes ? (
          <>
            <div className="badge">Saint Valentin 💘</div>

            <h1 className="title">Tu veux être ma Saint Valentin ?</h1>
            <p className="subtitle">Il y a une bonne réponse. 😇</p>

            {/* Zone de jeu : les boutons sont côte à côte au départ */}
            <div
              className="buttonsZone"
              ref={zoneRef}
              onMouseMove={onMouseMove}
            >
              <button className="btn btnYes" onClick={() => setSaidYes(true)}>
                Oui 💖
              </button>

              <button
                ref={noBtnRef}
                className={`btn btnNo ${noActive ? "active" : ""}`}
                style={
                  noActive
                    ? { transform: `translate(${noPos.x}px, ${noPos.y}px)` }
                    : undefined
                }
                onMouseEnter={activateNo}
                onFocus={activateNo}
                onTouchStart={onNoTouchStart}
              >
                Non 🙅‍♂️
              </button>
            </div>
          </>
        ) : (
          <div className="result">
            <h2 className="resultTitle">Trop tard. C’est validé. ✅</h2>
            <p className="resultSub">Récompense officielle :</p>

            <div className="imgWrap">
              <img className="img" src={funnyImage} alt="Image drôle" />
            </div>

            <button className="btn replay" onClick={() => setSaidYes(false)}>
              Rejouer 😈
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
