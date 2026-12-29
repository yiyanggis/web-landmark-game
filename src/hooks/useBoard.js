import { useCallback } from "react";

export function useBoard(level) {
  return useCallback(map => {
    const board = map.getContainer().closest(".landmark-board");
    const dock = board?.querySelector(".landmark-dock");
    let lastSize;
    const reserveSpace = () => {
      const height = map.getContainer().clientHeight;
      const side = getComputedStyle(board).getPropertyValue("--side-tray").trim() === "1";
      const bottom = side ? 0 : Math.min(height - 140, dock.offsetHeight + 18);
      const right = side ? dock.offsetWidth + 18 : 0;
      board.style.setProperty("--dock-space", bottom + "px");
      map.setPadding({ bottom: Math.max(0, bottom), right });
      // Refit on rotation, but preserve manual pan and zoom when a card changes.
      const size = map.getContainer().clientWidth + ":" + height;
      if (size !== lastSize) {
        lastSize = size;
        map.fitBounds(level.bounds.map(([lat, lng]) => [lng, lat]), {
          duration: 0, padding: level.id === "world" ? 0 : 32
        });
      }
    };
    const observer = new ResizeObserver(reserveSpace);
    if (dock) {
      reserveSpace();
      observer.observe(dock);
      observer.observe(map.getContainer());
    }
    return () => observer.disconnect();
  }, [level]);
}
