/* 歷屆年度好醫生輪播。圖卡、連結、箭頭、圓點維持原功能；切換為新卡升起疊上。 */
(function () {
	/* 之後微調動畫，只改這裡。 */
	var MOTION = {
		TRANSITION_MS: 520,
		EASING: "cubic-bezier(0.33, 0.1, 0.2, 1)",
		SIDE_SCALE: 0.85,
		POP_OVERSHOOT: 1.04,
		LIFT_Y_PX: 6,
		SETTLE_MS: 120,
		HOLD_MS: 80,
		SIDE_FADE_OUT_MS: 200,
		SIDE_FADE_IN_MS: 250,
		SIDE_FADE_IN_DELAY_MS: 150,
		TITLE_OUT_MS: 150,
		TITLE_IN_MS: 200,
		TITLE_IN_DELAY_MS: 200,
		REDUCED_MS: 200,
		SHIFT_DESKTOP: 0.69,
		SHIFT_MOBILE: 0.5,
		PARK_DESKTOP: 2.6,
		PARK_MOBILE: 3.2,
		LIFT_SHADOW: "0 12px 32px rgba(0, 0, 0, 0.25)",
		AUTOPLAY_MS: 0
	};

	var root = document.querySelector(".gd-archive__slider");
	if (!root) {
		return;
	}
	var links = Array.prototype.slice.call(root.querySelectorAll(".gd-archive__link"));
	var count = links.length;
	if (count < 2) {
		return;
	}

	var active = 0;
	var hiddenSlot = 2;
	var animating = false;
	var flight = null;
	var timers = [];
	var motionGen = 0;
	var autoplayTimer = 0;
	var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
	var narrow = window.matchMedia("(max-width: 767px)");

	function mod(value) {
		return (value % count + count) % count;
	}

	function shift() {
		var design = narrow.matches ? MOTION.SHIFT_MOBILE : MOTION.SHIFT_DESKTOP;
		var card = narrow.matches ? 0.58 : 0.5;
		var half = card * MOTION.SIDE_SCALE / 2;
		var maxShift = (0.5 - half) / card;
		return Math.min(design, maxShift);
	}

	function parkMagnitude() {
		return narrow.matches ? MOTION.PARK_MOBILE : MOTION.PARK_DESKTOP;
	}

	function visualSlot(slot) {
		if (Math.abs(slot) >= 2) {
			return (slot < 0 ? -1 : 1) * parkMagnitude();
		}
		return slot;
	}

	function settledPose(index, park) {
		var pose = new Array(count);
		var i;
		for (i = 0; i < count; i += 1) {
			var delta = mod(i - index);
			var slot = delta === 0 ? 0 : (delta === 1 ? 1 : (delta === count - 1 ? -1 : park));
			var onStage = Math.abs(slot) === 1 || slot === 0;
			pose[i] = {
				slot: slot,
				scale: slot === 0 ? 1 : MOTION.SIDE_SCALE,
				scaleX: 1,
				y: 0,
				opacity: onStage ? 1 : 0,
				caption: slot === 0 ? 1 : 0,
				z: slot === 0 ? 5 : (Math.abs(slot) === 1 ? 2 : 1)
			};
		}
		return pose;
	}

	function transformOf(item, raw) {
		var slot = raw ? item.slot : visualSlot(item.slot);
		var x = slot * shift() * 100;
		var sx = item.scale * item.scaleX;
		return "translate3d(calc(-50% + " + x + "%), " + item.y + "px, 0) scale(" + sx + ", " + item.scale + ")";
	}

	function paint(pose) {
		links.forEach(function (link, index) {
			var item = pose[index];
			link.style.zIndex = String(item.z);
			link.style.opacity = String(item.opacity);
			link.style.pointerEvents = item.opacity < 0.2 ? "none" : "";
			link.style.transformOrigin = "center center";
			link.style.transform = transformOf(item, false);
			link.querySelector(".gd-archive__caption").style.opacity = String(item.caption);
			link.querySelector(".gd-archive__frame").style.boxShadow = "none";
		});
	}

	function setCaptionMotion(dur, delay, onlyIndex) {
		links.forEach(function (link, index) {
			var caption = link.querySelector(".gd-archive__caption");
			var useDelay = index === onlyIndex ? delay : 0;
			caption.style.setProperty("--gd-cap-dur", dur + "ms");
			caption.style.setProperty("--gd-cap-delay", useDelay + "ms");
		});
	}

	function later(fn, ms) {
		var id = window.setTimeout(fn, ms);
		timers.push(id);
	}

	function clearMotionTimers() {
		timers.forEach(function (id) {
			window.clearTimeout(id);
		});
		timers = [];
	}

	function cancelCardAnimations() {
		links.forEach(function (link) {
			link.getAnimations().forEach(function (animation) {
				animation.cancel();
			});
			var frame = link.querySelector(".gd-archive__frame");
			frame.getAnimations().forEach(function (animation) {
				animation.cancel();
			});
		});
	}

	function snapFlight() {
		if (!flight) {
			return;
		}
		motionGen += 1;
		clearMotionTimers();
		active = flight.next;
		hiddenSlot = flight.hiddenSlot;
		paint(settledPose(active, hiddenSlot));
		cancelCardAnimations();
		markDot();
		flight = null;
		animating = false;
	}

	function markDot() {
		var items = root.querySelectorAll(".slick-dots li");
		Array.prototype.forEach.call(items, function (item, index) {
			item.classList.toggle("slick-active", index === active);
		});
	}

	function alignArrows() {
		var link = links[active];
		var frame = link.querySelector(".gd-archive__frame");
		var mid = link.offsetTop + frame.offsetTop + frame.offsetHeight / 2;
		root.style.setProperty("--gd-archive-arrow-mid", mid + "px");
	}

	function armAutoplay() {
		window.clearTimeout(autoplayTimer);
		if (!(MOTION.AUTOPLAY_MS > 0)) {
			return;
		}
		autoplayTimer = window.setTimeout(function tick() {
			if (animating) {
				autoplayTimer = window.setTimeout(tick, MOTION.TRANSITION_MS);
				return;
			}
			go(1, false);
		}, MOTION.AUTOPLAY_MS);
	}

	function bezier(t, x1, y1, x2, y2) {
		if (t <= 0) {
			return 0;
		}
		if (t >= 1) {
			return 1;
		}
		var u = t;
		var i;
		for (i = 0; i < 8; i += 1) {
			var x = sample(u, x1, x2) - t;
			var dx = sampleDeriv(u, x1, x2);
			if (Math.abs(x) < 1e-5 || Math.abs(dx) < 1e-6) {
				break;
			}
			u -= x / dx;
		}
		return sample(u, y1, y2);
	}

	function sample(u, a, b) {
		return 3 * (1 - u) * (1 - u) * u * a + 3 * (1 - u) * u * u * b + u * u * u;
	}

	function sampleDeriv(u, a, b) {
		return 3 * (1 - u) * (1 - u) * a + 6 * (1 - u) * u * (b - a) + 3 * u * u * (1 - b);
	}

	function easeAt(t) {
		var parts = MOTION.EASING.slice(13, -1).split(",");
		return bezier(t, Number(parts[0]), Number(parts[1]), Number(parts[2]), Number(parts[3]));
	}

	function progress(t) {
		var end = 1 - MOTION.HOLD_MS / MOTION.TRANSITION_MS;
		if (t >= end) {
			return 1;
		}
		return easeAt(t / end);
	}

	function lerp(a, b, t) {
		return a + (b - a) * t;
	}

	function popScale(t) {
		var end = 1 - MOTION.HOLD_MS / MOTION.TRANSITION_MS;
		var peak = end - MOTION.SETTLE_MS / MOTION.TRANSITION_MS;
		if (t >= end) {
			return 1;
		}
		if (t <= peak) {
			return lerp(MOTION.SIDE_SCALE, MOTION.POP_OVERSHOOT, easeAt(t / peak));
		}
		return lerp(MOTION.POP_OVERSHOOT, 1, (t - peak) / (end - peak));
	}

	function liftAt(t) {
		if (!(MOTION.LIFT_Y_PX > 0)) {
			return 0;
		}
		var end = 1 - MOTION.HOLD_MS / MOTION.TRANSITION_MS;
		var peak = end - MOTION.SETTLE_MS / MOTION.TRANSITION_MS;
		if (t >= end) {
			return 0;
		}
		if (t <= peak) {
			return -MOTION.LIFT_Y_PX * easeAt(t / peak);
		}
		return -MOTION.LIFT_Y_PX * (1 - (t - peak) / (end - peak));
	}

	function framesFor(build) {
		var frames = [];
		var steps = 24;
		var i;
		for (i = 0; i <= steps; i += 1) {
			var t = i / steps;
			frames.push({
				offset: t,
				transform: transformOf(build(t), true),
				opacity: 1
			});
		}
		return frames;
	}

	function runTransform(link, build) {
		return link.animate(framesFor(build), {
			duration: MOTION.TRANSITION_MS,
			easing: "linear",
			fill: "forwards"
		});
	}

	function finishStep(direction, stepsLeft, fromUser) {
		if (stepsLeft <= 0) {
			animating = false;
			alignArrows();
			if (!fromUser) {
				armAutoplay();
			}
			return;
		}
		play(direction, function () {
			finishStep(direction, stepsLeft - 1, fromUser);
		});
	}

	function play(direction, done) {
		var next = mod(active + direction);
		var park = direction > 0 ? -2 : 2;
		var gen = motionGen + 1;
		motionGen = gen;
		flight = { next: next, hiddenSlot: park };
		if (reduced.matches) {
			root.style.setProperty("--gd-dur", MOTION.REDUCED_MS + "ms");
			setCaptionMotion(MOTION.REDUCED_MS, 0, -1);
			paint(settledPose(next, park));
			active = next;
			hiddenSlot = park;
			markDot();
			later(function () {
				if (gen !== motionGen) {
					return;
				}
				flight = null;
				done();
			}, MOTION.REDUCED_MS);
			return;
		}

		var hero = mod(active + direction);
		var leaver = mod(active - direction);
		var heroStart = visualSlot(direction);

		links[hero].style.zIndex = "30";
		links[active].style.zIndex = "20";
		links[leaver].style.zIndex = "1";
		links[mod(active + direction * 2)].style.zIndex = "1";

		setCaptionMotion(MOTION.TITLE_OUT_MS, 0, -1);
		links.forEach(function (link) {
			link.querySelector(".gd-archive__caption").style.opacity = "0";
		});
		setCaptionMotion(MOTION.TITLE_IN_MS, MOTION.TITLE_IN_DELAY_MS, next);
		links[next].querySelector(".gd-archive__caption").style.opacity = "1";

		var enterLink = links[mod(active + direction * 2)];
		enterLink.style.transformOrigin = "center center";
		enterLink.style.transform = transformOf({
			slot: direction,
			scale: MOTION.SIDE_SCALE,
			scaleX: 1,
			y: 0
		}, false);
		enterLink.style.opacity = "0";
		enterLink.style.pointerEvents = "none";
		links[leaver].style.pointerEvents = "none";
		links[leaver].animate(
			[{ opacity: 1 }, { opacity: 0 }],
			{ duration: MOTION.SIDE_FADE_OUT_MS, easing: "linear", fill: "forwards" }
		);
		enterLink.animate(
			[{ opacity: 0 }, { opacity: 1 }],
			{ duration: MOTION.SIDE_FADE_IN_MS, delay: MOTION.SIDE_FADE_IN_DELAY_MS, easing: "linear", fill: "forwards" }
		);

		var heroAnim = runTransform(links[hero], function (t) {
			var e = progress(t);
			return {
				slot: lerp(heroStart, 0, e),
				scale: popScale(t),
				scaleX: 1,
				y: liftAt(t)
			};
		});
		runTransform(links[active], function (t) {
			var e = progress(t);
			return {
				slot: lerp(0, -direction, e),
				scale: lerp(1, MOTION.SIDE_SCALE, e),
				scaleX: 1,
				y: 0
			};
		});
		var frame = links[hero].querySelector(".gd-archive__frame");
		frame.animate([
			{ boxShadow: "0 0 0 rgba(0, 0, 0, 0)", offset: 0 },
			{ boxShadow: MOTION.LIFT_SHADOW, offset: 0.45 },
			{ boxShadow: "0 0 0 rgba(0, 0, 0, 0)", offset: 1 }
		], {
			duration: MOTION.TRANSITION_MS,
			easing: "linear",
			fill: "forwards"
		});

		heroAnim.onfinish = function () {
			if (gen !== motionGen) {
				return;
			}
			active = next;
			hiddenSlot = park;
			paint(settledPose(active, hiddenSlot));
			cancelCardAnimations();
			markDot();
			flight = null;
			done();
		};
	}

	function go(delta, fromUser) {
		if (fromUser) {
			armAutoplay();
		}
		if (animating) {
			snapFlight();
		}
		if (delta === 0) {
			return;
		}
		var direction = delta > 0 ? 1 : -1;
		animating = true;
		finishStep(direction, Math.abs(delta), fromUser);
	}

	function shortest(target) {
		var delta = target - active;
		if (delta > count / 2) {
			delta -= count;
		}
		if (delta < -count / 2) {
			delta += count;
		}
		return delta;
	}

	var prev = document.createElement("button");
	prev.type = "button";
	prev.className = "slick-prev slick-arrow";
	prev.setAttribute("aria-label", "上一張");
	prev.textContent = "Previous";
	prev.addEventListener("click", function () {
		go(-1, true);
	});

	var next = document.createElement("button");
	next.type = "button";
	next.className = "slick-next slick-arrow";
	next.setAttribute("aria-label", "下一張");
	next.textContent = "Next";
	next.addEventListener("click", function () {
		go(1, true);
	});

	var dots = document.createElement("ul");
	dots.className = "slick-dots";
	links.forEach(function (link, index) {
		var item = document.createElement("li");
		var button = document.createElement("button");
		button.type = "button";
		button.textContent = String(index + 1);
		button.setAttribute("aria-label", link.getAttribute("aria-label") || ("第 " + (index + 1) + " 張"));
		button.addEventListener("click", function () {
			if (animating) {
				snapFlight();
			}
			go(shortest(index), true);
		});
		item.appendChild(button);
		dots.appendChild(item);
	});
	root.appendChild(prev);
	root.appendChild(next);
	root.appendChild(dots);

	if (reduced.matches) {
		root.classList.add("is-reduced");
	}
	paint(settledPose(active, hiddenSlot));
	markDot();
	root.offsetWidth;
	root.classList.add("is-ready");
	alignArrows();
	armAutoplay();

	window.addEventListener("resize", function () {
		if (animating) {
			return;
		}
		root.classList.remove("is-ready");
		paint(settledPose(active, hiddenSlot));
		root.offsetWidth;
		root.classList.add("is-ready");
		alignArrows();
	});

	var swipe = null;
	root.addEventListener("pointerdown", function (event) {
		if (event.target.closest("button")) {
			return;
		}
		swipe = { x: event.clientX, y: event.clientY, id: event.pointerId };
	});
	root.addEventListener("pointerup", function (event) {
		if (!swipe || swipe.id !== event.pointerId) {
			return;
		}
		var dx = event.clientX - swipe.x;
		var dy = event.clientY - swipe.y;
		swipe = null;
		if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) {
			return;
		}
		root.dataset.gdSwipe = "1";
		go(dx < 0 ? 1 : -1, true);
	});
	root.addEventListener("click", function (event) {
		if (root.dataset.gdSwipe !== "1") {
			return;
		}
		root.dataset.gdSwipe = "";
		if (event.target.closest("a")) {
			event.preventDefault();
		}
	}, true);
})();
