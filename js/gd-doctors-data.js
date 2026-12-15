/**
 * 2027 年度好醫生名單。
 * 暖心派先放 7 位。interview 為 true 的三位有專訪，閱讀更多先顯示，連結尚未提供。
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
		specialty: "骨科",
		name: "黃惠鑛",
		title: "嘉義基督教醫院骨科部手外科主任",
		tagline: "偏鄉手外科的安心靠山",
		recommender: "中華民國骨科醫學會推薦",
		recommendation: "返鄉嘉義服務，陪伴雲嘉地區病人接受手外科與神經重建治療，並持續走入鄉村義診；帶領團隊建立遠端橈骨骨折照護計劃，讓專科照護在地延續。",
		interview: false,
		articleUrl: ""
	},
	{
		specialty: "感染科",
		name: "胡婉妍",
		title: "台大醫院內科部感染科主治醫師",
		tagline: "守護脆弱生命的疾病偵探",
		recommender: "台灣感染症醫學會推薦",
		recommendation: "曾任台大癌醫唯一感染科醫師，照顧化療及骨髓移植後的癌症病人。追查愛滋病人反覆感染的罕見病因，並找出分辨淋巴癌指標，避免不必要化療。",
		interview: false,
		articleUrl: ""
	},
	{
		specialty: "婦產科",
		name: "林芯伃",
		title: "台大醫院雲林分院婦產部主任",
		tagline: "高危妊娠與遺傳診斷的把關人",
		recommender: "台灣婦產科醫學會推薦",
		recommendation: "推動遺傳疾病篩檢及胚胎著床前基因診斷，提供高風險孕婦個人化的產前諮詢與照護。將醫學中心等級的高危妊娠與遺傳基因諮詢帶入雲林偏鄉，優化高危妊娠轉診與諮詢流程。",
		interview: true,
		articleUrl: ""
	},
	{
		specialty: "中醫科",
		name: "林舜穀",
		title: "台北市立聯合醫院仁愛院區中醫科主治醫師",
		tagline: "陪伴失能家庭的暖心中醫",
		recommender: "中華民國中醫師公會全國聯合會推薦",
		recommendation: "推動失智症中醫整合照護，年服務逾600名患者，將家屬衛教、照顧壓力與共同決策納入診療，依生活功能調整計劃，把照護從門診延伸到家庭。",
		interview: false,
		articleUrl: ""
	},
	{
		specialty: "神經內科",
		name: "蔡孟翰",
		title: "高雄長庚醫院神經內科部副部長",
		tagline: "陪癲癇病友走向自立的賦能者",
		recommender: "台灣神經學學會推薦",
		recommendation: "支援岡山地區神經科門診10年。擔任超越巔峰關懷協會理事長6年，推動庇護工作坊提供病友工作機會及訓練，提供衛教、心理支持與權益協助。",
		interview: true,
		articleUrl: ""
	},
	{
		specialty: "兒科",
		name: "林湘瑜",
		title: "中國醫藥大學兒童醫院新生兒科主任",
		tagline: "早產兒醫病溝通的關鍵推手",
		recommender: "台灣兒科醫學會推薦",
		recommendation: "用生活化比喻解釋病情，幫助早產兒父母理解治療、減輕不安。開發用藥與居家氧氣共享決策工具，陪家長做決定，也協調藥品醫材，照顧更多病童。",
		interview: false,
		articleUrl: ""
	},
	{
		specialty: "重症醫學科",
		name: "蘇珉一",
		title: "台東馬偕紀念醫院內科加護病房主任",
		tagline: "為離島末期病人打通返鄉路",
		recommender: "中華民國重症醫學會推薦",
		recommendation: "尊重原住民文化與蘭嶼習俗，建立制度，協助離島末期病人搭醫療專機安寧返鄉；也在加護病房推動醫病共享決策，改善生命末期照護品質。",
		interview: true,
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
