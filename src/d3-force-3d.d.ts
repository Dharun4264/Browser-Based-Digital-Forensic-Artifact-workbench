declare module 'd3-force-3d' {
  export function forceX<N = any>(x?: number | ((node: N) => number)): {
    x(x: number | ((node: N) => number)): any;
    strength(s: number): any;
  };

  export function forceY<N = any>(y?: number | ((node: N) => number)): {
    y(y: number | ((node: N) => number)): any;
    strength(s: number): any;
  };

  export function forceCollide<N = any>(radius?: number | ((node: N) => number)): {
    radius(r: number | ((node: N) => number)): any;
    strength(s: number): any;
    iterations(i: number): any;
  };

  export function forceManyBody<N = any>(): {
    strength(s: number | ((node: N) => number)): any;
    distanceMax(d: number): any;
    distanceMin(d: number): any;
  };

  export function forceLink<N = any, L = any>(links?: L[]): {
    distance(d: number | ((link: L) => number)): any;
    strength(s: number | ((link: L) => number)): any;
    id(fn: (node: N) => string): any;
  };
}
