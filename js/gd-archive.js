/* 歷屆好醫師輪播。沿用頁面既有的 jQuery，設定與 series-slider 相同。 */
(function ($) {
	var slider = document.querySelector(".gd-archive__slider");
	if (!slider || !$.fn.slick) {
		return;
	}
	$(slider).slick({
		centerMode: true,
		centerPadding: "50px",
		slidesToShow: 3,
		infinite: true,
		dots: true,
		arrows: true,
		speed: 300,
		responsive: [
			{
				breakpoint: 768,
				settings: {
					centerMode: true,
					centerPadding: "0px",
					slidesToShow: 3
				}
			}
		]
	});
})(jQuery);
