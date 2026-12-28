
const $ = id => document.getElementById(id);

const priceInput = $("price");
const planType = $("planType");

// ===================================
// COMPANY ASSETS
// ===================================

const COMPANY_LOGO = "./logo.png";
const DEFAULT_PICTURE = "./new year offer 5 mrkup.jpeg";

let optionalPhotos = [];

// ===================================
// PLAN CONFIGURATION
// ===================================

const PLAN_SETTINGS = {
    vehicle: {
        label: "Vehicle Name & Model",
        placeholder: "Honda Civic 2015 / Honda Bike",
        price: "Vehicle Price (PKR)",
        rate: 8,
        maximum: 7,
        title: "VEHICLE INSTALLMENT CALCULATOR",
        item: "Vehicle"
    },

    property: {
        label: "Property / Plot / Project",
        placeholder: "Residential Plot / House",
        price: "Property Price (PKR)",
        rate: 7,
        maximum: 20,
        title: "PROPERTY INSTALLMENT CALCULATOR",
        item: "Property"
    },

    construction: {
        label: "Construction Material Name",
        placeholder: "Cement / Steel / Bricks",
        price: "Material Price (PKR)",
        rate: 7,
        maximum: 20,
        title: "CONSTRUCTION MATERIAL INSTALLMENT CALCULATOR",
        item: "Construction Material"
    },

    machinery: {
        label: "Machinery / Equipment Name",
        placeholder: "Excavator / Crane / Loader",
        price: "Machinery Price (PKR)",
        rate: 8,
        maximum: 7,
        title: "HEAVY MACHINERY INSTALLMENT CALCULATOR",
        item: "Heavy Machinery"
    }
};

function getCurrentPlan() {
    return PLAN_SETTINGS[planType.value] || PLAN_SETTINGS.vehicle;
}

// ===================================
// AMOUNT IN WORDS
// ===================================

function amountWords(value) {

    let n = Math.floor(Number(value));

    if (!Number.isSafeInteger(n) || n < 0) {
        return "Enter a valid amount";
    }

    if (n === 0) return "Zero Rupees Only";

    const ones = [
        "", "One", "Two", "Three", "Four",
        "Five", "Six", "Seven", "Eight", "Nine",
        "Ten", "Eleven", "Twelve", "Thirteen",
        "Fourteen", "Fifteen", "Sixteen",
        "Seventeen", "Eighteen", "Nineteen"
    ];

    const tens = [
        "", "", "Twenty", "Thirty", "Forty",
        "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"
    ];

    function convert(num) {

        if (num < 20) return ones[num];

        if (num < 100) {
            return tens[Math.floor(num / 10)] +
                (num % 10 ? " " + ones[num % 10] : "");
        }

        return ones[Math.floor(num / 100)] +
            " Hundred" +
            (num % 100 ? " " + convert(num % 100) : "");
    }

    const units = [
        [1000000000, "Arab"],
        [10000000, "Crore"],
        [100000, "Lakh"],
        [1000, "Thousand"],
        [1, ""]
    ];

    const result = [];

    for (const [value, name] of units) {

        if (n >= value) {

            const count = Math.floor(n / value);

            result.push(
                convert(count) + (name ? " " + name : "")
            );

            n %= value;
        }
    }

    return result.join(" ") + " Rupees Only";
}

priceInput.addEventListener("input", () => {

    $("priceWords").textContent =
        priceInput.value
            ? amountWords(priceInput.value)
            : "Amount in words will appear here.";
});

// ===================================
// MONEY FORMAT
// ===================================

function money(amount) {

    return "PKR " +
        Math.round(amount).toLocaleString("en-PK");
}

// ===================================
// PLAN TYPE SETTINGS
// ===================================

function setupPeriods() {

    const config = getCurrentPlan();

    $("itemLabel").childNodes[0].textContent =
        config.label + " ";

    $("itemName").placeholder = config.placeholder;

    $("priceLabel").textContent = config.price;

    $("profitRate").value = config.rate;

    const years = $("years");

    years.innerHTML = "";

    for (let i = 1; i <= config.maximum; i++) {

        const option = document.createElement("option");

        option.value = i;

        option.textContent =
            `${i} ${i === 1 ? "Year" : "Years"}`;

        years.appendChild(option);
    }
}

planType.addEventListener("change", setupPeriods);

setupPeriods();

// ===================================
// OPTIONAL PHOTO UPLOAD
// ===================================

function readFile(file) {

    return new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);

        reader.onerror = reject;

        reader.readAsDataURL(file);
    });
}

$("photoUpload").addEventListener("change", async event => {

    const files = Array.from(event.target.files);

    if (files.length > 4) {
        alert("Maximum 4 photos allowed.");
    }

    const selected = files.slice(0, 4);

    try {

        optionalPhotos = await Promise.all(
            selected.map(readFile)
        );

        $("photoStatus").textContent =
            optionalPhotos.length
                ? `${optionalPhotos.length} optional photo(s) selected.`
                : "Default company picture will be used.";

    } catch (error) {

        alert("Unable to load selected photos.");

        optionalPhotos = [];

        event.target.value = "";
    }
});

