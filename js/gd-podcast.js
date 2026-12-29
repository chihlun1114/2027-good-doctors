import { episodes } from "./gd-podcast-data.js";

function renderNow(root, episode) {
	const no = root.querySelector("[data-gd-field='episode-no']");
	const title = root.querySelector("[data-gd-field='episode-title']");
	if (no) {
		no.textContent = episode.no + "｜" + episode.date;
	}
	if (title) {
		title.textContent = episode.title;
	}
}

function renderList(root, activeId) {
	const list = root.querySelector("[data-gd-episode-list]");
	if (!list) {
		return;
	}
	list.replaceChildren();

	episodes.forEach((episode) => {
		const item = document.createElement("li");
		const button = document.createElement("button");
		button.type = "button";
		button.className = "gd-podcast__item" + (episode.id === activeId ? " is-active" : "");
		button.dataset.gdEpisodeId = episode.id;
		button.setAttribute("aria-current", episode.id === activeId ? "true" : "false");

		const row = document.createElement("span");
		row.className = "gd-podcast__row";

		const no = document.createElement("span");
		no.className = "gd-podcast__no";
		no.textContent = episode.no;

		const body = document.createElement("span");
		const title = document.createElement("span");
		title.className = "gd-podcast__title";
		title.textContent = episode.title;
		const date = document.createElement("span");
		date.className = "gd-podcast__date";
		date.textContent = episode.date;
		body.append(title, date);

		row.append(no, body);
		button.append(row);
		item.append(button);
		list.append(item);
	});
}

function fitPlayer(screen) {
	const frame = screen.querySelector("iframe");
	if (!frame) {
		return;
	}
	const width = screen.clientWidth;
	const height = screen.clientHeight;
	if (!width || !height) {
		return;
	}
	frame.style.width = width + "px";
	frame.style.height = height + "px";
	frame.setAttribute("width", String(width));
	frame.setAttribute("height", String(height));
}

function loadPlayer(screen, episode) {
	const frame = document.createElement("iframe");
	frame.src = "https://www.youtube.com/embed/" + episode.youtubeId + "?rel=0&playsinline=1";
	frame.title = episode.title;
	frame.allow = "accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share";
	frame.allowFullscreen = true;
	frame.referrerPolicy = "strict-origin-when-cross-origin";
	screen.replaceChildren(frame);
	fitPlayer(screen);
}

function showCover(screen, episode, onPlay) {
	const img = document.createElement("img");
	img.src = "https://i.ytimg.com/vi/" + episode.youtubeId + "/hqdefault.jpg";
	img.alt = "";
	img.loading = "lazy";
	img.referrerPolicy = "strict-origin-when-cross-origin";

	const button = document.createElement("button");
	button.type = "button";
	button.className = "gd-podcast__play";
	button.innerHTML = "<span>載入影片</span>";
	button.addEventListener("click", onPlay);

	screen.replaceChildren(img, button);
}

function showEmpty(screen) {
	const empty = document.createElement("div");
	empty.className = "gd-podcast__empty";
	empty.textContent = "本集尚未上架，敬請期待";
	screen.replaceChildren(empty);
}

export function mountPodcast(root) {
	if (!root) {
		return;
	}

	const screen = root.querySelector("[data-gd-podcast-screen]");
	const list = root.querySelector("[data-gd-episode-list]");
	if (!screen || !list) {
		return;
	}

	let activeId = episodes[0].id;
	let playerAllowed = false;

	function currentEpisode() {
		return episodes.find((episode) => episode.id === activeId) || episodes[0];
	}

	function paintScreen() {
		const episode = currentEpisode();
		if (!episode.youtubeId) {
			showEmpty(screen);
			return;
		}
		if (playerAllowed) {
			loadPlayer(screen, episode);
			return;
		}
		showCover(screen, episode, () => {
			playerAllowed = true;
			loadPlayer(screen, episode);
		});
	}

	function syncPlayerSize() {
		fitPlayer(screen);
	}

	function paint() {
		const episode = currentEpisode();
		renderNow(root, episode);
		renderList(root, episode.id);
		paintScreen();
	}

	root.addEventListener("click", (event) => {
		const button = event.target.closest("[data-gd-episode-id]");
		if (!button || !root.contains(button)) {
			return;
		}
		activeId = button.dataset.gdEpisodeId;
		paint();
		if (window.matchMedia("(max-width: 900px)").matches) {
			screen.scrollIntoView({ behavior: "smooth", block: "start" });
		}
	});

	paint();
	window.addEventListener("resize", syncPlayerSize);
	if ("ResizeObserver" in window) {
		new ResizeObserver(syncPlayerSize).observe(screen);
	}

	if ("IntersectionObserver" in window) {
		const observer = new IntersectionObserver((entries) => {
			if (!entries.some((entry) => entry.isIntersecting)) {
				return;
			}
			observer.disconnect();
			if (!playerAllowed) {
				playerAllowed = true;
				paintScreen();
			}
		}, { rootMargin: "300px" });
		observer.observe(screen);
	}
}
