export function mountStats(section) {
	if (!section) {
		return;
	}
	const items = [...section.querySelectorAll(".gd-stats__item")];
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
	let played = false;
	let timers = [];
	let frameIds = [];

	function clearAnimations() {
		timers.forEach(clearTimeout);
		timers = [];
		frameIds.forEach(cancelAnimationFrame);
		frameIds = [];
	}

	function showFinal() {
		section.classList.remove("is-motion");
		items.forEach((item) => {
			const num = item.querySelector(".gd-stats__num");
			num.textContent = num.dataset.gdStat;
		});
	}

	function updateValue(node, progress, target) {
		const eased = 1 - Math.pow(1 - progress, 3);
		node.textContent = String(Math.round(target * eased));
	}

	function animateNumber(node, target, duration) {
		let start = null;
		function tick(time) {
			if (start === null) {
				start = time;
			}
			const progress = Math.min((time - start) / duration, 1);
			updateValue(node, progress, target);
			if (progress < 1) {
				frameIds.push(requestAnimationFrame(tick));
			} else {
				node.textContent = String(target);
			}
		}
		frameIds.push(requestAnimationFrame(tick));
	}

	function reveal() {
		clearAnimations();
		played = true;
		if (reducedMotion.matches) {
			showFinal();
			return;
		}
		section.classList.add("is-motion");
		items.forEach((item) => {
			item.classList.remove("is-revealed");
			item.querySelector(".gd-stats__num").textContent = "0";
		});
		void section.offsetHeight;
		items.forEach((item, index) => {
			timers.push(setTimeout(() => {
				item.classList.add("is-revealed");
				const num = item.querySelector(".gd-stats__num");
				animateNumber(num, Number(num.dataset.gdStat), 1100);
			}, 180 + index * 280));
		});
	}

	if (reducedMotion.matches || !("IntersectionObserver" in window)) {
		showFinal();
		return;
	}

	section.classList.add("is-motion");
	items.forEach((item) => {
		item.querySelector(".gd-stats__num").textContent = "0";
	});

	const observer = new IntersectionObserver((entries) => {
		if (entries.some((entry) => entry.isIntersecting) && !played) {
			reveal();
			observer.disconnect();
		}
	}, { threshold: 0, rootMargin: "0px 0px -20% 0px" });
	observer.observe(section);
}
