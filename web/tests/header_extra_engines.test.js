"use strict";
// Top-bar upload and download totals sum race, hoard, and every extra [[engine]]
// declared in data.engines (falling back to cached extra-engine rates when a
// status frame omits data.engines).
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const src = fs.readFileSync(path.join(__dirname, "../static/app.js"), "utf8");
const m = /^function _headerSpeeds\(/m.exec(src);
assert.ok(m, "_headerSpeeds is defined in app.js");
const fnSrc = src.slice(m.index, src.indexOf("\n}\n", m.index) + 2);
const _headerSpeeds = new Function(`${fnSrc}\nreturn _headerSpeeds;`)();

// Includes extra [[engine]] speeds alongside race and hoard.
const full = _headerSpeeds({
    race: { total_upload_rate: 100, total_download_rate: 20 },
    hoard: { active_upload_rate: 500, active_download_rate: 50 },
    engines: [
        { id: "race", stats: { upload_rate: 100, download_rate: 20 } },
        { id: "hoard", stats: { upload_rate: 500, download_rate: 50 } },
        { id: "hoard2", stats: { upload_rate: 300, download_rate: 40 } },
        { id: "hoard3", stats: { upload_rate: 200, download_rate: 10 } },
    ],
}, 999, 999);
assert.deepStrictEqual(full, { ul: 1100, dl: 120 });

// No extra engines: matches race + hoard exactly.
const base = _headerSpeeds({
    race: { total_upload_rate: 0, total_download_rate: 0 },
    hoard: { active_upload_rate: 750, active_download_rate: 150 },
    engines: [
        { id: "race", stats: { upload_rate: 0, download_rate: 0 } },
        { id: "hoard", stats: { upload_rate: 750, download_rate: 150 } },
    ],
}, 0, 0);
assert.deepStrictEqual(base, { ul: 750, dl: 150 });

// Frame without data.engines falls back to cached extra-engine rates.
const fallback = _headerSpeeds({
    race: { total_upload_rate: 10, total_download_rate: 5 },
    hoard: { active_upload_rate: 400, active_download_rate: 30 },
}, 250, 15);
assert.deepStrictEqual(fallback, { ul: 660, dl: 50 });

// Verify _renderStatus wires _headerSpeeds into #total-upload / #total-download.
assert.ok(src.includes("_headerSpeeds(data, _extraUploadRate, _extraDownloadRate)"),
    "_renderStatus computes header speeds via _headerSpeeds");
console.log("header_extra_engines: ok");
