import { useProgress } from "@react-three/drei";
import "./MaskLoader.css";

export function MaskLoader() {
  const { active, progress } = useProgress();

  return (
    <div className={`mask-loader${active ? "" : " mask-loader--done"}`} aria-hidden={!active}>
      <span className="mask-loader__ring" />
      <span className="mask-loader__value">{Math.round(progress)}%</span>
    </div>
  );
}
