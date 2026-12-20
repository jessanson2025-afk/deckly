// TextRank on sentence similarity. Hide the most informative phrase in each selected sentence.
export function extract(notes) {
  const lines = [
    ...new Set(
      notes
        .split(/\n|(?<=[.!?])\s+/)
        .map((x) => x.trim())
        .filter((x) => x.length > 8),
    ),
  ].slice(0, 80);
  const words = lines.map(
    (l) =>
      l
        .match(/[\p{L}\p{N}]+/gu)
        ?.filter(
          (w) =>
            w.length > 1 &&
            !/^(a|an|and|is|are|as|the|of|in|on|it|to|for|by|that|from|with|this|can|be|has|which|or|used|was|at)$/i.test(
              w,
            ),
        ) || [],
  );
  const sets = words.map((row) => new Set(row.map((w) => w.toLowerCase())));
  const edges = sets.map((s, i) =>
    sets.map((t, j) =>
      i === j
        ? 0
        : [...s].filter((w) => t.has(w)).length /
          Math.sqrt(s.size * t.size || 1),
    ),
  );
  const totals = edges.map((r) => r.reduce((a, b) => a + b, 0) || 1);
  let rank = lines.map(() => 1);
  for (let k = 0; k < 15; k++)
    rank = rank.map(
      (_, i) =>
        0.15 +
        0.85 *
          edges[i].reduce((sum, v, j) => sum + (v * rank[j]) / totals[j], 0),
    );
  return lines
    .map((l, i) => {
      const event = l.match(/^(.{1,55}?) occurs when (.+)$/i);
      if (event)
        return {
          q: "When does " + event[1].replace(/^A /, "a ") + " occur?",
          a: event[2],
          score: rank[i],
        };
      const pair = l.match(
        /^(.{1,65}?)(?:\s*[:=]\s*|\s+(?:is|are|means|refers to|–|-)\s+)(.{3,})$/i,
      );
      if (pair && pair[1].split(/\s+/).length <= 6)
        return { q: "Explain “" + pair[1] + "”.", a: pair[2], score: rank[i] };
      const score = (w) =>
        Math.log(1 + w.length) *
        Math.log(
          1 + lines.length / sets.filter((s) => s.has(w.toLowerCase())).length,
        );
      const a = words[i].sort((x, y) => score(y) - score(x))[0];
      if (a && words[i].length > 1)
        return {
          q: l.replace(
            new RegExp("(?<![\\p{L}\\p{N}])" + a + "(?![\\p{L}\\p{N}])", "giu"),
            "_____",
          ),
          a,
          score: rank[i],
        };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}
