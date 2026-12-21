/**
 * 跨界互動論壇 × 好醫圈交流晚宴。
 * 日期、照片與資訊卡都集中在本檔。更換素材只需改 FORUM_ROWS。
 *
 * TODO: 正式日期待確認，不得當成已核定資訊。
 * 正文原稿寫 2027年3月6日（六），示意圖資訊卡為 3/7。
 * 第一版展示暫用 3/7，正文與資訊卡都從 FORUM_DATE 產生。
 */
export const FORUM_DATE = {
	year: 2027,
	month: 3,
	day: 7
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
	return FORUM_DATE.year + "年" + FORUM_DATE.month + "月" + FORUM_DATE.day + "日（" + forumWeekday() + "，暫定）";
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

function renderInfo(decorative, reduce) {
	const card = document.createElement("article");
	card.className = "gd-event__card gd-event__card--info";
	if (decorative) {
		card.setAttribute("aria-hidden", "true");
		card.classList.add("is-static");
	} else if (reduce) {
		card.classList.add("is-static");
	} else {
		card.setAttribute("data-gd-forum-info", "");
		card.classList.add("is-armed");
	}
	card.innerHTML =
		'<span class="gd-event__glow" aria-hidden="true"></span>' +
		'<p class="gd-event__brand"><span>' + FORUM_DATE.year + "</span><span>THE GOOD DOCTORS</span><span>年度好醫生</span></p>" +
		'<p class="gd-event__call">接棒！</p>' +
		'<span class="gd-event__rule" aria-hidden="true"></span>' +
		'<p class="gd-event__when"><span>活動日期</span><strong data-gd-forum-card-date>' + forumCardDate() + "</strong><em>（暫定）</em></p>" +
		'<p class="gd-event__soon">Coming soon</p>';
	return card;
}

function renderCard(item, decorative, reduce) {
	return item.type === "info" ? renderInfo(decorative, reduce) : renderPhoto(item, decorative);
}

function fillGroup(group, items, decorative, reduce) {
	items.forEach((item) => {
		group.appendChild(renderCard(item, decorative, reduce));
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
		card.removeAttribute("data-gd-forum-info");
		card.setAttribute("aria-hidden", "true");
		card.classList.remove("is-armed", "is-play");
		card.classList.add("is-static");
	});
}

function buildRow(row, items, reduce) {
	const track = row.querySelector(".gd-event__track");
	const direction = row.getAttribute("data-gd-forum-row");
	track.replaceChildren();
	track.classList.remove("is-ready", "is-left", "is-right");
	track.style.removeProperty("--gd-shift");
	track.style.removeProperty("animation-duration");

	const group = document.createElement("div");
	group.className = "gd-event__group";
	fillGroup(group, items, false, reduce);
	track.appendChild(group);

	if (reduce) {
		return;
	}

	const minWidth = Math.max(row.clientWidth, window.innerWidth) + 120;
	let guard = 0;
	while (group.scrollWidth < minWidth && guard < 8) {
		fillGroup(group, items, true, reduce);
		guard += 1;
	}

	const clone = group.cloneNode(true);
	markClone(clone);
	track.appendChild(clone);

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
