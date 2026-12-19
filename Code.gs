var APP_VERSION = "v1.1.0";
var SECRET_TOKEN = "YOUR_SECRET_TOKEN"; // 部署前請改為你自己的密碼，並同步於捷徑設定輸入
var TIMEZONE = "Asia/Hong_Kong";

var DEFAULT_CATEGORIES = [
  "🍕Food & Drink",
  "🚊 Transportation",
  "🛒 Shopping",
  "🚗 Travel",
  "🧾 Service",
  "🎤 Entertainment",
  "🏥 Health",
  "Other"
];

var DEFAULT_PAYMENTS = [
  "Octopus",
  "Apple Pay",
  "PayMe",
  "AlipayHK",
  "FPS",
  "Cash",
  "Credit Card",
  "Other"
];

function ensureRuleColumns_(cfg) {
  var d1 = String(cfg.getRange("D1").getDisplayValue() || "").trim();
  if (!d1) {
    cfg.getRange("D1:E1").setValues([["商戶關鍵字（用逗號分隔）", "對應分類"]]);
    cfg.getRange("D1:E1").setFontWeight("bold").setBackground("#e8f0fe");
    cfg.setColumnWidth(4, 260);
    cfg.setColumnWidth(5, 160);

    var catRule = SpreadsheetApp.newDataValidation()
      .requireValueInRange(cfg.getRange("A2:A50"), true)
      .setAllowInvalid(true)
      .build();
    cfg.getRange("E2:E200").setDataValidation(catRule);

    var lastRow = Math.max(cfg.getLastRow(), 2);
    var existingD = cfg.getRange(2, 4, lastRow - 1, 2).getValues()
      .some(function (r) { return String(r[0]).trim() !== "" || String(r[1]).trim() !== ""; });

    if (!existingD) {
      var cats = cfg.getRange(2, 1, lastRow - 1, 1).getValues()
        .map(function (r) { return String(r[0]).trim(); })
        .filter(function (v) { return v !== ""; });
      if (!cats.length) cats = DEFAULT_CATEGORIES;

      var foodCat = pickFromValid_(["🍕Food & Drink", "🍕 Food & Drink", "Food & Drink", "食飯"], cats);
      var transCat = pickFromValid_(["🚊 Transportation", "Transportation", "交通"], cats);
      var shopCat = pickFromValid_(["🛒 Shopping", "Shopping", "購物", "日用品"], cats);
      var svcCat = pickFromValid_(["🧾 Service", "Service", "帳單/訂閱"], cats);

      var starterRules = [];
      if (transCat) starterRules.push(["mtr, train, bus, uber, kmb, citybus, taxi, 港鐵, 九巴, 的士", transCat]);
      if (foodCat) starterRules.push(["fairwood, tamjai, mcdonald, starbucks, 7-eleven, oolong, foodpanda, food panda, keeta, deliveroo, 譚仔, 大家樂, 大快活", foodCat]);
      if (shopCat) starterRules.push(["parknshop, wellcome, watsons, mannings, 百佳, 惠康, 淘寶, 拼多多", shopCat]);
      if (svcCat) starterRules.push(["netflix, spotify, icloud, apple.com/bill, clp, 中電, 煤氣", svcCat]);

      if (starterRules.length) {
        cfg.getRange(2, 4, starterRules.length, 2).setValues(starterRules);
      }
    }
  }
}

function getOrCreateConfigSheet_(ss) {
  var sheet = ss.getSheetByName("設定");
  if (!sheet) {
    sheet = ss.insertSheet("設定");
    sheet.getRange("A1:B1").setValues([["分類", "付款方式"]]);
    sheet.getRange("A1:B1").setFontWeight("bold").setBackground("#e8f0fe");
    sheet.getRange(2, 1, DEFAULT_CATEGORIES.length, 1).setValues(
      DEFAULT_CATEGORIES.map(function (c) { return [c]; })
    );
    sheet.getRange(2, 2, DEFAULT_PAYMENTS.length, 1).setValues(
      DEFAULT_PAYMENTS.map(function (p) { return [p]; })
    );
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 140);
    sheet.setColumnWidth(2, 180);
  }
  ensureRuleColumns_(sheet);
  return sheet;
}

