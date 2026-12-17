import { KeyboardCode, type KeyboardCoordinateGetter } from "@dnd-kit/core";

/**
 * Keyboard dragging between Kanban columns: ←/→ jump to the previous/next column,
 * ↑/↓ nudge within a column. Space/Enter pick up and drop; Esc cancels (dnd-kit defaults).
 */
export const columnCoordinates: KeyboardCoordinateGetter = (event, { currentCoordinates, context }) => {
  const { collisionRect, droppableRects, droppableContainers } = context;
  if (!collisionRect) return undefined;

  if (event.code === KeyboardCode.Up || event.code === KeyboardCode.Down) {
    event.preventDefault();
    return { ...currentCoordinates, y: currentCoordinates.y + (event.code === KeyboardCode.Down ? 40 : -40) };
  }
  if (event.code !== KeyboardCode.Left && event.code !== KeyboardCode.Right) return undefined;
  event.preventDefault();

  const centerX = collisionRect.left + collisionRect.width / 2;
  const columns = droppableContainers
    .getEnabled()
    .map((c) => droppableRects.get(c.id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
    .sort((a, b) => a.left - b.left);

  const target =
    event.code === KeyboardCode.Right
      ? columns.find((r) => r.left > centerX)
      : [...columns].reverse().find((r) => r.left + r.width < centerX);
  if (!target) return currentCoordinates;

  return {
    x: currentCoordinates.x + (target.left + target.width / 2 - centerX),
    y: currentCoordinates.y + (target.top + 16 - collisionRect.top),
  };
};
