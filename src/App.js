import React, { useState, useEffect, useCallback, useRef } from 'react';

// Official Experian Logo Component
const ExperianLogo = ({ className = "" }) => (
  <img
    src="/experian-logo.png"
    alt="Experian"
    className={className}
  />
);

// Score Gauge Component - Large mobile optimized
const ScoreGauge = ({ score, animating }) => {
  const radius = 100;
  const strokeWidth = 16;
  const center = 110;

  const minScore = 300;
  const maxScore = 850;
  const scorePercent = (score - minScore) / (maxScore - minScore);
  const angleRange = 180;
  const indicatorAngle = 180 - (scorePercent * angleRange);

  const indicatorRad = (indicatorAngle * Math.PI) / 180;
  const indicatorX = center + (radius * Math.cos(indicatorRad));
  const indicatorY = center - (radius * Math.sin(indicatorRad));

  return (
    <div className="relative flex flex-col items-center w-full">
      <svg
        viewBox="0 0 220 125"
        className="w-[85%] h-auto overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="20%" stopColor="#f97316" />
            <stop offset="40%" stopColor="#facc15" />
            <stop offset="60%" stopColor="#a3e635" />
            <stop offset="80%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#16a34a" />
          </linearGradient>
        </defs>

        {/* Gray background arc */}
        <path
          d={`M ${center - radius} ${center} A ${radius} ${radius} 0 0 1 ${center + radius} ${center}`}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Colored gradient arc */}
        <path
          d={`M ${center - radius} ${center} A ${radius} ${radius} 0 0 1 ${center + radius} ${center}`}
          fill="none"
          stroke="url(#scoreGradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Score indicator dot */}
        <circle
          cx={indicatorX}
          cy={indicatorY}
          r="12"
          fill="white"
          stroke="#1D4F91"
          strokeWidth="4"
          className={animating ? 'transition-all duration-75' : ''}
        />
      </svg>

      {/* Score display - centered in gauge */}
      <div className="absolute inset-0 flex items-center justify-center" style={{ paddingTop: '8%' }}>
        <span className={`text-7xl font-bold text-[#1D4F91] tabular-nums ${animating ? 'transition-all duration-75' : ''}`}>
          {score}
        </span>
      </div>
    </div>
  );
};

// Confetti Component
const Confetti = ({ active }) => {
  const colors = ['#E80070', '#77127B', '#1D4F91', '#54C2B8', '#22c55e', '#facc15', '#f97316', '#a855f7'];
  const [pieces, setPieces] = useState([]);

  useEffect(() => {
    if (active) {
      const newPieces = Array.from({ length: 120 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 0.8,
        size: Math.random() * 12 + 6,
        shape: Math.random() > 0.5 ? 'square' : 'circle',
        rotation: Math.random() * 360,
      }));
      setPieces(newPieces);
    } else {
      setPieces([]);
    }
  }, [active]);

  if (!active) return null;

  return (
    <>
      {pieces.map((piece) => (
        <div
          key={piece.id}
          className="confetti-piece"
          style={{
            left: `${piece.left}%`,
            width: piece.size,
            height: piece.size,
            backgroundColor: piece.color,
            borderRadius: piece.shape === 'circle' ? '50%' : '3px',
            animationDelay: `${piece.delay}s`,
            transform: `rotate(${piece.rotation}deg)`,
          }}
        />
      ))}
    </>
  );
};

// Congrats Message Component
const CongratsMessage = ({ show, pointsGained }) => {
  if (!show) return null;

  return (
    <div className="scale-in text-center w-full px-4">
      <div className="w-20 h-20 rounded-full bg-[#16A34A] mx-auto flex items-center justify-center congrats-glow mb-4 shadow-lg">
        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h2 className="text-3xl font-bold text-[#1D4F91] mb-2">Congrats!</h2>
      <p className="text-xl text-[#495765]">
        You got a <span className="text-[#E80070] font-bold">+{pointsGained} Point</span>
      </p>
      <p className="text-xl text-[#495765]">
        <span className="text-[#D32F2F] font-semibold">FICO</span>® Score <span className="text-[#E80070] font-bold">BOOST!</span>
      </p>
    </div>
  );
};

// Main App Component
function App() {
  const [boosted, setBoosted] = useState(false);
  const [score, setScore] = useState(690);
  const [animating, setAnimating] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const animationRef = useRef(null);

  const initialScore = 690;
  const finalScore = 702;
  const pointsGained = finalScore - initialScore;

  const animateScore = useCallback(() => {
    const duration = 1800;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOutCubic = 1 - Math.pow(1 - progress, 3);
      const currentScore = Math.round(initialScore + (finalScore - initialScore) * easeOutCubic);
      setScore(currentScore);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setAnimating(false);
      }
    };

    setAnimating(true);
    animationRef.current = requestAnimationFrame(animate);
  }, []);

  const handleBoost = () => {
    setBoosted(true);
    setShowConfetti(true);
    animateScore();

    setTimeout(() => {
      setShowConfetti(false);
    }, 3500);
  };

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div className="h-screen bg-white flex flex-col overflow-hidden">
      <Confetti active={showConfetti} />

      {/* Header with Logo - Top Center */}
      <div className="flex justify-center pt-4 pb-2">
        <ExperianLogo className="h-16 w-auto" />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-between px-5 pb-6">

        {/* Experian | Boost Header */}
        <div className="text-center mt-4">
          <div className="flex items-center justify-center gap-4 text-4xl font-semibold">
            <span className="text-[#77127B]">Experian</span>
            <span className="text-gray-300 font-light">|</span>
            <span className="text-[#E80070]">Boost</span>
          </div>
        </div>

        {/* Score Gauge - Takes up middle space */}
        <div className="w-full flex flex-col items-center justify-center">
          <ScoreGauge score={score} animating={animating} />

          {/* FICO Score Label */}
          <div className="flex items-center justify-center gap-2 mt-1">
            <span className="text-[#D32F2F] font-bold text-2xl tracking-wider">FICO</span>
            <span className="text-[#495765] font-medium text-2xl tracking-wide">SCORE</span>
          </div>
        </div>

        {/* Bottom Section */}
        {!boosted ? (
          <button
            onClick={handleBoost}
            className="w-full py-5 bg-gradient-to-r from-[#1D4F91] to-[#426DA9] text-white font-semibold text-xl rounded-xl shadow-xl active:scale-[0.98] transition-transform"
          >
            Boost your FICO® Score
          </button>
        ) : (
          <CongratsMessage show={boosted} pointsGained={pointsGained} />
        )}
      </div>
    </div>
  );
}

export default App;
