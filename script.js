
const $ = (id) => document.getElementById(id);

const priceInput = $("price");
const planType = $("planType");

let logoData = null;
let photoData = [];

const money = (n) =>
    "PKR " + Math.round(n).toLocaleString("en-PK");

// AMOUNT IN WORDS

function amountWords(value) {

    let n = Math.floor(Number(value));

    if (!Number.isSafeInteger(n) || n < 0)
        return "Enter a valid amount.";

    if (n === 0)
        return "Zero Rupees Only";

    const one = [
        "", "One", "Two", "Three", "Four",
        "Five", "Six", "Seven", "Eight", "Nine",
        "Ten", "Eleven", "Twelve", "Thirteen",
        "Fourteen", "Fifteen", "Sixteen",
        "Seventeen", "Eighteen", "Nineteen"
    ];

    const ten = [
        "", "", "Twenty", "Thirty", "Forty",
        "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"
    ];

    function underThousand(x) {

        if (x < 20) return one[x];

        if (x < 100)
            return ten[Math.floor(x / 10)] +
                (x % 10 ? " " + one[x % 10] : "");

        return one[Math.floor(x / 100)] +
            " Hundred" +
            (x % 100 ? " " + underThousand(x % 100) : "");
    }

    const scales = [
        [1000000000, "Arab"],
        [10000000, "Crore"],
        [100000, "Lakh"],
        [1000, "Thousand"],
        [1, ""]
    ];

    const parts = [];

    for (const [size, name] of scales) {

        if (n >= size) {

            const count = Math.floor(n / size);

            parts.push(
                underThousand(count) + (name ? " " + name : "")
            );

            n %= size;
        }
    }

    return parts.join(" ") + " Rupees Only";
}

// LIVE AMOUNT WORDS

priceInput.addEventListener("input", () => {

    $("priceWords").textContent =
        priceInput.value
        ? amountWords(priceInput.value)
        : "Amount in words will appear here.";

});

// PLAN SETTINGS

function setupPeriods() {

    const vehicle = planType.value === "vehicle";

    $("itemLabel").firstChild.textContent =
        vehicle ? "Vehicle / Model" : "Property / Project";

    $("priceLabel").firstChild.textContent =
        vehicle ? "Vehicle Price (PKR)" : "Property Price (PKR)";

    $("profitRate").value = vehicle ? 8 : 7;

    $("years").innerHTML = "";

    for (let i = 1; i <= (vehicle ? 7 : 20); i++) {

        const option = document.createElement("option");

        option.value = i;

        option.textContent =
            `${i} ${i === 1 ? "Year" : "Years"}`;

        $("years").appendChild(option);
    }
}

planType.addEventListener("change", setupPeriods);

setupPeriods();

// FILE UPLOAD

function readFile(file) {

    return new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);

        reader.onerror = reject;

        reader.readAsDataURL(file);
    });
}

// LOGO UPLOAD

$("logoUpload").addEventListener("change", async (e) => {

    const file = e.target.files[0];

    if (!file) return;

    logoData = await readFile(file);

    $("estimateLogo").src = logoData;
});

// PHOTO UPLOAD

$("photoUpload").addEventListener("change", async (e) => {

    const files = Array.from(e.target.files).slice(0, 4);

    photoData = await Promise.all(files.map(readFile));

    $("photoCount").textContent =
        photoData.length
        ? `${photoData.length} photo(s) selected.`
        : "No additional photos selected.";
});

// CALCULATE

