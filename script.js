
// ELEMENTS

const planType = document.getElementById("planType");
const years = document.getElementById("years");
const rate = document.getElementById("rate");

const results = document.getElementById("results");

// PLAN SETTINGS

function setPeriods() {

    const max = planType.value === "vehicle" ? 7 : 20;

    years.innerHTML = "";

    for (let i = 1; i <= max; i++) {

        const option = document.createElement("option");

        option.value = i;

        option.textContent =
            i + (i === 1 ? " Year" : " Years");

        years.appendChild(option);
    }

    if (planType.value === "vehicle") {

        rate.value = 8;

        document.getElementById("periodHint").textContent =
            "Vehicle: 1 to 7 years";

    } else {

        rate.value = 7;

        document.getElementById("periodHint").textContent =
            "Property: 1 to 20 years";
    }

    results.style.display = "none";
}

// CHANGE PLAN

planType.addEventListener("change", setPeriods);

setPeriods();

// CURRENCY FORMAT

function formatPKR(amount) {

    return "PKR " + Math.round(amount).toLocaleString("en-PK");

}

// CALCULATE INSTALLMENT

function calculate() {

    const price = Number(
        document.getElementById("price").value
    );

    const downPercent = Number(
        document.getElementById("down").value
    );

    const profitRate = Number(rate.value);

    const duration = Number(years.value);

    // VALIDATION

    if (!Number.isFinite(price) || price <= 0) {

        alert("Please enter a valid price.");

        return;
    }

    if (
        !Number.isFinite(downPercent) ||
        downPercent < 0 ||
        downPercent > 100 ||
        !Number.isFinite(profitRate) ||
        profitRate < 0 ||
        profitRate > 100
    ) {

        alert("Please enter valid percentage values.");

        return;
    }

    // DOWN PAYMENT

    const downPayment =
        price * downPercent / 100;

    // FINANCED AMOUNT

    const financedAmount =
        price - downPayment;

    // TOTAL PROFIT

    const totalProfit =
        financedAmount * profitRate / 100 * duration;

    // INSTALLMENT TOTAL

    const installmentTotal =
        financedAmount + totalProfit;

    // TOTAL PAYABLE

    const totalPayable =
        downPayment + installmentTotal;

    // MONTHLY INSTALLMENT

    const monthlyInstallment =
        installmentTotal / (duration * 12);

    // DISPLAY RESULTS

    document.getElementById("rPrice").textContent =
        formatPKR(price);

    document.getElementById("rDown").textContent =
        formatPKR(downPayment);

    document.getElementById("rFinance").textContent =
        formatPKR(financedAmount);

    document.getElementById("rProfit").textContent =
        formatPKR(totalProfit);

    document.getElementById("rTotal").textContent =
        formatPKR(totalPayable);

    document.getElementById("rMonthly").textContent =
        formatPKR(monthlyInstallment);

    // DETAILS

    document.getElementById("dPlan").textContent =
        planType.value === "vehicle"
            ? "Vehicle Installment"
            : "Property Installment";

    document.getElementById("dDuration").textContent =
        duration + (duration === 1 ? " Year" : " Years");

    document.getElementById("dRate").textContent =
        profitRate + "% Per Year";

    document.getElementById("dInstallments").textContent =
        formatPKR(installmentTotal);

    // SHOW RESULTS

    results.style.display = "block";
}

// RESET CALCULATOR

function resetCalculator() {

    document.getElementById("price").value = "";

    document.getElementById("down").value = 20;

    setPeriods();

    results.style.display = "none";
}

// BUTTON EVENTS

document.getElementById("calculateBtn")
    .addEventListener("click", calculate);

document.getElementById("resetBtn")
    .addEventListener("click", resetCalculator);

document.getElementById("printBtn")
    .addEventListener("click", () => window.print());
