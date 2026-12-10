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
		node.src = src;
		node.alt = alt || "";
		node.hidden = false;
	} else {
		node.removeAttribute("src");
		node.alt = "";
		node.hidden = true;
	}
}

function renderLinks(root, doctor) {
	const box = root.querySelector("[data-gd-field='links']");
	if (!box) {
		return;
	}
	box.replaceChildren();

	const items = [
		{ label: "YouTube Podcast", url: doctor.youtubeUrl },
		{ label: "長篇報導", url: doctor.articleUrl }
	].filter((item) => item.url);

	if (!items.length) {
		box.hidden = true;
		return;
	}

	box.hidden = false;
	items.forEach((item) => {
		const link = document.createElement("a");
		link.href = item.url;
		link.target = "_blank";
		link.rel = "noopener";
		link.textContent = item.label;
		box.append(link);
	});
}

function renderInfo(root, doctor) {
	const group = doctorGroups.find((item) => item.id === doctor.group);
	text(root, "group", doctor.groupLabel || (group ? group.label : ""));
	text(root, "name", doctor.name);
	text(root, "title", doctor.title);
	text(root, "tagline", doctor.tagline);
	text(root, "recommendation", doctor.recommendation);
	image(root, "profile", doctor.profileImage, doctor.name + "半身照");
	renderLinks(root, doctor);
}

function sortDoctors(list) {
	return list.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
}

function poseFor(depth, total, width) {
	if (total <= 1) {
		return { x: Math.max(0, (width - Math.min(250, width * 0.42)) / 2), y: 0, scale: 1, blur: 0, opacity: 1, width: Math.min(250, width * 0.42) };
	}
	const t = depth / (total - 1);
	const eased = Math.pow(t, 0.78);
	const personWidth = Math.max(148, Math.min(250, width * 0.4));
	const span = Math.max(personWidth, width * 0.78 - personWidth * 0.45);
	return {
		x: width * 0.02 + eased * span,
		y: -eased * Math.min(64, width * 0.07),
		scale: 1 - eased * 0.7,
		blur: eased * 7,
		opacity: 1 - eased * 0.48,
		width: personWidth
	};
}

