import { expect, test, describe } from "bun:test";
import { retry, type RetryOptions } from "./retry";

function recorder() {
  const delays: number[] = [];
  return {
    delays,
    sleep: async (ms: number) => {
      delays.push(ms);
    },
  };
}

// failures번 Error("fail N")로 실패한 뒤 성공하는 fn
function flaky(failures: number) {
  let calls = 0;
  const fn = async (attempt: number) => {
    calls++;
    if (calls <= failures) throw new Error(`fail ${calls}`);
    return `ok@${attempt}`;
  };
  return { fn, calls: () => calls };
}

describe("retry", () => {
  test("첫 시도 성공 시 sleep 없이 결과를 반환한다", async () => {
    const { delays, sleep } = recorder();
    const { fn, calls } = flaky(0);
    expect(await retry(fn, { retries: 3, sleep })).toBe("ok@1");
    expect(calls()).toBe(1);
    expect(delays).toEqual([]);
  });

  test("허용된 마지막 시도에서 성공하면 결과를 반환한다", async () => {
    const { delays, sleep } = recorder();
    const { fn, calls } = flaky(3);
    expect(await retry(fn, { retries: 3, sleep })).toBe("ok@4");
    expect(calls()).toBe(4);
    expect(delays).toHaveLength(3);
  });

  test("모두 실패하면 마지막 에러를 그대로 reject하고 retries+1번 호출한다", async () => {
    const { sleep } = recorder();
    const errors = [new Error("e1"), new Error("e2"), new Error("e3")];
    let calls = 0;
    const promise = retry(
      async () => {
        throw errors[calls++];
      },
      { retries: 2, sleep },
    );
    await expect(promise).rejects.toBe(errors[2]);
    expect(calls).toBe(3);
  });

  test("retries 0이면 한 번만 시도하고 sleep하지 않는다", async () => {
    const { delays, sleep } = recorder();
    const err = new Error("boom");
    let calls = 0;
    await expect(
      retry(
        async () => {
          calls++;
          throw err;
        },
        { retries: 0, sleep },
      ),
    ).rejects.toBe(err);
    expect(calls).toBe(1);
    expect(delays).toEqual([]);
  });

  test("기본 baseDelayMs 100에서 지연이 [100, 200, 400]이다", async () => {
    const { delays, sleep } = recorder();
    await retry(flaky(3).fn, { retries: 3, sleep });
    expect(delays).toEqual([100, 200, 400]);
  });

  test("baseDelayMs를 지정하면 그 값에서 두 배씩 늘어난다", async () => {
    const { delays, sleep } = recorder();
    await retry(flaky(3).fn, { retries: 3, baseDelayMs: 10, sleep });
    expect(delays).toEqual([10, 20, 40]);
  });

  test("maxDelayMs가 각 지연의 상한이 된다", async () => {
    const { delays, sleep } = recorder();
    await retry(flaky(4).fn, { retries: 4, baseDelayMs: 100, maxDelayMs: 250, sleep });
    expect(delays).toEqual([100, 200, 250, 250]);
  });

  test("baseDelayMs 0이면 모든 지연이 0이다", async () => {
    const { delays, sleep } = recorder();
    await retry(flaky(2).fn, { retries: 2, baseDelayMs: 0, sleep });
    expect(delays).toEqual([0, 0]);
  });

  test("fn 안의 동기 throw도 실패한 시도로 센다", async () => {
    const { delays, sleep } = recorder();
    let calls = 0;
    const fn = (attempt: number): Promise<number> => {
      calls++;
      if (calls < 3) throw new Error("sync");
      return Promise.resolve(attempt);
    };
    expect(await retry(fn, { retries: 2, sleep })).toBe(3);
    expect(delays).toEqual([100, 200]);
  });

  test("동기 throw로 모두 실패하면 마지막 에러를 reject한다", async () => {
    const { sleep } = recorder();
    const err = new Error("sync-last");
    const fn = (): Promise<never> => {
      throw err;
    };
    await expect(retry(fn, { retries: 1, sleep })).rejects.toBe(err);
  });

  test("fn에 attempt가 1부터 전달된다", async () => {
    const { sleep } = recorder();
    const seen: number[] = [];
    await expect(
      retry(
        async (attempt) => {
          seen.push(attempt);
          throw new Error("x");
        },
        { retries: 3, sleep },
      ),
    ).rejects.toThrow("x");
    expect(seen).toEqual([1, 2, 3, 4]);
  });

  test("기본 sleep이 실제로 대기한다", async () => {
    const start = performance.now();
    await retry(flaky(1).fn, { retries: 1, baseDelayMs: 20 });
    expect(performance.now() - start).toBeGreaterThanOrEqual(15);
  });

  describe("잘못된 옵션은 RangeError로 reject된다", () => {
    const cases: [string, RetryOptions][] = [
      ["retries 음수", { retries: -1 }],
      ["retries 정수 아님", { retries: 1.5 }],
      ["retries NaN", { retries: NaN }],
      ["retries Infinity", { retries: Infinity }],
      ["baseDelayMs 음수", { retries: 1, baseDelayMs: -1 }],
      ["baseDelayMs NaN", { retries: 1, baseDelayMs: NaN }],
      ["maxDelayMs 음수", { retries: 1, maxDelayMs: -1 }],
      ["maxDelayMs NaN", { retries: 1, maxDelayMs: NaN }],
    ];
    for (const [name, options] of cases) {
      test(name, async () => {
        let called = false;
        const promise = retry(async () => {
          called = true;
          return 1;
        }, options);
        await expect(promise).rejects.toBeInstanceOf(RangeError);
        expect(called).toBe(false);
      });
    }
  });
});
