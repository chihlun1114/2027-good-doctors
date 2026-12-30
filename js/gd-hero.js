import { heroCopy, heroPeople, heroTitle } from "./gd-hero-data.js";

const END = 18.5;
const TITLE_DELAY = 4.25;
const LEFT_SRC = "images/hero/hero-title-left.svg";
const RIGHT_SRC = "images/hero/hero-title-right.svg";
const LEFT_ASPECT = 342.47 / 167.87;
const RIGHT_ASPECT = 221.19 / 88.93;
const BANG_SPLIT = 0.9;
const KICKER_SPLIT = 69 / 167.87;
const MOBILE_SCALE = {
	1: 1.07, 2: 0.89, 4: 1.11, 5: 0.92, 7: 0.95,
	10: 0.93, 13: 0.86, 15: 1.06, 16: 0.93, 17: 0.98, 18: 0.86, 19: 1,
	20: 1, 21: 0.96, 22: 0.93, 23: 0.83, 24: 0.81, 25: 1.04, 26: 1.06, 28: 1.18,
	29: 0.96, 30: 0.96, 31: 0.96, 32: 1.06, 33: 1.05
};
const MOBILE_ROWS = [6, 5, 6, 5, 6, 5];
const MOBILE_FACES = MOBILE_ROWS.flatMap((count, row) =>
	Array.from({ length: count }, (_, index) => ({
		cx: 500 + (index - (count - 1) / 2) * 140,
		cy: 100 + row * 120
	}))
);

function scaleMobileLayout(rows) {
	return rows
		.slice()
		.sort((a, b) => a.file.localeCompare(b.file))
		.map((person, index) => {
			const scale = MOBILE_SCALE[index + 1] ?? 1;
			const face = MOBILE_FACES[index];
			return {
				...person,
				left: face.cx + (person.left - face.cx) * scale,
				top: face.cy + (person.top - face.cy) * scale,
				width: person.width * scale,
				height: person.height * scale
			};
		});
}

const cl = (x) => Math.max(0, Math.min(1, x));
const seg = (t, a, d) => cl((t - a) / d);
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const mix = (a, b, x) => a + (b - a) * x;

function cubicBezier(x1, y1, x2, y2) {
	const cx = 3 * x1;
	const bx = 3 * (x2 - x1) - cx;
	const ax = 1 - cx - bx;
	const cy = 3 * y1;
	const by = 3 * (y2 - y1) - cy;
	const ay = 1 - cy - by;
	const sampleX = (t) => ((ax * t + bx) * t + cx) * t;
	const sampleY = (t) => ((ay * t + by) * t + cy) * t;
	const sampleDX = (t) => (3 * ax * t + 2 * bx) * t + cx;
	return (x) => {
		if (x <= 0) {
			return 0;
		}
		if (x >= 1) {
			return 1;
		}
		let t = x;
		for (let i = 0; i < 6; i += 1) {
			const dx = sampleDX(t);
			if (Math.abs(dx) < 1e-6) {
				break;
			}
			t -= (sampleX(t) - x) / dx;
		}
		return sampleY(Math.max(0, Math.min(1, t)));
	};
}

const enterEase = cubicBezier(0.33, 0, 0.2, 1);

function headerHeight() {
	const header = document.getElementById("ch-header");
	return header ? header.offsetHeight : 72;
}

function syncHeroFrame(root) {
	const nav = headerHeight();
	const pad = parseFloat(getComputedStyle(document.body).paddingTop) || nav;
	root.style.setProperty("--header-h", nav + "px");
	root.style.setProperty("--hero-shift", nav - pad + "px");
}

function place(el, x, y, w, h) {
	el.style.left = x + "px";
	el.style.top = y + "px";
	el.style.width = w + "px";
	el.style.height = h + "px";
}

function show(el, opacity, dy, dx, scale) {
	el.style.opacity = String(opacity);
	el.style.transform = "translate(" + dx + "cqw, " + dy + "cqw) scale(" + scale + ")";
}

function union(boxes) {
	const x = Math.min(...boxes.map((box) => box.x));
	const y = Math.min(...boxes.map((box) => box.y));
	const right = Math.max(...boxes.map((box) => box.x + box.w));
	const bottom = Math.max(...boxes.map((box) => box.y + box.h));
	return { x, y, w: right - x, h: bottom - y };
}

