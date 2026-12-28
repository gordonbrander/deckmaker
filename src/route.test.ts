import assert from "node:assert/strict";
import { test } from "node:test";
import { formatRoute, navigateByKey, parseRoute } from "./route.ts";

const ids = ["intro", "", "end"];

test("parseRoute", () => {
  const cases: [string, number][] = [
    ["", 0],
    ["#", 0],
    ["#end", 0],
    ["#?id=end", 2],
    ["#?id=missing", 0],
    ["#?n=2", 1],
    ["#?n=2&id=end", 2],
    ["#?n=0", 0],
    ["#?n=-1", 0],
    ["#?n=99", 2],
    ["#?n=x", 0],
    ["#?n=", 0],
  ];
  for (const [hash, index] of cases) {
    assert.equal(parseRoute(hash, ids), index, hash);
  }
  assert.equal(parseRoute("#?n=3", []), 0);
});

test("formatRoute", () => {
  assert.equal(formatRoute("", 0, ids), "#?id=intro");
  assert.equal(formatRoute("#?id=intro", 1, ids), "#?n=2");
  assert.equal(formatRoute("#?n=2&debug=1", 2, ids), "#?debug=1&id=end");
});

test("ids survive a round trip", () => {
  const odd = ["a b", "x&n=1", "é"];
  odd.forEach((_, i) => assert.equal(parseRoute(formatRoute("", i, odd), odd), i));
});

test("navigateByKey", () => {
  for (const key of ["ArrowRight", "ArrowDown", "PageDown", " "]) {
    assert.equal(navigateByKey(key, 0, 3), 1, key);
    assert.equal(navigateByKey(key, 2, 3), 2, `${key} stops at the last page`);
  }
  for (const key of ["ArrowLeft", "ArrowUp", "PageUp"]) {
    assert.equal(navigateByKey(key, 2, 3), 1, key);
    assert.equal(navigateByKey(key, 0, 3), 0, `${key} stops at the first page`);
  }
  assert.equal(navigateByKey("Home", 2, 3), 0);
  assert.equal(navigateByKey("End", 0, 3), 2);
  assert.equal(navigateByKey("a", 1, 3), undefined);
});
