/**
 * 2027 年度好醫生名單。
 * 暖心派先放 7 位。文案暫用同一份，之後再逐筆替換。
 * footInset 是全身照底部透明留白占圖片高度的百分比，用來把鞋底對齊。
 */
export const doctorGroups = [
	{ id: "puzzle", label: "解題王" },
	{ id: "warm", label: "暖心派" },
	{ id: "rural", label: "行動咖" },
	{ id: "team", label: "神隊友" }
];

const warmCopy = {
	group: "warm",
	groupLabel: "暖心派",
	name: "黃惠鑛",
	title: "嘉義基督教醫院骨科部手外科主任",
	tagline: "偏鄉手外科的安心靠山",
	recommendation: "中華民國骨科醫學會推薦｜返鄉嘉義服務，陪伴雲嘉地區病人接受手外科與神經重建治療，並持續走入鄉村義診；帶領團隊建立遠端橈骨骨折照護計畫，讓團隊照護在地延續。",
	youtubeUrl: "",
	articleUrl: ""
};

const warmFootInset = {
	1: 2.333,
	2: 3.333,
	3: 2.083,
	4: 4.542,
	5: 3.167,
	6: 2.333,
	7: 2.333
};

export const doctors = [1, 2, 3, 4, 5, 6, 7].map((order) => ({
	...warmCopy,
	id: "warm-0" + order,
	order,
	footInset: warmFootInset[order],
	fullBodyImage: "images/doctors/warm/fullbody/warm-0" + order + "-full.webp",
	profileImage: "images/doctors/warm/profile/warm-0" + order + "-profile.webp"
}));
