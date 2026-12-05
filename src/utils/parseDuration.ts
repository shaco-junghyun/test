const DURATION_PATTERN = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/;

/**
 * "1h30m15s" 형식의 문자열을 총 초로 변환한다.
 * 단위는 소문자 h, m, s만, 각 한 번씩, h → m → s 순서. 잘못된 입력은 Error를 던진다.
 */
export function parseDuration(input: string): number {
  const trimmed = input.trim();
  const match = DURATION_PATTERN.exec(trimmed);
  if (trimmed === "" || match === null) {
    throw new Error(`Invalid duration: ${JSON.stringify(input)}`);
  }
  const [, h, m, s] = match;
  const total = Number(h ?? 0) * 3600 + Number(m ?? 0) * 60 + Number(s ?? 0);
  if (!Number.isSafeInteger(total)) {
    throw new Error(`Invalid duration: ${JSON.stringify(input)}`);
  }
  return total;
}
