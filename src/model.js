(function (root) {
  const RISK = {
    urgent: { title: "Шұғыл жинау", rank: 0, text: "Толып кету қаупі жоғары. Контейнерді тазалау бағытына бірінші кезекте қосыңыз.", color: "urgent" },
    soon: { title: "Жақын уақытта жинау", rank: 1, text: "Толу деңгейін бақылап, келесі жоспарлы жүріске дейін жинауды қарастырыңыз.", color: "soon" },
    monitor: { title: "Бақылауда ұстау", rank: 2, text: "Қазір шұғыл жинау қажет емес. Келесі бақылау уақытын белгілеңіз.", color: "monitor" }
  };

  function validate(input) {
    if (!input || typeof input !== "object") return "Контейнер мәліметін енгізіңіз.";
    const { fill, rate, hoursSince } = input;
    if ([fill, rate, hoursSince].some((value) => value === "" || value === null || value === undefined)) return "Үш көрсеткіштің бәрін толтырыңыз.";
    if (![fill, rate, hoursSince].every((value) => Number.isFinite(Number(value)))) return "Үш көрсеткішке де сан енгізіңіз.";
    if (Number(fill) < 0 || Number(fill) > 100) return "Толу деңгейі 0–100% аралығында болуы керек.";
    if (Number(rate) < 0 || Number(rate) > 20) return "Толу жылдамдығы 0–20%/сағ аралығында болуы керек.";
    if (Number(hoursSince) < 0 || Number(hoursSince) > 72) return "Соңғы жинаудан бері өткен уақыт 0–72 сағат аралығында болуы керек.";
    return null;
  }

  function train(samples) {
    if (!Array.isArray(samples) || samples.length < 3) throw new Error("Оқыту мысалдары жеткіліксіз.");
    const validLabels = Object.keys(RISK);
    const clean = samples.filter((row) => validLabels.includes(row.label) && [row.fill, row.rate, row.hoursSince].every(Number.isFinite));
    if (clean.length < 3) throw new Error("Оқыту дерегінің пішімі дұрыс емес.");
    return clean;
  }

  function distance(a, b) {
    return Math.sqrt(
      ((a.fill - b.fill) / 100) ** 2 +
      ((a.rate - b.rate) / 10) ** 2 +
      ((a.hoursSince - b.hoursSince) / 72) ** 2
    );
  }

  function classify(input, model) {
    const error = validate(input);
    if (error) return { ok: false, error };
    const row = { fill: Number(input.fill), rate: Number(input.rate), hoursSince: Number(input.hoursSince) };
    const nearest = model.map((sample) => ({ label: sample.label, distance: distance(row, sample) }))
      .sort((a, b) => a.distance - b.distance).slice(0, 5);
    const votes = { urgent: 0, soon: 0, monitor: 0 };
    for (const item of nearest) votes[item.label] += 1 / (item.distance + 0.03);
    const total = Object.values(votes).reduce((sum, value) => sum + value, 0);
    const ranked = Object.entries(votes).sort((a, b) => b[1] - a[1]);
    const [label, score] = ranked[0];
    const confidence = score / total;
    const uncertain = confidence < 0.45;
    const finalLabel = uncertain ? "soon" : label;
    const hoursToFull = row.rate > 0 ? Math.max(0, (100 - row.fill) / row.rate) : null;
    return {
      ok: true,
      label: finalLabel,
      uncertain,
      confidence: Number(confidence.toFixed(2)),
      hoursToFull: hoursToFull === null ? null : Number(hoursToFull.toFixed(1)),
      projected6h: Math.min(100, Math.round(row.fill + row.rate * 6)),
      info: RISK[finalLabel],
      reason: uncertain ? "Оқыту мысалдарына ұқсастығы төмен; оператор тексергені дұрыс." : `Ең жақын ${nearest.length} жасанды мысалмен салыстырылды.`
    };
  }

  function prioritize(containers, model) {
    return containers.map((container) => ({ ...container, prediction: classify(container, model) }))
      .sort((a, b) => RISK[a.prediction.label].rank - RISK[b.prediction.label].rank || b.fill - a.fill);
  }

  const api = { RISK, validate, train, classify, prioritize };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.TazaAula = api;
})(typeof window !== "undefined" ? window : globalThis);
