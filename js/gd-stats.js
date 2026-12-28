export function mountStats(section) {
	if (!section) {
		return;
	}
	const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const strips = [];

	section.querySelectorAll(".gd-stats__item").forEach((item, index) => {
		item.style.setProperty("--delay", index * 0.12 + "s");
		const num = item.querySelector(".gd-stats__num");
		if (!num) {
			return;
		}
		const value = num.dataset.gdStat || num.textContent.trim();
		const loops = value.length === 1 ? 2 : 1;
		num.textContent = "";
		num.setAttribute("aria-hidden", "true");
		const sr = document.createElement("span");
		sr.className = "gd-stats__sr";
		sr.textContent = value;
		num.before(sr);

		[...value].forEach((digitChar) => {
			const end = loops * 10 + Number(digitChar);
			const digit = document.createElement("span");
			const strip = document.createElement("span");
			digit.className = "gd-stats__digit";
			strip.className = "gd-stats__strip";
			for (let n = 0; n <= end; n += 1) {
				const cell = document.createElement("span");
				cell.textContent = String(n % 10);
				strip.append(cell);
			}
			digit.append(strip);
			num.append(digit);
			strips.push({ strip, end });
		});
	});

	section.classList.add("is-ready");

	const play = () => {
		section.classList.add("is-play");
		strips.forEach(({ strip, end }) => {
			strip.style.transform = "translateY(" + (-end * 1.1) + "em)";
		});
	};

	if (reduce || !("IntersectionObserver" in window)) {
		play();
		return;
	}

	const io = new IntersectionObserver(([entry]) => {
		if (entry.intersectionRatio >= 0.4) {
			play();
			io.disconnect();
		}
	}, { threshold: 0.4 });
	io.observe(section);
}
