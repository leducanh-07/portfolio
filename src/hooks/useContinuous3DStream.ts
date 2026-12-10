'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type React from 'react';
import type {
  StreamStageHandlers,
  UseContinuous3DStreamOptions,
  UseContinuous3DStreamReturn,
} from '@/types/portfolio';

export function wrapIndex(index: number, itemCount: number): number {
  if (itemCount <= 0) return 0;
  return ((Math.round(index) % itemCount) + itemCount) % itemCount;
}

export function wrapOffset(
  itemIndex: number,
  phase: number,
  itemCount: number
): number {
  if (itemCount <= 0) return 0;
  let d = (((itemIndex - phase) % itemCount) + itemCount) % itemCount;
  if (d >= itemCount / 2) {
    d -= itemCount;
  }
  return d;
}

function useMediaQuery(query: string, serverFallback: boolean): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (
        typeof window === 'undefined' ||
        typeof window.matchMedia !== 'function'
      ) {
        return () => {};
      }
      const mql = window.matchMedia(query);
      const handler = () => {
        onStoreChange();
      };
      if (typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', handler);
        return () => mql.removeEventListener('change', handler);
      }
      if (typeof mql.addListener === 'function') {
        mql.addListener(handler);
        return () => mql.removeListener(handler);
      }
      return () => {};
    },
    [query]
  );

  const getSnapshot = useCallback(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return serverFallback;
    }
    return window.matchMedia(query).matches;
  }, [query, serverFallback]);

  const getServerSnapshot = useCallback(() => serverFallback, [serverFallback]);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)', false);
}

export function useFinePointer(): boolean {
  return useMediaQuery('(pointer: fine)', true);
}

export function useDesktopWidth(): boolean {
  return useMediaQuery('(min-width: 640px)', true);
}

