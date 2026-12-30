import { doctorGroups, doctors } from "./gd-doctors-data.js";

function text(root, field, value) {
	const node = root.querySelector(`[data-gd-field="${field}"]`);
	if (node) {
		node.textContent = value || "";
	}
}

function image(root, field, src, alt) {
	const node = root.querySelector(`[data-gd-field="${field}"]`);
	if (!node) {
		return;
	}
	if (src) {
		node.decoding = "async";
		if (node.getAttribute("src") !== src) {
			node.src = src;
		}
		node.alt = alt || "";
		node.hidden = false;
	} else {
		node.removeAttribute("src");
		node.alt = "";
		node.hidden = true;
	}
}

function renderMore(root, doctor) {
	const more = root.querySelector("[data-gd-field='more']");
	const info = root.querySelector(".gd-doctors__info");
	if (!more) {
		return;
	}
	const url = doctor.articleUrl || "";
	if (!doctor.interview && !url) {
		more.hidden = true;
		more.removeAttribute("href");
		if (info) {
			info.classList.remove("is-interview");
		}
		return;
	}
	more.hidden = false;
	more.textContent = "閱讀更多";
	if (info) {
		info.classList.add("is-interview");
	}
	if (url) {
		more.href = url;
		more.target = "_blank";
		more.rel = "noopener";
	} else {
		more.removeAttribute("href");
		more.removeAttribute("target");
		more.removeAttribute("rel");
	}
}

function renderInfo(root, doctor) {
	text(root, "specialty", doctor.specialty);
	text(root, "name", doctor.name);
	text(root, "title", doctor.title);
	text(root, "tagline", doctor.tagline);
	text(root, "recommender", doctor.recommender);
	text(root, "recommendation", doctor.recommendation);
	image(root, "profile", doctor.profileImage, doctor.name + "半身照");
	renderMore(root, doctor);
}

function sortDoctors(list) {
	return list.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
}

function wait(ms) {
	return new Promise((resolve) => {
		window.setTimeout(resolve, ms);
	});
}

function heroReady() {
	const images = [...document.querySelectorAll(".gd-hero img")];
	const decoded = images.map((img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()));
	const loaded = document.readyState === "complete"
		? Promise.resolve()
		: new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
	return Promise.all([loaded, ...decoded]);
}

function afterHeroIdle(callback) {
	heroReady().then(() => {
		if (typeof window.requestIdleCallback === "function") {
			window.requestIdleCallback(callback, { timeout: 1200 });
			return;
		}
		window.setTimeout(callback, 200);
	});
}

const STEP_SECONDS = 3.6;
const EASE = 16;
const MOTION = 0.4;
const PATH_SCALE = [1, 0.667, 0.473, 0.385, 0.35, 0.333, 0.325];
const PATH_X = [0, 0.416, 0.643, 0.822, 0.948, 1.067, 1.17];
const SLOT_X = [0, 0.306, 0.561, 0.774, 0.923, 1.067, 1.17];
const PATH_Y = [0, 0.126, 0.22, 0.265, 0.299, 0.303, 0.305];
const PATH_BLUR = [0, 0, 0.3, 1.4, 4, 6.5, 7.5];
const PATH_OPACITY = [1, 1, 1, 0.95, 0.62, 0.36, 0];
const PATH_OPACITY_NARROW = [1, 1, 1, 0.95, 0.62, 0, 0];

function clamp(value, min, max) {
	return Math.min(max, Math.max(min, value));
}

function mod(value, count) {
	return ((value % count) + count) % count;
}

function wrapDepth(distance, count) {
	const floor = -1.5;
	return ((distance - floor) % count + count) % count + floor;
}

function samplePath(samples, depth) {
	const last = samples.length - 1;
	const clamped = Math.max(0, Math.min(last, depth));
	const index = Math.min(Math.floor(clamped), last - 1);
	const amount = clamped - index;
	const p0 = samples[Math.max(index - 1, 0)];
	const p1 = samples[index];
	const p2 = samples[index + 1];
	const p3 = samples[Math.min(index + 2, last)];
	return 0.5 * ((2 * p1) + (-p0 + p2) * amount + (2 * p0 - 5 * p1 + 4 * p2 - p3) * amount * amount + (-p0 + 3 * p1 - 3 * p2 + p3) * amount * amount * amount);
}

