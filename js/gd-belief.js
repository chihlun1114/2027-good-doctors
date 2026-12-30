const DESK = "(min-width:1024px) and (hover:hover) and (prefers-reduced-motion:no-preference)";
let beliefScrollTrigger = null;

function refreshBeliefScroll() {
	if (!beliefScrollTrigger) {
		return;
	}
	beliefScrollTrigger.refresh();
}

function headerHeight() {
	const header = document.getElementById("ch-header");
	return header ? header.offsetHeight : 0;
}

function mountJudges(root) {
	const button = root.querySelector("[data-gd-judges-btn]");
	const box = root.querySelector("[data-gd-judges]");
	const act3 = root.querySelector(".gd-belief__act3");
	const mark = button && button.querySelector("[data-gd-judges-mark]");
	if (!button || !box) {
		return;
	}
	const mobile = window.matchMedia("(max-width: 767px)");
	function setOpen(open) {
		box.setAttribute("data-open", open ? "true" : "false");
		button.setAttribute("aria-expanded", open ? "true" : "false");
		requestAnimationFrame(() => alignActTitles(root));
		let refreshed = false;
		const refreshAfter = () => {
			if (refreshed) {
				return;
			}
			refreshed = true;
			box.removeEventListener("transitionend", onEnd);
			refreshBeliefScroll();
			alignActTitles(root);
		};
		const onEnd = (event) => {
			if (event.target === box && event.propertyName === "grid-template-rows") {
				refreshAfter();
			}
		};
		box.addEventListener("transitionend", onEnd);
		window.setTimeout(refreshAfter, 480);
	}
	function closeJudges() {
		if (box.getAttribute("data-open") !== "true") {
			return;
		}
		setOpen(false);
		if (act3) {
			act3.classList.remove("is-judges-open");
		}
		if (!mobile.matches || !act3) {
			return;
		}
		const header = headerHeight();
		const rect = act3.getBoundingClientRect();
		const btnRect = button.getBoundingClientRect();
		const pastAct = rect.bottom <= header || rect.top >= window.innerHeight;
		const buttonHidden = btnRect.bottom < header || btnRect.top > window.innerHeight;
		if (pastAct || buttonHidden) {
			button.scrollIntoView({ behavior: "smooth", block: "center" });
		}
	}
	button.addEventListener("click", () => {
		const open = box.getAttribute("data-open") !== "true";
		if (open && mobile.matches && act3) {
			act3.classList.add("is-judges-open");
			setOpen(true);
			return;
		}
		if (!open) {
			closeJudges();
			return;
		}
		setOpen(true);
	});
	let press = null;
	document.addEventListener("pointerdown", (event) => {
		if (!mobile.matches || box.getAttribute("data-open") !== "true") {
			press = null;
			return;
		}
		press = { x: event.clientX, y: event.clientY, id: event.pointerId };
	});
	document.addEventListener("pointerup", (event) => {
		if (!press || press.id !== event.pointerId) {
			return;
		}
		const dx = event.clientX - press.x;
		const dy = event.clientY - press.y;
		press = null;
		if (!mobile.matches || box.getAttribute("data-open") !== "true") {
			return;
		}
		if (Math.hypot(dx, dy) > 10) {
			return;
		}
		const target = event.target;
		if (!(target instanceof Element)) {
			return;
		}
		if (target.closest("a, button")) {
			return;
		}
		if (!box.contains(target)) {
			closeJudges();
			return;
		}
		if (target === box || target === box.firstElementChild || target.classList.contains("gd-belief__jbox")) {
			closeJudges();
		}
	});
	document.addEventListener("pointercancel", () => {
		press = null;
	});
	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && mobile.matches) {
			closeJudges();
		}
	});
}

const GLASS_FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif';
let glassUid = 0;

