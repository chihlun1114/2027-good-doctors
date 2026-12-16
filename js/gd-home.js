import { mountBelief } from "./gd-belief.js";
import { mountDoctors } from "./gd-doctors.js";
import { mountPodcast } from "./gd-podcast.js";

/**
 * 首頁骨架啟動。
 * 評選三幕的橫向鎖定使用 GSAP ScrollTrigger。醫師伸展台的隊列前進寫在 gd-doctors.js。
 */
mountBelief(document.querySelector("[data-gd-belief]"));
mountDoctors(document.querySelector("[data-gd-doctors]"));
mountPodcast(document.querySelector("[data-gd-podcast]"));
