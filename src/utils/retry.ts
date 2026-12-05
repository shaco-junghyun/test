export type RetryOptions = {
  /** 첫 실패 이후 재시도 횟수 (총 시도 횟수 = retries + 1). 0 이상의 정수. */
  retries: number;
  /** 첫 재시도 전 대기 시간(ms). 기본 100. */
  baseDelayMs?: number;
  /** 각 대기 시간의 상한(ms). 기본 Infinity. */
  maxDelayMs?: number;
  /** 대기 함수. 테스트에서 지연을 기록하기 위해 주입한다. */
  sleep?: (ms: number) => Promise<void>;
};

const defaultSleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

function assertDelay(name: string, value: number) {
  if (Number.isNaN(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative number, got ${value}`);
  }
}

/**
 * fn을 최대 retries + 1번 실행한다. 실패하면 min(baseDelayMs * 2^(k-1), maxDelayMs)만큼
 * 기다린 뒤 재시도한다. 모두 실패하면 마지막 에러를 그대로 reject한다.
 * 잘못된 옵션은 RangeError로 reject된다 (동기 throw 아님).
 */
export async function retry<T>(
  fn: (attempt: number) => Promise<T>,
  options: RetryOptions,
): Promise<T> {
  const {
    retries,
    baseDelayMs = 100,
    maxDelayMs = Infinity,
    sleep = defaultSleep,
  } = options;

  if (!Number.isInteger(retries) || retries < 0) {
    throw new RangeError(`retries must be a non-negative integer, got ${retries}`);
  }
  assertDelay("baseDelayMs", baseDelayMs);
  assertDelay("maxDelayMs", maxDelayMs);

  for (let attempt = 1; ; attempt++) {
    try {
      return await fn(attempt);
    } catch (error) {
      if (attempt > retries) throw error;
      await sleep(Math.min(baseDelayMs * 2 ** (attempt - 1), maxDelayMs));
    }
  }
}