export function mountDoctors(root) {
	if (!root) {
		return;
	}

	const filters = root.querySelector("[data-gd-doctor-filters]");
	const runway = root.querySelector("[data-gd-doctor-runway]");
	const playback = root.querySelector("[data-gd-doctor-playback]");
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const featured = sortDoctors(doctors)[0];
	let activeGroup = featured ? featured.group : doctorGroups[0].id;
	const prevButton = root.querySelector("[data-gd-doctor-prev]");
	const nextButton = root.querySelector("[data-gd-doctor-next]");
	const countNode = root.querySelector("[data-gd-doctor-count]");
	const eyebrow = root.querySelector("[data-gd-doctor-eyebrow]");
	const cursor = root.querySelector("[data-gd-doctor-cursor]");
	const stage = root.querySelector(".gd-doctors__stage");
	let people = [];
	let pos = 0;
	let target = 0;
	let vel = 0;
	let shownId = "";
	let playing = !reducedMotion;
	let locked = false;
	let hovering = false;
	let ignoreHover = false;
	let dragging = false;
	let inView = false;
	let gesture = null;
	let suppressClick = false;
	let raf = 0;
	let lastTime = 0;
	let autoAccum = 0;
	let wheelAcc = 0;
	let wheelLock = 0;
	let swapTimer = 0;
	let swapToken = 0;
	let visibleGroup = activeGroup;
	let selectedGroup = activeGroup;
	let pendingGroup = "";
	let hoverGroup = "";
	let preloadStarted = false;
	let preloadActive = 0;
	const decodedImages = new Map();
	const decodeWaiters = new Map();
	const casts = new Map();
	let metrics = { bodyH: 400, bodyW: 140, originX: 160, bottom: 18 };

	function groupPeople(groupId) {
		return sortDoctors(doctors.filter((doctor) => doctor.group === groupId));
	}

	function markDecoded(src) {
		const waiters = decodeWaiters.get(src) || [];
		decodeWaiters.delete(src);
		waiters.forEach((resolve) => resolve());
		assignDecodedSrc(src);
	}

	function whenDecoded(src) {
		if (decodedImages.has(src)) {
			return Promise.resolve();
		}
		return new Promise((resolve) => {
			const waiters = decodeWaiters.get(src) || [];
			waiters.push(resolve);
			decodeWaiters.set(src, waiters);
		});
	}

	async function whenPainted(src) {
		await whenDecoded(src);
		assignDecodedSrc(src);
		const images = [...root.querySelectorAll('img[data-gd-full-src="' + src + '"]')];
		await Promise.all(images.map((img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve())));
	}

	function assignDecodedSrc(src) {
		root.querySelectorAll('img[data-gd-full-src="' + src + '"]').forEach((img) => {
			if (img.getAttribute("src") !== src) {
				img.src = src;
			}
		});
	}

	function frontDecoded(groupId) {
		return groupPeople(groupId).slice(0, 3).every((doctor) => decodedImages.has(doctor.fullBodyImage));
	}

	function preloadOrder() {
		const ids = [pendingGroup || activeGroup, hoverGroup, activeGroup, ...doctorGroups.map((group) => group.id)];
		const seen = new Set();
		const order = [];
		ids.forEach((id) => {
			if (!id || seen.has(id)) {
				return;
			}
			seen.add(id);
			groupPeople(id).forEach((doctor) => {
				if (doctor.fullBodyImage && !order.includes(doctor.fullBodyImage)) {
					order.push(doctor.fullBodyImage);
				}
			});
			groupPeople(id).forEach((doctor) => {
				if (doctor.profileImage && !order.includes(doctor.profileImage)) {
					order.push(doctor.profileImage);
				}
			});
		});
		return order;
	}

	function warmProfiles(groupId) {
		groupPeople(groupId || activeGroup).forEach((doctor) => {
			if (!doctor.profileImage) {
				return;
			}
			const image = new Image();
			image.decoding = "async";
			image.src = doctor.profileImage;
		});
	}

	function pumpPreload() {
		if (!preloadStarted) {
			return;
		}
		while (preloadActive < 3) {
			const src = preloadOrder().find((item) => !decodedImages.has(item) && !decodeWaiters.has("loading:" + item));
			if (!src) {
				return;
			}
			preloadActive += 1;
			decodeWaiters.set("loading:" + src, []);
			const image = new Image();
			image.decoding = "async";
			image.src = src;
			const finish = () => {
				decodedImages.set(src, image);
				decodeWaiters.delete("loading:" + src);
				preloadActive -= 1;
				markDecoded(src);
				pumpPreload();
			};
			const decoded = image.decode ? image.decode() : Promise.resolve();
			decoded.then(finish).catch(finish);
		}
	}

	function startPreload() {
		if (preloadStarted) {
			pumpPreload();
			return;
		}
		preloadStarted = true;
		pumpPreload();
	}

	function currentPeople() {
		return sortDoctors(doctors.filter((doctor) => doctor.group === activeGroup));
	}

	function canAdvance() {
		return playing && !locked && !dragging && !document.hidden && inView && people.length > 1 && !(hovering && !ignoreHover);
	}

	function moving() {
		return Math.abs(target - pos) > 0.0001 || Math.abs(vel) > 0.001 || dragging;
	}

	function needsFrame() {
		return people.length > 1 && (canAdvance() || moving());
	}

	function kick() {
		if (raf || !needsFrame()) {
			return;
		}
		lastTime = 0;
		raf = window.requestAnimationFrame(frame);
	}

	function stopFrame() {
		if (!raf) {
			return;
		}
		window.cancelAnimationFrame(raf);
		raf = 0;
	}

	function paintFilters() {
		if (!filters) {
			return;
		}
		filters.querySelectorAll("[data-gd-group]").forEach((button) => {
			const on = button.dataset.gdGroup === selectedGroup;
			button.classList.toggle("is-active", on);
			button.setAttribute("aria-selected", on ? "true" : "false");
			button.tabIndex = on ? 0 : -1;
		});
	}

	function paintStage() {
		const group = doctorGroups.find((item) => item.id === activeGroup) || doctorGroups[0];
		if (stage) {
			stage.style.setProperty("--gd-tint", group.tint || "transparent");
		}
		if (eyebrow) {
			eyebrow.textContent = group.label;
		}
		paintFilters();
	}

	function paintPlayback() {
		if (!playback) {
			return;
		}
		const running = playing && !locked;
		playback.textContent = running ? "暫停" : "繼續播放";
		playback.setAttribute("aria-pressed", running ? "true" : "false");
		playback.disabled = people.length < 2;
	}

	function paintSteps() {
		const off = people.length < 2;
		if (prevButton) {
			prevButton.disabled = off;
		}
		if (nextButton) {
			nextButton.disabled = off;
		}
	}

	function paintCount() {
		if (!countNode) {
			return;
		}
		if (!people.length) {
			countNode.hidden = true;
			countNode.replaceChildren();
			return;
		}
		const index = mod(Math.round(target), people.length);
		const current = document.createElement("span");
		current.textContent = String(index + 1).padStart(2, "0");
		const total = document.createElement("small");
		total.textContent = "/ " + String(people.length).padStart(2, "0");
		countNode.hidden = false;
		countNode.replaceChildren(current, total);
	}

	function syncInfo() {
		if (!people.length) {
			return;
		}
		const doctor = people[mod(Math.round(target), people.length)];
		if (!doctor || doctor.id === shownId) {
			return;
		}
		shownId = doctor.id;
		renderInfo(root, doctor);
		paintCount();
	}

	function measure() {
		const width = runway ? runway.clientWidth : 0;
		const height = runway ? runway.clientHeight : 0;
		const narrow = width < 720;
		let bodyH = Math.max(160, Math.min(height * 0.81, width * (narrow ? 0.9 : 0.575)));
		if (bodyH * 1.17 > height) {
			bodyH = Math.max(160, height / 1.17);
		}
		bodyH *= 1.15;
		let originX = width * (narrow ? 0.27 : 0.324);
		let bottom = Math.min(Math.max(0, height - bodyH), Math.max(bodyH * 0.17, height * (narrow ? 0.16 : 0.089) - bodyH * 0.0365));
		let xScale = 1;
		let xLast = 0;
		if (narrow) {
			const bodyWNarrow = bodyH * (850 / 2400);
			const reach = samplePath(PATH_X, 4);
			const half = bodyWNarrow * samplePath(PATH_SCALE, 4) / 2;
			const available = width - 10 - originX - half;
			if (reach > 0 && reach * bodyH > available) {
				xScale = Math.max(0.42, available / (bodyH * reach));
			}
		} else {
			const anchorDepth = Math.min(5, Math.max(0, people.length - 2));
			const anchorLift = bodyH * samplePath(PATH_Y, anchorDepth);
			bodyH *= 1.1;
			bottom += anchorLift - bodyH * samplePath(PATH_Y, anchorDepth);
			const headroom = Math.max(40, height * 0.05);
			const maxH = height - bottom - headroom;
			if (maxH > 160 && bodyH > maxH) {
				bodyH = maxH;
			}
			originX = width * 0.266;
			xLast = width * 0.905;
			let rise = height * 0.09;
			const filters = root.querySelector(".gd-doctors__filters");
			if (filters && runway) {
				const filterBottom = filters.getBoundingClientRect().bottom - runway.getBoundingClientRect().top;
				const headGap = height - bottom - bodyH - filterBottom;
				rise = Math.min(rise, Math.max(0, headGap - 16));
			}
			bottom += rise;
		}
		const bodyW = bodyH * (850 / 2400);
		metrics = { bodyH, bodyW, originX, bottom, narrow, xScale, xLast };
	}

	function renderPose() {
		if (!runway) {
			return;
		}
		const cast = casts.get(visibleGroup);
		const figures = cast ? cast.querySelectorAll("[data-gd-doctor-id]") : [];
		if (!figures.length) {
			return;
		}
		measure();
		const count = people.length;
		const unit = metrics.bodyH / 445;
		const motionBlur = Math.min(Math.abs(vel) * (reducedMotion ? 0 : MOTION), 8) * unit;
		const frontIndex = count ? mod(Math.round(target), count) : 0;
		figures.forEach((figure) => {
			const index = Number(figure.dataset.gdIndex);
			const depth = count < 2 ? 0 : wrapDepth(index - pos, count);
			let scale = 1;
			let slotX = 0;
			let y = 0;
			let blur = motionBlur;
			let opacity = 1;
			let z = 4;
			if (count > 1 && depth >= 0) {
				scale = samplePath(PATH_SCALE, depth);
				slotX = metrics.narrow
					? metrics.bodyH * samplePath(PATH_X, depth) * metrics.xScale
					: (metrics.xLast - metrics.originX) * samplePath(SLOT_X, depth) / SLOT_X[5];
				y = -metrics.bodyH * samplePath(PATH_Y, depth);
				blur = samplePath(PATH_BLUR, depth) * unit + motionBlur * (depth < 1.6 ? 1 : 0.5);
				opacity = clamp(samplePath(metrics.narrow ? PATH_OPACITY_NARROW : PATH_OPACITY, depth), 0, 1);
				z = 200 - Math.round(depth * 10);
			} else if (count > 1) {
				const away = -depth;
				scale = 1 + 0.05 * away;
				slotX = -0.9 * metrics.bodyH * away;
				y = 0;
				opacity = 1;
				z = 300;
			} else {
				slotX = Math.max(0, (runway.clientWidth - metrics.bodyW) / 2 - metrics.originX);
			}
			const x = metrics.originX - metrics.bodyW / 2 + slotX;
			figure.style.bottom = (metrics.bottom - y).toFixed(1) + "px";
			figure.style.width = metrics.bodyW.toFixed(1) + "px";
			figure.style.height = metrics.bodyH.toFixed(1) + "px";
			figure.style.zIndex = String(z);
			figure.style.opacity = opacity.toFixed(3);
			figure.style.visibility = opacity < 0.005 ? "hidden" : "visible";
			figure.style.filter = blur > 0.08 ? "blur(" + blur.toFixed(2) + "px)" : "none";
			figure.style.transform = "translate3d(" + x.toFixed(1) + "px, 0px, 0) scale(" + scale.toFixed(4) + ")";
			figure.style.pointerEvents = depth < 0 || opacity < 0.28 ? "none" : "auto";
			const focused = index === frontIndex;
			figure.classList.toggle("is-active", focused);
			figure.classList.toggle("is-front", Math.abs(depth) < 0.18);
			figure.setAttribute("aria-pressed", focused ? "true" : "false");
		});
		syncInfo();
	}

	function makePhoto(doctor, decorative) {
		const photo = document.createElement("img");
		photo.className = "gd-doctors__full";
		photo.alt = decorative ? "" : doctor.name;
		photo.draggable = false;
		photo.decoding = "async";
		photo.dataset.gdFullSrc = doctor.fullBodyImage;
		if (decodedImages.has(doctor.fullBodyImage)) {
			photo.src = doctor.fullBodyImage;
		}
		return photo;
	}

	function buildCasts() {
		if (!runway || casts.size) {
			return;
		}
		runway.replaceChildren();
		doctorGroups.forEach((group) => {
			const cast = document.createElement("div");
			cast.className = "gd-doctors__cast";
			cast.dataset.gdCast = group.id;
			groupPeople(group.id).forEach((doctor, index) => {
				const figure = document.createElement("button");
				figure.type = "button";
				figure.className = "gd-doctors__person";
				figure.dataset.gdDoctorId = doctor.id;
				figure.dataset.gdIndex = String(index);
				figure.setAttribute("aria-label", doctor.name);
				if (typeof doctor.footInset === "number") {
					figure.style.setProperty("--gd-foot", doctor.footInset + "%");
				}

				const body = document.createElement("span");
				body.className = "gd-doctors__figure";

				const shadow = document.createElement("span");
				shadow.className = "gd-doctors__shadow";
				shadow.setAttribute("aria-hidden", "true");

				const photo = makePhoto(doctor, false);
				const reflect = document.createElement("span");
				reflect.className = "gd-doctors__reflect";
				reflect.setAttribute("aria-hidden", "true");
				reflect.append(makePhoto(doctor, true));

				body.append(reflect, shadow, photo);
				const hint = document.createElement("span");
				hint.className = "gd-doctors__hint";
				hint.setAttribute("aria-hidden", "true");
				hint.innerHTML = "<img src=\"images/Finger.svg\" alt=\"\">";
				figure.append(body, hint);
				cast.append(figure);
			});
			runway.append(cast);
			casts.set(group.id, cast);
		});
	}

	function resetFigures(groupId) {
		const cast = casts.get(groupId);
		if (!cast) {
			return;
		}
		cast.querySelectorAll(".gd-doctors__figure").forEach((figure) => {
			window.clearTimeout(figure.gdEnterTimer);
			figure.gdEnterTimer = 0;
			figure.getAnimations().forEach((animation) => animation.cancel());
			figure.classList.remove("is-entering", "is-shown");
			figure.style.willChange = "";
			figure.style.opacity = "";
			figure.style.transform = "";
		});
	}

	function cancelEntrances() {
		casts.forEach((cast, groupId) => {
			cast.querySelectorAll(".gd-doctors__figure").forEach((figure) => {
				window.clearTimeout(figure.gdEnterTimer);
				figure.gdEnterTimer = 0;
				figure.style.willChange = "";
				if (groupId !== visibleGroup) {
					figure.classList.remove("is-entering", "is-shown");
					figure.style.opacity = "";
					figure.style.transform = "";
				}
			});
		});
	}

	function showFigure(figure) {
		figure.classList.remove("is-entering");
		figure.classList.add("is-shown");
		figure.style.willChange = "";
	}

	function easeOut(progress) {
		const x1 = 0.2;
		const y1 = 0.7;
		const x2 = 0.2;
		const y2 = 1;
		let guess = progress;
		for (let i = 0; i < 6; i += 1) {
			const x = 3 * (1 - guess) * (1 - guess) * guess * x1 + 3 * (1 - guess) * guess * guess * x2 + guess * guess * guess;
			const dx = 3 * (1 - guess) * (1 - guess) * x1 + 6 * (1 - guess) * guess * (x2 - x1) + 3 * guess * guess * (1 - x2);
			if (Math.abs(dx) < 0.0001) {
				break;
			}
			guess = Math.min(1, Math.max(0, guess - (x - progress) / dx));
		}
		return 3 * (1 - guess) * (1 - guess) * guess * y1 + 3 * (1 - guess) * guess * guess * y2 + guess * guess * guess;
	}

	function enterFigure(figure, token) {
		if (reducedMotion) {
			showFigure(figure);
			return;
		}
		window.clearTimeout(figure.gdEnterTimer);
		figure.style.willChange = "opacity, transform";
		figure.classList.add("is-entering");
		const started = performance.now();
		const tick = () => {
			if (token !== swapToken) {
				return;
			}
			const raw = Math.min(1, (performance.now() - started) / 450);
			const eased = easeOut(raw);
			figure.style.opacity = eased.toFixed(3);
			figure.style.transform = "translateX(" + (24 * (1 - eased)).toFixed(2) + "px)";
			if (raw < 1) {
				figure.gdEnterTimer = window.setTimeout(tick, 16);
				return;
			}
			figure.gdEnterTimer = 0;
			figure.style.opacity = "";
			figure.style.transform = "";
			showFigure(figure);
		};
		tick();
	}

	async function playEntrance(token) {
		const list = people;
		resetFigures(visibleGroup);
		let previousStart = 0;
		for (let index = 0; index < list.length; index += 1) {
			await whenPainted(list[index].fullBodyImage);
			if (token !== swapToken) {
				return;
			}
			if (index > 0) {
				const remain = 80 - (performance.now() - previousStart);
				if (remain > 0) {
					await wait(remain);
				}
			}
			if (token !== swapToken) {
				return;
			}
			const cast = casts.get(visibleGroup);
			const figure = cast && cast.querySelector('[data-gd-index="' + index + '"] .gd-doctors__figure');
			if (figure) {
				enterFigure(figure, token);
			}
			previousStart = performance.now();
		}
	}

	function renderRunway() {
		buildCasts();
		casts.forEach((cast, groupId) => {
			cast.classList.toggle("is-active", groupId === visibleGroup);
			cast.classList.remove("is-leaving");
		});
		runway.classList.toggle("is-empty", people.length === 0);
		measure();
		renderPose();
	}

	function go(step) {
		target += step;
		autoAccum = 0;
		if (reducedMotion) {
			pos = target;
			vel = 0;
		}
		kick();
	}

	function focusIndex(index) {
		if (!people.length) {
			return;
		}
		const count = people.length;
		let delta = mod(index - Math.round(target), count);
		if (delta > count / 2) {
			delta -= count;
		}
		target = Math.round(target) + delta;
		locked = true;
		playing = false;
		autoAccum = 0;
		if (reducedMotion) {
			pos = target;
			vel = 0;
		}
		paintPlayback();
		kick();
	}

	function easeToward(delta) {
		if (reducedMotion) {
			pos = target;
			vel = 0;
			return;
		}
		if (delta <= 0.0001) {
			return;
		}
		const previous = pos;
		pos += (target - pos) * (1 - Math.exp(-delta * EASE));
		vel = (pos - previous) / delta;
		if (Math.abs(target - pos) < 0.0005) {
			pos = target;
			vel = 0;
		}
	}

	function frame(now) {
		const delta = lastTime ? Math.min(1 / 30, (now - lastTime) / 1000) : 0;
		lastTime = now;
		if (canAdvance()) {
			autoAccum += delta;
			if (autoAccum >= STEP_SECONDS) {
				autoAccum = 0;
				target += 1;
			}
		}
		easeToward(delta);
		renderPose();
		if (needsFrame()) {
			raf = window.requestAnimationFrame(frame);
		} else {
			raf = 0;
		}
	}

	function rebuild() {
		people = currentPeople();
		visibleGroup = activeGroup;
		selectedGroup = activeGroup;
		pos = 0;
		target = 0;
		vel = 0;
		autoAccum = 0;
		shownId = "";
		locked = false;
		playing = !reducedMotion && people.length > 1;
		ignoreHover = false;
		renderRunway();
		paintStage();
		paintPlayback();
		paintSteps();
		paintCount();
		if (!needsFrame()) {
			stopFrame();
		}
		kick();
	}

	function revealStage(groupId, token) {
		activeGroup = groupId;
		selectedGroup = groupId;
		visibleGroup = groupId;
		pendingGroup = "";
		people = currentPeople();
		pos = 0;
		target = 0;
		vel = 0;
		autoAccum = 0;
		shownId = "";
		locked = false;
		playing = !reducedMotion && people.length > 1;
		ignoreHover = false;
		casts.forEach((cast, id) => {
			cast.classList.toggle("is-active", id === groupId);
			cast.classList.remove("is-leaving");
		});
		resetFigures(groupId);
		paintStage();
		paintPlayback();
		paintSteps();
		measure();
		renderPose();
		paintCount();
		syncInfo();
		warmProfiles(groupId);
		playEntrance(token);
		if (!needsFrame()) {
			stopFrame();
		}
		kick();
	}

	async function switchStage(groupId) {
		if (!groupId || groupId === selectedGroup) {
			return;
		}
		const token = ++swapToken;
		cancelEntrances();
		selectedGroup = groupId;
		pendingGroup = groupId;
		paintFilters();
		startPreload();
		const deadline = performance.now() + 1200;
		while (!frontDecoded(groupId) && performance.now() < deadline) {
			if (token !== swapToken) {
				return;
			}
			await wait(40);
		}
		if (token !== swapToken) {
			return;
		}
		const current = casts.get(visibleGroup);
		if (current && !reducedMotion) {
			current.classList.remove("is-active");
			current.classList.add("is-leaving");
			await wait(250);
		}
		if (token !== swapToken) {
			return;
		}
		revealStage(groupId, token);
	}

	if (filters) {
		const preferGroup = (event) => {
			const button = event.target.closest("[data-gd-group]");
			if (!button || !filters.contains(button)) {
				return;
			}
			hoverGroup = button.dataset.gdGroup;
			pumpPreload();
		};
		filters.addEventListener("pointerover", preferGroup);
		filters.addEventListener("pointerdown", preferGroup);
		filters.addEventListener("click", (event) => {
			const button = event.target.closest("[data-gd-group]");
			if (!button || !filters.contains(button)) {
				return;
			}
			switchStage(button.dataset.gdGroup);
		});
		filters.addEventListener("keydown", (event) => {
			const tabs = [...filters.querySelectorAll("[data-gd-group]")];
			const index = tabs.indexOf(document.activeElement);
			if (index < 0) {
				return;
			}
			let next = -1;
			if (event.key === "ArrowRight") {
				next = (index + 1) % tabs.length;
			} else if (event.key === "ArrowLeft") {
				next = (index - 1 + tabs.length) % tabs.length;
			}
			if (next < 0) {
				return;
			}
			event.preventDefault();
			event.stopPropagation();
			tabs[next].focus();
			switchStage(tabs[next].dataset.gdGroup);
		});
	}

	if (playback) {
		playback.addEventListener("click", () => {
			if (people.length < 2) {
				return;
			}
			if (playing && !locked) {
				playing = false;
			} else {
				playing = true;
				locked = false;
				ignoreHover = hovering;
			}
			autoAccum = 0;
			paintPlayback();
			kick();
		});
	}

	if (prevButton) {
		prevButton.addEventListener("click", () => {
			if (people.length > 1) {
				go(-1);
			}
		});
	}

	if (nextButton) {
		nextButton.addEventListener("click", () => {
			if (people.length > 1) {
				go(1);
			}
		});
	}

	const mobileInfo = window.matchMedia("(max-width: 1023px)");
	const infoPanel = root.querySelector(".gd-doctors__info");
	let infoOpen = false;

	function isMobileInfo() {
		return mobileInfo.matches;
	}

	function openInfo() {
		if (!isMobileInfo() || !infoPanel) {
			return;
		}
		infoOpen = true;
		root.classList.add("is-info-open");
		infoPanel.setAttribute("role", "dialog");
		infoPanel.setAttribute("aria-modal", "true");
		document.documentElement.classList.add("gd-doctors-info-open");
	}

	function closeInfo() {
		if (!infoOpen) {
			return;
		}
		infoOpen = false;
		root.classList.remove("is-info-open");
		if (infoPanel) {
			infoPanel.removeAttribute("role");
			infoPanel.removeAttribute("aria-modal");
		}
		document.documentElement.classList.remove("gd-doctors-info-open");
	}

	function revealDoctor(index) {
		const doctor = people[mod(index, people.length)];
		if (isMobileInfo()) {
			openInfo();
		}
		focusIndex(index);
		if (doctor) {
			shownId = doctor.id;
			if (doctor.profileImage) {
				const warm = new Image();
				warm.decoding = "async";
				warm.src = doctor.profileImage;
			}
			renderInfo(root, doctor);
			paintCount();
		}
	}

	root.addEventListener("click", (event) => {
		if (infoOpen && isMobileInfo()) {
			closeInfo();
			event.stopPropagation();
			return;
		}
	}, true);

	document.addEventListener("click", (event) => {
		if (!infoOpen || root.contains(event.target)) {
			return;
		}
		closeInfo();
	});

	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape") {
			closeInfo();
		}
	});

	mobileInfo.addEventListener("change", () => {
		if (!isMobileInfo()) {
			closeInfo();
		}
	});

	root.addEventListener("click", (event) => {
		if (suppressClick) {
			suppressClick = false;
			return;
		}
		const button = event.target.closest("[data-gd-doctor-id]");
		if (button && root.contains(button)) {
			revealDoctor(Number(button.dataset.gdIndex));
			return;
		}
		if (runway && event.target === runway && people.length > 1) {
			const towardPrevious = event.clientX - runway.getBoundingClientRect().left < metrics.originX;
			go(towardPrevious ? -1 : 1);
		}
	});

	if (runway) {
		runway.addEventListener("pointerenter", (event) => {
			if (event.pointerType === "touch") {
				return;
			}
			hovering = true;
			ignoreHover = false;
		});

		runway.addEventListener("pointerleave", (event) => {
			if (event.pointerType === "touch") {
				return;
			}
			hovering = false;
			ignoreHover = false;
			if (!dragging && cursor) {
				cursor.classList.remove("is-on", "is-pill", "is-drag");
			}
			kick();
		});

		function placeCursor(event) {
			if (!cursor || !stage || event.pointerType === "touch") {
				return;
			}
			const bounds = stage.getBoundingClientRect();
			const runwayBounds = runway.getBoundingClientRect();
			const overPerson = event.target.closest("[data-gd-doctor-id]");
			const towardPrevious = event.clientX - runwayBounds.left < metrics.originX;
			cursor.style.transform = "translate(" + (event.clientX - bounds.left) + "px, " + (event.clientY - bounds.top) + "px)";
			cursor.classList.add("is-on");
			cursor.classList.toggle("is-pill", Boolean(overPerson) && !(gesture && gesture.drag));
			cursor.classList.toggle("is-drag", Boolean(gesture && gesture.drag));
			cursor.textContent = gesture && gesture.drag ? "" : (overPerson ? "GO" : (towardPrevious ? "←" : "→"));
		}

		runway.addEventListener("pointerdown", (event) => {
			if (event.button !== 0 || people.length < 2) {
				return;
			}
			gesture = {
				id: event.pointerId,
				x: event.clientX,
				y: event.clientY,
				lastX: event.clientX,
				lastTime: event.timeStamp,
				velocity: 0,
				start: target,
				drag: false
			};
		});

		runway.addEventListener("pointermove", (event) => {
			placeCursor(event);
			if (!gesture || event.pointerId !== gesture.id) {
				return;
			}
			const dx = event.clientX - gesture.x;
			const dy = event.clientY - gesture.y;
			if (!gesture.drag) {
				if (Math.hypot(dx, dy) < 8) {
					return;
				}
				if (Math.abs(dy) > Math.abs(dx)) {
					gesture = null;
					return;
				}
				gesture.drag = true;
				dragging = true;
				runway.classList.add("is-dragging");
				try {
					runway.setPointerCapture(event.pointerId);
				} catch (error) {
					// 無法捕捉指標時，仍依後續 move 更新隊列。
				}
			}
			const span = Math.max(120, metrics.bodyH * 0.5);
			target = gesture.start - dx / span;
			const elapsed = Math.max(event.timeStamp - gesture.lastTime, 1);
			gesture.velocity = (event.clientX - gesture.lastX) / elapsed;
			gesture.lastX = event.clientX;
			gesture.lastTime = event.timeStamp;
			placeCursor(event);
			kick();
		});

		function endGesture(event) {
			if (!gesture || event.pointerId !== gesture.id) {
				return;
			}
			const ended = gesture;
			gesture = null;
			dragging = false;
			runway.classList.remove("is-dragging");
			if (cursor) {
				cursor.classList.remove("is-drag");
				const bounds = runway.getBoundingClientRect();
				const inside = event.clientX >= bounds.left && event.clientX <= bounds.right && event.clientY >= bounds.top && event.clientY <= bounds.bottom;
				if (!inside) {
					cursor.classList.remove("is-on", "is-pill");
				}
			}
			if (!ended.drag) {
				return;
			}
			suppressClick = true;
			const span = Math.max(120, metrics.bodyH * 0.5);
			target = Math.round(target - ended.velocity * 160 / span);
			autoAccum = 0;
			if (reducedMotion) {
				pos = target;
				vel = 0;
			}
			kick();
		}

		runway.addEventListener("pointerup", endGesture);
		runway.addEventListener("pointercancel", endGesture);

		runway.addEventListener("keydown", (event) => {
			if (people.length < 2) {
				return;
			}
			if (event.key === "ArrowRight" || event.key === "ArrowDown") {
				event.preventDefault();
				go(1);
			} else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
				event.preventDefault();
				go(-1);
			}
		});

		runway.addEventListener("wheel", (event) => {
			if (people.length < 2 || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
				return;
			}
			event.preventDefault();
			wheelAcc += event.deltaX;
			const now = performance.now();
			if (Math.abs(wheelAcc) > 50 && now > wheelLock) {
				go(wheelAcc > 0 ? 1 : -1);
				wheelAcc = 0;
				wheelLock = now + 360;
			}
			if (Math.abs(wheelAcc) > 400) {
				wheelAcc = 0;
			}
		}, { passive: false });
	}

	const view = new IntersectionObserver((entries) => {
		inView = entries.some((entry) => entry.isIntersecting);
		if (inView) {
			kick();
		} else if (!moving()) {
			stopFrame();
		}
	}, { threshold: 0.35 });
	if (runway) {
		view.observe(runway);
	}

	document.addEventListener("visibilitychange", () => {
		if (document.hidden) {
			if (!moving()) {
				stopFrame();
			}
			return;
		}
		kick();
	});

	window.addEventListener("resize", () => {
		measure();
		renderPose();
	});

	rebuild();
	swapToken += 1;
	playEntrance(swapToken);
	warmProfiles(activeGroup);
	afterHeroIdle(startPreload);
}