export function mountGlass(root) {
	const defs = root.querySelector(".gd-belief__defs");
	const supportsRefract = !!(window.CSS && CSS.supports && CSS.supports("backdrop-filter", "url(#a) blur(1px)"));
	const tracked = [];
	const gnums = [...root.querySelectorAll(".gd-belief__gnum")].map((el) => ({
		el: el,
		shadow: el.querySelector(".gd-belief__gshadow"),
		glass: el.querySelector(".gd-belief__gglass"),
		rim: el.querySelector(".gd-belief__grim"),
		fallback: el.querySelector(".gd-belief__gfallback"),
		cache: {},
		value: el.dataset.gdCount,
		ready: false
	}));

	function rng(seed) {
		return function () {
			seed |= 0;
			seed = seed + 0x6D2B79F5 | 0;
			let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
			t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
			return ((t ^ t >>> 14) >>> 0) / 4294967296;
		};
	}

	function noiseField(seed, cols, rows) {
		const random = rng(seed);
		const grid = new Float32Array(cols * rows);
		for (let i = 0; i < grid.length; i += 1) {
			grid[i] = random() * 2 - 1;
		}
		return function (u, v) {
			const x = Math.floor(u);
			const y = Math.floor(v);
			let fx = u - x;
			let fy = v - y;
			fx = fx * fx * (3 - 2 * fx);
			fy = fy * fy * (3 - 2 * fy);
			function at(a, b) {
				return grid[(b % rows) * cols + (a % cols)];
			}
			return (at(x, y) * (1 - fx) + at(x + 1, y) * fx) * (1 - fy) + (at(x, y + 1) * (1 - fx) + at(x + 1, y + 1) * fx) * fy;
		};
	}

	function buildMap(w, h, radius, bezel, seed) {
		const canvas = document.createElement("canvas");
		canvas.width = w;
		canvas.height = h;
		const ctx = canvas.getContext("2d");
		const image = ctx.createImageData(w, h);
		const data = image.data;
		const hx = w / 2;
		const hy = h / 2;
		const cell = 100;
		const fade = Math.min(34, Math.min(w, h) * 0.3);
		const cols = Math.ceil(w / cell) + 3;
		const rows = Math.ceil(h / cell) + 3;
		const nx1 = noiseField(seed, cols, rows);
		const ny1 = noiseField(seed + 11, cols, rows);
		const nx2 = noiseField(seed + 23, cols * 2 + 3, rows * 2 + 3);
		const ny2 = noiseField(seed + 37, cols * 2 + 3, rows * 2 + 3);
		function sdf(x, y) {
			const qx = Math.abs(x - hx) - (hx - radius);
			const qy = Math.abs(y - hy) - (hy - radius);
			return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
		}
		for (let y = 0; y < h; y += 1) {
			for (let x = 0; x < w; x += 1) {
				const px = x + 0.5;
				const py = y + 0.5;
				const depth = -sdf(px, py);
				let dx = 0;
				let dy = 0;
				if (depth > 0) {
					let k = Math.min(1, depth / fade);
					k = k * k * (3 - 2 * k);
					dx = (nx1(px / cell, py / cell) * 0.46 + nx2(px / cell * 2, py / cell * 2) * 0.08) * k;
					dy = (ny1(px / cell, py / cell) * 0.46 + ny2(px / cell * 2, py / cell * 2) * 0.08) * k;
					if (depth < bezel) {
						const t = depth / bezel;
						const mag = Math.pow(1 - t, 2.2);
						const e = 0.75;
						const nx = sdf(px + e, py) - sdf(px - e, py);
						const ny = sdf(px, py + e) - sdf(px, py - e);
						const length = Math.hypot(nx, ny) || 1;
						dx -= (nx / length) * mag * 0.5;
						dy -= (ny / length) * mag * 0.5;
					}
				}
				dx = Math.max(-1, Math.min(1, dx));
				dy = Math.max(-1, Math.min(1, dy));
				const i = (y * w + x) * 4;
				data[i] = 128 + dx * 127;
				data[i + 1] = 128 + dy * 127;
				data[i + 2] = 128;
				data[i + 3] = 255;
			}
		}
		ctx.putImageData(image, 0, 0);
		return canvas.toDataURL();
	}

	function applyFilter(rec) {
		if (!rec.id || !supportsRefract) {
			rec.el.style.backdropFilter = "";
			return;
		}
		rec.el.style.backdropFilter = "url(#" + rec.id + ") blur(3px) saturate(1.2)";
	}

	function rebuild(rec) {
		if (!supportsRefract || !defs) {
			return;
		}
		const el = rec.el;
		const w = Math.round(el.offsetWidth);
		const h = Math.round(el.offsetHeight);
		if (w < 24 || h < 24 || (rec.w === w && rec.h === h)) {
			return;
		}
		rec.w = w;
		rec.h = h;
		const style = getComputedStyle(el);
		let radius = parseFloat(style.borderTopLeftRadius) || 0;
		if (style.borderTopLeftRadius.indexOf("%") > -1) {
			radius = Math.min(w, h) / 2;
		}
		const r = Math.min(radius, w / 2, h / 2);
		const bezel = Math.min(Math.min(w, h) * 0.3, 46);
		const url = buildMap(w, h, r, bezel, rec.seed);
		if (!rec.id) {
			rec.id = "gd-belief-lg" + (++glassUid);
		}
		const old = defs.querySelector("#" + rec.id);
		if (old) {
			old.remove();
		}
		const filter = document.createElementNS("http://www.w3.org/2000/svg", "filter");
		filter.setAttribute("id", rec.id);
		filter.setAttribute("filterUnits", "userSpaceOnUse");
		filter.setAttribute("primitiveUnits", "userSpaceOnUse");
		filter.setAttribute("x", "0");
		filter.setAttribute("y", "0");
		filter.setAttribute("width", String(w));
		filter.setAttribute("height", String(h));
		filter.setAttribute("color-interpolation-filters", "sRGB");
		const image = document.createElementNS("http://www.w3.org/2000/svg", "feImage");
		image.setAttribute("href", url);
		image.setAttribute("x", "0");
		image.setAttribute("y", "0");
		image.setAttribute("width", String(w));
		image.setAttribute("height", String(h));
		image.setAttribute("preserveAspectRatio", "none");
		image.setAttribute("result", "map");
		const displace = document.createElementNS("http://www.w3.org/2000/svg", "feDisplacementMap");
		displace.setAttribute("in", "SourceGraphic");
		displace.setAttribute("in2", "map");
		displace.setAttribute("scale", "150");
		displace.setAttribute("xChannelSelector", "R");
		displace.setAttribute("yChannelSelector", "G");
		filter.appendChild(image);
		filter.appendChild(displace);
		defs.appendChild(filter);
		applyFilter(rec);
	}

	root.querySelectorAll("[data-gd-refract]").forEach((el, index) => {
		const rec = { el: el, id: null, w: 0, h: 0, timer: 0, seed: 101 + index * 17 };
		tracked.push(rec);
		if (!supportsRefract || !window.ResizeObserver) {
			return;
		}
		new ResizeObserver(() => {
			window.clearTimeout(rec.timer);
			rec.timer = window.setTimeout(() => rebuild(rec), 70);
		}).observe(el);
		rebuild(rec);
	});

	function percentScale() {
		return window.matchMedia("(max-width: 767px)").matches ? 0.45 : 0.36;
	}

	function layoutGlass(item) {
		const fs = parseFloat(getComputedStyle(item.el).fontSize);
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const pct = percentScale();
		const measure = document.createElement("canvas").getContext("2d");
		measure.font = "900 " + fs + "px " + GLASS_FONT;
		const digitWidth = measure.measureText("00").width;
		measure.font = "700 " + fs * pct + "px " + GLASS_FONT;
		const percentWidth = measure.measureText("%").width;
		const padX = fs * 0.2;
		const padY = fs * 0.22;
		const gap = fs * 0.05;
		item.fs = fs;
		item.pct = pct;
		item.dpr = dpr;
		item.W = Math.ceil(digitWidth + gap + percentWidth + padX * 2);
		item.H = Math.ceil(fs * 0.92 + padY * 2);
		item.xd = padX + digitWidth;
		item.xp = padX + digitWidth + gap;
		item.yb = padY + fs * 0.8;
		item.el.style.width = item.W + "px";
		item.el.style.height = item.H + "px";
		item.el.style.margin = (-padY) + "px " + (-padX) + "px " + (-padY * 0.55) + "px";
		[item.shadow, item.rim].forEach((canvas) => {
			canvas.width = item.W * dpr;
			canvas.height = item.H * dpr;
		});
		item.cache = {};
		item.ready = true;
		item.el.classList.add("is-ready");
	}

	function glyphs(ctx, item, text, mode) {
		ctx.textBaseline = "alphabetic";
		ctx.font = "900 " + item.fs + "px " + GLASS_FONT;
		ctx.textAlign = "right";
		mode(text, item.xd, item.yb);
		ctx.font = "700 " + (item.fs * (item.pct || 0.36)) + "px " + GLASS_FONT;
		ctx.textAlign = "left";
		mode("%", item.xp, item.yb);
	}

	function drawGlass(item, text) {
		if (!item.ready) {
			return;
		}
		const dpr = item.dpr;
		const shadow = item.shadow.getContext("2d");
		const rim = item.rim.getContext("2d");
		item.value = text;
		if (item.fallback) {
			item.fallback.innerHTML = text + "<small>%</small>";
		}
		shadow.setTransform(1, 0, 0, 1, 0, 0);
		shadow.clearRect(0, 0, item.shadow.width, item.shadow.height);
		shadow.scale(dpr, dpr);
		shadow.save();
		shadow.shadowColor = "rgba(80,56,170,.34)";
		shadow.shadowBlur = item.fs * 0.13 * dpr;
		shadow.shadowOffsetY = item.fs * 0.06 * dpr;
		shadow.fillStyle = "#000";
		glyphs(shadow, item, text, (glyph, x, y) => shadow.fillText(glyph, x, y));
		shadow.restore();
		shadow.globalCompositeOperation = "destination-out";
		glyphs(shadow, item, text, (glyph, x, y) => shadow.fillText(glyph, x, y));
		shadow.globalCompositeOperation = "source-over";
		rim.setTransform(1, 0, 0, 1, 0, 0);
		rim.clearRect(0, 0, item.rim.width, item.rim.height);
		rim.scale(dpr, dpr);
		const gradient = rim.createLinearGradient(0, 0, item.W * 0.6, item.H);
		gradient.addColorStop(0, "rgba(255,255,255,.55)");
		gradient.addColorStop(0.38, "rgba(255,255,255,.05)");
		gradient.addColorStop(0.68, "rgba(255,255,255,.03)");
		gradient.addColorStop(1, "rgba(255,255,255,.32)");
		rim.fillStyle = gradient;
		glyphs(rim, item, text, (glyph, x, y) => rim.fillText(glyph, x, y));
		rim.lineJoin = "round";
		rim.lineWidth = Math.max(1.4, item.fs * 0.011);
		rim.save();
		rim.translate(item.fs * 0.008, item.fs * 0.011);
		rim.strokeStyle = "rgba(96,72,200,.34)";
		glyphs(rim, item, text, (glyph, x, y) => rim.strokeText(glyph, x, y));
		rim.restore();
		rim.strokeStyle = "rgba(255,255,255,.88)";
		glyphs(rim, item, text, (glyph, x, y) => rim.strokeText(glyph, x, y));
		let url = item.cache[text];
		if (!url) {
			const mask = document.createElement("canvas");
			mask.width = item.W * dpr;
			mask.height = item.H * dpr;
			const maskCtx = mask.getContext("2d");
			maskCtx.scale(dpr, dpr);
			maskCtx.fillStyle = "#fff";
			glyphs(maskCtx, item, text, (glyph, x, y) => maskCtx.fillText(glyph, x, y));
			url = item.cache[text] = "url(" + mask.toDataURL("image/png") + ")";
		}
		item.glass.style.webkitMaskImage = url;
		item.glass.style.maskImage = url;
	}

	function setGlassFilter() {
		gnums.forEach((item) => {
			item.glass.style.backdropFilter = supportsRefract ? "url(#gd-belief-water) blur(3px) saturate(1.2)" : "";
		});
	}

	function setupGlass() {
		gnums.forEach((item) => {
			layoutGlass(item);
			drawGlass(item, item.value);
		});
		setGlassFilter();
	}

	function setCount(index, value) {
		const item = gnums[index];
		if (!item) {
			return;
		}
		const text = String(value);
		if (item.value !== text) {
			drawGlass(item, text);
		}
	}

	let resizeTimer = 0;
	window.addEventListener("resize", () => {
		window.clearTimeout(resizeTimer);
		resizeTimer = window.setTimeout(() => {
			setupGlass();
			alignActTitles(root);
		}, 150);
	});
	const fontReady = document.fonts && document.fonts.load
		? document.fonts.load('900 100px "Noto Sans TC"', "0123456789").catch(() => {})
		: Promise.resolve();
	fontReady.then(setupGlass);
	setupGlass();

	root.addEventListener("pointermove", (event) => {
		const host = event.target.closest && event.target.closest("[data-gd-hl]");
		if (!host || !root.contains(host)) {
			return;
		}
		const glass = host.classList.contains("gd-belief__glass") ? host : host.querySelector(".gd-belief__glass");
		const box = (glass || host).getBoundingClientRect();
		host.style.setProperty("--gd-hx", ((event.clientX - box.left) / box.width * 100).toFixed(1) + "%");
		host.style.setProperty("--gd-hy", ((event.clientY - box.top) / box.height * 100).toFixed(1) + "%");
	});

	return { setCount: setCount, setupGlass: setupGlass };
}

