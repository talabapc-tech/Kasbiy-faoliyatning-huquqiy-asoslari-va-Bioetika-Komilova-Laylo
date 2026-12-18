import React from "react";
import { ICON_DEFS } from "@/lib/iconDefs";

export function IconDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICON_DEFS }} />
  );
}

export function Ic({ id, cls }: { id: string; cls?: string }) {
  return (
    <svg className={cls} dangerouslySetInnerHTML={{ __html: `<use href="#i-${id}"/>` }} />
  );
}

export function Ring({ p, color, sm }: { p: number; color?: string; sm?: boolean }) {
  const [v, setV] = React.useState(0);
  React.useEffect(() => {
    const id = requestAnimationFrame(() => setV(p));
    return () => cancelAnimationFrame(id);
  }, [p]);
  return (
    <div className={`ring ${sm ? "sm" : ""} ${color ? "c-" + color : ""}`} style={{ "--p": v } as React.CSSProperties}>
      <b>{sm ? p : p + "%"}</b>
    </div>
  );
}
