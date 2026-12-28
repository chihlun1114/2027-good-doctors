import { mountHero } from "./gd-hero.js";
import { mountBelief, mountClouds, mountGlass } from "./gd-belief.js";
import { mountStats } from "./gd-stats.js";
import { mountDoctors } from "./gd-doctors.js";
import { mountPodcast } from "./gd-podcast.js";
import { mountForum } from "./gd-event.js";

/**
 * 首頁骨架啟動。
 * 評選三幕的橫向鎖定使用 GSAP ScrollTrigger。醫師伸展台的隊列前進寫在 gd-doctors.js。
 */
mountHero(document.querySelector(".gd-hero"));
mountBelief(document.querySelector("[data-gd-belief]"));
mountStats(document.querySelector(".gd-stats"));
mountClouds(document.querySelector(".gd-archive"), window.matchMedia("(prefers-reduced-motion: reduce)").matches);
mountDoctors(document.querySelector("[data-gd-doctors]"));
mountGlass(document.querySelector("[data-gd-doctors]"));
mountPodcast(document.querySelector("[data-gd-podcast]"));
mountForum(document.querySelector("[data-gd-forum]"), window.matchMedia("(prefers-reduced-motion: reduce)").matches);