function calculate() {

    const price = Number(priceInput.value);

    const downPct = Number($("downPercent").value);

    const rate = Number($("profitRate").value);

    const years = Number($("years").value);

    const item = $("itemName").value.trim();

    if (!Number.isFinite(price) || price <= 0)
        return alert("Please enter a valid price.");

    if (!Number.isFinite(downPct) || downPct < 0 || downPct > 100)
        return alert("Down payment must be between 0 and 100.");

    if (!Number.isFinite(rate) || rate < 0 || rate > 100)
        return alert("Please enter a valid annual profit rate.");

    // DOWN PAYMENT

    const down = price * downPct / 100;

    // FINANCED AMOUNT

    const finance = price - down;

    const principalYear = finance / years;

    let outstanding = finance;

    let totalProfit = 0;

    const body = $("scheduleBody");

    body.innerHTML = "";

    // REDUCING BALANCE SCHEDULE

    for (let y = 1; y <= years; y++) {

        const profit = outstanding * rate / 100;

        const yearly = principalYear + profit;

        totalProfit += profit;

        const tr = document.createElement("tr");

        [
            `Year ${y}`,
            money(principalYear),
            money(profit),
            money(yearly),
            money(yearly / 12)
        ].forEach(value => {

            const td = document.createElement("td");

            td.textContent = value;

            tr.appendChild(td);
        });

        body.appendChild(tr);

        outstanding -= principalYear;
    }

    // TOTALS

    const payable = finance + totalProfit;

    const grand = down + payable;

    // CLIENT DETAILS

    $("outClient").textContent =
        $("clientName").value.trim() || "—";

    $("outCro").textContent =
        $("croName").value.trim() || "—";

    $("outDealer").textContent =
        $("dealerName").value.trim() || "—";

    $("outPreparedBy").textContent =
        $("croName").value.trim() || "—";

    // PLAN TITLE

    $("outTitle").textContent =
        planType.value === "vehicle"
        ? "VEHICLE INSTALLMENT CALCULATOR"
        : "PROPERTY INSTALLMENT CALCULATOR";

    $("outItem").textContent =
        item
        ? (planType.value === "vehicle" ? "Vehicle: " : "Property: ") + item
        : "";

    // LOGO

    $("estimateLogo").src =
        logoData || "assets/nova-logo.webp";

    // AMOUNTS

    $("outPrice").textContent = money(price);

    $("outFinance").textContent = money(finance);

    $("outDown").textContent = money(down);

    $("outDownPercent").textContent = downPct;

    $("outRate").textContent = `${rate}% (${years}-Year Period)`;

    $("outYears").textContent = years;

    $("outPrincipal").textContent = money(finance);

    $("outProfit").textContent = money(totalProfit);

    $("outPayable").textContent = money(payable);

    $("outDownTotal").textContent = money(down);

    $("outGrand").textContent = money(grand);

    // VEHICLE PHOTOS

    const gallery = $("photoGallery");

    gallery.innerHTML = "";

    const photos = photoData.length
        ? photoData
        : ["assets/sample-car.webp"];

    photos.slice(0, 4).forEach(src => {

        const img = document.createElement("img");

        img.src = src;

        img.alt = "Client vehicle or property photo";

        gallery.appendChild(img);
    });

    $("previewWrap").hidden = false;

    $("previewWrap").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// RESET

$("calculateBtn").addEventListener("click", calculate);

$("resetBtn").addEventListener("click", () => {

    [
        "clientName",
        "croName",
        "dealerName",
        "itemName",
        "price"
    ].forEach(id => $(id).value = "");

    $("downPercent").value = 20;

    photoData = [];

    logoData = null;

    $("photoUpload").value = "";

    $("logoUpload").value = "";

    $("photoCount").textContent = "No additional photos selected.";

    $("priceWords").textContent = "Amount in words will appear here.";

    $("previewWrap").hidden = true;

    setupPeriods();
});

// CREATE ESTIMATE IMAGE

async function renderEstimateCanvas() {

    if ($("previewWrap").hidden)
        throw new Error("Calculate the plan first.");

    if (typeof html2canvas === "undefined")
        throw new Error("Image library could not load. Check internet.");

    return await html2canvas($("estimate"), {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true
    });
}

// DOWNLOAD PNG

$("imageBtn").addEventListener("click", async () => {

    const btn = $("imageBtn");

    try {

        btn.disabled = true;

        btn.textContent = "Preparing image...";

        const canvas = await renderEstimateCanvas();

        const link = document.createElement("a");

        link.download = "Nova-Installment-Estimate.png";

        link.href = canvas.toDataURL("image/png");

        link.click();

    } catch (err) {

        alert(err.message || "Image export failed.");

    } finally {

        btn.disabled = false;

        btn.textContent = "Download Image (PNG)";
    }
});

// DOWNLOAD PDF

$("pdfBtn").addEventListener("click", async () => {

    const btn = $("pdfBtn");

    try {

        btn.disabled = true;

        btn.textContent = "Preparing PDF...";

        const canvas = await renderEstimateCanvas();

        if (!window.jspdf)
            throw new Error("PDF library could not load. Check internet.");

        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF({
            orientation: "landscape",
            unit: "mm",
            format: "a4"
        });

        const margin = 7;

        const pageW = pdf.internal.pageSize.getWidth() - margin * 2;

        const pageH = pdf.internal.pageSize.getHeight() - margin * 2;

        const scale = Math.min(
            pageW / canvas.width,
            pageH / canvas.height
        );

        const w = canvas.width * scale;

        const h = canvas.height * scale;

        pdf.addImage(
            canvas.toDataURL("image/png"),
            "PNG",
            (pdf.internal.pageSize.getWidth() - w) / 2,
            (pdf.internal.pageSize.getHeight() - h) / 2,
            w,
            h
        );

        pdf.save("Nova-Installment-Estimate.pdf");

    } catch (err) {

        alert(err.message || "PDF export failed.");

    } finally {

        btn.disabled = false;

        btn.textContent = "Download PDF";
    }
});
