/**
 * 跨界互動論壇 × 好醫圈交流晚宴。
 * 日期、照片與資訊卡都集中在本檔。更換素材只需改 FORUM_ROWS。
 *
 * 正文與資訊卡日期都從 FORUM_DATE 產生。
 */
export const FORUM_DATE = {
	year: 2027,
	month: 3,
	day: 6
};

const SPEED_PX = 20;
const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];

/**
 * 固定序列，不做隨機排序。每列 8 張：6 張照片 + 2 張資訊卡。
 * 循環排列下，連續照片不超過 3 張；上下列資訊卡節奏不同。
 * 照片使用 forum-photo-01.webp … forum-photo-12.webp。
 * forum-photo-13.webp、forum-photo-14.webp 先保留，避免一列超過 10 張後拉長照片間隔。
 * type: "photo" | "info"
 */
export const FORUM_ROWS = {
	left: [
		{ type: "info" },
		{ type: "photo", src: "images/forum/forum-photo-01.webp", label: "論壇活動照片 01" },
		{ type: "photo", src: "images/forum/forum-photo-02.webp", label: "論壇活動照片 02" },
		{ type: "photo", src: "images/forum/forum-photo-03.webp", label: "論壇活動照片 03" },
		{ type: "info" },
		{ type: "photo", src: "images/forum/forum-photo-04.webp", label: "論壇活動照片 04" },
		{ type: "photo", src: "images/forum/forum-photo-05.webp", label: "論壇活動照片 05" },
		{ type: "photo", src: "images/forum/forum-photo-06.webp", label: "論壇活動照片 06" }
	],
	right: [
		{ type: "photo", src: "images/forum/forum-photo-07.webp", label: "論壇活動照片 07" },
		{ type: "info" },
		{ type: "photo", src: "images/forum/forum-photo-08.webp", label: "論壇活動照片 08" },
		{ type: "photo", src: "images/forum/forum-photo-09.webp", label: "論壇活動照片 09" },
		{ type: "photo", src: "images/forum/forum-photo-10.webp", label: "論壇活動照片 10" },
		{ type: "info" },
		{ type: "photo", src: "images/forum/forum-photo-11.webp", label: "論壇活動照片 11" },
		{ type: "photo", src: "images/forum/forum-photo-12.webp", label: "論壇活動照片 12" }
	]
};

function pad(value) {
	return String(value).padStart(2, "0");
}

function forumWeekday() {
	return WEEKDAYS[new Date(FORUM_DATE.year, FORUM_DATE.month - 1, FORUM_DATE.day).getDay()];
}

export function forumBodyDate() {
	return FORUM_DATE.year + "年" + FORUM_DATE.month + "月" + FORUM_DATE.day + "日（" + forumWeekday() + "）";
}

export function forumCardDate() {
	return pad(FORUM_DATE.month) + " / " + pad(FORUM_DATE.day);
}

function applyDates(root) {
	const bodyDate = root.querySelector("[data-gd-forum-date]");
	if (bodyDate) {
		bodyDate.textContent = forumBodyDate();
	}
}

function renderPhoto(item, decorative) {
	const card = document.createElement("figure");
	card.className = "gd-event__card gd-event__card--photo";
	const img = document.createElement("img");
	img.alt = decorative ? "" : item.label;
	img.decoding = "async";
	img.loading = "lazy";
	img.width = 960;
	img.height = 600;
	const fallback = document.createElement("figcaption");
	fallback.className = "gd-event__ph";
	fallback.innerHTML = "<span>" + item.label + "</span><small>" + item.src + "</small>";
	if (decorative) {
		card.setAttribute("aria-hidden", "true");
	}
	img.addEventListener("load", () => {
		card.classList.remove("is-placeholder");
	});
	img.addEventListener("error", () => {
		img.remove();
		card.classList.add("is-placeholder");
	});
	img.src = item.src;
	if (img.complete && img.naturalWidth > 0) {
		card.classList.remove("is-placeholder");
	}
	card.append(img, fallback);
	return card;
}

