const PHONE_PATTERN = /^(01[016789])(-?)(\d{3,4})\2(\d{4})$/;

/**
 * 한국 휴대전화 번호의 가운데 묶음을 자릿수만큼 `*`로 가린다. 원래 형식(하이픈 유무)은 유지한다.
 * 앞뒤 공백은 제거하고, 지원하지 않는 형식이면 Error를 던진다.
 */
export function maskPhone(phone: string): string {
  const match = PHONE_PATTERN.exec(phone.trim());
  if (!match) {
    throw new Error("Invalid Korean mobile phone number");
  }
  const [, prefix, separator, middle, last] = match;
  return `${prefix}${separator}${"*".repeat(middle.length)}${separator}${last}`;
}
