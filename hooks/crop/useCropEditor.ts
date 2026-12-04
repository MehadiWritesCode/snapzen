"use client";

/*
 * Snapzen - A client-side AI background remover and image toolkit
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { useEffect, useRef, useState } from "react";
import type React from "react";
import type {
  DragMode,
  DragState,
  PanelKey,
  Pt,
  Rect,
  ViewMode,
} from "@/types/crop";
import { loadImage } from "@/lib/imageResize";
import { formatBytes } from "@/lib/imageCompress";
import {
  ARROWS,
  MAX_FILE_BYTES,
  MAX_ZOOM,
  getAspects,
} from "@/lib/crop/constants";
import {
  clamp,
  findInsertIndex,
  getZoomFrame,
  initialRect,
  presetPoints,
  resizeRect,
  scaleRect,
} from "@/lib/crop/geometry";
import { useCropHistory } from "./useCropHistory";
import { useCropExport } from "./useCropExport";
import { useStageMetrics } from "./useStageMetrics";
import { useWheelZoom } from "./useWheelZoom";

export function useCropEditor() {
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rect, setRect] = useState<Rect>({ x: 0, y: 0, w: 1, h: 1 });
  const [aspectKey, setAspectKey] = useState("free");
  // Corner radius — shorter side er % hisebe (0 = square, 50 = full circle/pill)
  const [radius, setRadius] = useState(0);
  // Shape mode: "rect" = normal box, baki shob (custom/star/...) = dot polygon
  const [shapeKey, setShapeKey] = useState("rect");
  // "free" = corner/edge handle diye resize, "zoom" = frame fixed, image zoom + move
  const [viewMode, setViewMode] = useState<ViewMode>("free");
  // Sidebar tab
  const [panel, setPanel] = useState<PanelKey>("crop");
  const [points, setPoints] = useState<Pt[]>([]);
  const [selected, setSelected] = useState<number | null>(null);

  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointDrag = useRef<{ index: number } | null>(null);
  const drag = useRef<DragState | null>(null);

  const W = img?.naturalWidth ?? 1;
  const H = img?.naturalHeight ?? 1;

  const aspects = getAspects(W, H);
  const ratio = aspects.find((a) => a.key === aspectKey)?.ratio ?? null;
  const isCustom = shapeKey !== "rect";

  // ---------- Export / result ----------
  const exp = useCropExport({
    img,
    file,
    rect,
    points,
    isCustom,
    radius,
    setError,
  });
  const { clearResult } = exp;

  // ---------- History ----------
  const history = useCropHistory(rect, points, (snap) => {
    setRect(snap.rect);
    setPoints(snap.points);
    setSelected(null);
    clearResult();
  });
  const { pushHistory, pushHistoryThrottled, resetHistory } = history;

  // Source image URL o revoke korte hobe
  useEffect(() => {
    return () => {
      if (img?.src.startsWith("blob:")) URL.revokeObjectURL(img.src);
    };
  }, [img]);

  // ---------- Geometry ----------
  const { wrapW, maxStageH, displayScale } = useStageMetrics(img, wrapRef);
  const frame = getZoomFrame(rect, W, H, wrapW, maxStageH);
  const dispW = W * displayScale;
  const dispH = H * displayScale;

  useWheelZoom({
    stageRef,
    img,
    enabled: !isCustom,
    viewMode,
    frame,
    setRect,
    beforeChange: pushHistoryThrottled,
    clearResult,
  });

  // ---------- File handling ----------
  const handleFile = async (f: File) => {
    setError(null);
    if (!f.type.startsWith("image/")) {
      setError("This file isn't an image. Choose a JPG, PNG, WebP or GIF.");
      return;
    }
    if (f.size > MAX_FILE_BYTES) {
      setError(
        `This image is ${formatBytes(f.size)}. The limit is ${formatBytes(MAX_FILE_BYTES)}.`,
      );
      return;
    }
    setLoading(true);
    const url = URL.createObjectURL(f);
    try {
      const image = await loadImage(url);
      resetHistory();
      clearResult();
      setFile(f);
      setAspectKey("free");
      setRadius(0);
      setShapeKey("rect");
      setViewMode("free");
      setPoints([]);
      setSelected(null);
      setImg(image);
      setRect(initialRect(image));
    } catch {
      URL.revokeObjectURL(url);
      setError("Couldn't open this image. The file may be damaged.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setImg(null);
    clearResult();
    setError(null);
    setAspectKey("free");
    setRadius(0);
    setShapeKey("rect");
    setViewMode("free");
    setPoints([]);
    setSelected(null);
    resetHistory();
  };

  // ---------- Selection controls ----------
  const applyAspect = (key: string, r: number | null) => {
    pushHistory();
    setAspectKey(key);
    clearResult();
    if (!r) return;
    // Current box er bhitore thaka largest box, same center e
    setRect((prev) => {
      let w = prev.w;
      let h = prev.h;
      if (w / h > r) w = h * r;
      else h = w / r;
      const cx = prev.x + prev.w / 2;
      const cy = prev.y + prev.h / 2;
      return { x: cx - w / 2, y: cy - h / 2, w, h };
    });
  };

  const changeRadius = (r: number) => {
    setRadius(r);
    clearResult();
  };

  // Circle: 1:1 lock + full radius
  const makeCircle = () => {
    applyAspect("1:1", 1);
    changeRadius(50);
  };

  const selectShape = (key: string) => {
    pushHistory();
    setShapeKey(key);
    clearResult();
    setSelected(null);
    setPoints(
      key === "rect" || key === "custom" ? [] : presetPoints(key, W, H),
    );
  };

  const resetSelection = () => {
    if (!img) return;
    pushHistory();
    setAspectKey("free");
    setRadius(0);
    setShapeKey("rect");
    setPoints([]);
    setSelected(null);
    setRect(initialRect(img));
    clearResult();
  };

  // Zoom slider (0..1, log scale)
  const zoomSliderValue = Math.log(frame.zoomLevel) / Math.log(MAX_ZOOM);
  const changeZoomSlider = (t: number) => {
    setRect((prev) => {
      const mw = Math.min(W, H * (prev.w / prev.h));
      return scaleRect(prev, mw / MAX_ZOOM ** t / prev.w, W, H);
    });
    clearResult();
  };

  // ---------- Custom dots ----------
  const focusCard = () => cardRef.current?.focus({ preventScroll: true });

  // Custom mode: khali jaygay click = notun dot, line er upor click = dot insert
  const onStageDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const el = stageRef.current;
    if (!el) return;
    focusCard();
    const r = el.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    const nat: Pt = {
      x: clamp(px / displayScale, 0, W),
      y: clamp(py / displayScale, 0, H),
    };
    const insertAt = findInsertIndex(points, px, py, displayScale);

    pushHistory();
    setPoints((prev) => [
      ...prev.slice(0, insertAt),
      nat,
      ...prev.slice(insertAt),
    ]);
    setSelected(insertAt);
    clearResult();
    // Notun dot er upor-i drag chalu thake
    el.setPointerCapture(e.pointerId);
    pointDrag.current = { index: insertAt };
  };

  const startPointDrag = (e: React.PointerEvent, index: number) => {
    e.stopPropagation();
    e.preventDefault();
    focusCard();
    pushHistory();
    setSelected(index);
    stageRef.current?.setPointerCapture(e.pointerId);
    pointDrag.current = { index };
  };

  const removePoint = (index: number) => {
    pushHistory();
    setPoints((prev) => prev.filter((_, i) => i !== index));
    setSelected(null);
    clearResult();
  };

  const clearPoints = () => {
    if (!points.length) return;
    pushHistory();
    setPoints([]);
    setSelected(null);
    clearResult();
  };

  // ---------- Pointer drag ----------
  // Zoom & move mode: image drag korle crop rect ulta dike sore
  const startPan = (e: React.PointerEvent) => {
    e.preventDefault();
    focusCard();
    pushHistory();
    stageRef.current?.setPointerCapture(e.pointerId);
    drag.current = {
      mode: "pan",
      startX: e.clientX,
      startY: e.clientY,
      rect,
      scale: frame.zoomCs,
    };
  };

  const startDrag = (e: React.PointerEvent, mode: DragMode) => {
    e.stopPropagation();
    e.preventDefault();
    focusCard();
    pushHistory();
    stageRef.current?.setPointerCapture(e.pointerId);
    drag.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      rect,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const pd = pointDrag.current;
    if (pd) {
      const el = stageRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = clamp((e.clientX - r.left) / displayScale, 0, W);
      const y = clamp((e.clientY - r.top) / displayScale, 0, H);
      setPoints((prev) => prev.map((p, i) => (i === pd.index ? { x, y } : p)));
      clearResult();
      return;
    }
    const d = drag.current;
    if (!d) return;
    if (d.mode === "pan") {
      const k = d.scale ?? 1;
      setRect({
        ...d.rect,
        x: clamp(d.rect.x - (e.clientX - d.startX) / k, 0, W - d.rect.w),
        y: clamp(d.rect.y - (e.clientY - d.startY) / k, 0, H - d.rect.h),
      });
      clearResult();
      return;
    }
    // Screen pixel -> natural image pixel
    const dx = (e.clientX - d.startX) / displayScale;
    const dy = (e.clientY - d.startY) / displayScale;
    if (d.mode === "move") {
      setRect({
        ...d.rect,
        x: clamp(d.rect.x + dx, 0, W - d.rect.w),
        y: clamp(d.rect.y + dy, 0, H - d.rect.h),
      });
    } else {
      setRect(resizeRect(d.rect, d.mode, dx, dy, ratio, W, H));
    }
    clearResult();
  };

  const endDrag = (e?: React.PointerEvent) => {
    if (e && stageRef.current?.hasPointerCapture(e.pointerId)) {
      stageRef.current.releasePointerCapture(e.pointerId);
    }
    drag.current = null;
    pointDrag.current = null;
  };

  // ---------- Keyboard ----------
  const onKeyDown = (e: React.KeyboardEvent) => {
    // Slider / button er key gulo jeno na dhoriye
    if (e.target !== e.currentTarget) return;
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();

    if (mod && key === "z") {
      e.preventDefault();
      if (e.shiftKey) history.redo();
      else history.undo();
      return;
    }
    if (mod && key === "y") {
      e.preventDefault();
      history.redo();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      void exp.runCrop();
      return;
    }

    const dir = ARROWS[e.key];
    if (dir) {
      e.preventDefault();
      const px = e.shiftKey ? 10 : 1;
      const s =
        px / (viewMode === "zoom" && !isCustom ? frame.zoomCs : displayScale);
      pushHistoryThrottled();
      if (isCustom) {
        if (selected === null) return;
        setPoints((prev) =>
          prev.map((p, i) =>
            i === selected
              ? {
                  x: clamp(p.x + dir[0] * s, 0, W),
                  y: clamp(p.y + dir[1] * s, 0, H),
                }
              : p,
          ),
        );
      } else {
        setRect((prev) => ({
          ...prev,
          x: clamp(prev.x + dir[0] * s, 0, W - prev.w),
          y: clamp(prev.y + dir[1] * s, 0, H - prev.h),
        }));
      }
      clearResult();
      return;
    }

    if (
      isCustom &&
      selected !== null &&
      (e.key === "Delete" || e.key === "Backspace")
    ) {
      e.preventDefault();
      removePoint(selected);
      return;
    }

    if (!isCustom && (e.key === "+" || e.key === "=" || e.key === "-")) {
      e.preventDefault();
      pushHistoryThrottled();
      const f = e.key === "-" ? 1.1 : 1 / 1.1;
      setRect((prev) => scaleRect(prev, f, W, H));
      clearResult();
    }
  };

  return {
    // refs
    wrapRef,
    cardRef,
    stageRef,
    // image / file
    file,
    img,
    loading,
    error,
    setError,
    handleFile,
    reset,
    // selection state
    rect,
    points,
    selected,
    aspects,
    aspectKey,
    radius,
    shapeKey,
    isCustom,
    viewMode,
    setViewMode,
    panel,
    setPanel,
    // geometry
    displayScale,
    dispW,
    dispH,
    frame,
    zoomSliderValue,
    // history
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    undo: history.undo,
    redo: history.redo,
    pushHistory,
    // actions
    applyAspect,
    changeRadius,
    makeCircle,
    selectShape,
    resetSelection,
    changeZoomSlider,
    removePoint,
    clearPoints,
    // pointer / keyboard
    onStageDown,
    startPointDrag,
    startPan,
    startDrag,
    onPointerMove,
    endDrag,
    onKeyDown,
    // export
    exp,
  };
}

export type CropEditor = ReturnType<typeof useCropEditor>;