const CARD_T = 5600;
const CARD_OUT = "cubic-bezier(.16,1,.3,1)";
const CARD_INTO = "cubic-bezier(.7,0,.84,0)";
const CARD_POP = "cubic-bezier(.3,1.35,.5,1)";
const CARD_B_HTML =
	'<div class="gd-card-art">' +
	'<div class="gd-card-p" data-n="y" style="left:21.932%;top:5.781%;width:38.005%;height:10.578%"><i style="background-size:263.125% 945.349%;background-position:35.377% 6.465%"></i></div>' +
	'<div class="gd-card-p" data-n="en" style="left:21.536%;top:16.359%;width:56.215%;height:7.626%"><i style="background-size:177.887% 1311.290%;background-position:49.186% 17.710%"></i></div>' +
	'<div class="gd-card-p" data-n="nd" style="left:21.536%;top:24.846%;width:8.630%;height:25.461%"><i style="background-size:1158.716% 392.754%;background-position:23.570% 33.333%"></i></div>' +
	'<div class="gd-card-p" data-n="hao" style="left:30.166%;top:24.846%;width:16.785%;height:25.461%"><i style="background-size:595.755% 392.754%;background-position:36.251% 33.333%"></i></div>' +
	'<div class="gd-card-p" data-n="yi" style="left:46.952%;top:24.846%;width:15.519%;height:25.461%"><i style="background-size:644.388% 392.754%;background-position:55.576% 33.333%"></i></div>' +
	'<div class="gd-card-p" data-n="sheng" style="left:62.470%;top:24.846%;width:16.073%;height:25.461%"><i style="background-size:622.167% 392.754%;background-position:74.434% 33.333%"></i></div>' +
	'<div class="gd-card-p" data-n="rule" style="left:20.744%;top:52.522%;width:57.799%;height:2.214%"><i style="background-size:173.014% 4516.667%;background-position:49.156% 53.711%"></i></div>' +
	'<div class="gd-card-p" data-n="jie" style="left:21.536%;top:57.196%;width:20.665%;height:36.531%"><i style="background-size:483.908% 273.737%;background-position:27.146% 90.116%"></i></div>' +
	'<div class="gd-card-p" data-n="bang" style="left:42.201%;top:57.196%;width:26.049%;height:36.531%"><i style="background-size:383.891% 273.737%;background-position:57.066% 90.116%"></i></div>' +
	'<div class="gd-card-p" data-n="ex" style="left:69.042%;top:57.196%;width:8.709%;height:36.531%"><i style="background-size:1148.182% 273.737%;background-position:75.629% 90.116%"></i></div>' +
	"</div>";
const CARD_A_HTML =
	'<div class="gd-card-art">' +
	'<div class="gd-card-p" data-n="l1" style="left:22.724%;top:8.856%;width:55.028%;height:15.129%"><i style="background-size:181.727% 660.976%;background-position:50.528% 10.435%"></i></div>' +
	'<div class="gd-card-p" data-n="l2" style="left:47.268%;top:25.707%;width:7.522%;height:10.824%"><i style="background-size:1329.474% 923.864%;background-position:51.113% 28.828%"></i></div>' +
	'<div class="gd-card-p" data-n="l3" style="left:19.161%;top:38.376%;width:61.758%;height:15.129%"><i style="background-size:161.923% 660.976%;background-position:50.104% 45.217%"></i></div>' +
	'<div class="gd-card-p" data-n="l4" style="left:33.017%;top:57.688%;width:34.046%;height:25.830%"><i style="background-size:293.721% 387.143%;background-position:50.060% 77.778%"></i></div>' +
	'<div class="gd-card-p" data-n="l5" style="left:31.433%;top:85.240%;width:37.213%;height:11.070%"><i style="background-size:268.723% 903.333%;background-position:50.063% 95.851%"></i></div>' +
	"</div>" +
	'<span class="gd-card-w gd-card-w1"></span>' +
	'<span class="gd-card-w gd-card-w2"></span>';

function cardY(value) {
	return "translateY(" + value + "%)";
}

function animCard(el, frames, reduce) {
	if (reduce || !el) {
		return;
	}
	el.getAnimations().forEach((animation) => animation.cancel());
	el.animate(
		frames.map(([time, transform, easing]) => ({
			offset: time / CARD_T,
			transform: transform,
			easing: easing || "linear"
		})),
		{ duration: CARD_T, iterations: Infinity }
	);
}