function mountNumbers(root, reduce, glass) {
	const act = root.querySelector("[data-gd-act='2']");
	const nums = [...root.querySelectorAll("[data-gd-count]")];
	if (!act || !nums.length) {
		return;
	}
	function show(valueFor) {
		nums.forEach((el, index) => {
			const value = valueFor(Number(el.dataset.gdCount));
			if (glass) {
				glass.setCount(index, value);
			}
		});
	}
	if (reduce || !("IntersectionObserver" in window)) {
		show((target) => target);
		return;
	}
	let played = false;
	let frame = 0;
	function run() {
		played = true;
		cancelAnimationFrame(frame);
		const start = performance.now();
		const duration = 1700;
		show(() => 0);
		function tick(now) {
			const progress = Math.min((now - start) / duration, 1);
			const eased = 1 - Math.pow(1 - progress, 3);
			show((target) => Math.round(target * eased));
			if (progress < 1) {
				frame = requestAnimationFrame(tick);
			}
		}
		frame = requestAnimationFrame(tick);
	}
	function reset() {
		played = false;
		cancelAnimationFrame(frame);
		show(() => 0);
	}
	new IntersectionObserver((entries) => {
		entries.forEach((entry) => {
			if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
				run();
			} else if (!entry.isIntersecting && played) {
				reset();
			}
		});
	}, { threshold: [0, 0.45, 1] }).observe(act);
}

