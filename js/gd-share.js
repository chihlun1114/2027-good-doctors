/* Facebook SDK 與 Header 分享按鈕。 */
window.fbAsyncInit = function () {
	FB.init({
		appId: "788399774562640",
		cookie: true,
		xfbml: false,
		version: "v24.0"
	});
	console.log("Facebook SDK ready");
};

(function (d, s, id) {
	var js,
		fjs = d.getElementsByTagName(s)[0];

	if (d.getElementById(id)) {
		return;
	}

	js = d.createElement(s);
	js.id = id;
	js.src = "https://connect.facebook.net/zh_TW/sdk.js";
	fjs.parentNode.insertBefore(js, fjs);
}(document, "script", "facebook-jssdk"));

document.getElementById("facebookShare").onclick = function () {
	FB.ui({
		display: "popup",
		method: "share",
		href: "https://web.commonhealth.com.tw/thegooddoctors2027/index.html"
	}, function (response) {});
};
