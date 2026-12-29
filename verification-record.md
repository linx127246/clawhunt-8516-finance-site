# 验证记录

- 环境：Linux (VM)，Node v24.22.1，零第三方依赖
- 时间：2026-12-29 22:18 Asia/Shanghai（v2 修订：负收益并排柱状图、定投输入校验、响应式、补边界测试）

```bash
$ node --version
v24.22.1
$ node --test tests/logic.test.js
✔ dataset has 12 fictional products (2.035935ms)
✔ filter by risk 高 matches manual count (F06,F07,F11) (1.217847ms)
✔ filter by risk 低 + term<=6 months (F01,F02,F08) (0.289675ms)
✔ sort by return desc puts F11 (13.02%) first, F08 (1.65%) last (0.289434ms)
✔ sort by fee asc puts F08 (0.10%) first (0.164698ms)
✔ SIP: 1000/mo, 10y, gross 6%, fee 1% -> net 5% (0.580491ms)
✔ SIP: fee fully offsets return -> future value equals principal (0.309565ms)
✔ SIP: higher fee strictly lowers future value (0.474502ms)
✔ SIP rejects non-positive monthly/years (0.54632ms)
✔ risk profile boundaries and allocation sums to 100 (0.667051ms)
✔ risk profile rejects wrong answer count / out-of-range (0.331408ms)
✔ input materials JSON mirrors PRODUCTS (1.076215ms)
✔ sort by term asc: full order, 1-month products first (0.373901ms)
✔ sort by return desc / fee asc: complete monotonic order (0.186871ms)
✔ SIP: negative net return -> future value below principal, yearly consistent (0.249905ms)
✔ SIP rejects invalid inputs (NaN/Infinity/empty/fractional/over-40/negative fee) (0.780311ms)
✔ SIP accepts boundary years 1 and 40, string numeric inputs from form (0.298879ms)
✔ risk profile true band boundaries 8/9, 12/13, 16/17 (1.623757ms)
✔ input materials JSON deep-equals PRODUCTS on every field (0.446319ms)
ℹ tests 19
ℹ suites 0
ℹ pass 19
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 195.595882
exit=0
$ node --check 03-reference-product/logic.js && node --check 03-reference-product/app.js && echo SYNTAX_OK
SYNTAX_OK
```

手动验收对照（按 04-rubric.md）：F2 风险「高」=3 只、F3 低+≤6月=3 只、F5 试算期末值 155,929.29、Q2 四档映射、Q3 占比合计 100%，均由上述自动化测试同名用例覆盖并通过；v2 另覆盖负净收益（期末值<本金、逐年一致）、非法输入拒绝（NaN/Infinity/空/小数年限/超40年/负费率）、分档边界 8/9、12/13、16/17、三种排序完整顺序、products.json 全字段深比较。风险问卷默认选中第 2 项为有意保留（rubric Q2 逐档操作不受影响）。页面打开与视觉项请验收者在浏览器打开 03-reference-product/index.html 核对；canvas 已设 max-width:100%，375px 下不横向溢出。