export function useContinuous3DStream(
  options: UseContinuous3DStreamOptions
): UseContinuous3DStreamReturn {
  const {
    itemCount,
    initialIndex = 0,
    speed = 0.24,
    paused = false,
    reducedMotion,
    dragSensitivity = 220,
    onFrame,
  } = options;

  const systemReducedMotion = usePrefersReducedMotion();
  const effectiveReducedMotion = reducedMotion ?? systemReducedMotion;
  const safeSensitivity = dragSensitivity > 0 ? dragSensitivity : 220;

  const [activeIndex, setActiveIndex] = useState<number>(() =>
    wrapIndex(initialIndex, itemCount)
  );

  const phaseRef = useRef<number>(initialIndex);
  const velocityRef = useRef<number>(0);
  const targetPhaseRef = useRef<number | null>(null);
  const activeIndexRef = useRef<number>(wrapIndex(initialIndex, itemCount));

  const isHoveredRef = useRef<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const pausedRef = useRef<boolean>(paused);
  const speedRef = useRef<number>(speed);
  const onFrameRef = useRef<((phase: number, activeIndex: number) => void) | undefined>(
    onFrame
  );
  const lastTimeRef = useRef<number | null>(null);

  const activePointerIdRef = useRef<number | null>(null);
  const hasCapturedPointerRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const lastPointerXRef = useRef<number>(0);
  const dragAccumulatedPxRef = useRef<number>(0);
  const lastPointerTimeRef = useRef<number>(0);
  const didDragRef = useRef<boolean>(false);
  const dragResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    onFrameRef.current = onFrame;
    onFrame?.(phaseRef.current, activeIndexRef.current);
  }, [onFrame]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    return () => {
      if (dragResetTimerRef.current !== null) {
        clearTimeout(dragResetTimerRef.current);
        dragResetTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    onFrameRef.current?.(phaseRef.current, activeIndexRef.current);

    if (itemCount < 2 || effectiveReducedMotion) {
      lastTimeRef.current = null;
      return;
    }

    let rafId = 0;

    const tick = (now: number) => {
      let dt = 0.016;
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      } else {
        dt = Math.min(
          0.05,
          Math.max(0.001, (now - lastTimeRef.current) / 1000)
        );
        lastTimeRef.current = now;
      }

      if (targetPhaseRef.current !== null) {
        const diff = targetPhaseRef.current - phaseRef.current;
        if (Math.abs(diff) < 0.002) {
          phaseRef.current = targetPhaseRef.current;
          targetPhaseRef.current = null;
          velocityRef.current = 0;
        } else {
          phaseRef.current += diff * Math.min(1, dt * 8.5);
        }
      } else {
        const shouldBrake =
          pausedRef.current || isHoveredRef.current || isDraggingRef.current;
        const targetVelocity = shouldBrake ? 0 : speedRef.current;
        const lerpFactor =
          targetVelocity === 0
            ? Math.min(1, dt * 7.5)
            : Math.min(1, dt * 3.0);
        velocityRef.current += (targetVelocity - velocityRef.current) * lerpFactor;
        phaseRef.current += velocityRef.current * dt;

        if (Math.abs(phaseRef.current) > itemCount * 1000) {
          phaseRef.current =
            ((phaseRef.current % itemCount) + itemCount) % itemCount;
        }
      }

      const nextActive =
        targetPhaseRef.current !== null
          ? wrapIndex(targetPhaseRef.current, itemCount)
          : wrapIndex(phaseRef.current, itemCount);

      if (nextActive !== activeIndexRef.current) {
        activeIndexRef.current = nextActive;
        setActiveIndex(nextActive);
      }

      onFrameRef.current?.(phaseRef.current, activeIndexRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      lastTimeRef.current = null;
    };
  }, [itemCount, effectiveReducedMotion, paused]);

  const focusTo = useCallback(
    (index: number) => {
      if (itemCount <= 0) return;
      const wrapped = wrapIndex(index, itemCount);
      const delta = wrapOffset(wrapped, phaseRef.current, itemCount);
      const target = phaseRef.current + delta;

      activeIndexRef.current = wrapped;
      setActiveIndex(wrapped);

      if (effectiveReducedMotion) {
        phaseRef.current = target;
        targetPhaseRef.current = null;
        velocityRef.current = 0;
        onFrameRef.current?.(phaseRef.current, activeIndexRef.current);
      } else {
        targetPhaseRef.current = target;
      }
    },
    [itemCount, effectiveReducedMotion]
  );

  const stepBy = useCallback(
    (delta: number) => {
      if (itemCount <= 0) return;
      const base =
        targetPhaseRef.current !== null
          ? targetPhaseRef.current
          : Math.round(phaseRef.current);
      const target = base + delta;
      const wrapped = wrapIndex(target, itemCount);

      activeIndexRef.current = wrapped;
      setActiveIndex(wrapped);

      if (effectiveReducedMotion) {
        phaseRef.current = target;
        targetPhaseRef.current = null;
        velocityRef.current = 0;
        onFrameRef.current?.(phaseRef.current, activeIndexRef.current);
      } else {
        targetPhaseRef.current = target;
      }
    },
    [itemCount, effectiveReducedMotion]
  );

  const resetPhase = useCallback(
    (index = 0) => {
      const wrapped = wrapIndex(index, itemCount);
      phaseRef.current = index;
      targetPhaseRef.current = null;
      velocityRef.current = 0;
      activeIndexRef.current = wrapped;
      setActiveIndex(wrapped);
      onFrameRef.current?.(phaseRef.current, activeIndexRef.current);
    },
    [itemCount]
  );

  const didDragRecently = useCallback(() => didDragRef.current, []);

  const clearDragFlag = useCallback(() => {
    didDragRef.current = false;
    if (dragResetTimerRef.current !== null) {
      clearTimeout(dragResetTimerRef.current);
      dragResetTimerRef.current = null;
    }
  }, []);

  const scheduleDragReset = useCallback(() => {
    didDragRef.current = true;
    if (dragResetTimerRef.current !== null) {
      clearTimeout(dragResetTimerRef.current);
    }
    dragResetTimerRef.current = setTimeout(() => {
      didDragRef.current = false;
      dragResetTimerRef.current = null;
    }, 0);
  }, []);

  const stageHandlers: StreamStageHandlers = useMemo(
    () => ({
      onMouseEnter: () => {
        isHoveredRef.current = true;
      },
      onMouseLeave: () => {
        isHoveredRef.current = false;
      },
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        if (!Number.isFinite(e.clientX) || itemCount < 2) return;
        const targetEl = e.target as HTMLElement | null;
        if (
          targetEl?.closest(
            'a, input, textarea, [data-no-drag="true"], button:not([data-lab-card="true"])'
          )
        ) {
          return;
        }

        clearDragFlag();
        isDraggingRef.current = true;
        activePointerIdRef.current =
          typeof e.pointerId === 'number' ? e.pointerId : null;
        hasCapturedPointerRef.current = false;
        dragStartXRef.current = e.clientX;
        lastPointerXRef.current = e.clientX;
        dragAccumulatedPxRef.current = 0;
        lastPointerTimeRef.current =
          typeof performance !== 'undefined' ? performance.now() : Date.now();
        targetPhaseRef.current = null;
        velocityRef.current = 0;
      },
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
        if (!isDraggingRef.current || !Number.isFinite(e.clientX)) return;
        if (
          activePointerIdRef.current !== null &&
          typeof e.pointerId === 'number' &&
          e.pointerId !== activePointerIdRef.current
        ) {
          return;
        }

        const dx = e.clientX - lastPointerXRef.current;
        lastPointerXRef.current = e.clientX;
        dragAccumulatedPxRef.current += Math.abs(dx);

        if (
          dragAccumulatedPxRef.current > 8 &&
          !hasCapturedPointerRef.current &&
          activePointerIdRef.current !== null
        ) {
          try {
            e.currentTarget.setPointerCapture?.(activePointerIdRef.current);
          } catch {
            // Ignore environments where pointer capture is unavailable
          }
          hasCapturedPointerRef.current = true;
        }

        const now =
          typeof performance !== 'undefined' ? performance.now() : Date.now();
        const dt = Math.max(0.008, (now - lastPointerTimeRef.current) / 1000);
        lastPointerTimeRef.current = now;

        const deltaPhase = -dx / safeSensitivity;
        phaseRef.current += deltaPhase;
        const flickVelocity = Math.max(
          -3.5,
          Math.min(3.5, deltaPhase / dt)
        );
        velocityRef.current = flickVelocity;

        const nextActive = wrapIndex(phaseRef.current, itemCount);
        if (nextActive !== activeIndexRef.current) {
          activeIndexRef.current = nextActive;
          setActiveIndex(nextActive);
        }
        onFrameRef.current?.(phaseRef.current, activeIndexRef.current);
      },
      onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
        if (!isDraggingRef.current) return;
        if (
          activePointerIdRef.current !== null &&
          typeof e.pointerId === 'number' &&
          e.pointerId !== activePointerIdRef.current
        ) {
          return;
        }

        isDraggingRef.current = false;

        if (
          hasCapturedPointerRef.current &&
          activePointerIdRef.current !== null
        ) {
          try {
            e.currentTarget.releasePointerCapture?.(activePointerIdRef.current);
          } catch {
            // Ignore release errors
          }
        }
        hasCapturedPointerRef.current = false;
        activePointerIdRef.current = null;

        if (dragAccumulatedPxRef.current === 0 && Number.isFinite(e.clientX)) {
          const totalDx = e.clientX - dragStartXRef.current;
          if (Math.abs(totalDx) >= 40) {
            scheduleDragReset();
            stepBy(totalDx < 0 ? 1 : -1);
          }
        } else if (dragAccumulatedPxRef.current > 8) {
          scheduleDragReset();
          if (effectiveReducedMotion) {
            const snapped = Math.round(phaseRef.current);
            phaseRef.current = snapped;
            velocityRef.current = 0;
            const nextActive = wrapIndex(snapped, itemCount);
            if (nextActive !== activeIndexRef.current) {
              activeIndexRef.current = nextActive;
              setActiveIndex(nextActive);
            }
            onFrameRef.current?.(phaseRef.current, activeIndexRef.current);
          }
        }
      },
      onPointerCancel: (e: React.PointerEvent<HTMLElement>) => {
        if (!isDraggingRef.current) return;
        if (
          activePointerIdRef.current !== null &&
          typeof e.pointerId === 'number' &&
          e.pointerId !== activePointerIdRef.current
        ) {
          return;
        }

        isDraggingRef.current = false;
        if (
          hasCapturedPointerRef.current &&
          activePointerIdRef.current !== null
        ) {
          try {
            e.currentTarget.releasePointerCapture?.(activePointerIdRef.current);
          } catch {
            // Ignore release errors
          }
        }
        hasCapturedPointerRef.current = false;
        activePointerIdRef.current = null;
        velocityRef.current = 0;
      },
      onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepBy(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepBy(-1);
        }
      },
    }),
    [
      itemCount,
      safeSensitivity,
      effectiveReducedMotion,
      clearDragFlag,
      scheduleDragReset,
      stepBy,
    ]
  );

  return {
    activeIndex,
    phaseRef,
    velocityRef,
    focusTo,
    stepBy,
    resetPhase,
    didDragRecently,
    clearDragFlag,
    stageHandlers,
  };
}
