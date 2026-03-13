import { useState, useEffect, useCallback } from "react";

export interface DetectedPos { left: string; top: string }
export type DetectedPositions = Record<string, DetectedPos>;

// Expected approximate positions (rough, used ONLY for ID-matching, not for final placement)
const EXPECTED: Record<string, { x: number; y: number }> = {
  "1B": { x: 0.38, y: 0.34 },
  "2B": { x: 0.43, y: 0.32 },
  "3B": { x: 0.47, y: 0.31 },
  "4B": { x: 0.52, y: 0.30 },
  "1t": { x: 0.39, y: 0.44 },
  "2t": { x: 0.49, y: 0.42 },
  "3t": { x: 0.28, y: 0.52 },
  "4t": { x: 0.45, y: 0.49 },
  "5t": { x: 0.63, y: 0.39 },
  "6t": { x: 0.62, y: 0.51 },
};

function detectRedBlobs(img: HTMLImageElement): Array<{ x: number; y: number }> {
  const SCAN_SIZE = 600;
  const canvas = document.createElement("canvas");
  canvas.width = SCAN_SIZE;
  canvas.height = SCAN_SIZE;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, SCAN_SIZE, SCAN_SIZE);

  const { data } = ctx.getImageData(0, 0, SCAN_SIZE, SCAN_SIZE);
  const W = SCAN_SIZE;
  const isRed = new Uint8Array(W * W);

  // Detect red pixels: high R, low G, low B
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (r > 170 && g < 80 && b < 80 && r > g * 3 && r > b * 3) {
      isRed[i >> 2] = 1;
    }
  }

  // BFS connected components
  const visited = new Uint8Array(W * W);
  const blobs: Array<{ cx: number; cy: number; size: number }> = [];

  for (let y = 0; y < W; y++) {
    for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      if (!isRed[idx] || visited[idx]) continue;

      let sumX = 0, sumY = 0, count = 0;
      const queue: number[] = [idx];
      visited[idx] = 1;

      while (queue.length > 0) {
        const cur = queue.pop()!;
        const cx = cur % W;
        const cy = (cur / W) | 0;
        sumX += cx; sumY += cy; count++;

        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nx = cx + dx, ny = cy + dy;
          if (nx >= 0 && nx < W && ny >= 0 && ny < W) {
            const ni = ny * W + nx;
            if (isRed[ni] && !visited[ni]) {
              visited[ni] = 1;
              queue.push(ni);
            }
          }
        }
      }

      if (count >= 30) {
        blobs.push({ cx: sumX / count / W, cy: sumY / count / W, size: count });
      }
    }
  }

  // Sort by size descending, keep top 10
  blobs.sort((a, b) => b.size - a.size);
  return blobs.slice(0, 10).map(b => ({ x: b.cx, y: b.cy }));
}

function matchBlobsToIds(
  blobs: Array<{ x: number; y: number }>
): DetectedPositions {
  const tableIds = Object.keys(EXPECTED);
  const result: DetectedPositions = {};
  const used = new Set<string>();

  // For each table ID, find the nearest unmatched blob
  for (const id of tableIds) {
    const exp = EXPECTED[id];
    let best = -1, bestDist = Infinity;

    for (let i = 0; i < blobs.length; i++) {
      if (used.has(String(i))) continue;
      const dx = blobs[i].x - exp.x;
      const dy = blobs[i].y - exp.y;
      const dist = dx * dx + dy * dy;
      if (dist < bestDist) { bestDist = dist; best = i; }
    }

    if (best >= 0) {
      used.add(String(best));
      result[id] = {
        left: `${(blobs[best].x * 100).toFixed(2)}%`,
        top:  `${(blobs[best].y * 100).toFixed(2)}%`,
      };
    }
  }

  return result;
}

export function useTableDetection(imageSrc: string): {
  positions: DetectedPositions;
  ready: boolean;
} {
  const [positions, setPositions] = useState<DetectedPositions>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const blobs = detectRedBlobs(img);
        if (blobs.length >= 8) {
          const matched = matchBlobsToIds(blobs);
          setPositions(matched);
        }
      } catch (err) {
        console.warn("Red circle detection failed:", err);
      }
      setReady(true);
    };
    img.onerror = () => setReady(true);
    img.src = imageSrc;
  }, [imageSrc]);

  return { positions, ready };
}
