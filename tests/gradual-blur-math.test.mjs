import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const ts = require('typescript')

function loadBlurMath() {
  const file = 'src/lib/gradual-blur-math.ts'
  const output = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  const moduleRecord = { exports: {} }
  vm.runInNewContext(output, { module: moduleRecord, exports: moduleRecord.exports }, { filename: file })
  return moduleRecord.exports
}

test('GradualBlur keeps its linear and exponential blur formulas', () => {
  const { blurIntensity } = loadBlurMath()
  assert.equal(blurIntensity(0.25, 4, 2, false), 0.25)
  assert.equal(blurIntensity(0.5, 4, 2, true), 0.5)
  assert.equal(blurIntensity(1, 5, 1, true), 1)
})

test('GradualBlur mask stops round to one decimal place', () => {
  const { roundedMaskPercent } = loadBlurMath()
  assert.deepEqual([12.34, 50, 99.95].map(roundedMaskPercent), [12.3, 50, 100])
})

test('GradualBlur no longer imports mathjs', () => {
  const source = fs.readFileSync('src/components/GradualBlur.jsx', 'utf8')
  assert.match(source, /blurIntensity/)
  assert.match(source, /roundedMaskPercent/)
  assert.doesNotMatch(source, /from ['"]mathjs['"]|math\.(?:pow|round)\(/)
})