function mountChain(root, reduce) {
	const act = root.querySelector("[data-gd-act='3']");
	const chain = root.querySelector("[data-gd-chain]");
	if (!act || !chain) {
		return;
	}
	const mobile = window.matchMedia("(max-width: 767px)");
	if (reduce || !("IntersectionObserver" in window)) {
		chain.classList.add("is-play");
		if (mobile.matches) {
			chain.classList.add("is-played");
		}
		return;
	}
	if (mobile.matches) {
		let flowPlayed = false;
		let lockTimer = 0;
		function lockFlow() {
			chain.classList.add("is-played");
		}
		function playFlow() {
			if (flowPlayed) {
				return;
			}
			flowPlayed = true;
			chain.classList.remove("is-play", "is-played");
			void chain.offsetWidth;
			chain.classList.add("is-play");
			io.disconnect();
			window.removeEventListener("scroll", onScrollCheck);
			window.clearTimeout(lockTimer);
			lockTimer = window.setTimeout(lockFlow, 2800);
		}
		function stepsReady() {
			const rect = chain.getBoundingClientRect();
			if (rect.height < 24) {
				return false;
			}
			const visible = Math.min(rect.bottom, window.innerHeight * 0.9) - Math.max(rect.top, 0);
			return visible >= rect.height * 0.35;
		}
		function onScrollCheck() {
			if (stepsReady()) {
				playFlow();
			}
		}
		const io = new IntersectionObserver((entries) => {
			entries.forEach((entry) => {
				if (entry.isIntersecting && entry.intersectionRatio >= 0.35 && !flowPlayed) {
					playFlow();
				}
			});
		}, { threshold: [0, 0.35, 0.6], rootMargin: "0px 0px -10% 0px" });
		io.observe(chain);
		window.addEventListener("scroll", onScrollCheck, { passive: true });
		chain.addEventListener("animationend", (event) => {
			if (event.target.matches(".gd-belief__node:last-child .gd-belief__step")) {
				window.clearTimeout(lockTimer);
				lockFlow();
			}
		});
		return;
	}
	chain.classList.add("is-pre");
	let played = false;
	function play() {
		chain.classList.remove("is-play");
		void chain.offsetWidth;
		chain.classList.add("is-play");
	}
	function lockFlow() {
		chain.classList.remove("is-pre");
		chain.classList.add("is-play", "is-played");
	}
	chain.addEventListener("animationend", (event) => {
		if (played && event.target.matches(".gd-belief__node:last-child .gd-belief__step")) {
			lockFlow();
		}
	});
	new IntersectionObserver((entries) => {
		entries.forEach((entry) => {
			if (played) {
				return;
			}
			if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
				played = true;
				chain.classList.remove("is-pre");
				play();
			} else if (!entry.isIntersecting) {
				chain.classList.remove("is-play");
				chain.classList.add("is-pre");
			}
		});
	}, { threshold: [0, 0.5, 1] }).observe(act);
}

