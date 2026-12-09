/**
 * Returns size in human readable unit.
 * @param {number} size size in B
 */
export function toHumanReadableSize(size) {
  const units = ["B", "kB", "MB", "GB", "TB"];
  let unit = -1;
  for (let i = 0; i < units.length; i++) {
    if (size < 1024 ** (i + 1)) {
      unit = i;
      break;
    }
  }
  if (unit === -1) return "> 1000 TB";
  return `${(size / 1024 ** unit).toFixed(unit <= 1 ? 0 : 1)} ${units[unit]}`;
}

/**
 * Format tooltip from item info.
 */
export function formatTooltip(item) {
  // API reports datetime in seconds since epoch -> transform to milliseconds
  let result = `${item.name}
${item.kind[0].toUpperCase() + item.kind.slice(1)}
Changed at: ${new Date(item.mtime * 1000).toLocaleString()}`;

  if (item.size !== undefined) {
    result += `
Size: ${toHumanReadableSize(item.size)}`;
  }

  return result;
}

/**
 * Attach event handlers to support a long-press event. Also manage related
 * events like "click" (block if longpress succeeds) and "contextmenu"
 * (always block) to do nothing.
 */
export function attachLongPress(el, onLongPress, delay = 300) {
  let timer = null;
  let startX = 0;
  let startY = 0;
  let triggered = false;

  const clear = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  el.addEventListener(
    "pointerdown",
    (e) => {
      if (!["touch", "mouse"].includes(e.pointerType)) return;
      triggered = false;
      startX = e.clientX;
      startY = e.clientY;

      timer = setTimeout(() => {
        triggered = true;
        onLongPress(e);
      }, delay);
    },
    { passive: true },
  );

  el.addEventListener(
    "pointermove",
    (e) => {
      if (!timer) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 10) {
        clear();
      }
    },
    { passive: true },
  );

  const cancel = () => clear();
  el.addEventListener("pointerup", cancel);
  el.addEventListener("pointercancel", cancel);

  // Runs during capture before later bubble-phase click handlers
  el.addEventListener(
    "click",
    (e) => {
      if (triggered) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    { capture: true },
  );

  el.addEventListener("contextmenu", (e) => {
    e.preventDefault();
  });

  return () => clear();
}