function getConfigLists_(ss) {
  var cfg = getOrCreateConfigSheet_(ss);
  var lastRow = Math.max(cfg.getLastRow(), 2);
  var cats = cfg.getRange(2, 1, lastRow - 1, 1).getValues()
    .map(function (r) { return String(r[0]).trim(); })
    .filter(function (v) { return v !== ""; });
  var pays = cfg.getRange(2, 2, lastRow - 1, 1).getValues()
    .map(function (r) { return String(r[0]).trim(); })
    .filter(function (v) { return v !== ""; });

  var rawRules = cfg.getRange(2, 4, lastRow - 1, 2).getValues();
  var rules = [];
  for (var i = 0; i < rawRules.length; i++) {
    var kwCell = String(rawRules[i][0] || "").trim();
    var targetCat = String(rawRules[i][1] || "").trim();
    if (!kwCell || !targetCat) continue;
    var keywords = kwCell.split(/[,，|\/]+/)
      .map(function (k) { return k.trim().toLowerCase(); })
      .filter(function (k) { return k !== ""; });
    if (keywords.length) {
      rules.push({ keywords: keywords, category: targetCat });
    }
  }

  return {
    categories: cats.length ? cats : DEFAULT_CATEGORIES,
    payments: pays.length ? pays : DEFAULT_PAYMENTS,
    rules: rules,
    configSheet: cfg
  };
}

function formatMonthSheet_(ss, sheet) {
  var lists = getConfigLists_(ss);
  var cfg = lists.configSheet;
  sheet.getRange("A1:E1").setValues([["日期時間", "分類", "付款方式", "銀碼", "備註"]]);
  sheet.getRange("G1:J1").setValues([["本月總支出", "=SUM(D2:D)", "筆數", "=COUNT(D2:D)"]]);
  sheet.getRange("A1:E1").setFontWeight("bold").setBackground("#e8f0fe");
  sheet.getRange("G1:J1").setFontWeight("bold").setBackground("#fef7e0");
  sheet.setFrozenRows(1);
  sheet.getRange("D2:D").setNumberFormat("#,##0.00");
  sheet.getRange("H1").setNumberFormat("#,##0.00");
  sheet.setColumnWidth(1, 150);
  sheet.setColumnWidth(2, 110);
  sheet.setColumnWidth(3, 150);
  sheet.setColumnWidth(4, 100);
  sheet.setColumnWidth(5, 220);

  var maxRows = Math.max(sheet.getMaxRows() - 1, 1);
  var catRule = SpreadsheetApp.newDataValidation()
    .requireValueInRange(cfg.getRange("A2:A50"), true)
    .setAllowInvalid(true)
    .build();
  var payRule = SpreadsheetApp.newDataValidation()
    .requireValueInRange(cfg.getRange("B2:B50"), true)
    .setAllowInvalid(true)
    .build();
  sheet.getRange(2, 2, maxRows, 1).setDataValidation(catRule);
  sheet.getRange(2, 3, maxRows, 1).setDataValidation(payRule);
}

function getOrCreateMonthSheet_(ss, sheetName) {
  var sheet = ss.getSheetByName(sheetName);
  var created = false;
  if (!sheet) {
    sheet = ss.insertSheet(sheetName, 0);
    formatMonthSheet_(ss, sheet);
    created = true;
  }
  return { sheet: sheet, created: created };
}