export function mountClouds(root, reduce) {
	const blobs = [...root.querySelectorAll("[data-gd-blob]")];
	if (!blobs.length) {
		return;
	}
	const config = [
		[0.34, 0.24, 0.00045, 0, 0.9],
		[0.3, 0.3, 0.00062, 1.7, -0.7],
		[0.36, 0.22, 0.00052, 3.1, 0.6],
		[0.28, 0.32, 0.00071, 4.4, -0.9],
		[0.32, 0.28, 0.00038, 5.6, 0.8]
	];
	const calm = reduce ? 0.35 : 1;
	let running = false;
	let inView = true;
	function frame(now) {
		if (!inView) {
			running = false;
			return;
		}
		const width = window.innerWidth;
		const height = window.innerHeight;
		const scrollY = window.scrollY || 0;
		blobs.forEach((blob, index) => {
			const item = config[index];
			const time = now * item[2] * calm;
			const x = Math.sin(time + item[3]) * item[0] * width + Math.sin(scrollY / 700 * item[4] + item[3]) * width * 0.1;
			const y = Math.cos(time * 1.3 + item[3]) * item[1] * height + Math.cos(scrollY / 900 * item[4]) * height * 0.1;
			const scale = 1 + 0.14 * Math.sin(time * 1.7 + item[3]);
			blob.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) scale(" + scale.toFixed(3) + ")";
		});
		requestAnimationFrame(frame);
	}
	function start() {
		if (!running) {
			running = true;
			requestAnimationFrame(frame);
		}
	}
	if ("IntersectionObserver" in window) {
		new IntersectionObserver((entries) => {
			inView = entries[0].isIntersecting;
			if (inView) {
				start();
			}
		}, { rootMargin: "200px" }).observe(root);
	}
	start();
}

