/* 康健 Header：漢堡選單開關，以及頁內錨點平滑捲動。依賴 jQuery。 */
(function ($) {
	if (!$) {
		return;
	}

	// 點擊選單開關按鈕
	$("#ch-button-toggle").click(function (e) {
		e.preventDefault();
		$(this).toggleClass("active");
		$("#ch-nav-wrap").toggleClass("opening");
	});

	// 點擊導覽區塊收合選單
	$("#ch-nav-wrap").click(function () {
		$(this).toggleClass("opening");
		$("#ch-button-toggle").toggleClass("active");
	});

	// 點擊導覽內部連結，平滑滾動
	$("#ch-nav-wrap a[href^=\"#\"]").on("click", function (e) {
		const target = $(this.getAttribute("href"));
		if (target.length) {
			e.preventDefault();
			const headerHeight = $("#ch-header").outerHeight() || 0;
			$("html, body").stop().animate({
				scrollTop: target.offset().top - headerHeight - 16
			}, 1000);
		}
	});
}(window.jQuery));
