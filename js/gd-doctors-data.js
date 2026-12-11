/**
 * 2027 年度好醫生名單。
 * 暖心派先放 7 位照片。文案是七筆不同的測試內容，用來確認點選後左側資料會跟著換。
 * 這些文字不是真實醫師姓名或醫療經歷。
 * footInset 是全身照底部透明留白占圖片高度的百分比，用來把鞋底對齊。
 */
export const doctorGroups = [
	{ id: "puzzle", label: "解題王", tint: "transparent" },
	{ id: "warm", label: "暖心派", tint: "rgba(205, 125, 95, 0.14)" },
	{ id: "rural", label: "行動咖", tint: "rgba(120, 150, 120, 0.17)" },
	{ id: "team", label: "神隊友", tint: "rgba(110, 130, 168, 0.15)" }
];

const warmFootInset = {
	1: 2.333,
	2: 3.333,
	3: 2.083,
	4: 4.542,
	5: 3.167,
	6: 2.333,
	7: 2.333
};

const warmTests = [
	{
		name: "測試人物 01",
		title: "測試用頭銜 01｜非真實醫師資料",
		tagline: "測試主標 01",
		recommendation: "【測試內容】第 1 筆佔位文字，用來確認左側姓名、頭銜、主標與推薦理由會換成這一位。並非真實姓名或醫療經歷。",
		youtubeUrl: "",
		articleUrl: ""
	},
	{
		name: "測試人物 02",
		title: "測試用頭銜 02｜非真實醫師資料",
		tagline: "測試主標 02",
		recommendation: "【測試內容】第 2 筆佔位文字。這一筆另外帶測試用 YouTube 連結，用來確認連結區會出現。並非真實姓名或醫療經歷。",
		youtubeUrl: "https://example.com/gd-test-youtube",
		articleUrl: ""
	},
	{
		name: "測試人物 03",
		title: "測試用頭銜 03｜非真實醫師資料",
		tagline: "測試主標 03",
		recommendation: "【測試內容】第 3 筆佔位文字，沒有外部連結，點選後連結區應收起。並非真實姓名或醫療經歷。",
		youtubeUrl: "",
		articleUrl: ""
	},
	{
		name: "測試人物 04",
		title: "測試用頭銜 04｜非真實醫師資料",
		tagline: "測試主標 04",
		recommendation: "【測試內容】第 4 筆佔位文字。用來和前後筆的主標互相區分。並非真實姓名或醫療經歷。",
		youtubeUrl: "",
		articleUrl: ""
	},
	{
		name: "測試人物 05",
		title: "測試用頭銜 05｜非真實醫師資料",
		tagline: "測試主標 05",
		recommendation: "【測試內容】第 5 筆佔位文字。這一筆另外帶測試用文章連結，用來確認連結區會出現。並非真實姓名或醫療經歷。",
		youtubeUrl: "",
		articleUrl: "https://example.com/gd-test-article"
	},
	{
		name: "測試人物 06",
		title: "測試用頭銜 06｜非真實醫師資料",
		tagline: "測試主標 06",
		recommendation: "【測試內容】第 6 筆佔位文字，點選後應只看到這一筆，不可停留在上一筆。並非真實姓名或醫療經歷。",
		youtubeUrl: "",
		articleUrl: ""
	},
	{
		name: "測試人物 07",
		title: "測試用頭銜 07｜非真實醫師資料",
		tagline: "測試主標 07",
		recommendation: "【測試內容】第 7 筆佔位文字，用來確認隊列最後一位也能同步到左側。並非真實姓名或醫療經歷。",
		youtubeUrl: "",
		articleUrl: ""
	}
];

export const doctors = warmTests.map((copy, index) => {
	const order = index + 1;
	return {
		group: "warm",
		groupLabel: "暖心派",
		...copy,
		id: "warm-0" + order,
		order,
		footInset: warmFootInset[order],
		fullBodyImage: "images/doctors/warm/fullbody/warm-0" + order + "-full.webp",
		profileImage: "images/doctors/warm/profile/warm-0" + order + "-profile.webp"
	};
});