function bindCardAnims(track, reduce) {
	if (reduce) {
		return;
	}
	const line = { y: 0, en: 1, nd: 2, hao: 2, yi: 2, sheng: 2, jie: 4, bang: 4, ex: 4 };
	const nudge = { hao: 50, yi: 100, sheng: 150, bang: 80, ex: 220 };
	track.querySelectorAll(".gd-card-b .gd-card-p").forEach((piece) => {
		const name = piece.dataset.n;
		const el = piece.firstElementChild;
		if (name === "rule") {
			animCard(el, [[0, "scaleX(0)"], [750, "scaleX(0)", CARD_OUT], [1400, "scaleX(1)"], [5000, "scaleX(1)", CARD_INTO], [5400, "scaleX(0)"], [CARD_T, "scaleX(0)"]], reduce);
			return;
		}
		const row = line[name];
		const start = 150 + row * 180 + (nudge[name] || 0);
		animCard(el, [[0, cardY(105)], [start, cardY(105), CARD_OUT], [start + 750, cardY(0)], [4900 + row * 40, cardY(0), CARD_INTO], [5300 + row * 40, cardY(-105)], [CARD_T, cardY(-105)]], reduce);
	});
	const order = { l1: 900, l2: 1100, l3: 1300, l4: 1650, l5: 1950 };
	track.querySelectorAll(".gd-card-a").forEach((card) => {
		card.querySelectorAll(".gd-card-p").forEach((piece) => {
			const time = order[piece.dataset.n];
			animCard(piece.firstElementChild, [[0, cardY(0)], [450, cardY(0)], [451, cardY(110)], [time, cardY(110), CARD_POP], [time + 500, cardY(0)], [CARD_T, cardY(0)]], reduce);
		});
		const at = (y) => "translate(-50%," + y + "%)";
		const mid = "cubic-bezier(.6,0,.3,1)";
		animCard(card.querySelector(".gd-card-w1"), [[0, at(110), mid], [450, at(-50)], [850, at(-50)], [851, at(110)], [CARD_T, at(110)]], reduce);
		animCard(card.querySelector(".gd-card-w2"), [[0, at(110)], [350, at(110), mid], [800, at(-50), mid], [1150, at(-190)], [1151, at(110)], [CARD_T, at(110)]], reduce);
	});
}

function renderInfo(decorative, reduce, kind) {
	const card = document.createElement("article");
	card.className = "gd-event__card gd-event__card--info gd-card-txt gd-card-" + kind;
	card.setAttribute("role", "img");
	card.setAttribute("aria-label", kind === "b" ? "2027 THE GOOD DOCTORS 年度好醫生 接棒！" : "跨界互動論壇×好醫圈交流晚宴 3/6 Coming soon");
	if (decorative) {
		card.setAttribute("aria-hidden", "true");
	}
	card.innerHTML = kind === "b" ? CARD_B_HTML : CARD_A_HTML;
	return card;
}

function renderCard(item, decorative, reduce, kind) {
	return item.type === "info" ? renderInfo(decorative, reduce, kind) : renderPhoto(item, decorative);
}

function fillGroup(group, items, decorative, reduce, kind) {
	items.forEach((item) => {
		group.appendChild(renderCard(item, decorative, reduce, kind));
	});
}

function markClone(clone) {
	clone.setAttribute("aria-hidden", "true");
	clone.querySelectorAll(".gd-event__card").forEach((card) => {
		card.setAttribute("aria-hidden", "true");
	});
	clone.querySelectorAll("img").forEach((img) => {
		img.alt = "";
	});
	clone.querySelectorAll(".gd-event__card--info").forEach((card) => {
		card.setAttribute("aria-hidden", "true");
	});
}

function buildRow(row, items, reduce) {
	const track = row.querySelector(".gd-event__track");
	const direction = row.getAttribute("data-gd-forum-row");
	const kind = direction === "right" ? "a" : "b";
	track.replaceChildren();
	track.classList.remove("is-ready", "is-left", "is-right");
	track.style.removeProperty("--gd-shift");
	track.style.removeProperty("animation-duration");

	const group = document.createElement("div");
	group.className = "gd-event__group";
	fillGroup(group, items, false, reduce, kind);
	track.appendChild(group);

	if (reduce) {
		return;
	}

	const minWidth = Math.max(row.clientWidth, window.innerWidth) + 120;
	let guard = 0;
	while (group.scrollWidth < minWidth && guard < 8) {
		fillGroup(group, items, true, reduce, kind);
		guard += 1;
	}

	const clone = group.cloneNode(true);
	markClone(clone);
	track.appendChild(clone);
	bindCardAnims(track, reduce);

	const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
	const shift = group.getBoundingClientRect().width + gap;
	const duration = shift / SPEED_PX;
	track.style.setProperty("--gd-shift", shift.toFixed(2) + "px");
	track.style.animationDuration = duration.toFixed(2) + "s";
	track.style.animationDelay = startDelay(track, row, direction, shift, duration);
	track.classList.add(direction === "right" ? "is-right" : "is-left", "is-ready");
}