// ===================================
// DISPLAY PHOTOS
// ===================================

function displayPhotos() {

    const gallery = $("photoGallery");

    gallery.innerHTML = "";

    const photos = optionalPhotos.length
        ? optionalPhotos
        : [DEFAULT_PICTURE];

    photos.forEach(source => {

        const img = document.createElement("img");

        img.src = source;
        img.alt = "Vehicle / Property / Machinery";

        gallery.appendChild(img);
    });
}






// function displayPhotos() {

//     const gallery = $("photoGallery");

//     gallery.innerHTML = "";

//     const photos = optionalPhotos.length
//         ? optionalPhotos
//         : [DEFAULT_PICTURE];

//     photos.forEach(source => {

//         const img = document.createElement("img");

//         img.alt = "Nova Prestige Empire Asset Photo";
//         img.loading = "eager";

//         img.src = source;

//         img.onerror = () => {
//             console.error("Image failed to load:", source);
//         };

//         gallery.appendChild(img);
//     });
// }









// ===================================
// CALCULATE INSTALLMENT
// ===================================

function calculate() {

    const price = Number(priceInput.value);
    const downPercent = Number($("downPercent").value);
    const rate = Number($("profitRate").value);
    const years = Number($("years").value);
    const item = $("itemName").value.trim();

    const config = getCurrentPlan();

    if (!Number.isFinite(price) || price <= 0) {
        alert("Please enter a valid price.");
        return;
    }

    if (!Number.isFinite(downPercent) ||
        downPercent < 0 || downPercent > 100) {
        alert("Down payment must be between 0 and 100.");
        return;
    }

    if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
        alert("Please enter a valid profit rate.");
        return;
    }

    if (!Number.isInteger(years) ||
        years < 1 || years > config.maximum) {
        alert("Please select a valid installment period.");
        return;
    }

    if (!item) {
        alert("Please enter the vehicle, property, material or machinery name.");
        return;
    }

    // DOWN PAYMENT

    const downPayment = price * downPercent / 100;

    // FINANCED AMOUNT

    const financed = price - downPayment;

    const yearlyPrincipal = financed / years;

    let outstanding = financed;
    let totalProfit = 0;

    const scheduleBody = $("scheduleBody");

    scheduleBody.innerHTML = "";

    // YEARLY REDUCING BALANCE PROFIT

    for (let year = 1; year <= years; year++) {

        const profit = outstanding * rate / 100;

        const yearlyPayable = yearlyPrincipal + profit;

        totalProfit += profit;

        const monthlyInstallment = yearlyPayable / 12;

        const tr = document.createElement("tr");

        const values = [
            `Year ${year}`,
            money(yearlyPrincipal),
            money(profit),
            money(yearlyPayable),
            money(monthlyInstallment)
        ];

        values.forEach(value => {

            const td = document.createElement("td");

            td.textContent = value;

            tr.appendChild(td);
        });

        scheduleBody.appendChild(tr);

        outstanding -= yearlyPrincipal;
    }

    // TOTAL CALCULATION

    const totalPrincipal = financed;

    const payableWithProfit = financed + totalProfit;

    const grandTotal = downPayment + payableWithProfit;

    // CLIENT DETAILS

    $("outClient").textContent =
        $("clientName").value.trim() || "—";

    $("outCro").textContent =
        $("croName").value.trim() || "—";

    $("outDealer").textContent =
        $("dealerName").value.trim() || "—";

    $("outPreparedBy").textContent =
        $("croName").value.trim() || "—";

    // DYNAMIC PLAN TITLE

    $("outTitle").textContent = config.title;

    $("outItem").textContent =
        `${config.item}: ${item}`;

    // COMPANY LOGO

    $("estimateLogo").src = COMPANY_LOGO;

    // FINANCIAL DETAILS

    $("outPrice").textContent = money(price);

    $("outFinance").textContent = money(financed);

    $("outDown").textContent = money(downPayment);

    $("outDownPercent").textContent = downPercent;

    $("outRate").textContent =
        `${rate}% (${years}-Year Period)`;

    $("outYears").textContent = years;

    $("outPrincipal").textContent = money(totalPrincipal);

    $("outProfit").textContent = money(totalProfit);

    $("outPayable").textContent = money(payableWithProfit);

    $("outDownTotal").textContent = money(downPayment);

    $("outGrand").textContent = money(grandTotal);

    // PHOTOS

    displayPhotos();

    // SHOW RESULT

    $("previewWrap").hidden = false;

    $("previewWrap").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ===================================
// RESET
// ===================================

$("calculateBtn").addEventListener("click", calculate);

$("resetBtn").addEventListener("click", () => {

    $("clientName").value = "";
    $("croName").value = "";
    $("dealerName").value = "";
    $("itemName").value = "";
    $("price").value = "";

    $("priceWords").textContent =
        "Amount in words will appear here.";

    $("downPercent").value = 20;

    optionalPhotos = [];

    $("photoUpload").value = "";

    $("photoStatus").textContent =
        "Default company picture will be used.";

    $("previewWrap").hidden = true;

    setupPeriods();
});

