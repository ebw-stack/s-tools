function parseNumber(str) {
    return parseInt(str.replace(/,/g, "")) || 0;
}

function sanitizeInput(input) {
    const pos = input.selectionStart;
    const before = input.value;
    input.value = before.replace(/[^0-9.,]/g, "");
    if (input.value !== before) {
        input.selectionStart = input.selectionEnd = pos - (before.length - input.value.length);
    }
}

function formatInput(input) {
    sanitizeInput(input);
    let val = input.value.replace(/,/g, "");
    if (!isNaN(val) && val !== "") {
        input.value = parseInt(val).toLocaleString();
    }
}

function getAgencyFee(localPrice) {
    if (localPrice <= 30) return 6000;
    if (localPrice <= 50) return 8000;
    return 10000;
}

function getShippingFee(table, weight) {
    if (table[weight] !== undefined) return table[weight];
    const keys = Object.keys(table).map(Number).sort((a, b) => a - b);
    for (const k of keys) {
        if (k > weight) return table[k];
    }
    return null;
}

function getSellingPrice() {
    return parseNumber(document.getElementById("sellingPrice").value);
}

function isWeightMarginIncluded() {
    const el = document.getElementById("addWeightMargin");
    return el ? el.checked : true;
}

// 부가세 구분별 현지가 나눗셈 계수 (환급받는 VAT만큼 원가에서 제외)
// 표준: 🇩🇪19% / 🇬🇧20%, 식품 면세: 🇩🇪7% / 🇬🇧0%, 면세 불가: 환급 없음(현지가 그대로)
const vatDivisors = {
    standard: { de: 1.19, uk: 1.20 },
    food:     { de: 1.07, uk: 1.00 },
    none:     { de: 1,    uk: 1 }
};

function getVatDivisor(country) {
    const checked = document.querySelector('input[name="vatType"]:checked');
    const type = checked ? checked.value : "standard";
    return vatDivisors[type][country];
}

function getWeight() {
    const weight = parseFloat(document.getElementById("weight").value);
    return isWeightMarginIncluded() ? weight + 1.0 : weight;
}

function getBaseQty() {
    return parseInt(document.getElementById("baseQty").value) || 1;
}

function getTotalSellingPrice(sellingPrice, baseQty) {
    updateAdjustedPrice(sellingPrice, baseQty);
    return sellingPrice * baseQty;
}

function updateAdjustedPrice(unitPrice, baseQty) {
    var tag = document.getElementById("adjustedPriceTag");
    if (baseQty > 1) {
        var totalPrice = unitPrice * baseQty;
        tag.textContent = "조정 " + totalPrice.toLocaleString() + "원";
        tag.className = "adjusted-price-tag active";
        tag.dataset.price = totalPrice;
    } else {
        tag.textContent = "";
        tag.className = "adjusted-price-tag";
        delete tag.dataset.price;
    }
}

function copyAdjustedPrice() {
    var tag = document.getElementById("adjustedPriceTag");
    var price = tag.dataset.price;
    if (!price) return;
    navigator.clipboard.writeText(price).then(function() {
        var original = "조정 " + parseInt(price).toLocaleString() + "원";
        tag.innerHTML = '<span class="copy-feedback">복사됨!</span>';
        setTimeout(function() { tag.textContent = original; }, 1000);
    });
}


function showResult(elId, rateElId, profit, sellingPrice) {
    const el = document.getElementById(elId);
    const rateEl = document.getElementById(rateElId);
    const color = profit >= 0 ? "red" : "blue";

    el.textContent = Math.floor(profit).toLocaleString() + "원";
    el.className = "result " + color;

    if (sellingPrice) {
        const marginRate = ((profit / sellingPrice) * 100).toFixed(1);
        rateEl.textContent = marginRate + "%";
        rateEl.className = "margin-rate " + color;
    }
}