function colLetter_(colIndex) {
  var letter = "";
  var n = colIndex;
  while (n > 0) {
    var rem = (n - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    n = Math.floor((n - 1) / 26);
  }
  return letter;
}

function periodSumFormula_(monthRangeA1, valRangeA1) {
  return '=IF($B$2="全部", SUM(' + valRangeA1 + '), ' +
    'IF(RIGHT($B$2,1)="年", SUMIF(' + monthRangeA1 + ', "*/"&LEFT($B$2,4), ' + valRangeA1 + '), ' +
    'SUMIF(' + monthRangeA1 + ', $B$2, ' + valRangeA1 + ')))';
}

function refreshSummarySheet_(ss, selectLatest) {
  var lists = getConfigLists_(ss);
  var cats = lists.categories;
  var pays = lists.payments;

  var monthSheets = ss.getSheets()
    .map(function (s) { return s.getName(); })
    .filter(function (name) { return /^\d{2}\/\d{4}$/.test(name); })
    .sort(function (a, b) {
      var pa = a.split("/");
      var pb = b.split("/");
      return (pa[1] + pa[0]).localeCompare(pb[1] + pb[0]);
    });

  var summary = ss.getSheetByName("總結報表");
  var prevSelection = "";
  if (!summary) {
    summary = ss.insertSheet("總結報表", 1);
  } else {
    prevSelection = String(summary.getRange("B2").getDisplayValue()).trim();
    try {
      ss.setActiveSheet(summary);
      if (ss.getSheets().length >= 2) {
        ss.moveActiveSheet(2);
      }
    } catch (err) { }
  }

  summary.getCharts().forEach(function (ch) {
    summary.removeChart(ch);
  });
  summary.clear();

  // 建立期間選項：最新月份優先 → 年份 → 全部
  var monthsDesc = monthSheets.slice().reverse();
  var yearsMap = {};
  monthsDesc.forEach(function (m) {
    var y = m.split("/")[1];
    yearsMap[y] = true;
  });
  var yearsDesc = Object.keys(yearsMap).sort().reverse().map(function (y) {
    return y + "年";
  });
  var periodOptions = monthsDesc.concat(yearsDesc).concat(["全部"]);
  var defaultPeriod = (!selectLatest && prevSelection && periodOptions.indexOf(prevSelection) !== -1)
    ? prevSelection
    : (monthsDesc.length ? monthsDesc[0] : "全部");

  // 版面座標規劃
  var topTableEndRow = Math.max(5 + cats.length, 5 + pays.length);
  var chartRow2 = topTableEndRow + 3;
  var catTitleRow = topTableEndRow + 18;
  var catHeaderRow = catTitleRow + 1;
  var catDataStart = catHeaderRow + 1;
  var catDataEnd = catDataStart + Math.max(monthSheets.length - 1, 0);
  var catTotalRow = catDataStart + monthSheets.length;

  var payTitleRow = catTotalRow + 3;
  var payHeaderRow = payTitleRow + 1;
  var payDataStart = payHeaderRow + 1;
  var payDataEnd = payDataStart + Math.max(monthSheets.length - 1, 0);
  var payTotalRow = payDataStart + monthSheets.length;

  // --- 頂部標題同互動查詢區 ---
  summary.getRange("A1").setValue("支出總結報表（選擇月份／年份即時更新）")
    .setFontWeight("bold").setFontSize(13);

  summary.getRange("A2").setValue("查詢期間：").setFontWeight("bold").setHorizontalAlignment("right");
  summary.getRange("B2").setNumberFormat("@").setValue(defaultPeriod)
    .setFontWeight("bold").setBackground("#d2e3fc").setHorizontalAlignment("center");
  var periodRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(periodOptions, true)
    .setAllowInvalid(false)
    .build();
  summary.getRange("B2").setDataValidation(periodRule);

  var catMonthRange = "$A$" + catDataStart + ":$A$" + catDataEnd;
  var payMonthRange = "$A$" + payDataStart + ":$A$" + payDataEnd;

  summary.getRange("D2").setValue("總支出").setFontWeight("bold").setBackground("#fef7e0");
  summary.getRange("E2")
    .setFormula(monthSheets.length ? periodSumFormula_(catMonthRange, "$B$" + catDataStart + ":$B$" + catDataEnd) : "=0")
    .setFontWeight("bold").setBackground("#fef7e0").setNumberFormat("#,##0.00");

  summary.getRange("G2").setValue("交易筆數").setFontWeight("bold").setBackground("#e6f4ea");
  summary.getRange("H2")
    .setFormula(monthSheets.length ? periodSumFormula_(catMonthRange, "$C$" + catDataStart + ":$C$" + catDataEnd) : "=0")
    .setFontWeight("bold").setBackground("#e6f4ea").setNumberFormat("#,##0");

  summary.getRange("J2").setValue("平均每筆").setFontWeight("bold").setBackground("#f3e8fd");
  summary.getRange("K2")
    .setFormula("=IF(H2>0, E2/H2, 0)")
    .setFontWeight("bold").setBackground("#f3e8fd").setNumberFormat("#,##0.00");

  // --- 互動小表 1：按分類總結（A4:C...）---
  summary.getRange("A4").setValue("按分類總結（依所選期間）").setFontWeight("bold").setFontSize(11);
  summary.getRange("A5:C5").setValues([["分類", "金額", "佔比"]])
    .setFontWeight("bold").setBackground("#e8f0fe");

  var catSummaryRows = cats.map(function (cat, idx) {
    var r = 6 + idx;
    var colL = colLetter_(4 + idx);
    var amtFormula = monthSheets.length
      ? periodSumFormula_(catMonthRange, "$" + colL + "$" + catDataStart + ":$" + colL + "$" + catDataEnd)
      : "=0";
    return [cat, amtFormula, "=IF($E$2>0, B" + r + "/$E$2, 0)"];
  });
  summary.getRange(6, 1, catSummaryRows.length, 3).setValues(catSummaryRows);
  summary.getRange(6, 2, catSummaryRows.length, 1).setNumberFormat("#,##0.00");
  summary.getRange(6, 3, catSummaryRows.length, 1).setNumberFormat("0.0%");

  // --- 互動小表 2：按付款方式總結（E4:G...）---
  summary.getRange("E4").setValue("按付款方式總結（依所選期間）").setFontWeight("bold").setFontSize(11);
  summary.getRange("E5:G5").setValues([["付款方式", "金額", "佔比"]])
    .setFontWeight("bold").setBackground("#e6f4ea");

  var paySummaryRows = pays.map(function (pay, idx) {
    var r = 6 + idx;
    var colL = colLetter_(4 + idx);
    var amtFormula = monthSheets.length
      ? periodSumFormula_(payMonthRange, "$" + colL + "$" + payDataStart + ":$" + colL + "$" + payDataEnd)
      : "=0";
    return [pay, amtFormula, "=IF($E$2>0, F" + r + "/$E$2, 0)"];
  });
  summary.getRange(6, 5, paySummaryRows.length, 3).setValues(paySummaryRows);
  summary.getRange(6, 6, paySummaryRows.length, 1).setNumberFormat("#,##0.00");
  summary.getRange(6, 7, paySummaryRows.length, 1).setNumberFormat("0.0%");

  // --- 下方詳細總表 1：每月支出總覽（按分類）---
  var catHeaders = ["月份", "總支出", "筆數"].concat(cats);
  summary.getRange(catTitleRow, 1).setValue("每月詳細總覽（按分類）").setFontWeight("bold").setFontSize(12);
  summary.getRange(catHeaderRow, 1, 1, catHeaders.length)
    .setValues([catHeaders])
    .setFontWeight("bold")
    .setBackground("#e8f0fe");

  if (monthSheets.length > 0) {
    summary.getRange(catDataStart, 1, monthSheets.length, 1).setNumberFormat("@");
  }
  monthSheets.forEach(function (m, idx) {
    var row = catDataStart + idx;
    var ref = "'" + m + "'";
    var rowValues = [
      m,
      "=SUM(" + ref + "!D2:D)",
      "=COUNT(" + ref + "!D2:D)"
    ];
    for (var c = 0; c < cats.length; c++) {
      var colLet = colLetter_(4 + c);
      rowValues.push("=SUMIF(" + ref + "!$B$2:$B, " + colLet + "$" + catHeaderRow + ", " + ref + "!$D$2:$D)");
    }
    summary.getRange(row, 1, 1, rowValues.length).setValues([rowValues]);
  });

  var totalVals1 = ["全部總計"];
  for (var j = 2; j <= catHeaders.length; j++) {
    var colL1 = colLetter_(j);
    totalVals1.push(monthSheets.length > 0
      ? "=SUM(" + colL1 + catDataStart + ":" + colL1 + (catTotalRow - 1) + ")"
      : 0);
  }
  summary.getRange(catTotalRow, 1, 1, totalVals1.length)
    .setValues([totalVals1])
    .setFontWeight("bold")
    .setBackground("#f1f3f4");

  if (monthSheets.length > 0) {
    summary.getRange(catDataStart, 2, monthSheets.length + 1, 1).setNumberFormat("#,##0.00");
    summary.getRange(catDataStart, 4, monthSheets.length + 1, cats.length).setNumberFormat("#,##0.00");
  }

  // --- 下方詳細總表 2：每月支出總覽（按付款方式）---
  var payHeaders = ["月份", "總支出", "筆數"].concat(pays);
  summary.getRange(payTitleRow, 1).setValue("每月詳細總覽（按付款方式）").setFontWeight("bold").setFontSize(12);
  summary.getRange(payHeaderRow, 1, 1, payHeaders.length)
    .setValues([payHeaders])
    .setFontWeight("bold")
    .setBackground("#e6f4ea");

  if (monthSheets.length > 0) {
    summary.getRange(payDataStart, 1, monthSheets.length, 1).setNumberFormat("@");
  }
  monthSheets.forEach(function (m, idx) {
    var row = payDataStart + idx;
    var ref = "'" + m + "'";
    var rowValues = [
      m,
      "=SUM(" + ref + "!D2:D)",
      "=COUNT(" + ref + "!D2:D)"
    ];
    for (var p = 0; p < pays.length; p++) {
      var colLet = colLetter_(4 + p);
      rowValues.push("=SUMIF(" + ref + "!$C$2:$C, " + colLet + "$" + payHeaderRow + ", " + ref + "!$D$2:$D)");
    }
    summary.getRange(row, 1, 1, rowValues.length).setValues([rowValues]);
  });

  var totalVals2 = ["全部總計"];
  for (var k = 2; k <= payHeaders.length; k++) {
    var colL2 = colLetter_(k);
    totalVals2.push(monthSheets.length > 0
      ? "=SUM(" + colL2 + payDataStart + ":" + colL2 + (payTotalRow - 1) + ")"
      : 0);
  }
  summary.getRange(payTotalRow, 1, 1, totalVals2.length)
    .setValues([totalVals2])
    .setFontWeight("bold")
    .setBackground("#f1f3f4");

  if (monthSheets.length > 0) {
    summary.getRange(payDataStart, 2, monthSheets.length + 1, 1).setNumberFormat("#,##0.00");
    summary.getRange(payDataStart, 4, monthSheets.length + 1, pays.length).setNumberFormat("#,##0.00");
  }

  // --- 三個即時圖表 ---
  var pieChart = summary.newChart()
    .setChartType(Charts.ChartType.PIE)
    .addRange(summary.getRange(5, 1, cats.length + 1, 2))
    .setNumHeaders(1)
    .setOption("title", "分類支出佔比（依查詢期間）")
    .setOption("pieHole", 0.4)
    .setOption("legend", { position: "right" })
    .setOption("width", 430)
    .setOption("height", 270)
    .setPosition(4, 9, 0, 0)
    .build();
  summary.insertChart(pieChart);

  var payChart = summary.newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(summary.getRange(5, 5, pays.length + 1, 2))
    .setNumHeaders(1)
    .setOption("title", "付款方式分佈（依查詢期間）")
    .setOption("legend", { position: "none" })
    .setOption("width", 460)
    .setOption("height", 270)
    .setPosition(chartRow2, 1, 0, 0)
    .build();
  summary.insertChart(payChart);

  if (monthSheets.length > 0) {
    var trendChart = summary.newChart()
      .setChartType(Charts.ChartType.COLUMN)
      .addRange(summary.getRange(catHeaderRow, 1, monthSheets.length + 1, 2))
      .setNumHeaders(1)
      .setOption("title", "每月總支出趨勢")
      .setOption("legend", { position: "none" })
      .setOption("width", 500)
      .setOption("height", 270)
      .setPosition(chartRow2, 7, 0, 0)
      .build();
    summary.insertChart(trendChart);
  }

  summary.setFrozenRows(2);
  summary.autoResizeColumns(1, Math.max(catHeaders.length, payHeaders.length));
  summary.setColumnWidth(2, 120);
}

function setupAll() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  getOrCreateConfigSheet_(ss);

  var nowMonth = Utilities.formatDate(new Date(), TIMEZONE, "MM/yyyy");
  var monthSheet = ss.getSheetByName(nowMonth);
  if (!monthSheet) {
    monthSheet = ss.insertSheet(nowMonth, 0);
  }
  monthSheet.getRange("A1:J1").clearContent();
  formatMonthSheet_(ss, monthSheet);

  refreshSummarySheet_(ss);
}

