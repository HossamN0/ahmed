import { useEffect, useRef } from "react";
import { m as motion, useScroll, useTransform } from "motion/react";

type Star = { x: number; y: number; z: number; gold: boolean; tw: number };

const DEPTH = 1600;

// نجمة مرسومة مرة واحدة كصورة صغيرة، وبعدين بننسخها (أسرع بكتير من رسم دواير كل فريم)
function sprite(color: string, glow: boolean) {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, color);
  grad.addColorStop(glow ? 0.18 : 0.35, color);
  grad.addColorStop(
    glow ? 0.3 : 0.5,
    color.replace("1)", glow ? "0.25)" : "0)"),
  );
  grad.addColorStop(1, color.replace("1)", "0)"));
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

// سما ثلاثية الأبعاد: نجوم على أعماق مختلفة، بتتحرك مع الماوس وبتطير لقدام مع الـ scroll
export default function StarryBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { scrollYProgress } = useScroll();
  const cloudsBackY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const cloudsFrontY = useTransform(scrollYProgress, [0, 1], [0, -320]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // الخلفية مش محتاجة دقة عالية: بنوفّر شغل كتير على الموبايل
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const COUNT = window.innerWidth < 768 ? 170 : 300;
    // الأجهزة الضعيفة (موبايل أو معالج قليل الأنوية): بنرسم النجوم ٣٠ مرة في الثانية بدل ٦٠
    // العين مش هتفرق في نجوم بتتحرك ببطء، والسكرول والصفحة بياخدوا الوقت الباقي
    const lite =
      window.innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4;
    let skip = false;
    const white = sprite("rgba(255,255,255,1)", false);
    const gold = sprite("rgba(255,215,90,1)", false);
    const goldGlow = sprite("rgba(255,215,90,1)", true);
    let w = 0,
      h = 0,
      raf = 0;
    let mx = 0,
      my = 0,
      cx = 0,
      cy = 0;
    let lastScroll = window.scrollY,
      speed = 0;

    const rand = () => ({
      x: (Math.random() - 0.5) * 2400,
      y: (Math.random() - 0.5) * 2400,
      z: Math.random() * DEPTH,
      gold: Math.random() > 0.65,
      tw: Math.random() * Math.PI * 2,
    });
    const stars: Star[] = Array.from({ length: COUNT }, rand);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const onMove = (e: PointerEvent) => {
      mx = (e.clientX / w - 0.5) * 2;
      my = (e.clientY / h - 0.5) * 2;
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (lite && (skip = !skip)) return;
      // سرعة الطيران = سرعة الـ scroll (بتهدى تدريجيًا)
      const sy = window.scrollY;
      speed += (sy - lastScroll) * 0.6;
      lastScroll = sy;
      speed *= 0.9;
      cx += (mx - cx) * 0.05;
      cy += (my - cy) * 0.05;

      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, w, h);
      const f = Math.min(w, h) * 0.9;
      for (const s of stars) {
        if (!reduce) s.z -= 0.6 + Math.abs(speed) * 0.5;
        if (s.z < 1) Object.assign(s, rand(), { z: DEPTH });
        if (s.z > DEPTH) s.z = 1;
        const k = f / s.z;
        const px = (s.x - cx * 160) * k + w / 2;
        const py = (s.y - cy * 160) * k + h / 2;
        if (px < -10 || px > w + 10 || py < -10 || py > h + 10) continue;
        const near = 1 - s.z / DEPTH;
        const alpha = near * (0.55 + 0.45 * Math.sin(t / 600 + s.tw));
        if (alpha < 0.04) continue;
        const glow = s.gold && near > 0.75;
        // الصورة فيها النجمة في النص، فبنكبّرها علشان نصف القطر يطلع زي الأول
        const r = Math.max(0.4, near * 2.8) * (glow ? 5.5 : 2.9);
        ctx.globalAlpha = alpha;
        ctx.drawImage(
          glow ? goldGlow : s.gold ? gold : white,
          px - r,
          py - r,
          r * 2,
          r * 2,
        );
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#1b2577_0%,#0b1242_45%,#070b2e_100%)]" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {/* سحاب بطبقتين، كل طبقة بسرعة مختلفة مع الـ scroll (parallax)
          متعمول بتدرّج ناعم بدل blur: الـ blur كان بيتعاد رسمه مع كل فريم وكان سبب اللاج */}
      <motion.div
        style={{ y: cloudsBackY }}
        className="absolute inset-x-0 bottom-0 h-full will-change-transform"
      >
        <div className="absolute bottom-[calc(18%-2.5rem)] -left-[12.5rem] h-[25rem] w-[33rem] bg-[radial-gradient(closest-side,rgb(27_37_119/.8)_55%,transparent)]" />
        <div className="absolute bottom-[calc(18%-2.5rem)] -right-[12.5rem] h-[25rem] w-[33rem] bg-[radial-gradient(closest-side,rgb(27_37_119/.8)_55%,transparent)]" />
      </motion.div>
      <motion.div
        style={{ y: cloudsFrontY }}
        className="absolute inset-x-0 bottom-0 h-full will-change-transform"
      >
        <div className="absolute -bottom-[11rem] -left-[10rem] h-[34rem] w-[41rem] bg-[radial-gradient(closest-side,rgb(255_217_92/.3)_45%,transparent)]" />
        <div className="absolute -bottom-[11rem] -right-[10rem] h-[34rem] w-[41rem] bg-[radial-gradient(closest-side,rgb(255_217_92/.3)_45%,transparent)]" />
      </motion.div>
    </div>
  );
}
