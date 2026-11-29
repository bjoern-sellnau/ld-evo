/*! LD Countdown — die Countdown-Uhr der loona!-designs-Teaser als eigenständige React-App. Gebaut aus ld-evo (src/embed), Quelle b564174652badf45. */
import { useCallback as e, useEffect as t, useRef as n, useState as r, useSyncExternalStore as i } from "react";
import { createPortal as a } from "react-dom";
import { createRoot as o } from "react-dom/client";
import { Fragment as s, jsx as c, jsxs as l } from "react/jsx-runtime";
//#region src/site/hero/countdown.ts
var u = {
	countdownbeyond: {
		kind: "beyond",
		date: "2027-09-06T00:00",
		color: "#19A7FF"
	},
	countdownjahre: {
		kind: "jahre",
		date: "2027-09-03T00:00",
		color: "#FF7816"
	}
}, d = "ld-countdown-digits", f = "Europe/Berlin";
function p(e) {
	let t = new Intl.DateTimeFormat("en-US", {
		timeZone: f,
		hourCycle: "h23",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit"
	}).formatToParts(e), n = (e) => Number(t.find((t) => t.type === e)?.value);
	return Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"), n("second")) - Math.floor(e / 1e3) * 1e3;
}
function m(e) {
	let t = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(e);
	if (!t) return null;
	let [n, r, i, a, o] = [
		Number(t[1]),
		Number(t[2]),
		Number(t[3]),
		Number(t[4] ?? 0),
		Number(t[5] ?? 0)
	];
	if (r < 1 || r > 12 || i < 1 || i > 31 || a > 23 || o > 59) return null;
	let s = Date.UTC(n, r - 1, i, a, o);
	return new Date(s).getUTCDate() === i ? s - p(s - p(s)) : null;
}
var h = [
	["slam", "Einschlag"],
	["segmente", "Segment für Segment"],
	["rattern", "Durchrattern"],
	["hochzaehlen", "Hochzählen"],
	["fallen", "Fallen"],
	["tiefe", "Aus der Tiefe"],
	["fokus", "Scharfstellen"],
	["seiten", "Von den Seiten"],
	["klappe", "Klapptafel"],
	["blende", "Blende"],
	["neon", "Neonröhre"],
	["strahl", "Abtaststrahl"],
	["vorhang", "Vorhang"],
	["zeilen", "Zeilenaufbau"],
	["stoerung", "Störung"],
	["herz", "Herzschlag"],
	["bau", "Zusammenbau"],
	["tippen", "Getippt"],
	["welle", "Welle"],
	["pendel", "Pendel"],
	["zuendung", "Zündung"]
];
h.map(([e]) => e);
function g(e, t) {
	if (e !== "zufall") return e;
	let n = h.length;
	return h[(Math.floor(t) % n + n) % n][0];
}
var _ = {
	rattern: 1500,
	hochzaehlen: 1600
};
function v(e, t) {
	let n = Math.sin(e * 12.9898 + t * 78.233) * 43758.5453;
	return n - Math.floor(n);
}
var y = (e, t) => Math.floor(v(e, t) * 10);
function b(e, t, n, r) {
	let i = _[e];
	if (!i || r >= i) return null;
	let a = Math.max(0, r);
	if (e === "hochzaehlen") {
		let e = a / i, [r, ...o] = M(Math.max(0, n) * (1 - (1 - e) ** 3));
		return [r.padStart(t[0]?.length ?? 3, "0"), ...o];
	}
	let o = t.reduce((e, t) => e + t.length, 0), s = Math.floor(a / 45), c = -1;
	return t.map((e) => [...e].map((e) => {
		c++;
		let t = i * (.3 + .7 * c / Math.max(1, o - 1)) - 1;
		return a >= t ? e : String(y(s, c));
	}).join(""));
}
var x = [
	["ruhig", "Ruhig"],
	["buchstaben", "Buchstabe für Buchstabe"],
	["getippt", "Getippt"],
	["sperrung", "Sperrung"],
	["scharf", "Scharfstellen"],
	["fallen", "Fallen"],
	["welle", "Welle"],
	["aufdecken", "Aufdecken"],
	["mitte", "Aus der Mitte"],
	["code", "Entschlüsseln"],
	["neon", "Neonröhre"],
	["stempel", "Stempel"],
	["stoerung", "Störung"]
];
x.map(([e]) => e);
function S(e, t) {
	if (e !== "zufall") return e;
	let n = x.length;
	return x[(Math.floor(t) % n + n) % n][0];
}
var C = 1100, w = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/<>";
function T(e, t) {
	if (t >= 1100) return null;
	let n = Math.max(0, t), r = [...e], i = r.filter((e) => e !== " ").length, a = Math.floor(n / 50), o = -1;
	return r.map((e) => {
		if (e === " ") return e;
		o++;
		let t = C * (.2 + .8 * o / Math.max(1, i - 1)) - 1;
		return n >= t ? e : w[Math.floor(v(a, o + 31) * 42)];
	}).join("");
}
var E = {
	title: 40,
	sub: 60
};
function D(e, t) {
	return typeof e == "string" && e.replace(/\s+/g, " ").trim().slice(0, t).trim() || null;
}
function O(e) {
	if (typeof e != "string") return null;
	let t = e.trim(), n = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{1,2}):(\d{2}))?$/.exec(t), r = /^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:,?\s+(\d{1,2})[:.](\d{2})(?:\s*Uhr)?)?$/.exec(t), i = n ? [
		n[1],
		n[2],
		n[3],
		n[4],
		n[5]
	] : r ? [
		r[3],
		r[2],
		r[1],
		r[4],
		r[5]
	] : null;
	if (!i) return null;
	let a = `${i[0]}-${i[1].padStart(2, "0")}-${i[2].padStart(2, "0")}${i[3] === void 0 ? "" : `T${i[3].padStart(2, "0")}:${i[4]}`}`;
	return m(a) === null ? null : a;
}
var k = {
	beyond: "countdownbeyond",
	jahre: "countdownjahre"
}, A = {
	beyond: "#19A7FF",
	jahre: "#FFB366"
};
function j(e) {
	let t = e.kind === "jahre" ? "jahre" : "beyond", n = u[k[t]], r = O(e.date), i = typeof e.date != "string" || !e.date.trim(), a = typeof e.color == "string" && /^#[0-9a-f]{6}$/i.test(e.color) ? e.color : n.color;
	return {
		kind: t,
		title: D(e.title, E.title),
		sub: D(e.sub, E.sub),
		target: m(r ?? n.date) ?? 0,
		color: a,
		subColor: a.toLowerCase() === n.color.toLowerCase() ? A[t] : null,
		dateOk: i || r !== null
	};
}
function M(e) {
	let t = Math.max(0, Math.floor(e / 1e3)), n = (e) => String(e).padStart(2, "0");
	return [
		String(Math.floor(t / 86400)).padStart(3, "0"),
		n(Math.floor(t / 3600) % 24),
		n(Math.floor(t / 60) % 60),
		n(t % 60)
	];
}
var ee = {
	0: "abcdef",
	1: "bc",
	2: "abdeg",
	3: "abcdg",
	4: "bcfg",
	5: "acdfg",
	6: "acdefg",
	7: "abc",
	8: "abcdefg",
	9: "abcdfg"
}, N = {
	w: 112,
	h: 204,
	gap: 22,
	colon: 80
}, te = (() => {
	let { w: e, h: t } = N, n = e * .17, r = n * .16, i = (e) => e.map(([e, t]) => `${+e.toFixed(2)},${+t.toFixed(2)}`).join(" "), a = (t) => i([
		[n * .5 + r, t],
		[n + r, t - n / 2],
		[e - n - r, t - n / 2],
		[e - n * .5 - r, t],
		[e - n - r, t + n / 2],
		[n + r, t + n / 2]
	]), o = (e, t, a) => i([
		[e, t + n * .5 + r],
		[e + n / 2, t + n + r],
		[e + n / 2, a - n - r],
		[e, a - n * .5 - r],
		[e - n / 2, a - n - r],
		[e - n / 2, t + n + r]
	]);
	return {
		a: a(n / 2),
		g: a(t / 2),
		d: a(t - n / 2),
		f: o(n / 2, 0, t / 2),
		b: o(e - n / 2, 0, t / 2),
		e: o(n / 2, t / 2, t),
		c: o(e - n / 2, t / 2, t)
	};
})();
function ne(e) {
	let t = e.reduce((e, t) => e + t.length, 0);
	return t * N.w + (t - e.length) * N.gap + (e.length - 1) * N.colon;
}
function re(e) {
	let t = [];
	for (let n of e) {
		let e = t.at(-1);
		t.push({
			x0: e ? e.x0 + e.w + N.colon : 0,
			w: n.length * (N.w + N.gap) - N.gap
		});
	}
	return t;
}
var P = {
	root: "ldcd-root",
	solo: "ldcd-solo",
	side: "ldcd-side",
	title: "ldcd-title",
	beyond: "ldcd-beyond",
	sub: "ldcd-sub",
	clock: "ldcd-clock",
	svg: "ldcd-svg",
	seg: "ldcd-seg",
	segOn: "ldcd-segOn",
	colon: "ldcd-colon",
	units: "ldcd-units",
	unit: "ldcd-unit",
	hidden: "ldcd-hidden",
	sound: "ldcd-sound",
	soundOff: "ldcd-soundOff",
	cdBeatA: "ldcd-cdBeatA",
	cdBeatB: "ldcd-cdBeatB",
	cdColonA: "ldcd-cdColonA",
	cdColonB: "ldcd-cdColonB",
	digit: "ldcd-digit",
	colons: "ldcd-colons",
	cdSlam: "ldcd-cdSlam",
	cdFade: "ldcd-cdFade",
	cdFall: "ldcd-cdFall",
	cdDeep: "ldcd-cdDeep",
	cdBlurIn: "ldcd-cdBlurIn",
	cdSpread: "ldcd-cdSpread",
	cdSide: "ldcd-cdSide",
	cdFlap: "ldcd-cdFlap",
	cdIris: "ldcd-cdIris",
	cdNeon: "ldcd-cdNeon",
	cdScan: "ldcd-cdScan",
	cdBeam: "ldcd-cdBeam",
	cdCurtain: "ldcd-cdCurtain",
	cdLines: "ldcd-cdLines",
	cdGlitch: "ldcd-cdGlitch",
	cdHeart: "ldcd-cdHeart",
	cdBuild: "ldcd-cdBuild",
	cdType: "ldcd-cdType",
	cdWave: "ldcd-cdWave",
	cdSwing: "ldcd-cdSwing",
	cdIgnite: "ldcd-cdIgnite",
	srText: "ldcd-srText",
	text: "ldcd-text",
	word: "ldcd-word",
	ch: "ldcd-ch",
	cdText: "ldcd-cdText",
	ctRise: "ldcd-ctRise",
	ctTrack: "ldcd-ctTrack",
	ctFocus: "ldcd-ctFocus",
	ctDrop: "ldcd-ctDrop",
	ctWave: "ldcd-ctWave",
	ctWipe: "ldcd-ctWipe",
	ctMid: "ldcd-ctMid",
	ctStamp: "ldcd-ctStamp",
	frame: "ldcd-frame",
	frameRound: "ldcd-frameRound",
	stage: "ldcd-stage",
	cdGlowA: "ldcd-cdGlowA",
	cdGlowB: "ldcd-cdGlowB",
	again: "ldcd-again",
	frameVideo: "ldcd-frameVideo",
	frameHint: "ldcd-frameHint"
}, F = .07, ie = [
	"cd.days",
	"cd.hours",
	"cd.minutes",
	"cd.seconds"
], ae = Object.fromEntries([
	[
		"f",
		0,
		-190,
		-70,
		-50
	],
	[
		"a",
		1,
		0,
		-210,
		35
	],
	[
		"b",
		2,
		190,
		-70,
		60
	],
	[
		"g",
		3,
		0,
		0,
		90
	],
	[
		"e",
		4,
		-190,
		80,
		45
	],
	[
		"d",
		5,
		0,
		220,
		-30
	],
	[
		"c",
		6,
		190,
		80,
		-55
	]
].map(([e, t, n, r, i]) => [e, {
	"--s": t,
	"--fx": n,
	"--fy": r,
	"--fr": i
}]));
function oe() {
	let [e, n] = r(null);
	return t(() => {
		let e, t = () => {
			let r = Date.now();
			n((e) => ({
				now: r,
				first: e?.first ?? r
			})), e = setTimeout(t, 1e3 - Date.now() % 1e3 + 5);
		};
		return e = setTimeout(t, 0), () => clearTimeout(e);
	}, []), e;
}
function se(e, n) {
	let [i, a] = r({
		key: "",
		ms: null
	});
	return t(() => {
		if (!n) return;
		let t = 0, r = performance.now(), i = () => {
			let o = performance.now() - r;
			o >= n ? a({
				key: e,
				ms: null
			}) : (a({
				key: e,
				ms: o
			}), t = requestAnimationFrame(i));
		};
		return t = requestAnimationFrame(i), () => cancelAnimationFrame(t);
	}, [e, n]), n ? i.key === e ? i.ms : 0 : null;
}
function ce() {
	let e = n(null), [i, a] = r(!0);
	return t(() => {
		if (!e.current) return;
		let t = new IntersectionObserver(([e]) => a(e.isIntersecting));
		return t.observe(e.current), () => t.disconnect();
	}, []), [e, i];
}
function le(e, n, i) {
	let [a, o] = r("");
	return t(() => {
		if (!n) return;
		let t = setTimeout(() => o(e), i);
		return () => clearTimeout(t);
	}, [
		e,
		n,
		i
	]), n && a !== e;
}
var I = 150, ue = 2600;
function L({ text: e, className: t, appear: n, delay: r, code: i }) {
	if (!n) return /* @__PURE__ */ c("p", {
		className: t,
		children: e
	});
	let a = e.split(" "), o = a.map((e, t) => a.slice(0, t).reduce((e, t) => e + [...t].length + 1, 0)), s = [...e].length, u = {
		"--d0": `${r}ms`,
		"--st": `${Math.min(42, 900 / Math.max(1, s)).toFixed(1)}ms`
	};
	return /* @__PURE__ */ l("p", {
		className: `${t} ${P.text}`,
		"data-text": n,
		style: u,
		children: [/* @__PURE__ */ c("span", {
			className: `${P.hidden} ${P.srText}`,
			children: e
		}), /* @__PURE__ */ c("span", {
			"aria-hidden": !0,
			children: n === "code" ? i ?? e : a.map((e, t) => /* @__PURE__ */ l("span", { children: [t > 0 && " ", /* @__PURE__ */ c("span", {
				className: P.word,
				children: [...e].map((e, n) => {
					let r = o[t] + n;
					return /* @__PURE__ */ c("span", {
						className: P.ch,
						style: {
							"--i": r,
							"--c": r - (s - 1) / 2,
							"--n": r * 137 % 420
						},
						children: e
					}, n);
				})
			})] }, t))
		})]
	});
}
function R(e, t) {
	let n = e.currentTime + .01, r = e.createGain();
	r.gain.value = .65, r.connect(e.destination);
	let i = (t, i, a, o, s) => {
		let c = e.createBuffer(1, Math.ceil(e.sampleRate * t), e.sampleRate), l = c.getChannelData(0);
		for (let e = 0; e < l.length; e++) l[e] = Math.random() * 2 - 1;
		let u = e.createBufferSource();
		u.buffer = c;
		let d = e.createBiquadFilter();
		d.type = "bandpass", d.Q.value = s, d.frequency.setValueAtTime(i, n), d.frequency.exponentialRampToValueAtTime(a, n + t);
		let f = e.createGain();
		f.gain.setValueAtTime(o, n), f.gain.exponentialRampToValueAtTime(1e-4, n + t), u.connect(d).connect(f).connect(r), u.start(n);
	}, a = (t, i, a, o) => {
		let s = e.createOscillator();
		s.type = a, s.frequency.value = i;
		let c = e.createGain();
		c.gain.setValueAtTime(o, n), c.gain.exponentialRampToValueAtTime(1e-4, n + t), s.connect(c).connect(r), s.start(n), s.stop(n + t + .02);
	};
	i(.052, t ? 4200 : 2900, t ? 3400 : 2300, 1, 4), i(.012, 7e3, 5e3, .32, 1), a(.09, t ? 1900 : 1350, "sine", .46), a(.12, t ? 520 : 390, "triangle", .37);
}
var z = [
	"pointerdown",
	"pointerup",
	"touchend",
	"click",
	"keydown"
];
function de(e, i, a) {
	let o = n(null), [s, c] = r(!1), l = n(() => {});
	return t(() => {
		if (!e) return;
		let t = () => c(o.current?.state === "running"), n = () => {
			if (o.current?.state === "running") return;
			let e = window.AudioContext ?? window.webkitAudioContext;
			e && (o.current || (o.current = new e(), o.current.addEventListener("statechange", t)), o.current.resume().then(t, () => {}));
		};
		l.current = n, navigator.userActivation?.isActive && n();
		for (let e of z) window.addEventListener(e, n, { passive: !0 });
		return () => {
			for (let e of z) window.removeEventListener(e, n);
			l.current = () => {}, o.current?.removeEventListener("statechange", t), o.current?.close(), o.current = null;
		};
	}, [e]), t(() => {
		let t = o.current;
		e && i && a !== null && t && t.state === "running" && !document.hidden && R(t, a % 2 == 0);
	}, [
		e,
		i,
		a
	]), {
		unlocked: e && s,
		unlock: () => l.current()
	};
}
function B(e) {
	let { kind: t, layout: i, style: a, t: o, motionOk: s } = e, u = e.replay ?? 0, f = oe(), p = f?.now ?? null, [m, h] = r(!1), [v, y] = ce(), x = p === null ? null : e.target - p, C = p === null ? null : Math.floor(p / 1e3), w = x !== null && x <= 0, E = f ? Math.floor(f.first / 1e3) + u : 0, D = f && s && e.appear ? g(e.appear, E) : null, O = f && s && e.appearTitle ? S(e.appearTitle, E + 3) : null, k = f && s && e.appearSub ? S(e.appearSub, E + 7) : null, A = `${D ?? "ohne"}:${O ?? "-"}:${k ?? "-"}:${u}`, j = le(A, O !== null || k !== null, ue), R = se(A, Math.max(D ? _[D] ?? 0 : 0, O === "code" ? 1100 : 0, k === "code" ? 1100 + I : 0) || void 0), z = x === null ? [
		"---",
		"--",
		"--",
		"--"
	] : M(x), B = D && x !== null && R !== null && b(D, z, x, R) || z, { unlocked: V, unlock: H } = de(e.tick, !m && y && !w, C), U = e.tick && !m && V, W = n({
		audible: !1,
		at: 0
	}), G = () => {
		W.current = {
			audible: U,
			at: performance.now()
		};
	}, K = () => {
		(performance.now() - W.current.at < 1500 ? W.current.audible : U) ? h(!0) : (h(!1), H());
	}, q = ne(B), J = re(B), Y = Math.ceil(F * N.h / 2) + 4, [X, Z, fe] = z, Q = e.title ?? o(`cd.${t}.title`), $ = e.sub ?? o(`cd.${t}.sub`), pe = B.map((e, t) => B.slice(0, t).reduce((e, t) => e + t.length, 0)), me = (B.reduce((e, t) => e + t.length, 0) - 1) / 2, he = (e) => ({
		"--i": e,
		"--d": Math.abs(e - me),
		"--dir": e < me ? -1 : 1,
		"--n": e * 137 % 420
	});
	return /* @__PURE__ */ l("div", {
		ref: v,
		className: `${P.root} ${P[i]} ${t === "beyond" ? P.beyond : ""}`,
		style: {
			"--cd": e.color,
			...a
		},
		"data-beat": C === null ? void 0 : C % 2,
		"data-on": p === null ? void 0 : "",
		"data-appear": D ?? void 0,
		"data-wait": s && !f && (e.appearTitle || e.appearSub) ? "" : void 0,
		children: [
			/* @__PURE__ */ c(L, {
				text: Q,
				className: P.title,
				appear: j ? O : null,
				delay: 0,
				code: R === null ? null : T(Q, R)
			}, `t:${A}`),
			/* @__PURE__ */ c(L, {
				text: $,
				className: P.sub,
				appear: j ? k : null,
				delay: I,
				code: R === null ? null : T($, R - I)
			}, `s:${A}`),
			/* @__PURE__ */ c("p", {
				role: "timer",
				className: P.hidden,
				children: x === null ? "" : w ? o("cd.done") : o("cd.timer", {
					d: Number(X),
					h: Number(Z),
					m: Number(fe)
				})
			}),
			/* @__PURE__ */ l("div", {
				className: P.clock,
				id: e.anchor ? d : void 0,
				"aria-hidden": !0,
				children: [/* @__PURE__ */ c("svg", {
					className: P.svg,
					viewBox: `${-Y} 0 ${q + Y * 2} ${N.h}`,
					"data-live": !0,
					children: /* @__PURE__ */ c("g", {
						transform: `matrix(1 0 -0.07 1 ${F * N.h / 2} 0)`,
						children: B.map((e, t) => /* @__PURE__ */ l("g", { children: [[...e].map((e, n) => /* @__PURE__ */ c("g", {
							transform: `translate(${J[t].x0 + n * (N.w + N.gap)} 0)`,
							children: /* @__PURE__ */ c("g", {
								className: P.digit,
								style: he(pe[t] + n),
								children: Object.entries(te).map(([t, n]) => /* @__PURE__ */ c("polygon", {
									points: n,
									className: (ee[e] ?? "").includes(t) ? P.segOn : P.seg,
									style: ae[t]
								}, t))
							})
						}, n)), t < B.length - 1 && /* @__PURE__ */ c("g", {
							className: P.colons,
							style: he(pe[t] + e.length - .5),
							children: [.32, .68].map((e) => /* @__PURE__ */ c("circle", {
								className: P.colon,
								cx: J[t].x0 + J[t].w + N.colon / 2,
								cy: N.h * e,
								r: 9.5
							}, e))
						})] }, t))
					})
				}), /* @__PURE__ */ c("div", {
					className: P.units,
					children: ie.map((e, t) => /* @__PURE__ */ c("span", {
						className: P.unit,
						style: { left: `${(Y + J[t].x0 + J[t].w / 2) / (q + Y * 2) * 100}%` },
						children: o(e)
					}, e))
				})]
			}, A),
			e.tick && /* @__PURE__ */ l("button", {
				type: "button",
				className: `${P.sound} ${U ? "" : P.soundOff}`,
				onPointerDown: G,
				onKeyDown: G,
				onClick: K,
				"aria-label": o(U ? "cd.mute" : "cd.unmute"),
				title: o(U ? "cd.mute" : "cd.unmute"),
				children: [/* @__PURE__ */ l("svg", {
					viewBox: "0 0 24 24",
					width: "15",
					height: "15",
					"aria-hidden": !0,
					fill: "none",
					stroke: "currentColor",
					strokeWidth: "2",
					strokeLinecap: "round",
					children: [/* @__PURE__ */ c("path", {
						d: "M4 9.5h3.2L12 5.5v13l-4.8-4H4z",
						fill: "currentColor",
						stroke: "none"
					}), U ? /* @__PURE__ */ c("path", { d: "M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a8 8 0 0 1 0 11" }) : /* @__PURE__ */ c("path", { d: "M16 9.5l5 5M21 9.5l-5 5" })]
				}), /* @__PURE__ */ c("span", { children: o(U ? "cd.soundOn" : "cd.soundOff") })]
			})
		]
	});
}
//#endregion
//#region src/site/hero/CountdownFrame.tsx
var V = 450;
function H({ cfg: e, tick: i, round: a, videoSrc: o, posterSrc: s, videoLabel: u, hint: d, t: f, motionOk: p }) {
	let [m, h] = r("video"), [g, _] = r(0), v = n(!1), y = n(null), b = !!o && m !== "clock";
	return t(() => {
		if (m !== "fade") return;
		let e = setTimeout(() => h("clock"), p ? V : 0);
		return () => clearTimeout(e);
	}, [m, p]), t(() => {
		if (m !== "video" || !v.current) return;
		v.current = !1;
		let e = y.current;
		e && (e.focus(), e.play().catch(() => {}));
	}, [m]), /* @__PURE__ */ l("div", {
		className: `${P.frame} ${a ? P.frameRound : ""}`,
		style: {
			"--cd": e.color,
			"--cd-sub": e.subColor ?? void 0
		},
		"data-crop": o ? void 0 : "kino",
		"data-phase": o ? m : "clock",
		children: [
			/* @__PURE__ */ c(B, {
				kind: e.kind,
				title: e.title,
				sub: e.sub,
				target: e.target,
				color: e.color,
				tick: i && !b,
				appear: g ? "stoerung" : null,
				appearTitle: null,
				appearSub: null,
				layout: "stage",
				replay: g,
				t: f,
				motionOk: p
			}),
			b && /* @__PURE__ */ c("video", {
				ref: y,
				className: P.frameVideo,
				src: o,
				poster: s,
				"aria-label": u || f("cd.trailer"),
				controls: m === "video",
				playsInline: !0,
				preload: "metadata",
				onEnded: () => {
					_((e) => e + 1), h("fade");
				}
			}),
			o && m === "clock" && /* @__PURE__ */ l("button", {
				type: "button",
				className: P.again,
				onClick: () => {
					v.current = !0, h("video");
				},
				children: [/* @__PURE__ */ c("svg", {
					viewBox: "0 0 24 24",
					width: "13",
					height: "13",
					"aria-hidden": !0,
					fill: "currentColor",
					children: /* @__PURE__ */ c("path", { d: "M7 5l12 7-12 7z" })
				}), /* @__PURE__ */ c("span", { children: f("cd.again") })]
			}),
			d && !e.dateOk && /* @__PURE__ */ c("p", {
				className: P.frameHint,
				children: f("cd.dateHint")
			})
		]
	});
}
var U = {
	de: {
		"cd.beyond.title": "LD Beyond.",
		"cd.beyond.sub": "Die neue Website",
		"cd.jahre.title": "Bjoern Sellnau",
		"cd.jahre.sub": "20 Jahre Erfahrung",
		"cd.days": "Tage",
		"cd.hours": "Stunden",
		"cd.minutes": "Minuten",
		"cd.seconds": "Sekunden",
		"cd.timer": "Countdown: noch {d} Tage, {h} Stunden und {m} Minuten.",
		"cd.done": "Der Countdown ist abgelaufen.",
		"cd.soundOn": "Ton an",
		"cd.soundOff": "Ton aus",
		"cd.mute": "Ticken stummschalten",
		"cd.unmute": "Ticken einschalten",
		"cd.again": "Trailer noch einmal",
		"cd.trailer": "Countdown-Teaser",
		"cd.dateHint": "Ziel nicht erkannt — Beispiele: 06.09.2027 oder 2027-09-06 18:30. Bis dahin zählt die Uhr auf das Ziel der Fassung."
	},
	en: {
		"cd.beyond.title": "LD Beyond.",
		"cd.beyond.sub": "The new website",
		"cd.jahre.title": "Bjoern Sellnau",
		"cd.jahre.sub": "20 years of experience",
		"cd.days": "Days",
		"cd.hours": "Hours",
		"cd.minutes": "Minutes",
		"cd.seconds": "Seconds",
		"cd.timer": "Countdown: {d} days, {h} hours and {m} minutes to go.",
		"cd.done": "The countdown has ended.",
		"cd.soundOn": "Sound on",
		"cd.soundOff": "Sound off",
		"cd.mute": "Mute ticking",
		"cd.unmute": "Turn ticking on",
		"cd.again": "Play trailer again",
		"cd.trailer": "Countdown teaser",
		"cd.dateHint": "Target not recognised — examples: 06.09.2027 or 2027-09-06 18:30. Until then the clock counts to the default target."
	}
}, W = (e) => (t, n) => {
	let r = U[e][t] ?? U.de[t];
	return n ? r.replace(/\{(\w+)\}/g, (e, t) => t in n ? String(n[t]) : e) : r;
}, G = "(prefers-reduced-motion: reduce)", K = (e) => {
	let t = window.matchMedia?.(G);
	return t?.addEventListener("change", e), () => t?.removeEventListener("change", e);
};
function q(e) {
	let t = e?.trim();
	if (t) return /^(https?:|blob:)/i.test(t) || !/^[a-z][a-z0-9+.-]*:/i.test(t) ? t : void 0;
}
function J(e) {
	if (e instanceof Date) return Number.isNaN(e.getTime()) ? null : e.getTime();
	if (typeof e != "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$/i.test(e.trim())) return null;
	let t = Date.parse(e.trim());
	return Number.isNaN(t) ? null : t;
}
var Y = () => typeof document < "u" && document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "de";
function X(t) {
	let [n, o] = r(null), u = e((e) => {
		e && o(e.shadowRoot ?? e.attachShadow({ mode: "open" }));
	}, []), d = i(K, () => !!window.matchMedia?.(G).matches, () => !0), f = t.lang ?? Y(), p = J(t.date), m = j({
		...t,
		date: p === null && typeof t.date == "string" ? t.date : void 0
	}), h = p === null ? m : {
		...m,
		target: p
	};
	return /* @__PURE__ */ c("div", {
		ref: u,
		className: t.className,
		style: {
			display: "block",
			...t.style
		},
		children: n && a(/* @__PURE__ */ l(s, { children: [/* @__PURE__ */ c("style", { children: ".ldcd-root{--cd:#19a7ff;color:#fff;text-align:center;position:relative;container-type:inline-size}.ldcd-solo{width:min(100%,980px);margin:0 auto}.ldcd-side{width:100%}.ldcd-title{letter-spacing:.07em;text-transform:uppercase;color:#fff;margin:0;padding-left:.07em;font-size:clamp(17px,4.6cqw,42px);font-weight:700;line-height:1.1}.ldcd-beyond .ldcd-title{font-family:var(--bx-font-display), var(--ld-font-sans), sans-serif}.ldcd-sub{font-family:var(--ld-font-mono), monospace;letter-spacing:.42em;text-transform:uppercase;color:color-mix(in srgb, var(--cd) 50%, #fff);margin:.7em 0 0;padding-left:.42em;font-size:clamp(9px,1.55cqw,15px)}.ldcd-clock{margin-top:clamp(14px,3.8cqw,36px)}.ldcd-svg{width:100%;height:auto;filter:drop-shadow(0 0 1.5cqw color-mix(in srgb, var(--cd) 75%, transparent));display:block;overflow:visible}.ldcd-seg,.ldcd-segOn,.ldcd-colon{fill:var(--cd)}.ldcd-seg{fill-opacity:.07}.ldcd-colon{fill-opacity:.12}.ldcd-root[data-on] .ldcd-colon{fill-opacity:1}.ldcd-units{height:1.5em;font-family:var(--ld-font-mono), monospace;letter-spacing:.26em;text-transform:uppercase;color:#aeb4bf;margin-top:clamp(8px,1.9cqw,18px);font-size:clamp(9px,1.35cqw,13px);position:relative}.ldcd-unit{white-space:nowrap;padding-left:.26em;position:absolute;top:0;transform:translate(-50%)}.ldcd-hidden{clip:rect(0 0 0 0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}.ldcd-sound{-webkit-appearance:none;appearance:none;color:#e6ebf2;font:inherit;font-family:var(--ld-font-mono), monospace;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;pointer-events:auto;background:#ffffff0f;border:1px solid #ffffff47;border-radius:999px;align-items:center;gap:7px;margin-top:clamp(14px,2.6cqw,24px);padding:7px 13px;font-size:11px;display:inline-flex}.ldcd-sound:hover{background:#ffffff1f}.ldcd-sound:focus-visible{outline-offset:2px;outline:2px solid #fff}.ldcd-soundOff{color:#aeb4bf}@keyframes ldcd-cdBeatA{0%{opacity:1}to{opacity:.78}}@keyframes ldcd-cdBeatB{0%{opacity:1}to{opacity:.78}}@keyframes ldcd-cdColonA{0%,49.9%{fill-opacity:1}50%,to{fill-opacity:.12}}@keyframes ldcd-cdColonB{0%,49.9%{fill-opacity:1}50%,to{fill-opacity:.12}}@keyframes ldcd-cdSlam{0%{opacity:0;transform:scale(1.22)}18%{opacity:1}30%{opacity:.25}44%{opacity:1}58%{opacity:.4}72%,to{opacity:1}to{transform:scale(1)}}.ldcd-root[data-beat=\"0\"] .ldcd-svg{animation:1s cubic-bezier(.12,.7,.3,1) both ldcd-cdBeatA}.ldcd-root[data-beat=\"1\"] .ldcd-svg{animation:1s cubic-bezier(.12,.7,.3,1) both ldcd-cdBeatB}.ldcd-root[data-beat=\"0\"] .ldcd-colon{animation:1s linear both ldcd-cdColonA}.ldcd-root[data-beat=\"1\"] .ldcd-colon{animation:1s linear both ldcd-cdColonB}.ldcd-clock{position:relative}.ldcd-digit,.ldcd-colons,.ldcd-seg,.ldcd-segOn{transform-box:fill-box;transform-origin:50%}@keyframes ldcd-cdText{0%{opacity:0;transform:translateY(-.5em)}to{opacity:1;transform:none}}@keyframes ldcd-cdFade{0%{opacity:0}to{opacity:1}}.ldcd-root[data-appear=slam] .ldcd-clock{animation:.5s cubic-bezier(.16,1,.3,1) both ldcd-cdSlam}.ldcd-root[data-appear=segmente] :-webkit-any(.ldcd-seg,.ldcd-segOn){animation:50ms linear both ldcd-cdFade;animation-delay:calc(var(--i) * 75ms + var(--s) * 55ms)}.ldcd-root[data-appear=segmente] :is(.ldcd-seg,.ldcd-segOn){animation:50ms linear both ldcd-cdFade;animation-delay:calc(var(--i) * 75ms + var(--s) * 55ms)}.ldcd-root[data-appear=segmente] .ldcd-colons{animation:50ms linear both ldcd-cdFade;animation-delay:calc(var(--i) * 75ms + .4s)}.ldcd-root:-webkit-any([data-appear=rattern],[data-appear=hochzaehlen]) .ldcd-clock{animation:.25s ease-out both ldcd-cdFade}.ldcd-root:is([data-appear=rattern],[data-appear=hochzaehlen]) .ldcd-clock{animation:.25s ease-out both ldcd-cdFade}.ldcd-root[data-appear=fallen] :-webkit-any(.ldcd-digit,.ldcd-colons){animation:.6s cubic-bezier(.3,1.3,.5,1) both ldcd-cdFall;animation-delay:calc(var(--i) * 65ms)}.ldcd-root[data-appear=fallen] :is(.ldcd-digit,.ldcd-colons){animation:.6s cubic-bezier(.3,1.3,.5,1) both ldcd-cdFall;animation-delay:calc(var(--i) * 65ms)}@keyframes ldcd-cdFall{0%{opacity:0;transform:translateY(-120%)}25%{opacity:0}55%{opacity:1;transform:translateY(7%)}78%{transform:translateY(-3%)}to{opacity:1;transform:none}}.ldcd-root[data-appear=tiefe] .ldcd-clock{animation:1s cubic-bezier(.16,1,.3,1) both ldcd-cdDeep}@keyframes ldcd-cdDeep{0%{opacity:0;filter:blur(16px);transform:scale(.12)}40%{opacity:1}to{opacity:1;filter:blur();transform:none}}.ldcd-root[data-appear=fokus] .ldcd-clock{animation:1s ease-out both ldcd-cdBlurIn}.ldcd-root[data-appear=fokus] :-webkit-any(.ldcd-digit,.ldcd-colons){animation:1s cubic-bezier(.16,1,.3,1) both ldcd-cdSpread}.ldcd-root[data-appear=fokus] :is(.ldcd-digit,.ldcd-colons){animation:1s cubic-bezier(.16,1,.3,1) both ldcd-cdSpread}@keyframes ldcd-cdBlurIn{0%{opacity:0;filter:blur(22px)}to{opacity:1;filter:blur()}}@keyframes ldcd-cdSpread{0%{transform:translateX(calc((var(--i) - 4) * 70px))}to{transform:none}}.ldcd-root[data-appear=seiten] :-webkit-any(.ldcd-digit,.ldcd-colons){animation:.7s cubic-bezier(.16,1,.3,1) both ldcd-cdSide;animation-delay:calc((4.5 - var(--d)) * 70ms)}.ldcd-root[data-appear=seiten] :is(.ldcd-digit,.ldcd-colons){animation:.7s cubic-bezier(.16,1,.3,1) both ldcd-cdSide;animation-delay:calc((4.5 - var(--d)) * 70ms)}@keyframes ldcd-cdSide{0%{opacity:0;transform:translateX(calc(var(--dir) * 1400px))}30%{opacity:1}to{opacity:1;transform:none}}.ldcd-root[data-appear=klappe] :-webkit-any(.ldcd-digit,.ldcd-colons){animation:.5s cubic-bezier(.3,1.5,.5,1) both ldcd-cdFlap;animation-delay:calc(var(--i) * 80ms)}.ldcd-root[data-appear=klappe] :is(.ldcd-digit,.ldcd-colons){animation:.5s cubic-bezier(.3,1.5,.5,1) both ldcd-cdFlap;animation-delay:calc(var(--i) * 80ms)}@keyframes ldcd-cdFlap{0%{opacity:0;transform:scaleY(0)}1%{opacity:1}60%{transform:scaleY(1.12)}to{opacity:1;transform:none}}.ldcd-root[data-appear=blende] .ldcd-clock{animation:.9s cubic-bezier(.3,0,.2,1) backwards ldcd-cdIris}@keyframes ldcd-cdIris{0%{clip-path:circle(0% at 50% 42%)}to{clip-path:circle(90% at 50% 42%)}}.ldcd-root[data-appear=neon] :-webkit-any(.ldcd-digit,.ldcd-colons){animation:1.2s step-end both ldcd-cdNeon;animation-delay:calc(var(--n) * 1ms)}.ldcd-root[data-appear=neon] :is(.ldcd-digit,.ldcd-colons){animation:1.2s step-end both ldcd-cdNeon;animation-delay:calc(var(--n) * 1ms)}@keyframes ldcd-cdNeon{0%{opacity:0}6%{opacity:1}11%{opacity:.1}18%{opacity:.8}23%{opacity:0}34%{opacity:1}41%{opacity:.25}47%,to{opacity:1}}.ldcd-root[data-appear=strahl] .ldcd-clock{animation:1s linear backwards ldcd-cdScan}.ldcd-root[data-appear=strahl] .ldcd-clock:after{content:\"\";width:3px;box-shadow:0 0 18px 6px var(--cd);pointer-events:none;background:#fff;animation:1s linear both ldcd-cdBeam;position:absolute;top:-8%;bottom:12%}@keyframes ldcd-cdScan{0%{clip-path:inset(-30% 100% -30% -5%)}to{clip-path:inset(-30% -5%)}}@keyframes ldcd-cdBeam{0%{opacity:1;left:0}92%{opacity:1}to{opacity:0;left:100%}}.ldcd-root[data-appear=vorhang] .ldcd-clock{animation:.9s cubic-bezier(.6,0,.2,1) backwards ldcd-cdCurtain}@keyframes ldcd-cdCurtain{0%{clip-path:inset(-30% 50%)}to{clip-path:inset(-30% -5%)}}.ldcd-root[data-appear=zeilen] .ldcd-clock{animation:.9s steps(12,end) backwards ldcd-cdLines}@keyframes ldcd-cdLines{0%{clip-path:inset(-30% -5% 100%)}to{clip-path:inset(-30% -5%)}}.ldcd-root[data-appear=stoerung] .ldcd-clock{animation:.9s step-end backwards ldcd-cdGlitch}@keyframes ldcd-cdGlitch{0%{opacity:0}6%{opacity:1;clip-path:inset(8% -5% 58%);transform:translate(-6%)skew(-18deg)}16%{opacity:1;clip-path:inset(52% -5% 6%);transform:translate(4%)skew(10deg)}26%{opacity:.6;clip-path:inset(28% -5% 34%);transform:translate(-2%)}36%{opacity:1;clip-path:inset(-30% -5% 66%);transform:translate(3%)skew(-6deg)}46%{opacity:1;clip-path:inset(62% -5% -30%);transform:translate(-1%)}56%{opacity:1;clip-path:inset(-30% -5%);transform:translate(1.5%)}66%{opacity:.55;clip-path:inset(-30% -5%);transform:translate(-.6%)}76%,to{opacity:1;clip-path:inset(-30% -5%);transform:none}}.ldcd-root[data-appear=herz] .ldcd-clock{animation:1.2s ease-out both ldcd-cdHeart}@keyframes ldcd-cdHeart{0%{opacity:0;transform:scale(.84)}12%{opacity:1;transform:scale(1.08)}26%{transform:scale(.97)}40%{transform:scale(1.05)}56%{transform:scale(.99)}to{opacity:1;transform:none}}.ldcd-root[data-appear=bau] :-webkit-any(.ldcd-seg,.ldcd-segOn){animation:.75s cubic-bezier(.2,.9,.3,1) both ldcd-cdBuild;animation-delay:calc(var(--i) * 45ms + var(--s) * 28ms)}.ldcd-root[data-appear=bau] :is(.ldcd-seg,.ldcd-segOn){animation:.75s cubic-bezier(.2,.9,.3,1) both ldcd-cdBuild;animation-delay:calc(var(--i) * 45ms + var(--s) * 28ms)}.ldcd-root[data-appear=bau] .ldcd-colons{animation:.3s ease-out .75s both ldcd-cdFade}@keyframes ldcd-cdBuild{0%{opacity:0;transform:translate(calc(var(--fx) * 1px), calc(var(--fy) * 1px)) rotate(calc(var(--fr) * 1deg)) scale(.6)}60%{opacity:1}to{opacity:1;transform:none}}.ldcd-root[data-appear=tippen] :-webkit-any(.ldcd-digit,.ldcd-colons){animation:.22s ease-out both ldcd-cdType;animation-delay:calc(var(--i) * .12s)}.ldcd-root[data-appear=tippen] :is(.ldcd-digit,.ldcd-colons){animation:.22s ease-out both ldcd-cdType;animation-delay:calc(var(--i) * .12s)}@keyframes ldcd-cdType{0%{opacity:0;transform:scale(1.25)}1%{opacity:1;transform:scale(1.25)}to{opacity:1;transform:none}}.ldcd-root[data-appear=welle] :-webkit-any(.ldcd-digit,.ldcd-colons){animation:.9s ease-in-out both ldcd-cdWave;animation-delay:calc(var(--i) * 75ms)}.ldcd-root[data-appear=welle] :is(.ldcd-digit,.ldcd-colons){animation:.9s ease-in-out both ldcd-cdWave;animation-delay:calc(var(--i) * 75ms)}@keyframes ldcd-cdWave{0%{opacity:0;transform:translateY(70%)}35%{opacity:1;transform:translateY(-30%)}62%{transform:translateY(11%)}82%{transform:translateY(-4%)}to{opacity:1;transform:none}}.ldcd-root[data-appear=pendel] .ldcd-clock{transform-origin:50% -160%;animation:1.6s ease-out both ldcd-cdSwing}@keyframes ldcd-cdSwing{0%{opacity:0;transform:rotate(-11deg)}12%{opacity:1}28%{transform:rotate(7deg)}48%{transform:rotate(-4deg)}66%{transform:rotate(2deg)}82%{transform:rotate(-.8deg)}to{opacity:1;transform:none}}.ldcd-root[data-appear=zuendung] .ldcd-clock{animation:1.1s cubic-bezier(.2,.8,.2,1) both ldcd-cdIgnite}@keyframes ldcd-cdIgnite{0%{opacity:0;filter:brightness(6)saturate(0);transform:scale(.2,.02)}14%{opacity:1;filter:brightness(6)saturate(0);transform:scale(1.15,.03)}34%{filter:brightness(3.5)saturate(.2);transform:scaleX(1.04)}to{opacity:1;filter:brightness()saturate();transform:none}}.ldcd-root[data-wait] :-webkit-any(.ldcd-title,.ldcd-sub){visibility:hidden}.ldcd-root[data-wait] :is(.ldcd-title,.ldcd-sub){visibility:hidden}.ldcd-srText{-webkit-user-select:none;user-select:none}.ldcd-text{--d0:0s;--st:40ms}.ldcd-word{white-space:nowrap;display:inline-block}.ldcd-ch{white-space:pre;display:inline-block}.ldcd-text[data-text=ruhig]{animation:.7s cubic-bezier(.16,1,.3,1) both ldcd-cdText;animation-delay:var(--d0)}.ldcd-text[data-text=buchstaben] .ldcd-ch{animation:.5s cubic-bezier(.16,1,.3,1) both ldcd-ctRise;animation-delay:calc(var(--d0) + var(--i) * var(--st))}@keyframes ldcd-ctRise{0%{opacity:0;transform:translateY(.5em)}to{opacity:1;transform:none}}.ldcd-text[data-text=getippt] .ldcd-ch{animation:40ms linear both ldcd-cdFade;animation-delay:calc(var(--d0) + var(--i) * var(--st) * 1.5)}.ldcd-text[data-text=sperrung]{animation:1s cubic-bezier(.16,1,.3,1) both ldcd-ctTrack;animation-delay:var(--d0)}@keyframes ldcd-ctTrack{0%{opacity:0;letter-spacing:.7em;filter:blur(5px)}}.ldcd-text[data-text=scharf] .ldcd-ch{animation:.7s ease-out both ldcd-ctFocus;animation-delay:calc(var(--d0) + var(--i) * var(--st))}@keyframes ldcd-ctFocus{0%{opacity:0;filter:blur(.35em);transform:scale(1.35)}to{opacity:1;filter:blur();transform:none}}.ldcd-text[data-text=fallen] .ldcd-ch{animation:.6s cubic-bezier(.3,1.3,.5,1) both ldcd-ctDrop;animation-delay:calc(var(--d0) + var(--i) * var(--st))}@keyframes ldcd-ctDrop{0%{opacity:0;transform:translateY(-1.3em)}55%{opacity:1;transform:translateY(.08em)}78%{transform:translateY(-.03em)}to{opacity:1;transform:none}}.ldcd-text[data-text=welle] .ldcd-ch{animation:.8s ease-in-out both ldcd-ctWave;animation-delay:calc(var(--d0) + var(--i) * var(--st))}@keyframes ldcd-ctWave{0%{opacity:0;transform:translateY(.7em)}35%{opacity:1;transform:translateY(-.32em)}62%{transform:translateY(.12em)}82%{transform:translateY(-.04em)}to{opacity:1;transform:none}}.ldcd-text[data-text=aufdecken]{animation:.8s cubic-bezier(.6,0,.2,1) backwards ldcd-ctWipe;animation-delay:var(--d0)}@keyframes ldcd-ctWipe{0%{clip-path:inset(-20% 100% -20% -2%);transform:translate(-.4em)}to{clip-path:inset(-20% -2%);transform:none}}.ldcd-text[data-text=mitte] .ldcd-ch{animation:.8s cubic-bezier(.16,1,.3,1) both ldcd-ctMid;animation-delay:var(--d0)}@keyframes ldcd-ctMid{0%{opacity:0;transform:translateX(calc(var(--c) * -.55em))}40%{opacity:1}to{opacity:1;transform:none}}.ldcd-text[data-text=code]{animation:.2s ease-out both ldcd-cdFade;animation-delay:var(--d0)}.ldcd-text[data-text=neon] .ldcd-ch{animation:1.1s step-end both ldcd-cdNeon;animation-delay:calc(var(--d0) + var(--n) * 1ms)}.ldcd-text[data-text=stempel]{animation:.5s cubic-bezier(.16,1,.3,1) both ldcd-ctStamp;animation-delay:var(--d0)}@keyframes ldcd-ctStamp{0%{opacity:0;transform:scale(1.8)}55%{opacity:1;transform:scale(.97)}to{opacity:1;transform:none}}.ldcd-text[data-text=stoerung]{animation:.7s step-end backwards ldcd-cdGlitch;animation-delay:var(--d0)}.ldcd-frame{--cd:#19a7ff;aspect-ratio:16/9;isolation:isolate;--cd-top:41.48%;--cd-bottom:45.73cqw;background:#000;position:relative;overflow:hidden;container-type:inline-size}.ldcd-frame[data-crop=kino]{aspect-ratio:1920/804;--cd-top:38.56%;--cd-bottom:35.74cqw}.ldcd-frameRound{border-radius:18px}.ldcd-stage{top:var(--cd-top);width:71.98cqw;position:absolute;left:14.01cqw}.ldcd-stage:before{content:\"\";z-index:-1;aspect-ratio:1;background:radial-gradient(closest-side, color-mix(in srgb, var(--cd) 20%, transparent) 0, color-mix(in srgb, var(--cd) 8.4%, transparent) 35%, transparent 100%);pointer-events:none;width:137.5cqw;position:absolute;top:7.38cqw;left:50%;transform:translate(-50%,-50%)}.ldcd-stage[data-beat=\"0\"]:before{animation:1s cubic-bezier(.12,.7,.3,1) both ldcd-cdGlowA}.ldcd-stage[data-beat=\"1\"]:before{animation:1s cubic-bezier(.12,.7,.3,1) both ldcd-cdGlowB}@keyframes ldcd-cdGlowA{0%{opacity:1}to{opacity:.5}}@keyframes ldcd-cdGlowB{0%{opacity:1}to{opacity:.5}}.ldcd-stage .ldcd-title,.ldcd-stage .ldcd-sub{white-space:nowrap;margin:0;position:absolute;left:-14cqw;right:-14cqw}.ldcd-stage .ldcd-title{background:linear-gradient(#fff,#b9bec8);color:#0000;-webkit-background-clip:text;background-clip:text;font-size:max(13px,3.995cqw);font-weight:800;line-height:1;bottom:calc(100% + 6.96cqw)}.ldcd-stage:not(.ldcd-beyond) .ldcd-title{font-size:max(13px,3.9cqw)}@media (forced-colors:active){.ldcd-stage .ldcd-title{color:canvastext;background:0 0}}.ldcd-stage .ldcd-sub{color:var(--cd-sub,color-mix(in srgb, var(--cd) 50%, #fff));font-size:max(8px,1.6cqw);line-height:1;bottom:calc(100% + 3.56cqw)}.ldcd-stage .ldcd-clock{margin-top:0}.ldcd-stage .ldcd-units{letter-spacing:.34em;margin-top:2.2cqw;font-size:max(8px,1.3cqw)}.ldcd-stage .ldcd-unit{padding-left:.34em;transform:translate(calc(-50% - .76cqw))}.ldcd-stage .ldcd-sound,.ldcd-again{z-index:3;margin:0;position:absolute}.ldcd-stage .ldcd-sound{top:var(--cd-bottom);right:-19.46cqw;transform:translate(calc(-1*clamp(8px,2.2cqw,22px)),calc(-100% - clamp(8px,2.2cqw,22px)))}.ldcd-again{-webkit-appearance:none;appearance:none;color:#e6ebf2;font:inherit;font-family:var(--ld-font-mono), monospace;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;background:#ffffff0f;border:1px solid #ffffff47;border-radius:999px;align-items:center;gap:7px;padding:7px 13px;font-size:11px;display:inline-flex;bottom:clamp(8px,1.6cqw,22px);left:clamp(8px,1.6cqw,22px)}.ldcd-again:hover{background:#ffffff1f}.ldcd-again:focus-visible{outline-offset:2px;outline:2px solid #fff}.ldcd-frameVideo{z-index:2;object-fit:cover;background:#000;width:100%;height:100%;transition:opacity .45s;position:absolute;top:0;bottom:0;left:0;right:0}.ldcd-frame[data-phase=fade] .ldcd-frameVideo{opacity:0;pointer-events:none}.ldcd-frameHint{z-index:4;color:#ffe6a8;text-align:left;background:#3a2a00;border-radius:8px;margin:0;padding:6px 10px;font-size:12px;line-height:1.4;position:absolute;top:8px;left:8px;right:8px}@media (prefers-reduced-motion:reduce){.ldcd-root :-webkit-any(.ldcd-clock,.ldcd-svg,.ldcd-colon,.ldcd-colons,.ldcd-digit,.ldcd-seg,.ldcd-segOn,.ldcd-title,.ldcd-sub,.ldcd-text,.ldcd-ch){animation:none!important}.ldcd-root :is(.ldcd-clock,.ldcd-svg,.ldcd-colon,.ldcd-colons,.ldcd-digit,.ldcd-seg,.ldcd-segOn,.ldcd-title,.ldcd-sub,.ldcd-text,.ldcd-ch){animation:none!important}.ldcd-root .ldcd-clock:after{display:none}.ldcd-stage:before{animation:none!important}.ldcd-frameVideo{transition:none}}body.still .ldcd-root :-webkit-any(.ldcd-clock,.ldcd-svg,.ldcd-colon,.ldcd-colons,.ldcd-digit,.ldcd-seg,.ldcd-segOn,.ldcd-title,.ldcd-sub,.ldcd-text,.ldcd-ch){animation:none!important}body.still .ldcd-root :is(.ldcd-clock,.ldcd-svg,.ldcd-colon,.ldcd-colons,.ldcd-digit,.ldcd-seg,.ldcd-segOn,.ldcd-title,.ldcd-sub,.ldcd-text,.ldcd-ch){animation:none!important}body.still .ldcd-root .ldcd-clock:after{display:none}body.still .ldcd-stage:before{animation:none!important}body.still .ldcd-frameVideo{transition:none}:host{display:block}.ldcd-app{--ld-font-sans:var(--ldcd-font,system-ui, -apple-system, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif);--ld-font-mono:var(--ldcd-font-mono,ui-monospace, \"SF Mono\", SFMono-Regular, Menlo, Consolas, \"Liberation Mono\", monospace);--bx-font-display:var(--ldcd-font-display,var(--ld-font-sans));font-family:var(--ld-font-sans);letter-spacing:normal;text-transform:none;color:#fff;-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%;-moz-text-size-adjust:100%;text-size-adjust:100%;font-size:16px;font-style:normal;font-weight:400;line-height:1.2}\n/*$vite$:1*/" }), /* @__PURE__ */ c("div", {
			className: "ldcd-app",
			lang: f,
			children: /* @__PURE__ */ c(H, {
				cfg: h,
				tick: t.tick !== !1,
				round: t.round !== !1,
				videoSrc: q(t.video),
				posterSrc: q(t.poster),
				videoLabel: t.videoLabel,
				hint: !0,
				t: W(f),
				motionOk: t.animations !== !1 && !d
			})
		})] }), n)
	});
}
function Z(e, t = {}) {
	let n = o(e), r = t;
	return n.render(/* @__PURE__ */ c(X, { ...r })), {
		update(e) {
			r = {
				...r,
				...e
			}, n.render(/* @__PURE__ */ c(X, { ...r }));
		},
		unmount() {
			n.unmount();
		}
	};
}
//#endregion
export { X as LdCountdown, J as absoluteTarget, Z as mount, q as safeUrl };