function pad2_(num) {
  var n = Number(num);
  return (n < 10 ? "0" : "") + n;
}

function parseExpenseDate_(rawDate) {
  var raw = String(rawDate || "").trim();
  if (!raw) return new Date();

  var m = raw.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/);
  if (m) {
    var year = Number(m[1]);
    var month = Number(m[2]);
    var day = Number(m[3]);
    var nowHm = Utilities.formatDate(new Date(), TIMEZONE, "HH:mm:ss").split(":");
    var hour = m[4] !== undefined ? Number(m[4]) : Number(nowHm[0]);
    var minute = m[5] !== undefined ? Number(m[5]) : Number(nowHm[1]);
    var second = m[6] !== undefined ? Number(m[6]) : (m[4] !== undefined ? 0 : Number(nowHm[2]));

    if (month >= 1 && month <= 12 && day >= 1 && day <= 31 &&
        hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59 && second >= 0 && second <= 59) {
      var isoStr = year + "-" + pad2_(month) + "-" + pad2_(day) + "T" +
        pad2_(hour) + ":" + pad2_(minute) + ":" + pad2_(second) + "+08:00";
      var parsedIso = new Date(isoStr);
      if (!isNaN(parsedIso.getTime())) {
        return parsedIso;
      }
    }
  }

  var fallback = new Date(raw);
  if (!isNaN(fallback.getTime())) {
    return fallback;
  }
  return new Date();
}

