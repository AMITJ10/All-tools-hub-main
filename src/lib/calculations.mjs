const isPositiveFinite = (value) => Number.isFinite(value) && value > 0;

export function calculateBmi(weightKg, heightCm) {
  if (!isPositiveFinite(weightKg) || !isPositiveFinite(heightCm)) {
    return 0;
  }

  return weightKg / (heightCm / 100) ** 2;
}

export function calculateMifflinStJeorBmr(
  weightKg,
  heightCm,
  age,
  gender,
) {
  if (
    !isPositiveFinite(weightKg) ||
    !isPositiveFinite(heightCm) ||
    !isPositiveFinite(age)
  ) {
    return 0;
  }

  const genderAdjustment = gender === "male" ? 5 : -161;
  return 10 * weightKg + 6.25 * heightCm - 5 * age + genderAdjustment;
}

export function calculateEmi(principal, annualRatePercent, tenureMonths) {
  if (
    !isPositiveFinite(principal) ||
    !isPositiveFinite(tenureMonths) ||
    !Number.isFinite(annualRatePercent) ||
    annualRatePercent < 0
  ) {
    return 0;
  }

  const monthlyRate = annualRatePercent / 100 / 12;
  if (monthlyRate === 0) {
    return principal / tenureMonths;
  }

  const growth = (1 + monthlyRate) ** tenureMonths;
  return (principal * monthlyRate * growth) / (growth - 1);
}

export function calculateSipFutureValue(
  monthlyInvestment,
  annualRatePercent,
  tenureMonths,
) {
  if (
    !isPositiveFinite(monthlyInvestment) ||
    !isPositiveFinite(tenureMonths) ||
    !Number.isFinite(annualRatePercent) ||
    annualRatePercent < 0
  ) {
    return 0;
  }

  const monthlyRate = annualRatePercent / 100 / 12;
  if (monthlyRate === 0) {
    return monthlyInvestment * tenureMonths;
  }

  return (
    monthlyInvestment *
    (((1 + monthlyRate) ** tenureMonths - 1) / monthlyRate) *
    (1 + monthlyRate)
  );
}

export function calculateRequiredSip(
  targetAmount,
  annualRatePercent,
  tenureMonths,
) {
  if (
    !isPositiveFinite(targetAmount) ||
    !isPositiveFinite(tenureMonths) ||
    !Number.isFinite(annualRatePercent) ||
    annualRatePercent < 0
  ) {
    return 0;
  }

  const monthlyRate = annualRatePercent / 100 / 12;
  if (monthlyRate === 0) {
    return targetAmount / tenureMonths;
  }

  return (
    (targetAmount * monthlyRate) /
    (((1 + monthlyRate) ** tenureMonths - 1) * (1 + monthlyRate))
  );
}