function alignActTitles(root) {
	const wrap = root.querySelector(".gd-belief__act3 .gd-belief__wrap");
	const title2 = root.querySelector(".gd-belief__act2 h2");
	const title3 = root.querySelector(".gd-belief__act3 h2");
	if (!wrap || !title2 || !title3) {
		return;
	}
	wrap.style.transform = "";
	const judges = root.querySelector("[data-gd-judges]");
	if (!root.classList.contains("is-pin") || (judges && judges.getAttribute("data-open") === "true")) {
		return;
	}
	const delta = title2.getBoundingClientRect().top - title3.getBoundingClientRect().top;
	if (Math.abs(delta) >= 0.5) {
		wrap.style.transform = "translateY(" + delta + "px)";
	}
}

function clearPanelMotion(panels) {
	panels.forEach((panel) => {
		const inner = panel.querySelector(".gd-belief__in");
		if (inner) {
			inner.style.opacity = "";
			inner.style.transform = "";
		}
		panel.style.background = "";
	});
}

function mountStackFade(root, panels) {
	let ticking = false;
	let active = true;
	function fade() {
		ticking = false;
		if (!active) {
			return;
		}
		const mobile = window.matchMedia("(max-width: 767px)").matches;
		if (mobile) {
			for (let index = 1; index < panels.length; index += 1) {
				const top = panels[index].getBoundingClientRect().top;
				const progress = Math.min(Math.max(1 - top / window.innerHeight, 0), 1);
				const alpha = index === 2 ? 0.64 + progress * 0.14 : 0.52 + progress * 0.22;
				panels[index].style.background = "rgba(189, 178, 216, " + alpha.toFixed(3) + ")";
			}
		} else {
			for (let index = 1; index < panels.length; index += 1) {
				panels[index].style.background = "";
			}
		}
		for (let index = 0; index < panels.length - 1; index += 1) {
			const top = panels[index + 1].getBoundingClientRect().top;
			const progress = Math.min(Math.max(1 - top / window.innerHeight, 0), 1);
			const inner = panels[index].querySelector(".gd-belief__in");
			if (!inner) {
				continue;
			}
			const covered = mobile && top <= headerHeight();
			const fade = mobile ? 1.55 : 1.15;
			inner.style.opacity = covered ? "0" : String(Math.max(1 - progress * fade, 0));
			inner.style.transform = "scale(" + (1 - 0.04 * progress) + ") translateY(" + (-18 * progress) + "px)";
		}
	}
	function onScroll() {
		if (!ticking) {
			ticking = true;
			requestAnimationFrame(fade);
		}
	}
	window.addEventListener("scroll", onScroll, { passive: true });
	window.addEventListener("resize", onScroll);
	fade();
	return () => {
		active = false;
		window.removeEventListener("scroll", onScroll);
		window.removeEventListener("resize", onScroll);
		clearPanelMotion(panels);
	};
}

