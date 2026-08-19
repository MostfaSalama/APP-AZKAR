import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Sun, Moon, RotateCcw, ChevronRight, ChevronLeft, Check, Sparkles, Volume2, Share2, Info, X } from 'lucide-react';
import { MORNING, EVENING } from './data/azkar';

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const toArabicDigits = (num) =>
  String(num)
    .split('')
    .map((c) => (/\d/.test(c) ? AR_DIGITS[+c] : c))
    .join('');

const arcPoint = (t) => ({
  x: 4 + t * 92,
  y: 34 - 30 * Math.sin(t * Math.PI),
});

const haptic = () => {
  try {
    if (navigator.vibrate) navigator.vibrate(12);
  } catch {}
};

export default function App() {
  const [mode, setMode] = useState('morning');
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(() => MORNING.map((d) => d.n));
  const [justTapped, setJustTapped] = useState(false);
  const [cardDir, setCardDir] = useState('right');
  const [showFajr, setShowFajr] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const cardRef = useRef(null);

  const list = mode === 'morning' ? MORNING : EVENING;
  const isMorning = mode === 'morning';
  const total = list.length;
  const doneCount = remaining.filter((r) => r === 0).length;
  const progress = doneCount / total;
  const current = list[index];
  const curRemaining = remaining[index];
  const isDone = curRemaining === 0;
  const allDone = doneCount === total;

  useEffect(() => {
    setIndex(0);
    setRemaining(list.map((d) => d.n));
  }, [mode]);

  const tap = useCallback(() => {
    if (curRemaining === 0) return;
    haptic();
    setJustTapped(true);
    setTimeout(() => setJustTapped(false), 150);
    setRemaining((prev) => {
      const next = [...prev];
      next[index] = Math.max(0, next[index] - 1);
      if (next[index] === 0 && index < total - 1) {
        setTimeout(() => {
          setCardDir('left');
          setIndex((i) => Math.min(total - 1, i + 1));
        }, 350);
      }
      return next;
    });
  }, [curRemaining, index, total]);

  const goNext = useCallback(() => {
    if (index < total - 1) {
      setCardDir('left');
      setIndex((i) => i + 1);
    }
  }, [index, total]);

  const goPrev = useCallback(() => {
    if (index > 0) {
      setCardDir('right');
      setIndex((i) => i - 1);
    }
  }, [index]);

  const resetAll = useCallback(() => {
    setRemaining(list.map((d) => d.n));
    setIndex(0);
  }, [list]);

  const shareText = useCallback(() => {
    const text = `${current.t}\n${current.s ? current.s + '\n' : ''}${current.v ? current.v : ''}\n\n- أذكار الصباح والمساء`;
    if (navigator.share) {
      navigator.share({ title: 'أذكار', text }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(text);
    }
  }, [current]);

  const { x, y } = arcPoint(progress);

  const palette = isMorning
    ? {
        bg: 'linear-gradient(170deg, #F0F7FA 0%, #FFF8F0 40%, #FEF3E2 100%)',
        bgSolid: '#F0F7FA',
        ink: '#1A2332',
        sub: '#6B7C85',
        card: 'rgba(255,255,255,0.82)',
        cardBorder: 'rgba(224,164,88,0.25)',
        accent: '#D4873F',
        accentLight: '#F5E6D0',
        accentSoft: 'rgba(212,135,63,0.12)',
        chip: 'rgba(255,255,255,0.6)',
        shadow: '0 8px 32px rgba(180,140,80,0.10)',
        glow: 'rgba(212,135,63,0.18)',
        progressBg: 'rgba(212,135,63,0.1)',
        activeText: '#3A2510',
      }
    : {
        bg: 'linear-gradient(170deg, #0D0F1A 0%, #1A1035 40%, #2D1B50 100%)',
        bgSolid: '#0D0F1A',
        ink: '#F0ECE3',
        sub: '#A99DC8',
        card: 'rgba(255,255,255,0.06)',
        cardBorder: 'rgba(232,185,106,0.18)',
        accent: '#E8B96A',
        accentLight: '#3D2D55',
        accentSoft: 'rgba(232,185,106,0.10)',
        chip: 'rgba(255,255,255,0.07)',
        shadow: '0 8px 32px rgba(0,0,0,0.35)',
        glow: 'rgba(232,185,106,0.12)',
        progressBg: 'rgba(232,185,106,0.08)',
        activeText: '#1A1035',
      };

  return (
    <div
      dir="rtl"
      style={{
        minHeight: '100dvh',
        background: palette.bg,
        fontFamily: "'Cairo', 'Noto Naskh Arabic', sans-serif",
        color: palette.ink,
        transition: 'background 600ms cubic-bezier(0.22,1,0.36,1), color 400ms ease',
        display: 'flex',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Ambient glow orbs */}
      <div style={{
        position: 'absolute', width: 300, height: 300, borderRadius: '50%',
        background: `radial-gradient(circle, ${palette.glow} 0%, transparent 70%)`,
        top: -80, right: -60, filter: 'blur(60px)',
        animation: 'glow 8s ease-in-out infinite',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', width: 250, height: 250, borderRadius: '50%',
        background: `radial-gradient(circle, ${isMorning ? 'rgba(143,185,201,0.12)' : 'rgba(108,92,168,0.12)'} 0%, transparent 70%)`,
        bottom: 60, left: -60, filter: 'blur(50px)',
        animation: 'glow 10s ease-in-out infinite 3s',
        pointerEvents: 'none',
      }} />

      <div style={{
        width: '100%', maxWidth: 520,
        padding: 'env(safe-area-inset-top, 16px) 18px env(safe-area-inset-bottom, 24px)',
        position: 'relative', zIndex: 1,
      }}>
        {/* Header */}
        <div className="animate-fade-in-up" style={{ textAlign: 'center', marginBottom: 8, paddingTop: 4 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: palette.accentSoft, borderRadius: 999,
            padding: '5px 14px', marginBottom: 8,
          }}>
            <span style={{ fontSize: 11, color: palette.accent, fontWeight: 700, letterSpacing: 0.5 }}>
              حصن المسلم اليومي
            </span>
          </div>
          <h1 style={{
            fontSize: 28, fontWeight: 900, margin: 0,
            background: isMorning
              ? 'linear-gradient(135deg, #1A2332 0%, #D4873F 100%)'
              : 'linear-gradient(135deg, #F0ECE3 0%, #E8B96A 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            أذكار {isMorning ? 'الصباح' : 'المساء'}
          </h1>
        </div>

        {/* Sky arc progress */}
        <div style={{ position: 'relative', height: 82, margin: '8px 0 2px' }} className="animate-fade-in-up">
          <svg viewBox="0 0 100 40" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
            <defs>
              <linearGradient id="arcGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={palette.accent} stopOpacity="0.15" />
                <stop offset="50%" stopColor={palette.accent} stopOpacity="0.4" />
                <stop offset="100%" stopColor={palette.accent} stopOpacity="0.15" />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="1.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path
              d="M 4 34 Q 50 -8 96 34"
              fill="none"
              stroke="url(#arcGrad)"
              strokeWidth="0.6"
              strokeDasharray="1.5 2.5"
              strokeLinecap="round"
            />
            <circle
              cx={x} cy={y} r="2.8"
              fill={palette.accent}
              filter="url(#glow)"
              style={{ transition: 'cx 600ms cubic-bezier(0.22,1,0.36,1), cy 600ms cubic-bezier(0.22,1,0.36,1)' }}
            />
            <circle
              cx={x} cy={y} r="1.2"
              fill="white"
              opacity="0.9"
              style={{ transition: 'cx 600ms cubic-bezier(0.22,1,0.36,1), cy 600ms cubic-bezier(0.22,1,0.36,1)' }}
            />
          </svg>
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end',
            justifyContent: 'space-between', padding: '0 4px 0',
            color: palette.sub, fontSize: 10, fontWeight: 600,
          }}>
            <span>{isMorning ? 'الشروق' : 'المغرب'}</span>
            <span style={{ opacity: 0.6 }}>{Math.round(progress * 100)}%</span>
            <span>{isMorning ? 'الظهيرة' : 'منتصف الليل'}</span>
          </div>
        </div>

        {/* Mode switcher */}
        <div
          className="animate-fade-in-up"
          style={{
            display: 'flex', background: palette.chip,
            borderRadius: 16, padding: 4, gap: 4,
            marginBottom: 20,
            border: `1px solid ${palette.cardBorder}`,
            backdropFilter: 'blur(20px)',
          }}
        >
          {[
            { key: 'morning', label: 'أذكار الصباح', Icon: Sun },
            { key: 'evening', label: 'أذكار المساء', Icon: Moon },
          ].map(({ key, label, Icon }) => {
            const active = mode === key;
            return (
              <button
                key={key}
                onClick={() => { setMode(key); }}
                style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                  padding: '12px 0', borderRadius: 13,
                  border: 'none', cursor: 'pointer',
                  fontFamily: "'Cairo', sans-serif", fontWeight: 700, fontSize: 13.5,
                  color: active ? palette.activeText : palette.sub,
                  background: active
                    ? `linear-gradient(135deg, ${palette.accent} 0%, ${isMorning ? '#C47A35' : '#D4A55A'} 100%)`
                    : 'transparent',
                  boxShadow: active ? `0 4px 16px ${palette.glow}` : 'none',
                  transition: 'all 300ms cubic-bezier(0.22,1,0.36,1)',
                  transform: active ? 'scale(1)' : 'scale(0.98)',
                }}
              >
                <Icon size={16} strokeWidth={2.5} />
                {label}
              </button>
            );
          })}
        </div>

        {/* Completion state */}
        {allDone ? (
          <div
            className="animate-scale-in"
            style={{
              background: palette.card,
              border: `1px solid ${palette.cardBorder}`,
              borderRadius: 28,
              padding: '48px 28px',
              textAlign: 'center',
              backdropFilter: 'blur(20px)',
              boxShadow: palette.shadow,
            }}
          >
            <div style={{
              width: 72, height: 72, borderRadius: '50%',
              background: `linear-gradient(135deg, ${palette.accent} 0%, ${isMorning ? '#E8C96A' : '#D4873F'} 100%)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px',
              boxShadow: `0 8px 24px ${palette.glow}`,
            }}>
              <Check size={32} color="white" strokeWidth={3} />
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>
              أتممتَ أذكار {isMorning ? 'الصباح' : 'المساء'}
            </div>
            <div style={{ fontSize: 15, color: palette.sub, marginBottom: 28, lineHeight: 1.8 }}>
              تقبّل الله منك، جعلها الله في ميزان حسناتك
            </div>
            <button
              onClick={resetAll}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: `linear-gradient(135deg, ${palette.accent} 0%, ${isMorning ? '#C47A35' : '#D4A55A'} 100%)`,
                border: 'none', color: 'white',
                borderRadius: 14, padding: '14px 28px',
                fontFamily: "'Cairo', sans-serif", fontWeight: 700, fontSize: 15,
                cursor: 'pointer',
                boxShadow: `0 6px 20px ${palette.glow}`,
                transition: 'transform 200ms ease',
              }}
              onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.96)'}
              onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <RotateCcw size={16} /> إعادة من البداية
            </button>
          </div>
        ) : (
          <>
            {/* Progress info */}
            <div
              className="animate-fade-in-up"
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                fontSize: 12.5, color: palette.sub, marginBottom: 10, padding: '0 4px',
                fontWeight: 600,
              }}
            >
              <span>{toArabicDigits(index + 1)} / {toArabicDigits(total)}</span>
              <div style={{
                height: 4, width: 80, borderRadius: 4,
                background: palette.progressBg, overflow: 'hidden',
              }}>
                <div style={{
                  height: '100%', borderRadius: 4,
                  width: `${progress * 100}%`,
                  background: `linear-gradient(90deg, ${palette.accent}, ${isMorning ? '#E8C96A' : '#D4873F'})`,
                  transition: 'width 500ms cubic-bezier(0.22,1,0.36,1)',
                }} />
              </div>
              <span>{Math.round(progress * 100)}% مكتمل</span>
            </div>

            {/* Dhikr card */}
            <div
              key={index}
              ref={cardRef}
              className={`card-anim animate-${cardDir === 'right' ? 'slide-right' : 'slide-left'}`}
              style={{
                background: palette.card,
                border: `1px solid ${isDone ? palette.accent : palette.cardBorder}`,
                borderRadius: 28,
                padding: '28px 24px 24px',
                backdropFilter: 'blur(20px)',
                boxShadow: isDone ? `0 0 0 2px ${palette.accentSoft}, ${palette.shadow}` : palette.shadow,
                transition: 'border-color 300ms ease, box-shadow 300ms ease',
              }}
            >
              {/* Source label */}
              {current.s && (
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  background: palette.accentSoft, borderRadius: 10,
                  padding: '5px 12px', marginBottom: 14,
                  fontSize: 11.5, fontWeight: 700, color: palette.accent,
                  margin: '0 auto 14px', display: 'flex', justifyContent: 'center',
                }}>
                  <Sparkles size={11} />
                  {current.s}
                </div>
              )}

              {/* Dhikr text */}
              <div
                className="dhikr-text"
                style={{
                  fontSize: 22, textAlign: 'center', fontWeight: 500,
                  lineHeight: 2.3, padding: '4px 0',
                }}
              >
                {current.t}
              </div>

              {/* Virtue */}
              {current.v && (
                <div style={{
                  marginTop: 18, paddingTop: 16,
                  borderTop: `1px dashed ${palette.cardBorder}`,
                  fontSize: 13, color: palette.sub, lineHeight: 1.9,
                  textAlign: 'center', display: 'flex', alignItems: 'flex-start', gap: 6,
                  justifyContent: 'center',
                }}>
                  <Sparkles size={12} style={{ marginTop: 4, color: palette.accent, flexShrink: 0 }} />
                  <span>{current.v}</span>
                </div>
              )}

              {/* Tasbih counter */}
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 26 }}>
                <button
                  onClick={tap}
                  aria-label="عدّ التكرار"
                  style={{
                    width: 90, height: 90, borderRadius: '50%',
                    border: `2.5px solid ${isDone ? 'transparent' : palette.accent}`,
                    background: isDone
                      ? `linear-gradient(135deg, ${palette.accent}, ${isMorning ? '#E8C96A' : '#D4873F'})`
                      : justTapped ? palette.accentSoft : 'transparent',
                    color: isDone ? 'white' : palette.ink,
                    fontFamily: "'Cairo', sans-serif", fontWeight: 900, fontSize: 26,
                    cursor: curRemaining === 0 ? 'default' : 'pointer',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    lineHeight: 1, outline: 'none',
                    transform: justTapped ? 'scale(0.9)' : 'scale(1)',
                    transition: 'transform 150ms cubic-bezier(0.22,1,0.36,1), background 300ms ease, border-color 300ms ease',
                    boxShadow: isDone ? `0 6px 20px ${palette.glow}` : 'none',
                  }}
                >
                  {isDone ? (
                    <Check size={28} strokeWidth={3} />
                  ) : (
                    <>
                      <span>{toArabicDigits(curRemaining)}</span>
                      <span style={{ fontSize: 9, fontWeight: 600, color: palette.sub, marginTop: 2 }}>تبقّى</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Navigation */}
            <div className="animate-fade-in-up" style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button
                onClick={goPrev}
                disabled={index === 0}
                style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  padding: '14px 0', borderRadius: 16,
                  border: `1px solid ${palette.cardBorder}`,
                  background: palette.card, backdropFilter: 'blur(10px)',
                  color: index === 0 ? palette.sub : palette.ink,
                  opacity: index === 0 ? 0.4 : 1,
                  fontFamily: "'Cairo', sans-serif", fontWeight: 700, fontSize: 14,
                  cursor: index === 0 ? 'default' : 'pointer',
                  transition: 'all 200ms ease',
                }}
              >
                <ChevronRight size={18} /> السابق
              </button>
              <button
                onClick={shareText}
                style={{
                  width: 48, height: 48, borderRadius: 16,
                  border: `1px solid ${palette.cardBorder}`,
                  background: palette.card, backdropFilter: 'blur(10px)',
                  color: palette.sub,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', transition: 'all 200ms ease',
                }}
              >
                <Share2 size={16} />
              </button>
              <button
                onClick={goNext}
                disabled={index === total - 1}
                style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  padding: '14px 0', borderRadius: 16, border: 'none',
                  background: index === total - 1
                    ? palette.chip
                    : `linear-gradient(135deg, ${palette.accent} 0%, ${isMorning ? '#C47A35' : '#D4A55A'} 100%)`,
                  color: index === total - 1 ? palette.sub : 'white',
                  fontFamily: "'Cairo', sans-serif", fontWeight: 700, fontSize: 14,
                  cursor: index === total - 1 ? 'default' : 'pointer',
                  boxShadow: index < total - 1 ? `0 4px 12px ${palette.glow}` : 'none',
                  transition: 'all 200ms ease',
                }}
              >
                التالي <ChevronLeft size={18} />
              </button>
            </div>

            {/* Reset */}
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <button
                onClick={resetAll}
                style={{
                  background: 'none', border: 'none',
                  color: palette.sub, fontSize: 12,
                  fontFamily: "'Cairo', sans-serif", fontWeight: 600,
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  cursor: 'pointer', opacity: 0.7,
                  transition: 'opacity 200ms ease',
                }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                onMouseLeave={(e) => e.currentTarget.style.opacity = 0.7}
              >
                <RotateCcw size={12} /> إعادة تعيين العدّاد
              </button>
            </div>

            {/* Dot indicators */}
            <div style={{
              display: 'flex', justifyContent: 'center', gap: 4,
              marginTop: 16, flexWrap: 'wrap', padding: '0 20px',
            }}>
              {list.map((_, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setCardDir(i > index ? 'left' : 'right');
                    setIndex(i);
                  }}
                  style={{
                    width: i === index ? 20 : 6,
                    height: 6,
                    borderRadius: 6,
                    border: 'none',
                    background: remaining[i] === 0
                      ? palette.accent
                      : i === index
                        ? palette.ink
                        : palette.sub,
                    opacity: i === index ? 1 : remaining[i] === 0 ? 0.6 : 0.25,
                    cursor: 'pointer',
                    transition: 'all 300ms ease',
                    padding: 0,
                  }}
                />
              ))}
            </div>
          </>
        )}

        {/* Footer */}
        <div style={{
          textAlign: 'center', marginTop: 24, paddingBottom: 8,
          color: palette.sub, fontSize: 11, fontWeight: 500, opacity: 0.5,
        }}>
          سبحان الله وبحمده
        </div>
      </div>
    </div>
  );
}