function pickFromValid_(candidates, validList) {
  var i, j;
  for (i = 0; i < candidates.length; i++) {
    var candLower = candidates[i].toLowerCase();
    for (j = 0; j < validList.length; j++) {
      if (validList[j].toLowerCase() === candLower) {
        return validList[j];
      }
    }
  }
  return "";
}

function normalizeCategory_(rawCategory, rawNote, validCategories, customRules) {
  var raw = String(rawCategory || "").trim();
  var note = String(rawNote || "").trim();
  var i;

  if (raw && raw !== "自動") {
    var lower = raw.toLowerCase();
    for (i = 0; i < validCategories.length; i++) {
      if (validCategories[i].toLowerCase() === lower) {
        return validCategories[i];
      }
    }
  }

  // 分類槽位對照：自動配合你「設定」頁現有嘅名稱（無論係英文+Emoji 定係中文都保持一致）
  var slotCandidates = {
    food: ["🍕Food & Drink", "🍕 Food & Drink", "Food & Drink", "食飯"],
    transport: ["🚊 Transportation", "Transportation", "交通"],
    travel: ["🚗 Travel", "Travel", "交通"],
    shopping: ["🛒 Shopping", "Shopping", "購物", "日用品"],
    entertainment: ["🎤 Entertainment", "Entertainment", "娛樂"],
    service: ["🧾 Service", "Service", "帳單/訂閱"],
    health: ["🏥 Health", "Health", "醫療/保健"],
    other: ["Other", "其他"]
  };

  var aliasToSlot = {
    "🍕food & drink": "food",
    "🍕 food & drink": "food",
    "food & drink": "food",
    "food": "food",
    "食飯": "food",
    "餐飲": "food",
    "飲食": "food",
    "午餐": "food",
    "晚餐": "food",
    "早餐": "food",
    "🚊 transportation": "transport",
    "transportation": "transport",
    "交通": "transport",
    "transit": "transport",
    "🚗 travel": "travel",
    "travel": "travel",
    "🛒 shopping": "shopping",
    "shopping": "shopping",
    "購物": "shopping",
    "日用品": "shopping",
    "groceries": "shopping",
    "supermarket": "shopping",
    "超市": "shopping",
    "🎤 entertainment": "entertainment",
    "entertainment": "entertainment",
    "娛樂": "entertainment",
    "🧾 service": "service",
    "service": "service",
    "帳單/訂閱": "service",
    "bills": "service",
    "subscription": "service",
    "帳單": "service",
    "訂閱": "service",
    "🏥 health": "health",
    "health": "health",
    "醫療/保健": "health",
    "medical": "health",
    "other": "other",
    "其他": "other"
  };

  if (raw && raw !== "自動") {
    var slot = aliasToSlot[raw.toLowerCase()];
    if (slot) {
      var picked = pickFromValid_(slotCandidates[slot], validCategories);
      if (picked) {
        if (slot !== "other" || !note) return picked;
      }
      if (slot !== "other") return raw;
    } else {
      return raw;
    }
  }

  var isAutoOrFallback = (!raw || raw === "自動" || raw.toLowerCase() === "other" || raw === "其他");
  if (isAutoOrFallback && note) {
    // 1. 優先檢查 Google Sheet「設定」頁 D:E 欄自訂商戶關鍵字規則（由上至下）
    if (customRules && customRules.length) {
      var noteLower = note.toLowerCase();
      for (var rIdx = 0; rIdx < customRules.length; rIdx++) {
        var rule = customRules[rIdx];
        for (var kIdx = 0; kIdx < rule.keywords.length; kIdx++) {
          if (noteLower.indexOf(rule.keywords[kIdx]) !== -1) {
            var exactTarget = pickFromValid_([rule.category], validCategories);
            if (exactTarget) return exactTarget;
            var ruleSlot = aliasToSlot[rule.category.toLowerCase()];
            if (ruleSlot) {
              var slotTarget = pickFromValid_(slotCandidates[ruleSlot], validCategories);
              if (slotTarget) return slotTarget;
            }
            return rule.category;
          }
        }
      }
    }

    // 2. 後備內置香港商戶關鍵字推斷
    var inferredSlot = "";
    if (/(mtr|train|bus|港鐵|輕鐵|light rail|機場快綫|airport express|九巴|kmb|citybus|城巴|龍運|lwb|小巴|minibus|電車|tram|的士|taxi|uber|天星小輪|新渡輪|渡輪|隧道|泊車|車費)/i.test(note)) {
      inferredSlot = "transport";
    } else if (/(7-eleven|7-11|circle k|ok便利店|譚仔|tamjai|大家樂|大快活|fairwood|美心|\bmx\b|麥當勞|mcdonald|starbucks|pacific coffee|chagee|霸王茶姬|kfc|肯德基|吉野家|壽司郎|sushiro|元氣|genki|茶餐廳|冰室|米線|燒味|cafe|coffee|oolong|dinner|lunch|breakfast|deliveroo|foodpanda|food\s*panda|pandamart|keeta|openrice|pizza|bakery|餐廳|外賣)/i.test(note)) {
      inferredSlot = "food";
    } else if (/(百佳|parknshop|惠康|wellcome|屈臣氏|watsons|萬寧|mannings|hktvmall|donki|松本清|759阿信屋|優品360|日本城|ikea|淘寶|拼多多)/i.test(note)) {
      inferredSlot = "shopping";
    } else if (/(netflix|spotify|apple\.com\/bill|icloud|youtube|disney|chatgpt|openai|claude|中電|clp|港燈|煤氣|towngas|水務署|csl|smartone|3hk|cmhk|網上行|hkbn|保險)/i.test(note)) {
      inferredSlot = "service";
    } else if (/(醫院|診所|牙醫|藥房|萬寧藥劑|體檢)/i.test(note)) {
      inferredSlot = "health";
    } else if (/(戲院|mcl|百老匯|英皇戲院|kklive|steam|playstation|nintendo)/i.test(note)) {
      inferredSlot = "entertainment";
    }

    if (inferredSlot) {
      var inferredPicked = pickFromValid_(slotCandidates[inferredSlot], validCategories);
      if (inferredPicked) return inferredPicked;
    }
  }

  return pickFromValid_(slotCandidates.other, validCategories) || validCategories[validCategories.length - 1] || "Other";
}

