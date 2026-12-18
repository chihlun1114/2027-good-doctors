const DESK = "(min-width:1024px) and (hover:hover) and (prefers-reduced-motion:no-preference)";

function headerHeight() {
	const header = document.getElementById("ch-header");
	return header ? header.offsetHeight : 0;
}

function mountJudges(root) {
	const button = root.querySelector("[data-gd-judges-btn]");
	const box = root.querySelector("[data-gd-judges]");
	const mark = button && button.querySelector("[data-gd-judges-mark]");
	if (!button || !box) {
		return;
	}
	button.addEventListener("click", () => {
		const open = box.getAttribute("data-open") !== "true";
		box.setAttribute("data-open", open ? "true" : "false");
		button.setAttribute("aria-expanded", open ? "true" : "false");
		if (mark) {
			mark.textContent = open ? "−" : "+";
		}
	});
}

function mountNumbers(root, reduce) {
	const act = root.querySelector("[data-gd-act='2']");
	const nums = [...root.querySelectorAll("[data-gd-count]")];
	if (!act || !nums.length || reduce || !("IntersectionObserver" in window)) {
		return;
	}
	let played = false;
	let frames = [];
	function run() {
		played = true;
		frames.forEach((id) => cancelAnimationFrame(id));
		frames = [];
		nums.forEach((el, index) => {
			const to = Number(el.dataset.gdCount);
			const delay = index * 140;
			const duration = 1300;
			let start = null;
			el.textContent = "0";
			function step(now) {
				if (start === null) {
					start = now;
				}
				const progress = Math.min(Math.max((now - start - delay) / duration, 0), 1);
				const eased = 1 - Math.pow(1 - progress, 3);
				el.textContent = String(Math.round(to * eased));
				if (progress < 1) {
					frames[index] = requestAnimationFrame(step);
				}
			}
			requestAnimationFrame(step);
		});
	}
	function reset() {
		played = false;
		frames.forEach((id) => cancelAnimationFrame(id));
		frames = [];
		nums.forEach((el) => {
			el.textContent = "0";
		});
	}
	new IntersectionObserver((entries) => {
		entries.forEach((entry) => {
			if (entry.intersectionRatio >= 0.55 && !played) {
				run();
			} else if (entry.intersectionRatio === 0 && played) {
				reset();
			}
		});
	}, { threshold: [0, 0.55, 1] }).observe(act);
}

function mountChain(root, reduce) {
	const act = root.querySelector("[data-gd-act='3']");
	const chain = root.querySelector("[data-gd-chain]");
	if (!act || !chain || reduce || !("IntersectionObserver" in window)) {
		return;
	}
	chain.classList.add("is-pre");
	new IntersectionObserver((entries) => {
		entries.forEach((entry) => {
			if (entry.intersectionRatio >= 0.55) {
				chain.classList.remove("is-pre");
			} else if (entry.intersectionRatio === 0) {
				chain.classList.add("is-pre");
			}
		});
	}, { threshold: [0, 0.55, 1] }).observe(act);
}

export function mountClouds(root, reduce) {
	const blobs = [...root.querySelectorAll("[data-gd-blob]")];
	if (!blobs.length) {
		return;
	}
	const config = [
		[0.34, 0.24, 0.00045, 0, 0.9],
		[0.3, 0.3, 0.00062, 1.7, -0.7],
		[0.36, 0.22, 0.00052, 3.1, 0.6],
		[0.28, 0.32, 0.00071, 4.4, -0.9],
		[0.32, 0.28, 0.00038, 5.6, 0.8]
	];
	const calm = reduce ? 0.35 : 1;
	let running = false;
	let inView = true;
	function frame(now) {
		if (!inView) {
			running = false;
			return;
		}
		const width = window.innerWidth;
		const height = window.innerHeight;
		const scrollY = window.scrollY || 0;
		blobs.forEach((blob, index) => {
			const item = config[index];
			const time = now * item[2] * calm;
			const x = Math.sin(time + item[3]) * item[0] * width + Math.sin(scrollY / 700 * item[4] + item[3]) * width * 0.1;
			const y = Math.cos(time * 1.3 + item[3]) * item[1] * height + Math.cos(scrollY / 900 * item[4]) * height * 0.1;
			const scale = 1 + 0.14 * Math.sin(time * 1.7 + item[3]);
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
		}, { rootMargin: "200px" }).observe(root);
	}
	start();
}