function fitAspect(box, aspect) {
	let w = box.w;
	let h = w / aspect;
	if (h > box.h) {
		h = box.h;
		w = h * aspect;
	}
	return {
		x: box.x + (box.w - w) / 2,
		y: box.y + (box.h - h) / 2,
		w,
		h
	};
}

function maskTitle(layer, src) {
	const url = 'url("' + new URL(src, document.baseURI).href + '")';
	layer.style.webkitMaskImage = url;
	layer.style.maskImage = url;
	layer.style.webkitMaskRepeat = "no-repeat";
	layer.style.maskRepeat = "no-repeat";
	layer.style.webkitMaskPosition = "center";
	layer.style.maskPosition = "center";
	layer.style.webkitMaskSize = "100% 100%";
	layer.style.maskSize = "100% 100%";
}

export function mountHero(root) {
	if (!root) {
		return;
	}

	const layoutReady = Promise.all([
		fetch("images/hero/doctors/layout.json").then((response) => response.json()),
		fetch("images/hero/doctors/layout-mobile.json").then((response) => response.json())
	]);

	const stage = root.querySelector("[data-gd-hero]");
	const cast = root.querySelector(".gd-hero__cast");
	const left = root.querySelector(".gd-hero__title-left");
	const right = root.querySelector(".gd-hero__title-right");
	const title = root.querySelector(".gd-hero__title");
	const marks = root.querySelector(".gd-hero__marks");
	const line = root.querySelector("[data-gd-hero-line]");
	const baton = root.querySelector("[data-gd-hero-baton]");
	const copies = [...root.querySelectorAll("[data-gd-hero-copy]")];
	if (!stage || !cast || !left || !right || !title || !marks || !line || !baton) {
		return;
	}

	const kicker = document.createElement("img");
	kicker.className = "gd-hero__title-kicker";
	kicker.src = LEFT_SRC;
	kicker.alt = "";
	kicker.setAttribute("aria-hidden", "true");
	title.appendChild(kicker);
	left.style.clipPath = "inset(" + (KICKER_SPLIT * 100) + "% 0 0 0)";
	kicker.style.clipPath = "inset(0 0 " + ((1 - KICKER_SPLIT) * 100) + "% 0)";

	const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	cast.querySelectorAll("img").forEach((img) => {
		img.decoding = "async";
		img.fetchPriority = "high";
	});

	const people = heroPeople.map((person) => {
		const item = cast.querySelector('[data-gd-hero-file="' + person.file + '"]');
		let figure = null;
		if (item) {
			figure = document.createElement("span");
			figure.className = "gd-hero__figure";
			item.parentElement.appendChild(figure);
			figure.appendChild(item);
		}
		return { ...person, el: item, figure, slot: item ? item.closest("li") : null, layout: null, t: 0, side: person.cx, row: person.r, front: person.r === 3 };
	});

	copies.forEach((node, index) => {
		node.textContent = heroCopy[index][2];
	});

	const bang = document.createElement("img");
	bang.className = "gd-hero__bang";
	bang.src = RIGHT_SRC;
	bang.alt = "";
	bang.setAttribute("aria-hidden", "true");
	stage.appendChild(bang);

	const glints = [
		{ src: LEFT_SRC, right: false, kicker: false },
		{ src: LEFT_SRC, right: false, kicker: true },
		{ src: RIGHT_SRC, right: true, kicker: false }
	].map((item) => {
		const layer = document.createElement("div");
		layer.className = "gd-hero__glint";
		layer.setAttribute("aria-hidden", "true");
		const shine = document.createElement("i");
		maskTitle(shine, item.src);
		layer.appendChild(shine);
		if (item.kicker) {
			layer.style.clipPath = "inset(0 0 " + ((1 - KICKER_SPLIT) * 100) + "% 0)";
		} else if (!item.right) {
			layer.style.clipPath = "inset(" + (KICKER_SPLIT * 100) + "% 0 0 0)";
		}
		stage.appendChild(layer);
		return { d: layer, i: shine, x: 0, right: item.right, kicker: item.kicker };
	});

	let mobile = null;
	let geo = null;
	let doctorLayout = null;
	let mobileLayout = null;
	const labelMode = new URLSearchParams(window.location.search).has("label");
	let labelLayer = null;

	function syncLabels() {
		if (!labelMode) {
			return;
		}
		if (!labelLayer) {
			labelLayer = document.createElement("div");
			labelLayer.className = "gd-hero__labels";
			labelLayer.setAttribute("aria-hidden", "true");
			MOBILE_FACES.forEach((face, index) => {
				const mark = document.createElement("span");
				mark.className = "gd-hero__label";
				mark.textContent = String(index + 1);
				mark.style.left = face.cx + "px";
				mark.style.top = face.cy + "px";
				labelLayer.appendChild(mark);
			});
			stage.appendChild(labelLayer);
		}
		labelLayer.hidden = !mobile;
	}
	let seed = 20270101;
	let time = calm ? END : 0;
	let last = 0;

	function schedule(nextSeed) {
		seed = nextSeed;
		const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
		const beats = [
			[2, 0.4], [2, 1.3], [2, 2.2], [3, 3.1],
			[3, 4.0], [3, 4.6], [3, 5.2], [3, 5.8], [3, 6.4], [3, 7.0],
			[2, 8.0], [2, 8.9], [2, 9.8]
		];
		const early = people.filter((person) => !person.front);
		const finale = [];
		const waitingFront = people.filter((person) => person.front);
		while (finale.length < 6 && waitingFront.length) {
			finale.push(waitingFront.splice(Math.floor(rnd() * waitingFront.length), 1)[0]);
		}
		while (finale.length < 6 && early.length) {
			const back = Math.max(...early.map((person) => person.row));
			const choices = early.filter((person) => person.row === back);
			const picked = choices[Math.floor(rnd() * choices.length)];
			finale.push(picked);
			early.splice(early.indexOf(picked), 1);
		}
		waitingFront.forEach((person) => early.push(person));

		function take(pool, count, preferBack) {
			const batch = [];
			for (let k = 0; k < count && pool.length; k += 1) {
				const want = batch.length
					? (batch[0].side < 0.5 ? 1 : 0) ^ (k === 2 ? (rnd() < 0.5 ? 1 : 0) : 0)
					: rnd() < 0.5 ? 0 : 1;
				let sidePool = pool.filter((person) => (person.side < 0.5 ? 0 : 1) === want);
				if (!sidePool.length) {
					sidePool = pool;
				}
				sidePool.sort((a, b) => (preferBack ? a.row - b.row : b.row - a.row));
				const edge = sidePool[0].row;
				const choices = sidePool.filter((person) => (preferBack
					? person.row === edge || (person.row === edge + 1 && rnd() < 0.3)
					: person.row === edge || (person.row === edge - 1 && rnd() < 0.3)));
				const picked = choices[Math.floor(rnd() * choices.length)];
				batch.push(picked);
				pool.splice(pool.indexOf(picked), 1);
			}
			return batch;
		}

		beats.forEach(([count, start], index) => {
			const batch = take(index < 10 ? early : finale, count, index < 10);
			batch.forEach((person, offset) => {
				person.t = start + offset * 0.15;
			});
		});
	}

	function pieceBox(piece, anchor, W, H, scale) {
		if (!anchor) {
			return { x: piece.x * W, y: piece.y * H, w: piece.w * W, h: piece.h * H };
		}
		const S = 2576 / 2351;
		return {
			x: anchor.x + (piece.x * 2576 - anchor.ox * S) * scale,
			y: anchor.y + (piece.y * 1718 - anchor.oy * S) * scale,
			w: piece.w * 2576 * scale,
			h: piece.h * 1718 * scale
		};
	}

	function fitStage() {
		const heroW = root.clientWidth;
		const heroH = root.clientHeight;
		if (mobile) {
			const scale = Math.min(heroW / 1000, heroH / 1620);
			const tx = (heroW - 1000 * scale) / 2;
			stage.style.transform = "translate(" + tx + "px, 0px) scale(" + scale + ")";
			return;
		}
		const canvasW = stage.clientWidth;
		const canvasH = stage.clientHeight;
		const headTop = geo && geo.headTop ? geo.headTop : 0;
		const lockBottom = geo && geo.lockBottom ? geo.lockBottom : canvasH;
		const topGap = 22;
		const bottomGap = Math.max(56, heroH * 0.07);
		let scale = Math.min(heroW / canvasW, heroH / canvasH);
		let tx = (heroW - canvasW * scale) / 2;
		let ty = (heroH - canvasH * scale) / 2;
		if (canvasH * scale > heroH || canvasW * scale < heroW * 0.92) {
			const fitScale = (heroH - topGap - bottomGap) / Math.max(1, lockBottom - headTop);
			scale = Math.min(heroW / canvasW, Math.max(scale, fitScale));
			tx = (heroW - canvasW * scale) / 2;
			ty = topGap - headTop * scale;
			if (ty + lockBottom * scale > heroH - bottomGap) {
				ty = heroH - bottomGap - lockBottom * scale;
			}
		}
		stage.style.transform = "translate(" + tx + "px, " + ty + "px) scale(" + scale + ")";
	}

	function layout() {
		if (!doctorLayout || !mobileLayout) {
			return false;
		}
		syncHeroFrame(root);
		const heroW = root.clientWidth;
		const heroH = root.clientHeight;
		const nextMobile = heroW / heroH < 0.8;
		if (nextMobile === mobile && geo) {
			fitStage();
			return false;
		}
		mobile = nextMobile;
		root.classList.toggle("is-mobile", mobile);
		const W = mobile ? 1000 : 2576;
		const H = mobile ? 1620 : 1718;
		const S = 2576 / 2351;
		const k = mobile ? 0.9 : 1;
		const leftAnchor = mobile ? { ox: 205, oy: 975, x: 130, y: 1380 } : null;
		const rightAnchor = mobile ? { ox: 1415, oy: 1140, x: 400, y: 1790 } : null;
		const leftLock = union(["year", "en", "cn"].map((name) => pieceBox(heroTitle[name], leftAnchor, W, H, k)));
		const rightLock = union(["jb", "stem", "dot"].map((name) => pieceBox(heroTitle[name], rightAnchor, W, H, k)));
		let leftBox = fitAspect(leftLock, LEFT_ASPECT);
		let rightBox = fitAspect(rightLock, RIGHT_ASPECT);
		let stem = pieceBox(heroTitle.stem, rightAnchor, W, H, k);
		let jb = pieceBox(heroTitle.jb, rightAnchor, W, H, k);
		const boxes = [leftBox, rightBox];

		people.forEach((person) => {
			const spec = mobile ? mobileLayout[person.file] : doctorLayout[person.file];
			person.side = mobile ? (spec.left + spec.width / 2) / 1000 : person.cx;
			person.row = mobile ? (person.file <= 6 ? 0 : person.file <= 11 ? 1 : person.file <= 17 ? 2 : person.file <= 22 ? 3 : person.file <= 28 ? 4 : 5) : person.r;
			person.front = mobile ? person.row === 5 : person.r === 3;
			person.layout = spec;
			place(person.slot, spec.left, spec.top, spec.width, spec.height);
			person.slot.style.zIndex = String(spec.z);
			person.el.style.left = "0px";
			person.el.style.top = "0px";
			person.el.style.width = "100%";
			person.el.style.height = "100%";
		});

		let titleScale = 1;
		let titleOx = 0;
		let titleOy = 0;
		if (mobile) {
			const dx0 = 500 - (jb.x + stem.x + stem.w) / 2;
			const group = union([leftBox, { x: rightBox.x + dx0, y: rightBox.y, w: rightBox.w, h: rightBox.h }]);
			titleScale = Math.min(800 / group.w, 440 / group.h) * 1.2;
			titleOx = 100 + (800 - group.w * titleScale) / 2 - group.x * titleScale;
			titleOy = 1080 + (440 - group.h * titleScale) / 2 - group.y * titleScale;
			const mapBox = (box) => ({
				x: titleOx + box.x * titleScale,
				y: titleOy + box.y * titleScale,
				w: box.w * titleScale,
				h: box.h * titleScale
			});
			leftBox = mapBox(leftBox);
			rightBox = mapBox(rightBox);
			stem = mapBox(stem);
			jb = mapBox(jb);
		}

		place(left, leftBox.x, leftBox.y, leftBox.w, leftBox.h);
		place(kicker, leftBox.x, leftBox.y, leftBox.w, leftBox.h);
		place(right, rightBox.x, rightBox.y, rightBox.w, rightBox.h);
		place(bang, rightBox.x, rightBox.y, rightBox.w, rightBox.h);
		place(glints[0].d, leftBox.x, leftBox.y, leftBox.w, leftBox.h);
		place(glints[1].d, leftBox.x, leftBox.y, leftBox.w, leftBox.h);
		place(glints[2].d, rightBox.x, rightBox.y, rightBox.w, rightBox.h);
		glints[0].x = leftBox.x;
		glints[1].x = leftBox.x;
		glints[2].x = rightBox.x;
		right.style.clipPath = "inset(0 " + ((1 - BANG_SPLIT) * 100) + "% 0 0)";
		bang.style.clipPath = "inset(0 0 0 " + (BANG_SPLIT * 100 - 2) + "%)";
		bang.style.transformOrigin = "96% 62%";

		const shift = mobile ? 500 - (jb.x + stem.x + stem.w) / 2 : 0;
		let leftGatherMax = 0;
		let rightGatherMax = 0;
		let kickerShiftMax = 0;
		if (!mobile) {
			const gap = 32;
			const total = leftBox.w + gap + rightBox.w;
			const leftX = (W - total) / 2;
			const rightX = leftX + leftBox.w + gap;
			leftGatherMax = leftX - leftBox.x;
			rightGatherMax = rightX - rightBox.x;
			kickerShiftMax = (leftX + rightX + rightBox.w) / 2 - (leftX + leftBox.w / 2);
		}
		geo = {
			W,
			H,
			k: mobile ? k * titleScale : k,
			headTop: mobile ? 60 : Math.min(...people.map((person) => person.layout.top)),
			lockBottom: Math.max(leftBox.y + leftBox.h, rightBox.y + rightBox.h),
			LY: mobile ? titleOy + (rightAnchor.y + (1254 - 1140) * S * k) * titleScale : 1254 * S,
			X0: mobile ? titleOx + 90 * titleScale : 950 * S,
			X1: mobile ? titleOx + 385 * titleScale : 1402 * S,
			SX: stem.x + stem.w / 2,
			SY: stem.y + stem.h / 2,
			SH: stem.h,
			dx: shift,
			leftGatherMax,
			rightGatherMax,
			kickerShiftMax
		};
		marks.setAttribute("viewBox", "0 0 " + W + " " + H);
		fitStage();
		syncLabels();
		return true;
	}

	function render(t) {
		people.forEach((person) => {
			const rise = enterEase(seg(t, person.t, 1.2));
			show(person.figure, rise, 0, 0, mix(1.03, 1, rise));
			person.el.style.filter = rise < 1 ? "brightness(" + mix(0.6, 1, rise) + ")" : "none";
		});

		heroCopy.forEach(([start, end], index) => {
			const visible = Math.min(seg(t, start, 0.5), 1 - seg(t, end - 0.5, 0.5));
			copies[index].style.opacity = String(visible);
			copies[index].style.marginTop = (1 - out(seg(t, start, 0.5))) * 1.5 + "cqw";
		});

		const titleT = t - TITLE_DELAY;
		const bangDone = 9.9 + 0.18;
		const gather = mobile ? 0 : io(seg(titleT, bangDone + 0.15, 0.7));
		const leftGather = gather * geo.leftGatherMax;
		const rightGather = gather * geo.rightGatherMax;
		const kickerShift = gather * geo.kickerShiftMax;
		const leftIn = out(seg(titleT, 7.15, 0.6));
		const leftRise = ((1 - leftIn) * 1.2) + "cqw";
		left.style.opacity = String(leftIn);
		left.style.transform = "translate(" + leftGather + "px, " + leftRise + ")";
		kicker.style.opacity = String(leftIn);
		kicker.style.transform = "translate(" + (leftGather + kickerShift) + "px, " + leftRise + ")";

		const grow = out(seg(titleT, 7.9, 0.45));
		const run = io(seg(titleT, 8.1, 0.8));
		const head = mix(geo.X0, geo.X1, Math.max(grow * 0.2, run));
		const fly = io(seg(titleT, 9.3, 0.65));
		const shift = geo.dx * fly;
		line.setAttribute("x1", String(geo.X0));
		line.setAttribute("x2", String(head));
		line.setAttribute("y1", String(geo.LY));
		line.setAttribute("y2", String(geo.LY));
		line.style.opacity = grow && !fly ? "1" : "0";

		const rightIn = out(seg(titleT, 8.75, 0.4));
		const rightShift = (1 - rightIn) * -2.5 + (shift / geo.W) * 100;
		right.style.opacity = String(rightIn);
		right.style.transform = "translate(calc(" + rightShift + "cqw + " + rightGather + "px), 0)";

		const morph = seg(titleT, 9.9, 0.18);
		const bangScale = morph ? 1 + Math.sin(morph * Math.PI) * 0.45 - (1 - out(morph)) * 0.8 : 0;
		bang.style.opacity = String(cl(morph * 3) * rightIn);
		bang.style.transform = "translate(calc(" + rightShift + "cqw + " + rightGather + "px), 0) scale(" + (bangScale || 0) + ")";

		const length = mix(geo.X1 - geo.X0, geo.SH * 0.92, out(cl(fly * 1.5)));
		const bx = mix((geo.X0 + geo.X1) / 2, geo.SX + geo.dx, fly);
		const by = mix(geo.LY, geo.SY, fly) - Math.sin(Math.PI * fly) * 230 * geo.k;
		baton.setAttribute("x", String(bx - length / 2));
		baton.setAttribute("y", String(by - 1.5));
		baton.setAttribute("width", String(length));
		baton.setAttribute("height", "3");
		baton.setAttribute("rx", "1.5");
		baton.setAttribute("transform", "rotate(" + 90 * fly + " " + bx + " " + by + ")");
		baton.style.opacity = fly ? String(1 - morph) : "0";

		const glintAt = bangDone + 0.15 + 0.7 + 0.1;
		const silver = calm ? 0 : seg(titleT, glintAt, 0.6);
		const phase = ((titleT - (glintAt + 0.25)) % 3.2 + 3.2) % 3.2;
		const sweep = mix(-0.15, 1.2, io(cl(phase / 1.6))) * geo.W;
		const px = stage.clientWidth / geo.W;
		glints.forEach((glint) => {
			const gatherX = glint.right ? rightGather : leftGather + (glint.kicker ? kickerShift : 0);
			const ox = glint.x + gatherX + (glint.right ? shift : 0);
			glint.d.style.opacity = String(silver);
			glint.d.style.transform = "translate(" + gatherX + "px, 0) translateX(" + (glint.right ? (shift / geo.W) * 100 : 0) + "cqw)";
			const c = (sweep - ox) * px;
			const u = (geo.W * px) / 100;
			glint.i.style.background =
				"linear-gradient(102deg, transparent " + (c - 13 * u) + "px, rgba(120,138,170,.75) " + (c - 7 * u) + "px, #fff " + c + "px, #fff " + (c + 1.5 * u) + "px, rgba(120,138,170,.75) " + (c + 8 * u) + "px, transparent " + (c + 14 * u) + "px), linear-gradient(180deg, #f7f9fc 0%, #cfd5df 38%, #a7afbd 58%, #e9edf4 80%, #bcc3cf 100%)";
		});
	}

	function frame(now) {
		if (!calm && last) {
			time = Math.min(END + 1000, time + (now - last) / 1000);
		}
		last = now;
		render(time);
		requestAnimationFrame(frame);
	}

	const observer = new ResizeObserver(() => {
		const changed = layout();
		if (changed) {
			schedule(seed);
		}
		render(time);
	});
	layoutReady.then(([rows, mobileRows]) => {
			doctorLayout = {};
			mobileLayout = {};
			rows.forEach((row) => {
				const file = Number(String(row.file).match(/doc-(\d+)/)[1]);
				doctorLayout[file] = row;
			});
			scaleMobileLayout(mobileRows).forEach((row) => {
				const file = Number(String(row.file).match(/doc-(\d+)/)[1]);
				mobileLayout[file] = row;
			});
			layout();
			schedule(seed);
			render(calm ? END : 0);
			observer.observe(root);
			const header = document.getElementById("ch-header");
			if (header) {
				observer.observe(header);
			}
			requestAnimationFrame(frame);
		});
}
