import { mountDoctors } from "./gd-doctors.js";
import { mountPodcast } from "./gd-podcast.js";

/**
 * 首頁骨架啟動。
 * 本階段不載入 GSAP、ScrollTrigger，也不建立進場或計數動畫。
 */
mountDoctors(document.querySelector("[data-gd-doctors]"));
mountPodcast(document.querySelector("[data-gd-podcast]"));
