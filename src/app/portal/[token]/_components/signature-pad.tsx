"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import { cn } from "@/lib/utils/cn";

interface SignaturePadProps {
  onSignature: (dataUrl: string) => void;
  disabled?: boolean;
}

export function SignaturePad({ onSignature, disabled }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasContent, setHasContent] = useState(false);

  // Set up canvas dimensions on mount and resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.scale(dpr, dpr);
        ctx.strokeStyle = "#1a1f16";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
      }
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  const getPosition = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();

      if ("touches" in e) {
        return {
          x: e.touches[0].clientX - rect.left,
          y: e.touches[0].clientY - rect.top,
        };
      }
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    },
    [],
  );

  const startDrawing = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (disabled) return;
      const ctx = canvasRef.current?.getContext("2d");
      if (!ctx) return;

      const pos = getPosition(e);
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      setIsDrawing(true);
      setHasContent(true);
    },
    [disabled, getPosition],
  );

  const draw = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (!isDrawing || disabled) return;
      const ctx = canvasRef.current?.getContext("2d");
      if (!ctx) return;

      const pos = getPosition(e);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    },
    [isDrawing, disabled, getPosition],
  );

  const stopDrawing = useCallback(() => {
    setIsDrawing(false);
  }, []);

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasContent(false);
  };

  const submit = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasContent) return;
    onSignature(canvas.toDataURL("image/png"));
  };

  return (
    <div>
      {/* Signature canvas */}
      <div
        className={cn(
          "relative rounded-sm border bg-white",
          disabled ? "border-river-rock/10" : "border-river-rock/20",
        )}
      >
        <canvas
          ref={canvasRef}
          className="h-48 w-full cursor-crosshair sm:h-56"
          style={{ touchAction: "none" }}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />

        {/* Signature line */}
        <div className="absolute bottom-8 left-8 right-8 border-b border-river-rock/20" />
        <p className="absolute bottom-3 left-8 small-caps text-[10px] tracking-widest text-text-secondary/40">
          Sign above
        </p>
      </div>

      {/* Actions */}
      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={!hasContent || disabled}
          className={cn(
            "small-caps rounded-sm border px-5 py-2.5 text-xs tracking-widest transition-colors",
            hasContent && !disabled
              ? "border-aged-gold bg-aged-gold text-midnight hover:bg-copper"
              : "border-river-rock/20 bg-river-rock/5 text-text-secondary cursor-not-allowed",
          )}
        >
          Sign & Submit
        </button>
        <button
          type="button"
          onClick={clear}
          disabled={disabled}
          className="small-caps rounded-sm border border-river-rock/20 px-4 py-2.5 text-xs tracking-widest text-text-secondary transition-colors hover:border-river-rock/40 hover:text-text-primary"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