export function mountDoctors(root) {
	if (!root) {
		return;
	}

	const filters = root.querySelector("[data-gd-doctor-filters]");
	const runway = root.querySelector("[data-gd-doctor-runway]");
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const featured = sortDoctors(doctors)[0];
	let activeGroup = featured ? featured.group : doctorGroups[0].id;
	let people = [];
	let activeIndex = 0;
	let autoTimer = 0;
	let idleTimer = 0;
	let inView = false;
	let pointer = null;
	let suppressClick = false;
	const autoDelay = 3200;
	const idleDelay = 1800;

	function currentPeople() {
		return sortDoctors(doctors.filter((doctor) => doctor.group === activeGroup));
	}

	function stopAuto() {
		window.clearInterval(autoTimer);
		autoTimer = 0;
	}

	function startAuto() {
		stopAuto();
		if (reducedMotion || !inView || people.length < 2) {
			return;
		}
		show(activeIndex + 1);
		autoTimer = window.setInterval(() => {
			show(activeIndex + 1);
		}, autoDelay);
	}

	function noteActivity(resumeAfter) {
		stopAuto();
		window.clearTimeout(idleTimer);
		if (reducedMotion || !inView || people.length < 2) {
			return;
		}
		idleTimer = window.setTimeout(startAuto, resumeAfter || idleDelay);
	}

	function paintFilters() {
		if (!filters) {
			return;
		}
		filters.querySelectorAll("[data-gd-group]").forEach((button) => {
			const on = button.dataset.gdGroup === activeGroup;
			button.classList.toggle("is-active", on);
			button.setAttribute("aria-pressed", on ? "true" : "false");
		});
	}

	function layout(forceInstant) {
		if (!runway) {
			return;
		}
		const figures = runway.querySelectorAll("[data-gd-doctor-id]");
		const width = runway.clientWidth || 0;
		figures.forEach((figure) => {
			const index = Number(figure.dataset.gdIndex);
			const depth = people.length ? (index - activeIndex + people.length) % people.length : 0;
			const previous = figure.dataset.gdDepth;
			const snap = forceInstant || previous === undefined || previous === "" || Math.abs(depth - Number(previous)) > 2;
			const pose = poseFor(depth, people.length, width);
			figure.classList.toggle("is-instant", snap);
			figure.style.width = pose.width + "px";
			figure.style.zIndex = String(40 - depth);
			figure.style.opacity = String(pose.opacity);
			figure.style.filter = "blur(" + pose.blur.toFixed(2) + "px)";
			figure.style.transform = "translate3d(" + pose.x.toFixed(1) + "px, " + pose.y.toFixed(1) + "px, 0) scale(" + pose.scale.toFixed(3) + ")";
			figure.dataset.gdDepth = String(depth);
			figure.classList.toggle("is-active", depth === 0);
			figure.setAttribute("aria-pressed", depth === 0 ? "true" : "false");
			if (snap) {
				void figure.offsetWidth;
				window.requestAnimationFrame(() => {
					figure.classList.remove("is-instant");
				});
			}
		});
	}

	function renderRunway() {
		if (!runway) {
			return;
		}
		runway.replaceChildren();
		runway.classList.toggle("is-empty", people.length === 0);
		if (!people.length) {
			const empty = document.createElement("p");
			empty.className = "gd-doctors__empty";
			empty.textContent = "此組別尚未放入本次測試素材";
			runway.append(empty);
			return;
		}

		people.forEach((doctor, index) => {
			const figure = document.createElement("button");
			figure.type = "button";
			figure.className = "gd-doctors__person";
			figure.dataset.gdDoctorId = doctor.id;
			figure.dataset.gdIndex = String(index);
			figure.setAttribute("aria-label", doctor.name);
			if (typeof doctor.footInset === "number") {
				figure.style.setProperty("--gd-foot", doctor.footInset + "%");
			}

			const shadow = document.createElement("span");
			shadow.className = "gd-doctors__shadow";
			shadow.setAttribute("aria-hidden", "true");

			const photo = document.createElement("img");
			photo.className = "gd-doctors__full";
			photo.src = doctor.fullBodyImage;
			photo.alt = doctor.name;
			photo.draggable = false;

			figure.append(shadow, photo);
			runway.append(figure);
		});
		layout(true);
	}

	function show(index) {
		if (!people.length) {
			return;
		}
		activeIndex = (index + people.length) % people.length;
		renderInfo(root, people[activeIndex]);
		layout(false);
	}

	function rebuild() {
		people = currentPeople();
		activeIndex = 0;
		if (people[0]) {
			renderInfo(root, people[0]);
		}
		renderRunway();
		paintFilters();
		noteActivity();
	}

	if (filters) {
		filters.addEventListener("click", (event) => {
			const button = event.target.closest("[data-gd-group]");
			if (!button || !filters.contains(button)) {
				return;
			}
			activeGroup = button.dataset.gdGroup;
			rebuild();
		});
	}

	root.addEventListener("click", (event) => {
		const button = event.target.closest("[data-gd-doctor-id]");
		if (!button || !root.contains(button)) {
			return;
		}
		if (suppressClick) {
			suppressClick = false;
			return;
		}
		show(Number(button.dataset.gdIndex));
		noteActivity(4800);
	});

	root.addEventListener("pointermove", () => {
		noteActivity();
	});

	if (runway) {
		runway.addEventListener("pointerdown", (event) => {
			if (event.button !== 0 || people.length < 2) {
				return;
			}
			pointer = { id: event.pointerId, x: event.clientX, acc: 0, dragged: false };
			try {
				runway.setPointerCapture(event.pointerId);
			} catch (error) {
				// 仍可依後續的 pointermove 拖曳。
			}
			runway.classList.add("is-dragging");
			noteActivity();
		});

		runway.addEventListener("pointermove", (event) => {
			if (!pointer || event.pointerId !== pointer.id) {
				return;
			}
			const delta = event.clientX - pointer.x;
			pointer.x = event.clientX;
			pointer.acc += delta;
			if (Math.abs(pointer.acc) > 8) {
				pointer.dragged = true;
			}
			const threshold = Math.max(64, runway.clientWidth * 0.08);
			while (pointer.acc <= -threshold) {
				pointer.acc += threshold;
				show(activeIndex + 1);
			}
			while (pointer.acc >= threshold) {
				pointer.acc -= threshold;
				show(activeIndex - 1);
			}
		});

		function endDrag(event) {
			if (!pointer || event.pointerId !== pointer.id) {
				return;
			}
			suppressClick = pointer.dragged;
			pointer = null;
			runway.classList.remove("is-dragging");
			noteActivity();
		}

		runway.addEventListener("pointerup", endDrag);
		runway.addEventListener("pointercancel", endDrag);

		runway.addEventListener("keydown", (event) => {
			if (event.key === "ArrowRight" || event.key === "ArrowDown") {
				event.preventDefault();
				show(activeIndex + 1);
				noteActivity();
			} else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
				event.preventDefault();
				show(activeIndex - 1);
				noteActivity();
			}
		});

		runway.addEventListener("wheel", (event) => {
			if (people.length < 2 || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
				return;
			}
			event.preventDefault();
			show(activeIndex + (event.deltaX > 0 ? 1 : -1));
			noteActivity();
		}, { passive: false });
	}

	const view = new IntersectionObserver((entries) => {
		inView = entries.some((entry) => entry.isIntersecting);
		if (inView) {
			noteActivity();
		} else {
			window.clearTimeout(idleTimer);
			stopAuto();
		}
	}, { threshold: 0.4 });
	view.observe(root);

	window.addEventListener("resize", () => {
		layout(true);
	});

	rebuild();
}