function normalizePayment_(rawPayment, validPayments) {
  var raw = String(rawPayment || "").trim();
  if (!raw) {
    return { payment: pickFromValid_(["Other", "其他"], validPayments) || "Other", extraNote: "" };
  }

  var lower = raw.toLowerCase();
  for (var i = 0; i < validPayments.length; i++) {
    if (validPayments[i].toLowerCase() === lower) {
      return { payment: validPayments[i], extraNote: "" };
    }
  }

  var hkApplePayBankRe = /(apple\s*pay|wallet|mox|bochk|bank\s*of\s*china|中銀|中國銀行|hsbc|滙豐|匯豐|hang\s*seng|恒生|恆生|standard\s*chartered|\bscb\b|渣打|citibank|\bciti\b|花旗|\bdbs\b|星展|\bbea\b|bank\s*of\s*east\s*asia|東亞|za\s*bank|眾安|welab|匯立|livi|airstar|天星|fusion\s*bank|富融|paobank|平安壹賬通|ant\s*bank|螞蟻銀行|dah\s*sing|大新|ocbc|華僑|wing\s*lung|永隆|cncbi|中信|icbc|工銀|ccb|建行|bocom|交通銀行|交銀|shanghai\s*commercial|上海商業|fubon|富邦|chiyu|集友|nanyang\s*commercial|\bncb\b|南洋商業|南商|public\s*bank|大眾銀行|chong\s*hing|創興|amex|american\s*express|美國運通|aeon|primecredit|安信|earnmore|wewa|sim\s*credit|red\s*card|everymile|unionpay|銀聯)/i;
  if (hkApplePayBankRe.test(raw)) {
    return { payment: pickFromValid_(["Apple Pay"], validPayments) || "Apple Pay", extraNote: "" };
  }
  if (lower.indexOf("octopus") !== -1 || raw.indexOf("八達通") !== -1) {
    return { payment: pickFromValid_(["Octopus"], validPayments) || "Octopus", extraNote: "" };
  }
  if (lower.indexOf("payme") !== -1) {
    return { payment: pickFromValid_(["PayMe", "Payme"], validPayments) || "PayMe", extraNote: "" };
  }
  if (lower.indexOf("fps") !== -1 || raw.indexOf("轉數快") !== -1) {
    return { payment: pickFromValid_(["FPS"], validPayments) || "FPS", extraNote: "" };
  }
  if (lower.indexOf("alipay") !== -1 || raw.indexOf("支付寶") !== -1) {
    return { payment: pickFromValid_(["AlipayHK"], validPayments) || "AlipayHK", extraNote: "" };
  }
  if (lower.indexOf("cash") !== -1 || raw.indexOf("現金") !== -1) {
    return { payment: pickFromValid_(["Cash"], validPayments) || "Cash", extraNote: "" };
  }
  if (lower.indexOf("credit card") !== -1 || raw.indexOf("信用卡") !== -1 ||
      lower.indexOf("visa") !== -1 || lower.indexOf("mastercard") !== -1) {
    var cc = pickFromValid_(["Credit Card", "信用卡"], validPayments);
    if (cc) return { payment: cc, extraNote: "" };
  }

  return { payment: pickFromValid_(["Other", "其他"], validPayments) || "Other", extraNote: "[" + raw + "]" };
}

