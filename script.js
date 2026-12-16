
// ELEMENTS

const planType = document.getElementById("planType");
const priceInput = document.getElementById("price");
const downInput = document.getElementById("down");
const rateInput = document.getElementById("rate");
const yearsSelect = document.getElementById("years");
const output = document.getElementById("output");

// CURRENCY FORMAT

function formatPKR(amount) {
    return "PKR " + Math.round(amount).toLocaleString("en-PK");
}

// PLAN SETTINGS

function setPeriods() {

    const isVehicle = planType.value === "vehicle";
    const maxYears = isVehicle ? 7 : 20;

    yearsSelect.innerHTML = "";

    for (let i = 1; i <= maxYears; i++) {

        const option = document.createElement("option");

        option.value = i;
        option.textContent = i + (i === 1 ? " Year" : " Years");

        yearsSelect.appendChild(option);
    }

    document.getElementById("pageTitle").textContent =
        isVehicle
        ? "Vehicle Installment Calculator"
        : "Property Installment Calculator";

    document.getElementById("pageSubtitle").textContent =
        isVehicle
        ? "Calculate vehicle installments, profit and total payable amount."
        : "Calculate property installments, profit and total payable amount.";

    document.getElementById("priceLabel").textContent =
        isVehicle ? "Vehicle Price (PKR)" : "Property Price (PKR)";

    document.getElementById("summaryPriceLabel").textContent =
        isVehicle ? "Vehicle Price" : "Property Price";

    document.getElementById("periodHint").textContent =
        isVehicle ? "Select 1 to 7 years" : "Select 1 to 20 years";

    rateInput.value = isVehicle ? 8 : 7;

    output.hidden = true;
}

// CALCULATE INSTALLMENT

function calculate() {

    const price = Number(priceInput.value);
    const downPercent = Number(downInput.value);
    const annualRate = Number(rateInput.value);
    const duration = Number(yearsSelect.value);

    // VALIDATION

    if (!Number.isFinite(price) || price <= 0) {
        alert("Please enter a valid price.");
        return;
    }

    if (!Number.isFinite(downPercent) ||
        downPercent < 0 || downPercent > 100) {
        alert("Down Payment must be between 0 and 100.");
        return;
    }

    if (!Number.isFinite(annualRate) ||
        annualRate < 0 || annualRate > 100) {
        alert("Please enter a valid profit rate.");
        return;
    }

    // DOWN PAYMENT

    const downPayment = price * downPercent / 100;

    // FINANCED AMOUNT

    const financedAmount = price - downPayment;

    // YEARLY PROFIT

    const yearlyProfit = financedAmount * annualRate / 100;

    // YEARLY PRINCIPAL

    const yearlyPrincipal = financedAmount / duration;

    // YEARLY PAYABLE

    const yearlyPayable = yearlyPrincipal + yearlyProfit;

    // MONTHLY INSTALLMENT

    const monthlyInstallment = yearlyPayable / 12;

    // TOTALS

    const totalPrincipal = financedAmount;

    const totalProfit = yearlyProfit * duration;

    const payableWithProfit = totalPrincipal + totalProfit;

    const grandTotal = downPayment + payableWithProfit;

    // SUMMARY CARDS

    document.getElementById("summaryPrice").textContent =
        formatPKR(price);

    document.getElementById("summaryDown").textContent =
        formatPKR(downPayment);

    document.getElementById("summaryFinance").textContent =
        formatPKR(financedAmount);

    document.getElementById("summaryRate").textContent =
        annualRate + "%";

    // INSTALLMENT SCHEDULE

    const scheduleBody = document.getElementById("scheduleBody");

    scheduleBody.innerHTML = "";

    for (let year = 1; year <= duration; year++) {

        const row = document.createElement("tr");

        const values = [
            "Year " + year,
            formatPKR(yearlyPrincipal),
            formatPKR(yearlyProfit),
            formatPKR(yearlyPayable),
            formatPKR(monthlyInstallment)
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        scheduleBody.appendChild(row);
    }

    // TOTAL SUMMARY

    document.getElementById("totalPrincipal").textContent =
        formatPKR(totalPrincipal);

    document.getElementById("totalProfit").textContent =
        formatPKR(totalProfit);

    document.getElementById("payableWithProfit").textContent =
        formatPKR(payableWithProfit);

    document.getElementById("totalDown").textContent =
        formatPKR(downPayment);

    document.getElementById("grandTotal").textContent =
        formatPKR(grandTotal);

    // SHOW RESULT

    output.hidden = false;
}

// RESET

function resetCalculator() {

    priceInput.value = "";
    downInput.value = 20;

    setPeriods();

    output.hidden = true;
}

// EVENT LISTENERS

planType.addEventListener("change", setPeriods);

document.getElementById("calculateBtn")
    .addEventListener("click", calculate);

document.getElementById("resetBtn")
    .addEventListener("click", resetCalculator);

document.getElementById("printBtn")
    .addEventListener("click", () => window.print());

// INITIAL SETTINGS

setPeriods();
