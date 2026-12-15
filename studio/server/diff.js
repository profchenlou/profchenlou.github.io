// Line diff (LCS) and unified-diff rendering for "Review changes" and tests.
export function lineOps(a, b) {
  const x = a.split('\n'), y = b.split('\n');
  const n = x.length, m = y.length;
  // shortcut: quadratic LCS; for very large inputs fall back to "everything changed".
  if (n * m > 8e6) return [...x.map((l) => ['-', l]), ...y.map((l) => ['+', l])];
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = x[i] === y[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ops = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (x[i] === y[j]) { ops.push([' ', x[i]]); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) ops.push(['-', x[i++]]); else ops.push(['+', y[j++]]);
  }
  while (i < n) ops.push(['-', x[i++]]);
  while (j < m) ops.push(['+', y[j++]]);
  return ops;
}

export function lineDiff(a, b) {
  const ops = lineOps(a, b);
  return { removed: ops.filter((o) => o[0] === '-').map((o) => o[1]), added: ops.filter((o) => o[0] === '+').map((o) => o[1]) };
}

export function unifiedDiff(a, b, name = 'file', context = 3) {
  if (a === b) return '';
  const ops = lineOps(a, b);
  const out = [`--- a/${name}`, `+++ b/${name}`];
  let ai = 1, bi = 1;
  const pos = ops.map((o) => { const p = [ai, bi]; if (o[0] !== '+') ai++; if (o[0] !== '-') bi++; return p; });
  for (let k = 0; k < ops.length;) {
    if (ops[k][0] === ' ') { k++; continue; }
    let s = Math.max(0, k - context), e = k;
    while (e < ops.length) {
      let next = e;
      while (next < ops.length && ops[next][0] === ' ') next++;
      if (next >= ops.length || next - e > context * 2) break;
      while (next < ops.length && ops[next][0] !== ' ') next++;
      e = next;
    }
    e = Math.min(ops.length, e + context);
    const seg = ops.slice(s, e);
    const aLen = seg.filter((o) => o[0] !== '+').length, bLen = seg.filter((o) => o[0] !== '-').length;
    out.push(`@@ -${pos[s][0]},${aLen} +${pos[s][1]},${bLen} @@`, ...seg.map((o) => o[0] + o[1]));
    k = e;
  }
  return out.join('\n') + '\n';
}
