"use client";

import { useEffect, useState } from "react";

const messages = ["尊敬的领主，欢迎您回归", "PAL - 世界和平"];

export default function RotatingHeading() {
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const DISPLAY_MS = 10000; // 展示 10 秒
    const ANIM_MS = 600; // 动效时长

    const showTimer = setTimeout(() => {
      // 触发离场动画
      setLeaving(true);
      const next = (index + 1) % messages.length;
      const switchTimer = setTimeout(() => {
        // 切换到下一条并进入动画
        setIndex(next);
        setLeaving(false);
      }, ANIM_MS);

      // 清理离场后的切换计时器
      return () => clearTimeout(switchTimer);
    }, DISPLAY_MS);

    return () => {
      clearTimeout(showTimer);
    };
  }, [index]);

  const animationClass = leaving ? "animate-gradient-out" : "animate-gradient-in";

  return (
    <h1
      key={`${index}-${leaving ? "out" : "in"}`}
      className={`text-3xl font-semibold tracking-tight bg-gradient-to-r from-primary via-foreground to-primary bg-clip-text text-transparent ${animationClass}`}
    >
      {messages[index]}
    </h1>
  );
}
