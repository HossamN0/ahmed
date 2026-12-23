import { useRef, type ReactNode } from "react";
import {
  m as motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";

// على الموبايل والتابلت مفيش ماوس يميّل الكارت، فبنعرضه عادي من غير طبقات 3D
// (كل كارت 3D كان بيعمل طبقة رسم لوحده وبيتقّل السكرول على الموبايلات الضعيفة)
const canHover =
  typeof window !== "undefined" &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

type Props = {
  children: ReactNode;
  className?: string;
  max?: number;
  glare?: boolean;
};

export default function Tilt3D(props: Props) {
  if (!canHover)
    return (
      <div className={props.className}>
        <div className="relative h-full">{props.children}</div>
      </div>
    );
  return <Tilt {...props} />;
}

// بيميل العنصر ناحية الماوس في 3D، مع لمعة بتتحرك على السطح
function Tilt({ children, className = "", max = 14, glare = true }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const cfg = { stiffness: 200, damping: 18 };
  const rotY = useSpring(useTransform(px, [0, 1], [-max, max]), cfg);
  const rotX = useSpring(useTransform(py, [0, 1], [max, -max]), cfg);
  const glareBg = useTransform(
    [px, py],
    ([x, y]) =>
      `radial-gradient(circle at ${(x as number) * 100}% ${(y as number) * 100}%, rgb(255 255 255 / .35), transparent 55%)`,
  );

  return (
    <div style={{ perspective: 900 }} className={className}>
      <motion.div
        ref={ref}
        onPointerMove={(e) => {
          const r = ref.current!.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width);
          py.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
        }}
        style={{ rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }}
        className="relative h-full"
      >
        {children}
        {glare && (
          <motion.div
            style={{ background: glareBg }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 [div:hover>&]:opacity-100"
          />
        )}
      </motion.div>
    </div>
  );
}
