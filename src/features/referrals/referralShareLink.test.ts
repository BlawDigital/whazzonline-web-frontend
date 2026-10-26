import { it, expect } from "vitest";
import { referralShareLink } from "./referralShareLink";
it("replaces a stale localhost referral origin with the app's current public origin", () => {
  expect(
    referralShareLink(
      "http://localhost:5173/ref/abcdefgh1234",
      "https://whazzonline.com",
    ),
  ).toBe("https://whazzonline.com/ref/abcdefgh1234");
  expect(
    referralShareLink(
      "https://wrong.example/ref/abcdefgh1234?token=private",
      "https://whazzonline.com",
    ),
  ).toBe("https://whazzonline.com/ref/abcdefgh1234");
  expect(
    referralShareLink("javascript:alert(1)", "https://whazzonline.com"),
  ).toBe("");
});