function cleanAutoNote_(rawNote) {
  var note = String(rawNote || "")
    .replace(/^AUTO\|\|/i, "")
    .replace(/^\(Auto\)\s*/i, "")
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!note) return "";
  // 清理八達通通知前綴（例如 "HK$4.90 for Train" -> "Train"）
  note = note.replace(/^(?:HK\$|US\$|NT\$|\$|HKD|港幣|港元)\s*[0-9]+(?:,[0-9]{3})*(?:\.[0-9]{1,2})?\s*(?:for|at|於|支付)\s+/i, "").trim();
  if (/^[-+]?(?:HK\$|US\$|NT\$|\$|HKD|USD|CNY|RMB|JPY|EUR|GBP|¥|￥|£|€|港幣|港元)?\s*[-+]?[0-9]+(?:,[0-9]{3})*(?:\.[0-9]{1,2})?$/i.test(note)) {
    return "";
  }
  return note;
}

function isDuplicateAutoExpense_(sheet, txDate, payment, cleanAmount) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  var startRow = Math.max(2, lastRow - 4);
  var rows = sheet.getRange(startRow, 1, lastRow - startRow + 1, 5).getValues();
  var targetPay = String(payment || "").trim();
  var targetMs = txDate.getTime();

  for (var i = rows.length - 1; i >= 0; i--) {
    var row = rows[i];
    var rPay = String(row[2] || "").trim();
    var rAmt = Number(row[3]) || 0;
    if (rPay !== targetPay || Math.abs(rAmt - cleanAmount) >= 0.005) {
      continue;
    }
    var rDate = row[0];
    var rowTime = NaN;
    if (Object.prototype.toString.call(rDate) === "[object Date]") {
      rowTime = rDate.getTime();
    } else if (String(rDate || "").trim() !== "") {
      rowTime = parseExpenseDate_(String(rDate).trim()).getTime();
    }
    if (!isNaN(rowTime) && Math.abs(targetMs - rowTime) <= 60000) {
      return true;
    }
  }
  return false;
}

