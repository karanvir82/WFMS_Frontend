"use client";

import React, { useEffect, useRef, useState } from "react";
import type { SliderToggleProps } from "@/features/attendance/details/types/AttendanceDetailComponents.types";

const SliderToggle: React.FC<SliderToggleProps> = ({
  value,
  onChange,
  disabled,
  onStatusChange,
  typeId,
  onRemarksChange,
  currentRemarks,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const startX = useRef(0);
  const [localRemarks, setLocalRemarks] = useState(currentRemarks || "");

  const WIDTH = 39;
  const HEIGHT = 18;
  const DOT = 15;
  const LEFT = 2;
  const CENTER = (WIDTH - DOT) / 2;
  const RIGHT = WIDTH - DOT - 2;

  const startDrag = (x: number) => {
    if (disabled) return;
    setIsDragging(true);
    startX.current = x;
    setDragOffset(0);
  };

  const moveDrag = (x: number) => {
    if (!isDragging) return;
    const max = CENTER - LEFT;
    const delta = x - startX.current;
    setDragOffset(Math.max(-max, Math.min(max, delta)));
  };

  const endDrag = () => {
    if (!isDragging) return;
    setIsDragging(false);

    if (dragOffset > 6) {
      const newValue = true;
      onChange(newValue);
      if (typeId && onStatusChange) {
        onStatusChange(typeId, 1);
        if (onRemarksChange && localRemarks.trim()) {
          onRemarksChange(typeId, localRemarks);
        }
      }
    } else if (dragOffset < -6) {
      const newValue = false;
      onChange(newValue);
      if (typeId && onStatusChange) {
        onStatusChange(typeId, 2);
        if (onRemarksChange && localRemarks.trim()) {
          onRemarksChange(typeId, localRemarks);
        }
      }
    } else {
      if (value === true) {
        onChange(true);
      } else if (value === false) {
        onChange(false);
      }
    }

    setDragOffset(0);
  };

  useEffect(() => {
    setLocalRemarks(currentRemarks || "");
  }, [currentRemarks]);

  useEffect(() => {
    if (!isDragging) return;

    const mm = (e: MouseEvent) => moveDrag(e.clientX);
    const mu = () => endDrag();
    const tm = (e: TouchEvent) => moveDrag(e.touches[0].clientX);
    const tu = () => endDrag();

    window.addEventListener("mousemove", mm);
    window.addEventListener("mouseup", mu);
    window.addEventListener("touchmove", tm);
    window.addEventListener("touchend", tu);

    return () => {
      window.removeEventListener("mousemove", mm);
      window.removeEventListener("mouseup", mu);
      window.removeEventListener("touchmove", tm);
      window.removeEventListener("touchend", tu);
    };
  }, [isDragging, dragOffset]);

  const basePos = value === true ? RIGHT : value === false ? LEFT : CENTER;

  const bg = isDragging
    ? dragOffset > 0
      ? "bg-[#57A566]"
      : dragOffset < 0
        ? "bg-[#FF4242]"
        : "bg-gray-300"
    : value === true
      ? "bg-[#57A566]"
      : value === false
        ? "bg-[#FF4242]"
        : "bg-gray-300";

  const dotLeft = isDragging ? basePos + dragOffset : basePos;

  return (
    <div
      className="relative rounded-full select-none"
      style={{ width: WIDTH, height: HEIGHT }}
    >
      <div className={`absolute inset-0 rounded-full ${bg}`} />

      <div
        className="absolute bg-white rounded-full shadow-sm cursor-pointer"
        style={{
          width: DOT,
          height: DOT,
          top: 1,
          left: dotLeft,
          transition: isDragging ? "none" : "left 0.2s ease",
        }}
        onMouseDown={(e) => startDrag(e.clientX)}
        onTouchStart={(e) => startDrag(e.touches[0].clientX)}
      />
    </div>
  );
};

export default SliderToggle;
