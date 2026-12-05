/**
 * 금액을 "12,345원" 형태로 변환한다. 로케일에 의존하지 않는다.
 * 소수는 원 단위로 반올림(half away from zero)하고, NaN/±Infinity는 RangeError.
 */
export function formatKRW(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError(`formatKRW: amount must be finite, got ${amount}`);
  }
  const rounded = Math.round(Math.abs(amount));
  // BigInt로 바꿔 1e21 이상에서도 지수 표기가 나오지 않게 한다.
  const digits = BigInt(rounded).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const sign = amount < 0 && rounded !== 0 ? "-" : "";
  return `${sign}${digits}원`;
}
