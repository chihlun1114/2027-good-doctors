import { doctorGroups, doctors } from "./gd-doctors-data.js";

function text(root, field, value) {
	const node = root.querySelector(`[data-gd-field="${field}"]`);
	if (node) {
		node.textContent = value || "";
	}
}

function renderLinks(root, doctor) {
	const box = root.querySelector("[data-gd-field='links']");
	if (!box) {
		return;
	}
	box.replaceChildren();

	const items = [
		{ label: "YouTube Podcast", url: doctor.youtube },
		{ label: "長篇報導", url: doctor.article }
	];

	items.forEach((item) => {
		const line = document.createElement("p");
		if (item.url) {
			const link = document.createElement("a");
			link.href = item.url;
			link.target = "_blank";
			link.rel = "noopener";
			link.textContent = item.label;
			line.append(item.label + "：", link);
		} else {
			line.textContent = item.label + "：尚未提供";
		}
		box.append(line);
	});
}

function renderInfo(root, doctor) {
	const group = doctorGroups.find((item) => item.id === doctor.group);
	text(root, "group", group ? group.label : "");
	text(root, "affiliation", doctor.affiliation);
	text(root, "name", doctor.name);
	text(root, "quote", doctor.quote);
	text(root, "society", doctor.society);
	text(root, "reason", doctor.reason);
	text(root, "photo", doctor.name + " 照片佔位");
	renderLinks(root, doctor);
}

function renderRunway(root, list, activeId) {
	const runway = root.querySelector("[data-gd-doctor-runway]");
	if (!runway) {
		return;
	}
	runway.replaceChildren();

	list.forEach((doctor) => {
		const button = document.createElement("button");
		button.type = "button";
		button.className = "gd-doctors__person" + (doctor.id === activeId ? " is-active" : "");
		button.dataset.gdDoctorId = doctor.id;

		const figure = document.createElement("span");
		figure.className = "gd-doctors__silhouette gd-ph";
		figure.textContent = "人物佔位";

		const name = document.createElement("span");
		name.className = "gd-doctors__person-name";
		name.textContent = doctor.name;

		button.append(figure, name);
		runway.append(button);
	});
}

export function mountDoctors(root) {
	if (!root) {
		return;
	}

	const filters = root.querySelector("[data-gd-doctor-filters]");
	let activeGroup = doctorGroups[0].id;
	let activeId = doctors.find((doctor) => doctor.group === activeGroup)?.id || "";

	function paint() {
		const list = doctors.filter((doctor) => doctor.group === activeGroup);
		if (!list.some((doctor) => doctor.id === activeId)) {
			activeId = list[0] ? list[0].id : "";
		}
		const current = doctors.find((doctor) => doctor.id === activeId) || list[0];
		if (current) {
			renderInfo(root, current);
		}
		renderRunway(root, list, activeId);

		filters.querySelectorAll("[data-gd-group]").forEach((button) => {
			const on = button.dataset.gdGroup === activeGroup;
			button.classList.toggle("is-active", on);
			button.setAttribute("aria-pressed", on ? "true" : "false");
		});
	}

	filters.addEventListener("click", (event) => {
		const button = event.target.closest("[data-gd-group]");
		if (!button || !filters.contains(button)) {
			return;
		}
		activeGroup = button.dataset.gdGroup;
		activeId = "";
		paint();
	});

	root.addEventListener("click", (event) => {
		const button = event.target.closest("[data-gd-doctor-id]");
		if (!button || !root.contains(button)) {
			return;
		}
		activeId = button.dataset.gdDoctorId;
		paint();
	});

	paint();
}
