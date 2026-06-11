import { FixedAsset } from '../types';

export interface DepreciationScheduleLine {
  year: number;
  openingBookValue: number;
  depreciationAmount: number;
  accumulatedDepreciation: number;
  closingBookValue: number;
}

export function computeStraightLineSchedule(asset: FixedAsset): DepreciationScheduleLine[] {
  const annualDepr = (asset.purchaseCost - asset.salvageValue) / asset.usefulLifeYears;
  const lines: DepreciationScheduleLine[] = [];
  let accumulated = 0;
  let bookValue = asset.purchaseCost;

  for (let yr = 1; yr <= asset.usefulLifeYears; yr++) {
    const depr = Math.min(annualDepr, bookValue - asset.salvageValue);
    accumulated += depr;
    const closing = bookValue - depr;
    lines.push({
      year: yr,
      openingBookValue: bookValue,
      depreciationAmount: depr,
      accumulatedDepreciation: accumulated,
      closingBookValue: closing,
    });
    bookValue = closing;
    if (bookValue <= asset.salvageValue) break;
  }

  return lines;
}

export function computeDecliningBalanceSchedule(asset: FixedAsset): DepreciationScheduleLine[] {
  const rate = (2 / asset.usefulLifeYears); // double declining rate
  const lines: DepreciationScheduleLine[] = [];
  let accumulated = 0;
  let bookValue = asset.purchaseCost;

  for (let yr = 1; yr <= asset.usefulLifeYears; yr++) {
    let depr = bookValue * rate;
    // Switch to straight-line in final years if it gives higher depreciation
    const remainingYears = asset.usefulLifeYears - yr + 1;
    const slDepr = (bookValue - asset.salvageValue) / remainingYears;
    if (slDepr > depr) depr = slDepr;
    depr = Math.min(depr, bookValue - asset.salvageValue);
    if (depr <= 0) break;

    accumulated += depr;
    const closing = bookValue - depr;
    lines.push({
      year: yr,
      openingBookValue: bookValue,
      depreciationAmount: depr,
      accumulatedDepreciation: accumulated,
      closingBookValue: closing,
    });
    bookValue = closing;
    if (bookValue <= asset.salvageValue) break;
  }

  return lines;
}

export function getDepreciationSchedule(asset: FixedAsset): DepreciationScheduleLine[] {
  return asset.depreciationMethod === 'Straight-Line'
    ? computeStraightLineSchedule(asset)
    : computeDecliningBalanceSchedule(asset);
}

export function getAnnualDepreciation(asset: FixedAsset): number {
  if (asset.depreciationMethod === 'Straight-Line') {
    return (asset.purchaseCost - asset.salvageValue) / asset.usefulLifeYears;
  }
  return asset.currentBookValue * (2 / asset.usefulLifeYears);
}
