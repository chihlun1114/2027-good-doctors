import { mountHero } from "./gd-hero.js";

/**
 * 首頁骨架啟動。
 * Hero 先啟動，其餘區塊再載入，避免主視覺被後面的模組拖住。
 * 評選三幕的橫向鎖定使用 GSAP ScrollTrigger。醫師伸展台的隊列前進寫在 gd-doctors.js。
 */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

mountHero(document.querySelector(".gd-hero"));

Promise.all([
	import("./gd-belief.js"),
	import("./gd-stats.js"),
	import("./gd-doctors.js"),
	import("./gd-podcast.js"),
	import("./gd-event.js")
]).then(([belief, stats, doctors, podcast, forum]) => {
	belief.mountBelief(document.querySelector("[data-gd-belief]"));
	stats.mountStats(document.querySelector(".gd-stats"));
	belief.mountClouds(document.querySelector(".gd-archive"), reduceMotion);
	doctors.mountDoctors(document.querySelector("[data-gd-doctors]"));
	belief.mountGlass(document.querySelector("[data-gd-doctors]"));
	podcast.mountPodcast(document.querySelector("[data-gd-podcast]"));
	forum.mountForum(document.querySelector("[data-gd-forum]"), reduceMotion);
});
