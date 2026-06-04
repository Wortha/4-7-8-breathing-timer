import React, { useState, useEffect, useRef } from 'react';

export default function TimerApp() {
  const [isRunning, setIsRunning] = useState(false);
  const [currentTimerType, setCurrentTimerType] = useState(4);
  const [timeRemaining, setTimeRemaining] = useState(4);
  const [totalElapsedTime, setTotalElapsedTime] = useState(0);
  const [showPopup, setShowPopup] = useState(false);
  const [cycleCount, setCycleCount] = useState(0);
  const [pulse, setPulse] = useState(false);
  const intervalRef = useRef(null);

  const TIMERS = [4, 7, 8];
  const FIVE_MINUTES = 300;
  const CYCLE_TIME = TIMERS.reduce((a, b) => a + b, 0);

  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = setInterval(() => {
      setPulse(true);
      setTimeout(() => setPulse(false), 300);

      setTotalElapsedTime(prev => {
        const newTime = prev + 1;
        
        if (newTime >= FIVE_MINUTES) {
          setIsRunning(false);
          playSound();
          setShowPopup(true);
          return newTime;
        }
        return newTime;
      });

      setTimeRemaining(prev => {
        let newTime = prev - 1;

        if (newTime <= 0) {
          setCurrentTimerType(prevType => {
            const currentIndex = TIMERS.indexOf(prevType);
            const nextIndex = (currentIndex + 1) % TIMERS.length;
            const nextTimer = TIMERS[nextIndex];
            
            if (nextIndex === 0) {
              setCycleCount(c => c + 1);
            }
            
            setTimeRemaining(nextTimer);
            return nextTimer;
          });
          return 0;
        }
        return newTime;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  const playSound = () => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < 3; i++) {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800 + (i * 200);
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime + (i * 0.1));
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + (i * 0.1) + 0.3);

      oscillator.start(audioContext.currentTime + (i * 0.1));
      oscillator.stop(audioContext.currentTime + (i * 0.1) + 0.3);
    }
  };

  const handleStart = () => {
    setIsRunning(true);
  };

  const handleStop = () => {
    setIsRunning(false);
    setCurrentTimerType(4);
    setTimeRemaining(4);
    setTotalElapsedTime(0);
    setCycleCount(0);
    setShowPopup(false);
  };

  const handleContinue = () => {
    setShowPopup(false);
    setTotalElapsedTime(0);
    setIsRunning(true);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const getTimerColor = () => {
    if (currentTimerType === 4) return { bg: '#E6F1FB', border: '#378ADD', text: '#185FA5', light: '#85B7EB' };
    if (currentTimerType === 7) return { bg: '#EAF3DE', border: '#639922', text: '#3B6D11', light: '#97C459' };
    return { bg: '#FAEEDA', border: '#BA7517', text: '#854F0B', light: '#EF9F27' };
  };

  const colors = getTimerColor();
  const progressPercentage = (totalElapsedTime / FIVE_MINUTES) * 100;
  const timerProgressPercentage = (timeRemaining / currentTimerType) * 100;

  return (
    <div style={{ 
      padding: '2rem 1.5rem', 
      maxWidth: '700px', 
      margin: '0 auto',
      background: 'linear-gradient(135deg, rgba(55, 138, 221, 0.05) 0%, rgba(99, 153, 34, 0.05) 100%)',
      minHeight: '100vh',
      borderRadius: '20px'
    }}>
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(55, 138, 221, 0.7); }
          50% { box-shadow: 0 0 0 10px rgba(55, 138, 221, 0); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .timer-pulse {
          animation: pulse 0.3s ease-out;
        }
        .timer-glow {
          animation: glow 1.5s infinite;
        }
        .slide-in {
          animation: slideIn 0.4s ease-out;
        }
        button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        button:active:not(:disabled) {
          transform: translateY(0);
        }
      `}</style>

      <h1 style={{ 
        fontSize: '32px', 
        fontWeight: '600', 
        textAlign: 'center', 
        marginBottom: '0.5rem', 
        background: 'linear-gradient(135deg, #378ADD 0%, #639922 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text'
      }}>
        Breath Monitor Timer
      </h1>
      <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)', marginBottom: '2.5rem', fontSize: '14px' }}>
        Relax with the 4-7-8 timer cycle
      </p>

      <div style={{ 
        background: 'var(--color-background-primary)',
        borderRadius: '20px',
        padding: '2.5rem 2rem',
        marginBottom: '2rem',
        border: '2px solid var(--color-border-tertiary)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Overall progress circle */}
        <svg style={{ position: 'absolute', top: '1rem', right: '1rem', width: '80px', height: '80px' }} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke="var(--color-border-tertiary)" strokeWidth="2" />
          <circle 
            cx="50" 
            cy="50" 
            r="45" 
            fill="none" 
            stroke="#639922" 
            strokeWidth="2"
            strokeDasharray={`${2 * Math.PI * 45}`}
            strokeDashoffset={`${2 * Math.PI * 45 * (1 - progressPercentage / 100)}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s linear', transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
          />
          <text x="50" y="55" textAnchor="middle" fontSize="16" fontWeight="600" fill="#639922">
            {Math.round(progressPercentage)}%
          </text>
        </svg>

        <div style={{ marginBottom: '2.5rem' }}>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: '0 0 1rem', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '600' }}>
            Current Timer
          </p>
          
          {/* Main timer circle */}
          <div style={{
            position: 'relative',
            width: '200px',
            height: '200px',
            margin: '0 auto 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: colors.bg,
            borderRadius: '50%',
            border: `3px solid ${colors.border}`,
            boxShadow: isRunning ? `0 0 30px ${colors.light}40` : 'none',
            className: pulse ? 'timer-pulse' : '',
            animation: isRunning ? 'none' : 'none',
            transition: 'all 0.3s ease'
          }}>
            {/* Inner circle */}
            <svg style={{ position: 'absolute', width: '200px', height: '200px' }} viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="90" fill="none" stroke={`${colors.border}20`} strokeWidth="2" />
              <circle 
                cx="100" 
                cy="100" 
                r="90" 
                fill="none" 
                stroke={colors.border} 
                strokeWidth="3"
                strokeDasharray={`${2 * Math.PI * 90}`}
                strokeDashoffset={`${2 * Math.PI * 90 * (1 - timerProgressPercentage / 100)}`}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 0.3s linear', transform: 'rotate(-90deg)', transformOrigin: '100px 100px' }}
              />
            </svg>

            <div style={{ textAlign: 'center', zIndex: 1 }}>
              <div style={{ 
                fontSize: '80px', 
                fontWeight: '700',
                color: colors.text,
                fontVariantNumeric: 'tabular-nums',
                fontFamily: 'var(--font-mono)',
                lineHeight: '1'
              }}>
                {String(timeRemaining).padStart(2, '0')}
              </div>
              <div style={{ fontSize: '12px', color: colors.text, fontWeight: '600', marginTop: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                {currentTimerType}s
              </div>
            </div>
          </div>

          <p style={{ fontSize: '13px', color: colors.text, margin: '0', textAlign: 'center', fontWeight: '500' }}>
            {isRunning ? '⚡ Timer Running' : '⏸ Paused'}
          </p>
        </div>

        {/* Timer badges */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(3, 1fr)', 
          gap: '12px',
          marginBottom: '2rem'
        }}>
          {[
            { time: 4, color: { bg: '#E6F1FB', border: '#378ADD', text: '#185FA5' } },
            { time: 7, color: { bg: '#EAF3DE', border: '#639922', text: '#3B6D11' } },
            { time: 8, color: { bg: '#FAEEDA', border: '#BA7517', text: '#854F0B' } }
          ].map(({ time, color }) => (
            <div 
              key={time}
              style={{
                padding: '16px',
                borderRadius: '12px',
                background: currentTimerType === time ? color.bg : 'var(--color-background-secondary)',
                border: `2px solid ${currentTimerType === time ? color.border : 'var(--color-border-tertiary)'}`,
                fontSize: '18px',
                fontWeight: '700',
                color: currentTimerType === time ? color.text : 'var(--color-text-secondary)',
                textAlign: 'center',
                transition: 'all 0.3s ease',
                transform: currentTimerType === time ? 'scale(1.08)' : 'scale(1)',
                cursor: 'default'
              }}
            >
              {time}s
            </div>
          ))}
        </div>

        {/* Stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '12px',
          marginBottom: '2rem',
          padding: '1.5rem',
          background: 'var(--color-background-secondary)',
          borderRadius: '12px'
        }}>
          <div>
            <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: '0 0 0.5rem', textTransform: 'uppercase', fontWeight: '600' }}>Elapsed</p>
            <p style={{ fontSize: '20px', fontWeight: '700', color: '#639922', margin: '0', fontFamily: 'var(--font-mono)' }}>{formatTime(totalElapsedTime)}</p>
          </div>
          <div>
            <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: '0 0 0.5rem', textTransform: 'uppercase', fontWeight: '600' }}>Cycles</p>
            <p style={{ fontSize: '20px', fontWeight: '700', color: '#378ADD', margin: '0' }}>{cycleCount}</p>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ 
          marginBottom: '2rem',
          background: 'var(--color-background-secondary)',
          borderRadius: '10px',
          height: '8px',
          overflow: 'hidden'
        }}>
          <div style={{
            height: '100%',
            background: 'linear-gradient(90deg, #378ADD 0%, #639922 50%, #BA7517 100%)',
            width: `${progressPercentage}%`,
            transition: 'width 0.5s linear',
            borderRadius: '10px'
          }} />
        </div>

        {/* Buttons */}
        <div style={{ 
          display: 'flex', 
          gap: '12px',
          justifyContent: 'center'
        }}>
          <button 
            onClick={handleStart}
            disabled={isRunning}
            style={{
              padding: '14px 32px',
              fontSize: '15px',
              fontWeight: '600',
              borderRadius: '10px',
              border: 'none',
              background: isRunning ? 'var(--color-border-tertiary)' : 'linear-gradient(135deg, #378ADD 0%, #1D9E75 100%)',
              color: isRunning ? 'var(--color-text-secondary)' : 'white',
              cursor: isRunning ? 'not-allowed' : 'pointer',
              opacity: isRunning ? 0.5 : 1,
              transition: 'all 0.3s ease',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            ▶ Start
          </button>
          <button 
            onClick={handleStop}
            disabled={!isRunning && totalElapsedTime === 0}
            style={{
              padding: '14px 32px',
              fontSize: '15px',
              fontWeight: '600',
              borderRadius: '10px',
              border: '2px solid var(--color-border-secondary)',
              background: 'transparent',
              color: totalElapsedTime === 0 ? 'var(--color-text-secondary)' : '#E24B4A',
              cursor: totalElapsedTime === 0 ? 'not-allowed' : 'pointer',
              opacity: totalElapsedTime === 0 ? 0.5 : 1,
              transition: 'all 0.3s ease',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            ⏹ Stop
          </button>
        </div>
      </div>

      {showPopup && (
        <div style={{
          minHeight: '400px',
          background: 'rgba(0, 0, 0, 0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '20px',
          padding: '1rem',
          backdropFilter: 'blur(4px)'
        }}>
          <div style={{
            background: 'var(--color-background-primary)',
            borderRadius: '20px',
            border: '2px solid #639922',
            padding: '3rem',
            textAlign: 'center',
            maxWidth: '420px',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            animation: 'slideIn 0.4s ease-out'
          }}>
            <div style={{
              fontSize: '60px',
              marginBottom: '1rem',
              animation: 'pulse 1s ease-in-out infinite'
            }}>
              🎉
            </div>
            <h2 style={{
              fontSize: '24px',
              fontWeight: '700',
              marginBottom: '0.5rem',
              background: 'linear-gradient(135deg, #378ADD 0%, #639922 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              5 minutes completed!
            </h2>
            <p style={{
              fontSize: '16px',
              color: 'var(--color-text-secondary)',
              marginBottom: '2rem',
              lineHeight: '1.6'
            }}>
              Great work! You've completed <span style={{ fontWeight: '700', color: '#378ADD' }}>{cycleCount}</span> full cycle{cycleCount !== 1 ? 's' : ''} of the timers.
            </p>
            <p style={{
              fontSize: '14px',
              color: 'var(--color-text-secondary)',
              marginBottom: '2rem'
            }}>
              Keep going or take a break?
            </p>
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'center'
            }}>
              <button 
                onClick={handleContinue}
                style={{
                  padding: '12px 28px',
                  fontSize: '15px',
                  fontWeight: '700',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #639922 0%, #1D9E75 100%)',
                  color: 'white',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                🔄 Continue
              </button>
              <button 
                onClick={handleStop}
                style={{
                  padding: '12px 28px',
                  fontSize: '15px',
                  fontWeight: '700',
                  borderRadius: '10px',
                  border: '2px solid #E24B4A',
                  background: 'transparent',
                  color: '#E24B4A',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                ✋ Stop
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