function recordExpense_(data) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (!data || String(data.token || "").trim() !== SECRET_TOKEN) {
      return ContentService.createTextOutput("Unauthorized");
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var txDate = parseExpenseDate_(data.date);
    var sheetName = Utilities.formatDate(txDate, TIMEZONE, "MM/yyyy");
    var dateStr = Utilities.formatDate(txDate, TIMEZONE, "yyyy-MM-dd HH:mm");
    var cleanAmount = Number(String(data.amount || "0").replace(/[^0-9.\-]/g, "")) || 0;
    var isAuto = String(data.category || "").trim() === "自動";
    if (cleanAmount <= 0 && isAuto) {
      return ContentService.createTextOutput("Ignored (no charge)");
    }
    if (isAuto && /(declined|payment failed|transaction failed|rejected|trip\s*in\s*progress|card\s*read|被拒|交易失敗|付款失敗|未能完成|行程進行中|車程進行中|只讀)/i.test(String(data.note || ""))) {
      return ContentService.createTextOutput("Ignored (non-charge alert)");
    }

    var lists = getConfigLists_(ss);
    var finalCategory = normalizeCategory_(data.category, data.note, lists.categories, lists.rules);
    var payInfo = normalizePayment_(data.payment, lists.payments);
    var baseNote = isAuto ? cleanAutoNote_(data.note) : String(data.note || "").trim();
    var finalNote = payInfo.extraNote
      ? (baseNote ? payInfo.extraNote + " " + baseNote : payInfo.extraNote)
      : baseNote;
    if (isAuto && !/^\(Auto\)/i.test(finalNote)) {
      finalNote = finalNote ? "(Auto) " + finalNote : "(Auto)";
    }

    var res = getOrCreateMonthSheet_(ss, sheetName);
    if (!res.created && isAuto && isDuplicateAutoExpense_(res.sheet, txDate, payInfo.payment, cleanAmount)) {
      return ContentService.createTextOutput("Ignored (duplicate)");
    }

    res.sheet.appendRow([
      dateStr,
      finalCategory,
      payInfo.payment,
      cleanAmount,
      finalNote
    ]);

    if (res.created || !ss.getSheetByName("總結報表")) {
      refreshSummarySheet_(ss, res.created);
    }

    return ContentService.createTextOutput(
      "OK (" + sheetName + " | " + dateStr + " | " + finalCategory + " | " + payInfo.payment + " | $" + cleanAmount.toFixed(2) + ")"
    );
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  var params = (e && e.parameter) ? e.parameter : {};

  // 支援 5 格或 6 格單一參數：
  // 5 格: ?p=token||amount||category||payment||note
  // 6 格: ?p=token||amount||category||payment||note||date
  if (params.p) {
    var sep = params.p.indexOf("||") !== -1 ? "||" : "|";
    var parts = params.p.split(sep);
    var lastPart = parts.length >= 6 ? String(parts[parts.length - 1] || "").trim() : "";
    var hasDateSuffix = parts.length >= 6 && (
      lastPart === "" ||
      /^\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(lastPart)
    );

    return recordExpense_({
      token: parts[0] || "",
      amount: parts[1] || 0,
      category: parts[2] || "其他",
      payment: parts[3] || "Other",
      note: hasDateSuffix
        ? (parts.slice(4, parts.length - 1).join(sep) || "")
        : (parts.slice(4).join(sep) || ""),
      date: hasDateSuffix ? lastPart : (params.date || "")
    });
  }

  // 支援標準查詢參數 ?token=...&amount=...&category=...&payment=...&note=...&date=...
  if (params.token !== undefined || params.amount !== undefined) {
    return recordExpense_(params);
  }

  return ContentService.createTextOutput("Expense Tracker API " + APP_VERSION + " is ready");
}

function doPost(e) {
  var data = {};
  if (e && e.postData && e.postData.contents) {
    try {
      data = JSON.parse(e.postData.contents);
    } catch (err) {
      data = (e && e.parameter) ? e.parameter : {};
    }
  } else if (e && e.parameter) {
    data = e.parameter;
  }
  return recordExpense_(data);
}

function initKeywordRules() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  getOrCreateConfigSheet_(ss);
  SpreadsheetApp.getUi().alert("已檢查「設定」頁 D:E 欄商戶關鍵字規則，可以直接喺表格入面增減規則（唔會影響任何舊記錄）。");
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("記帳工具")
    .addItem("初始化／檢查商戶關鍵字規則欄", "initKeywordRules")
    .addItem("更新總結報表（同步設定頁修改）", "setupAll")
    .addToUi();
}
