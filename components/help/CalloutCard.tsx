"use client";

import type { CalloutCardProps } from "@/types";

/* ─── Shared nav button styles ─────────────────────────────── */
const navBase = "h-8 px-3 rounded-md text-xs font-semibold transition-colors";
const btnSecondary = `${navBase} bg-surface-container hover:bg-surface-container-high text-on-surface`;
const btnPrimary = `${navBase} bg-primary text-on-primary hover:bg-primary/90`;

export default function CalloutCard({
  step,
  position,
  stepIndex,
  totalVisible,
  hasPrev,
  onPrev,
  onNext,
}: CalloutCardProps) {
  const isArrowTop = position.arrowDirection === "top";
  const isArrowBottom = position.arrowDirection === "bottom";
  const isArrowLeft = position.arrowDirection === "left";
  const isArrowRight = position.arrowDirection === "right";

  const translateX = isArrowTop || isArrowBottom ? "-50%" : "0";
  const translateY = isArrowLeft || isArrowRight ? "-50%" : "0";

  return (
    <>
      <div
        className="fixed z-[210]"
        style={{
          top: position.top,
          left: position.left,
          transform: `translate(${translateX}, ${translateY})`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`callout-card arrow-${position.arrowDirection}`}>
          <div className="flex items-start gap-2 mb-2">
            <span className="text-[10px] font-semibold text-on-surface-variant tabular-nums mt-0.5 shrink-0">
              {stepIndex + 1}/{totalVisible}
            </span>
            <p className="text-sm md:text-base text-on-surface font-sans leading-relaxed">
              {step.text}
            </p>
          </div>

          <div className="flex items-center justify-between mt-3">
            {hasPrev ? (
              <button onClick={onPrev} className={btnSecondary}>
                ← Anterior
              </button>
            ) : (
              <span />
            )}

            <button onClick={onNext} className={btnPrimary}>
              Siguiente →
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
				.callout-card {
					background: var(--color-surface-container-high);
					border: 1px solid var(--color-outline-variant);
					border-radius: 8px;
					padding: 14px 16px;
					max-width: 260px;
					position: relative;
				}

				.arrow-top::after {
					content: "";
					position: absolute;
					top: -8px;
					left: 50%;
					transform: translateX(-50%);
					border-left: 8px solid transparent;
					border-right: 8px solid transparent;
					border-bottom: 8px solid var(--color-surface-container-high);
				}

				.arrow-bottom::after {
					content: "";
					position: absolute;
					bottom: -8px;
					left: 50%;
					transform: translateX(-50%);
					border-left: 8px solid transparent;
					border-right: 8px solid transparent;
					border-top: 8px solid var(--color-surface-container-high);
				}

				.arrow-left::after {
					content: "";
					position: absolute;
					left: -8px;
					top: 50%;
					transform: translateY(-50%);
					border-top: 8px solid transparent;
					border-bottom: 8px solid transparent;
					border-right: 8px solid var(--color-surface-container-high);
				}

				.arrow-right::after {
					content: "";
					position: absolute;
					right: -8px;
					top: 50%;
					transform: translateY(-50%);
					border-top: 8px solid transparent;
					border-bottom: 8px solid transparent;
					border-left: 8px solid var(--color-surface-container-high);
				}

				@media (max-width: 767px) {
					.callout-card {
						max-width: min(calc(100vw - 48px), 260px);
					}
				}

				@media (max-width: 359px) {
					.callout-card {
						padding: 10px 12px;
					}
					.callout-card p {
						font-size: 12px;
					}
				}
			`}</style>
    </>
  );
}
