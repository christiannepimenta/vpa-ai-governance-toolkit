const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  { assess } = require("../docs/model");
for (const [values, priority] of [
  [[0, 0, 0, 0, 0, 0], "Baixa"],
  [[1, 1, 1, 0, 0, 0], "Baixa"],
  [[1, 1, 1, 1, 0, 0], "Média"],
  [[2, 1, 1, 1, 1, 1], "Média"],
  [[2, 1, 1, 2, 1, 1], "Alta"],
  [[2, 2, 2, 2, 2, 2], "Alta"],
])
  test(values.join(), () => assert.equal(assess(values).priority, priority));
for (const i of [1, 2, 4, 5])
  test("gatilho " + i, () => {
    let v = Array(6).fill(0);
    v[i] = 2;
    assert.equal(assess(v).priority, "Alta");
  });
test("inválidos", () => {
  for (const v of [null, [], [0, 1, 2, 0, 0, 3], [0, 1, 2, 0, 0, "0"]])
    assert.throws(() => assess(v));
});
test("API", async (t) => {
  const s = require("../server");
  s.listen(0, "127.0.0.1");
  await new Promise((r) => s.once("listening", r));
  t.after(() => s.close());
  const url = "http://127.0.0.1:" + s.address().port + "/api/v1/";
  assert.equal((await (await fetch(url + "dimensions")).json()).length, 6);
  for (const [body, status] of [
    ['{"values":[1,0,0,0,0,0]}', 200],
    ["{}", 400],
    ["x".repeat(3000), 413],
  ])
    assert.equal(
      (await fetch(url + "assess", { method: "POST", body })).status,
      status,
    );
});