// ===================================
// WAIT FOR ALL ESTIMATE IMAGES
// ===================================

async function waitForImages(container) {

    const images = Array.from(container.querySelectorAll("img"));

    await Promise.all(images.map(img => {

        if (img.complete && img.naturalWidth > 0) {
            return Promise.resolve();
        }

        return new Promise((resolve, reject) => {

            img.onload = resolve;

            img.onerror = () => reject(
                new Error("An estimate image could not be loaded. Check image file names.")
            );
        });
    }));
}





// async function waitForImages(container) {

//     const images = Array.from(
//         container.querySelectorAll("img")
//     );

//     await Promise.all(images.map(async img => {

//         if (!img.complete) {

//             await new Promise((resolve, reject) => {

//                 img.onload = resolve;

//                 img.onerror = () => reject(
//                     new Error("Image could not load: " + img.src)
//                 );

//             });
//         }

//         if (img.naturalWidth === 0) {
//             throw new Error(
//                 "Image file not found: " + img.src
//             );
//         }

//         if (img.decode) {
//             await img.decode();
//         }

//     }));
// }








// ===================================
// CREATE LANDSCAPE ESTIMATE CANVAS
// ===================================

async function createCanvas() {

    if ($("previewWrap").hidden) {
        throw new Error("Please calculate the installment first.");
    }

    if (typeof html2canvas === "undefined") {
        throw new Error("Image library not loaded. Check internet.");
    }

    const estimate = $("estimate");

    estimate.classList.add("export-landscape");

    try {

        $("estimateLogo").src = COMPANY_LOGO;

        await waitForImages(estimate);

        await new Promise(resolve => setTimeout(resolve, 300));

        const width = estimate.scrollWidth;
        const height = estimate.scrollHeight;

        return await html2canvas(estimate, {

            scale: 3,

            width: width,
            height: height,

            windowWidth: Math.max(window.innerWidth, width),
            windowHeight: Math.max(window.innerHeight, height),

            backgroundColor: "#ffffff",

            useCORS: true,
            logging: false,

            scrollX: 0,
            scrollY: 0

        });

    } finally {

        estimate.classList.remove("export-landscape");
    }
}

// ===================================
// DOWNLOAD IMAGE - PNG
// ===================================

$("imageBtn").addEventListener("click", async () => {

    const button = $("imageBtn");

    try {

        button.disabled = true;
        button.textContent = "Creating Image...";

        const canvas = await createCanvas();

        const link = document.createElement("a");

        link.download = "Nova-Installment-Estimate.png";

        link.href = canvas.toDataURL("image/png");

        link.click();

    } catch (error) {

        alert(error.message || "Image download failed.");

        console.error(error);

    } finally {

        button.disabled = false;
        button.textContent = "Download Image";
    }
});

// ===================================
// DOWNLOAD PDF - MULTI PAGE A4
// ===================================

$("pdfBtn").addEventListener("click", async () => {

    const button = $("pdfBtn");

    try {

        button.disabled = true;
        button.textContent = "Creating PDF...";

        const canvas = await createCanvas();

        if (!window.jspdf) {
            throw new Error("PDF library not loaded. Check internet.");
        }

        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF({
            orientation: "landscape",
            unit: "mm",
            format: "a4",
            compress: true
        });

        const margin = 8;

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        const usableWidth = pageWidth - margin * 2;
        const usableHeight = pageHeight - margin * 2;

        // Fit the complete width.
        // Split the height over multiple pages without cropping.

        const scale = usableWidth / canvas.width;

        const pageImageHeight = usableHeight / scale;

        const pageCount = Math.ceil(
            canvas.height / pageImageHeight
        );

        for (let page = 0; page < pageCount; page++) {

            if (page > 0) {
                pdf.addPage("a4", "landscape");
            }

            const sourceY = page * pageImageHeight;

            const sourceHeight = Math.min(
                pageImageHeight,
                canvas.height - sourceY
            );

            const pageCanvas = document.createElement("canvas");

            pageCanvas.width = canvas.width;

            pageCanvas.height = Math.ceil(sourceHeight);

            const context = pageCanvas.getContext("2d");

            context.fillStyle = "#ffffff";

            context.fillRect(
                0,
                0,
                pageCanvas.width,
                pageCanvas.height
            );

            context.drawImage(
                canvas,
                0,
                sourceY,
                canvas.width,
                sourceHeight,
                0,
                0,
                canvas.width,
                sourceHeight
            );

            const imageData = pageCanvas.toDataURL("image/jpeg", 0.96);

            pdf.addImage(
                imageData,
                "JPEG",
                margin,
                margin,
                usableWidth,
                sourceHeight * scale,
                undefined,
                "FAST"
            );
        }

        pdf.save("Nova-Installment-Estimate.pdf");

    } catch (error) {

        alert(error.message || "PDF download failed.");

        console.error(error);

    } finally {

        button.disabled = false;
        button.textContent = "Download PDF";
    }
});
