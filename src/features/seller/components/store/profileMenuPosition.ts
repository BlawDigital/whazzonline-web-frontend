/** Keep the entire menu in the visible viewport, including narrow phone screens. */
export function profileMenuPosition(
  anchor: { left: number; right: number; top: number; bottom: number },
  viewport: { width: number; height: number; left?: number; top?: number },
) {
  const margin = 16,
    gap = 8;
  const viewportLeft = viewport.left ?? 0,
    viewportTop = viewport.top ?? 0;
  const width = Math.min(240, Math.max(0, viewport.width - 2 * margin));
  const left = Math.max(
    viewportLeft + margin,
    Math.min(
      anchor.right - width,
      viewportLeft + viewport.width - width - margin,
    ),
  );
  const below = Math.max(
    0,
    viewportTop + viewport.height - anchor.bottom - gap - margin,
  );
  const above = Math.max(0, anchor.top - viewportTop - gap - margin);
  const down = below >= 320 || below >= above;
  const maxHeight = Math.min(320, down ? below : above);
  return {
    left,
    width,
    maxHeight,
    top: down
      ? anchor.bottom + gap
      : Math.max(viewportTop + margin, anchor.top - gap - maxHeight),
  };
}
