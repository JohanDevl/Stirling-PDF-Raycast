import { expect, test } from "vitest";
import { isPageList, isPositiveInteger, isSize, isSplitPoints, sortSplitPoints } from "../src/lib/validation";

test.each(["1", "1,3,5-9", " 2, 5 ", "3-", "all", "2n+1", "n"])("accepts pages %s", (value) => {
  expect(isPageList(value)).toBe(true);
});

test.each(["", " ", ",", "1,,2", "a", "1;2", "-3", "1-2-3"])("rejects pages %j", (value) => {
  expect(isPageList(value)).toBe(false);
});

test.each([
  ["10MB", true],
  ["500 kb", true],
  ["1.5", true],
  ["0MB", false],
  ["MB", false],
  ["10TB", false],
])("size %s is %s", (value, expected) => {
  expect(isSize(value)).toBe(expected);
});

test.each([
  ["3", true],
  ["0", false],
  ["1.5", false],
  ["", false],
])("whole number %j is %s", (value, expected) => {
  expect(isPositiveInteger(value)).toBe(expected);
});

test("split points are plain pages, sent in ascending order", () => {
  expect(isSplitPoints("5, 2")).toBe(true);
  expect(isSplitPoints("2-5")).toBe(false);
  expect(sortSplitPoints("10,5,2,5")).toBe("2,5,10");
});
