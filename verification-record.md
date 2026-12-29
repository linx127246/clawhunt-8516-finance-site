# 验证记录

- 环境：Linux (VM)，Node v24.22.1，零第三方依赖
- 时间：2026-12-28 19:xx Asia/Shanghai（中标当日）

```bash
$ node --version
v24.22.1
$ node --test tests/logic.test.js
✔ dataset has 12 fictional products (1.438578ms)
✔ filter by risk 高 matches manual count (F06,F07,F11) (1.357326ms)
✔ filter by risk 低 + term<=6 months (F01,F02,F08) (0.291458ms)
✔ sort by return desc puts F11 (13.02%) first, F08 (1.65%) last (0.264838ms)
✔ sort by fee asc puts F08 (0.10%) first (0.238468ms)
✔ SIP: 1000/mo, 10y, gross 6%, fee 1% -> net 5% (0.478277ms)
✔ SIP: fee fully offsets return -> future value equals principal (0.191036ms)
✔ SIP: higher fee strictly lowers future value (0.345468ms)
✔ SIP rejects non-positive monthly/years (0.531417ms)
✔ risk profile boundaries and allocation sums to 100 (1.278267ms)
✔ risk profile rejects wrong answer count / out-of-range (0.525799ms)
✔ input materials JSON mirrors PRODUCTS (1.005238ms)
ℹ tests 12
ℹ suites 0
ℹ pass 12
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 172.029222
exit=0
$ node --check 03-reference-product/logic.js && node --check 03-reference-product/app.js && echo SYNTAX_OK
SYNTAX_OK
```

手动验收对照（按 04-rubric.md）：F2 风险「高」=3 只、F3 低+≤6月=3 只、F5 试算期末值 155,929.29、Q2 四档映射、Q3 占比合计 100%，均由上述自动化测试同名用例覆盖并通过；页面打开与视觉项请验收者在浏览器打开 03-reference-product/index.html 核对。
