import { episodes, podcastShow } from "./gd-podcast-data.js";

function renderNow(root, episode) {
	const no = root.querySelector("[data-gd-field='episode-no']");
	const title = root.querySelector("[data-gd-field='episode-title']");
	const date = root.querySelector("[data-gd-field='episode-date']");
	if (no) {
		no.textContent = episode.no + "｜" + episode.date;
	}
	if (title) {
		title.textContent = episode.title;
	}
	if (date) {
		date.textContent = "主持人 " + podcastShow.host + "｜" + podcastShow.duration;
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

export function mountPodcast(root) {
	if (!root) {
		return;
	}

	let activeId = episodes[0].id;

	function paint() {
		const current = episodes.find((episode) => episode.id === activeId) || episodes[0];
		renderNow(root, current);
		renderList(root, current.id);
	}

	root.addEventListener("click", (event) => {
		const button = event.target.closest("[data-gd-episode-id]");
		if (!button || !root.contains(button)) {
			return;
		}
		activeId = button.dataset.gdEpisodeId;
		paint();
	});

	paint();
}