function mountStackFade(root, panels) {
	let ticking = false;
	function fade() {
		ticking = false;
		for (let index = 0; index < panels.length - 1; index += 1) {
			const top = panels[index + 1].getBoundingClientRect().top;
			const progress = Math.min(Math.max(1 - top / window.innerHeight, 0), 1);
			const inner = panels[index].querySelector(".gd-belief__in");
			if (!inner) {
				continue;
			}
			inner.style.opacity = String(Math.max(1 - progress * 1.15, 0));
			inner.style.transform = "scale(" + (1 - 0.04 * progress) + ") translateY(" + (-18 * progress) + "px)";
		}
	}
	function onScroll() {
		if (!ticking) {
			ticking = true;
			requestAnimationFrame(fade);
		}
	}
	window.addEventListener("scroll", onScroll, { passive: true });
	window.addEventListener("resize", onScroll);
	fade();
	return () => {
		window.removeEventListener("scroll", onScroll);
		window.removeEventListener("resize", onScroll);
		panels.forEach((panel) => {
			const inner = panel.querySelector(".gd-belief__in");
			if (inner) {
				inner.style.opacity = "";
				inner.style.transform = "";
			}
		});
	};
}

async function mountPin(root, panels, reduce) {
	let revert = function () {};
	try {
		const gsapModule = await import("https://cdn.jsdelivr.net/npm/gsap@3.12.5/+esm");
		const triggerModule = await import("https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger/+esm");
		const gsap = gsapModule.default || gsapModule.gsap;
		const ScrollTrigger = triggerModule.ScrollTrigger || triggerModule.default;
		gsap.registerPlugin(ScrollTrigger);
		const media = gsap.matchMedia();
		media.add({
			desk: DESK,
			other: "(max-width:1023px), (hover:none), (prefers-reduced-motion:reduce)"
		}, (context) => {
			if (context.conditions.desk) {
				root.classList.add("is-pin");
				const dots = [...root.querySelectorAll(".gd-belief__dots i")];
				const track = root.querySelector(".gd-belief__track");
				const distance = () => track.scrollWidth - window.innerWidth;
				gsap.to(track, {
					x: () => -distance(),
					ease: "none",
					scrollTrigger: {
						trigger: root,
						pin: true,
						start: () => "top " + headerHeight() + "px",
						scrub: 0.6,
						anticipatePin: 1,
						invalidateOnRefresh: true,
						end: () => "+=" + distance(),
						snap: { snapTo: 1 / 2, duration: { min: 0.25, max: 0.7 }, delay: 0.04, ease: "power1.inOut" },
						onUpdate: (self) => {
							const current = Math.round(self.progress * 2);
							dots.forEach((dot, index) => dot.classList.toggle("is-on", index === current));
						}
					}
				});
				return () => root.classList.remove("is-pin");
			}
			if (reduce) {
				return undefined;
			}
			return mountStackFade(root, panels);
		});
		revert = () => media.revert();
	} catch (error) {
		if (!reduce) {
			revert = mountStackFade(root, panels);
		}
	}
	return revert;
}

export function mountBelief(root) {
	if (!root) {
		return;
	}
	const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const applyHeader = () => root.style.setProperty("--gd-header", headerHeight() + "px");
	applyHeader();
	window.addEventListener("resize", applyHeader);
	mountJudges(root);
	mountNumbers(root, reduce);
	mountChain(root, reduce);
	mountClouds(root, reduce);
	mountPin(root, [...root.querySelectorAll(".gd-belief__panel")], reduce);
}
