(() => {
  "use strict";
  const trainer = window.ZTRAIN;
  const numberTokens = new Set((
    "zéro un une deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize " +
    "vingt vingts trente quarante cinquante soixante septante huitante octante nonante cent cents mille et"
  ).split(" "));
  const numberPattern = Array.from(numberTokens).sort((a, b) => b.length - a.length).join("|");
  const numberGroups = new RegExp("(?<![a-zà-ÿ])(?:" + numberPattern + ")(?:[ -](?:" +
    numberPattern + "))*(?![a-zà-ÿ])", "gu");

  function clean(value) {
    return String(value ?? "").normalize("NFC").toLowerCase()
      .replace(/[‘’ʼ`´]/g, "'").replace(/[‐‑‒–—−]/g, "-")
      .replace(/\s+/gu, " ").trim().replace(/[.!?]+$/u, "").trim()
      .replace(/\s*-\s*/g, "-").replace(/\s*'\s*/g, "'");
  }

  function withoutAccents(text) {
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function timeText(text) {
    return text.replace(/^il est\s+/u, "").replace(/après midi/g, "après-midi");
  }

  function modern(group) {
    return group.replace(/[ -]+/g, "-");
  }

  function traditional(group) {
    const words = group.split(/[ -]+/g);
    let text = words[0];
    for (let i = 1; i < words.length; i += 1) {
      const separate = /^(?:et|cents?|mille)$/u;
      text += (separate.test(words[i - 1]) || separate.test(words[i]) ? " " : "-") + words[i];
    }
    return text;
  }

  function wordForms(answer, isTime) {
    const word = isTime ? timeText(clean(answer)) : clean(answer);
    return [word, word.replace(numberGroups, traditional), word.replace(numberGroups, modern)];
  }

  function options(item) {
    return [...new Set([item.answer, ...(item.accept || [])].filter(v => v !== undefined && v !== null).map(String))];
  }

  function digitValue(text) {
    if (!/^(?:\d+|\d{1,3}(?:'\d{3})+|\d{1,3}(?: \d{3})+)$/u.test(text)) return null;
    return text.replace(/[' ]/g, "").replace(/^0+(?=\d)/u, "");
  }

  function digitalMinutes(text) {
    const match = /^(\d{1,2})\s*[:.h]\s*(\d{2})(?:\s*uhr)?$/u.exec(text);
    if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) return null;
    return Number(match[1]) * 60 + Number(match[2]);
  }

  function matches(item, raw) {
    const actual = clean(raw);
    if (!actual) return false;
    const expected = options(item);
    const main = clean(item.answer);
    if (digitalMinutes(main) !== null) {
      const minutes = digitalMinutes(actual);
      return minutes !== null && expected.some(variant => digitalMinutes(clean(variant)) === minutes);
    }
    if (digitValue(main) !== null) {
      const number = digitValue(actual);
      return number !== null && expected.some(variant => digitValue(clean(variant)) === number);
    }
    const isTime = expected.some(word => /\b(?:heures?|midi|minuit)\b/u.test(clean(word))) ||
      /^(?:conversation|horaire)$/u.test(item.skill || "");
    const submitted = isTime ? timeText(actual) : actual;
    return expected.some(variant => wordForms(variant, isTime).includes(submitted));
  }

  // Count a letter insertion, deletion, replacement or neighbouring swap as one slip.
  function letterDistance(a, b) {
    const grid = Array.from({length: a.length + 1}, (_, i) => [i]);
    for (let j = 0; j <= b.length; j += 1) grid[0][j] = j;
    for (let i = 1; i <= a.length; i += 1) {
      for (let j = 1; j <= b.length; j += 1) {
        let distance = Math.min(grid[i - 1][j] + 1, grid[i][j - 1] + 1,
          grid[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
          distance = Math.min(distance, grid[i - 2][j - 2] + 1);
        grid[i][j] = distance;
      }
    }
    return grid[a.length][b.length];
  }

  const knownNumbers = new Set([...numberTokens].map(withoutAccents));
  function buildTokens(text) {
    return withoutAccents(clean(text)).split(/[ -]+/u).map(word => {
      if (word === "une") return "un";
      if (word === "cents" || word === "vingts" || word === "milles") return word.slice(0, -1);
      return word;
    }).filter(word => word !== "et");
  }

  function sameBuild(raw, answer) {
    const submitted = buildTokens(raw);
    const target = buildTokens(answer);
    if (submitted.join("") === target.join("")) return true;
    if (submitted.length !== target.length) return false;
    return submitted.every((word, index) => {
      const wanted = target[index];
      if (word === wanted) return true;
      // A different real number word is a different value, even one letter away (six/dix).
      if (!/^[a-z]+$/u.test(word) || knownNumbers.has(word) || wanted === "et") return false;
      const limit = wanted.length >= 7 ? 2 : 1;
      if (word.length < 2 || Math.abs(word.length - wanted.length) > limit) return false;
      return letterDistance(word, wanted) <= limit;
    });
  }

  function writtenNumber(item, raw, max) {
    if (matches(item, raw)) return {score: max, max, parts: {build:1, spelling:1}, detail: "Zahlaufbau 1/1 · Schreibweise 1/1."};
    const build = options(item).some(variant => sameBuild(raw, variant));
    return {
      score: build ? max / 2 : 0,
      max, parts: {build:Number(build), spelling:0},
      detail: build
        ? "Zahlaufbau 1/1 · Schreibweise 0/1. Vergleichen Sie Buchstaben, Endungen und Bindestriche mit der Lösung."
        : "Zahlaufbau 0/1 · Schreibweise 0/1. Zerlegen Sie die gefragte Zahl in ihre Stellenwerte."
    };
  }

  const dayEnding = /(?:^|\s)(du matin|de l'apres[- ]midi|du soir|de la nuit|de midi)$/u;
  function splitTime(raw) {
    const phrase = withoutAccents(timeText(clean(raw)));
    const end = phrase.match(dayEnding);
    if (!end) return {core: phrase, day: ""};
    return {core: phrase.slice(0, end.index).trim(), day: end[1].replace("apres midi", "apres-midi")};
  }

  // The clock-value point also recognises the right time in timetable language
  // and recognisable agreement errors; the expression has its own half point.
  function clockValue(text) {
    return text.replace(/-/g, " ")
      .replace(/\bet (?:un |le )?quart\b/g, "quinze")
      .replace(/\bmoins (?:le |un )?quart\b/g, "moins quinze")
      .replace(/\bet demie?\b/g, "trente")
      .replace(/\bheures?\b/g, "heure")
      .replace(/\b(heure|midi|minuit) et (quinze|trente|quarante cinq)\b/g, "$1 $2")
      .replace(/\s+minutes?$/u, "").replace(/\s+/gu, " ").trim();
  }

  function spokenTime(item, raw, max) {
    const {h, m} = item;
    const submitted = splitTime(raw);
    const spoken = options(item).map(splitTime);
    const targets = new Set(spoken.map(version => version.core));
    if (typeof trainer.time24 === "function" && Number.isInteger(h) && Number.isInteger(m)) {
      for (const hour of new Set([h, h % 12 || 12])) {
        for (const phrase of trainer.time24(hour, m)) targets.add(splitTime(phrase).core);
      }
    }
    const valueOK = Boolean(submitted.core) && [...targets].some(t => clockValue(t) === clockValue(submitted.core));
    const expression = m === 15 ? /\bet (?:un )?quart\b/u :
      m === 45 ? /\bmoins (?:le|un) quart\b/u :
      /\bet demie\b/u;
    const halfAfterNoon = /\b(?:midi|minuit) et demi\b/u.test(submitted.core);
    const expressionOK = m === 30 && /\b(?:midi|minuit)\b/u.test(submitted.core)
      ? halfAfterNoon : expression.test(submitted.core);
    const dayOK = Boolean(submitted.day) && spoken.some(version => version.day === submitted.day) ||
      !submitted.day && /\b(?:midi|minuit)\b/u.test(submitted.core) &&
      spoken.some(version => !version.day && clockValue(version.core) === clockValue(submitted.core));
    const ticks = Number(valueOK) * 2 + Number(expressionOK) + Number(dayOK);
    const detail = [
      "Zeit " + (valueOK ? "1/1" : "0/1"),
      "Ausdruck " + (expressionOK ? "½/½" : "0/½"),
      "Tageszeit " + (dayOK ? "½/½" : "0/½")
    ].join(" · ") + ".";
    return {score: max * ticks / 4, max, detail, parts:{value:Number(valueOK), expression:Number(expressionOK) / 2, day:Number(dayOK) / 2}};
  }

  trainer.grade = function grade(item, raw) {
    const max = item.points || (["numberWrite", "talkParts"].includes(item.kind) ? 2 : 1);
    if (!clean(raw)) return {score: 0, max, detail: "Keine Antwort eingegeben."};
    if (item.kind === "numberWrite") return writtenNumber(item, raw, max);
    if (item.kind === "talkParts") return spokenTime(item, raw, max);
    const correct = matches(item, raw);
    return {score: correct ? max : 0, max, detail: correct ? "Richtig." : "Vergleichen Sie Ihre Antwort mit der Lösung."};
  };
})();