function startDelay(track, row, direction, shift, duration) {
	const view = row.getBoundingClientRect();
	const cards = [...track.querySelectorAll(".gd-event__card--info")];
	const steps = 60;
	for (let index = 0; index <= steps; index += 1) {
		const progress = index / steps;
		const translate = direction === "right" ? -shift * (1 - progress) : -shift * progress;
		track.style.transform = "translate3d(" + translate.toFixed(2) + "px,0,0)";
		const visible = cards.some((card) => {
			const box = card.getBoundingClientRect();
			const overlap = Math.min(box.right, view.right) - Math.max(box.left, view.left);
			return overlap >= Math.min(box.width * 0.45, view.width * 0.4);
		});
		if (visible) {
			track.style.transform = "";
			return (-progress * duration).toFixed(2) + "s";
		}
	}
	track.style.transform = "";
	return "0s";
}

function armInfoCards(root, reduce) {
	const cards = [...root.querySelectorAll("[data-gd-forum-info]")];
	if (reduce || !("IntersectionObserver" in window)) {
		cards.forEach((card) => card.classList.add("is-static"));
		return;
	}
	const observer = new IntersectionObserver((entries) => {
		entries.forEach((entry) => {
			const card = entry.target;
			if (entry.isIntersecting) {
				card.classList.remove("is-play");
				card.classList.add("is-armed");
				void card.offsetWidth;
				card.classList.add("is-play");
			} else {
				card.classList.remove("is-play", "is-armed");
			}
		});
	}, { threshold: 0.45 });
	cards.forEach((card) => observer.observe(card));
	return observer;
}

function mountForumClouds(root, reduce) {
	const blobs = [...root.querySelectorAll("[data-gd-blob]")];
	if (!blobs.length) {
		return;
	}
	const config = [
		[0.18, 0.12, 0.00028, 0, 0.9],
		[0.16, 0.14, 0.00034, 1.7, -0.7],
		[0.2, 0.11, 0.0003, 3.1, 0.6],
		[0.14, 0.16, 0.00038, 4.4, -0.9],
		[0.17, 0.13, 0.00024, 5.6, 0.8]
	];
	const calm = reduce ? 0.2 : 0.55;
	let running = false;
	let inView = true;
	function frame(now) {
		if (!inView) {
			running = false;
			return;
		}
		const width = window.innerWidth;
		const height = window.innerHeight;
		blobs.forEach((blob, index) => {
			const item = config[index];
			const time = now * item[2] * calm;
			const x = Math.sin(time + item[3]) * item[0] * width;
			const y = Math.cos(time * 1.3 + item[3]) * item[1] * height;
			const scale = 1 + 0.06 * Math.sin(time * 1.7 + item[3]);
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
		}, { rootMargin: "160px" }).observe(root);
	}
	start();
}

export function mountForum(root, reduce) {
	if (!root) {
		return;
	}
	applyDates(root);
	mountForumClouds(root, reduce);

	const wall = root.querySelector("[data-gd-forum-wall]");
	const rows = [...root.querySelectorAll("[data-gd-forum-row]")];
	let infoObserver = null;
	let resizeTimer = 0;
	let lastWidth = 0;

	function rebuild() {
		const width = Math.round(root.clientWidth);
		if (width === lastWidth && lastWidth !== 0) {
			return;
		}
		lastWidth = width;
		if (infoObserver) {
			infoObserver.disconnect();
			infoObserver = null;
		}
		rows.forEach((row) => {
			const key = row.getAttribute("data-gd-forum-row");
			buildRow(row, FORUM_ROWS[key] || [], reduce);
		});
		infoObserver = armInfoCards(root, reduce);
	}

	rebuild();

	if (!reduce && wall) {
		const pause = () => root.classList.add("is-paused");
		const resume = () => {
			if (!wall.matches(":hover") && !wall.contains(document.activeElement)) {
				root.classList.remove("is-paused");
			}
		};
		wall.addEventListener("mouseenter", pause);
		wall.addEventListener("mouseleave", resume);
		wall.addEventListener("focusin", pause);
		wall.addEventListener("focusout", resume);
	}

	if ("ResizeObserver" in window) {
		const observer = new ResizeObserver(() => {
			window.clearTimeout(resizeTimer);
			resizeTimer = window.setTimeout(rebuild, 120);
		});
		observer.observe(root);
	} else {
		window.addEventListener("resize", () => {
			window.clearTimeout(resizeTimer);
			resizeTimer = window.setTimeout(rebuild, 120);
		});
	}
}