async function mountPin(root, panels, reduce) {
	let revert = function () {};
	try {
		const gsapModule = await import("https://cdn.jsdelivr.net/npm/gsap@3.12.5/+esm");
		const triggerModule = await import("https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger/+esm");
		const gsap = gsapModule.default || gsapModule.gsap;
		const ScrollTrigger = triggerModule.ScrollTrigger || triggerModule.default;
		gsap.registerPlugin(ScrollTrigger);
		beliefScrollTrigger = ScrollTrigger;
		const media = gsap.matchMedia();
		media.add({
			desk: DESK,
			other: "(max-width:1023px), (hover:none), (prefers-reduced-motion:reduce)"
		}, (context) => {
			if (context.conditions.desk) {
				clearPanelMotion(panels);
				root.classList.add("is-pin");
				const realign = () => alignActTitles(root);
				requestAnimationFrame(realign);
				window.setTimeout(realign, 220);
				window.addEventListener("resize", realign);
				if (document.fonts && document.fonts.ready) {
					document.fonts.ready.then(realign);
				}
				const dots = [...root.querySelectorAll(".gd-belief__dots i")];
				const track = root.querySelector(".gd-belief__track");
				const distance = () => track.scrollWidth - window.innerWidth;
				gsap.to(track, {
					x: () => -distance(),
					ease: "none",
					scrollTrigger: {
						trigger: root,
						pin: true,
						start: () => "top " + headerHeight() + "px",
						scrub: 0.6,
						anticipatePin: 1,
						invalidateOnRefresh: true,
						end: () => "+=" + distance(),
						snap: { snapTo: 1 / 2, duration: { min: 0.25, max: 0.7 }, delay: 0.04, ease: "power1.inOut" },
						onUpdate: (self) => {
							const current = Math.round(self.progress * 2);
							dots.forEach((dot, index) => dot.classList.toggle("is-on", index === current));
							root.classList.toggle("is-act3", current === 2);
						}
					}
				});
				return () => {
					window.removeEventListener("resize", realign);
					const wrap = root.querySelector(".gd-belief__act3 .gd-belief__wrap");
					if (wrap) {
						wrap.style.transform = "";
					}
					root.classList.remove("is-pin");
					root.classList.remove("is-act3");
				};
			}
			if (reduce) {
				return undefined;
			}
			return mountStackFade(root, panels);
		});
		revert = () => {
			media.revert();
			beliefScrollTrigger = null;
		};
	} catch (error) {
		if (!reduce) {
			revert = mountStackFade(root, panels);
		}
	}
	return revert;
}

export function mountBelief(root) {
	if (!root) {
		return;
	}
	const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const applyHeader = () => {
		const height = headerHeight() + "px";
		root.style.setProperty("--gd-header", height);
		root.style.setProperty("--header-h", height);
	};
	applyHeader();
	window.addEventListener("resize", applyHeader);
	mountJudges(root);
	const glass = mountGlass(root);
	mountNumbers(root, reduce, glass);
	mountChain(root, reduce);
	mountClouds(root, reduce);
	mountPin(root, [...root.querySelectorAll(".gd-belief__panel")], reduce).then(() => {
		if (glass) {
			glass.setupGlass();
		}
		requestAnimationFrame(() => alignActTitles(root));
	});
}
