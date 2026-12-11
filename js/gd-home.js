import { mountDoctors } from "./gd-doctors.js";
import { mountPodcast } from "./gd-podcast.js";

/**
 * 首頁骨架啟動。
 * 首頁其餘區塊不載入 GSAP。醫師伸展台的隊列前進寫在 gd-doctors.js，只用一條動畫時鐘。
 */
mountDoctors(document.querySelector("[data-gd-doctors]"));
mountPodcast(document.querySelector("[data-gd-podcast]"));
