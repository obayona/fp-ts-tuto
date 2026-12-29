import { strict as assert } from 'node:assert'
import {flow, pipe} from 'fp-ts/function';
import * as O from 'fp-ts/Option';

const parseNumber = (s: string): O.Option<number> => {
  const n = Number(s)

  return s.trim() !== '' && Number.isFinite(n)
    ? O.some(n)
    : O.none
}

const reciprocal = (n: number): O.Option<number> =>
  n === 0 ? O.none : O.some(1 / n)

function composeK<A, B, C>(
  f: (a: A) => O.Option<B>,
  g: (b: B) => O.Option<C>
): (a: A) => O.Option<C> {
  return flow(f, O.flatMap(g));
}

const transform = composeK(
  parseNumber,
  reciprocal
)

console.log(transform('4'))   // Some(0.25)
console.log(transform('0'))   // None
console.log(transform('abc')) // None


//////////////

const balance = 500
const transferLimit = 300

const positive = (n: number): O.Option<number> =>
  n > 0 ? O.some(n) : O.none

const withinLimit = (n: number): O.Option<number> =>
  n <= transferLimit ? O.some(n) : O.none

const sufficientFunds = (
  n: number
): O.Option<number> =>
  n <= balance ? O.some(n) : O.none

type Transfer = {
  amount: number
  remainingBalance: number
}

const createTransfer = (n: number): Transfer => ({
  amount: n,
  remainingBalance: balance - n
})

const validateAmount = flow(
    parseNumber, 
    O.flatMap(composeK(positive, composeK(withinLimit, sufficientFunds))), 
)


const prepareTransfer = (
  input: string
): O.Option<Transfer> => {
  return pipe(
    input,
    validateAmount,
    O.map(createTransfer)
  )
}

assert.deepEqual(transform('4'), O.some(0.25))
assert.deepEqual(transform('0'), O.none)
assert.deepEqual(transform('abc'), O.none)

assert.deepEqual(
  prepareTransfer('250'),
  O.some({
    amount: 250,
    remainingBalance: 250
  })
)

for (const input of ['abc', '', '0', '-10', '400']) {
  assert.deepEqual(prepareTransfer(input), O.none)
}

// Identidad izquierda

for (const n of [-1, 0, 1, 5]) {
  assert.deepEqual(
    pipe(O.of(n), O.flatMap(positive)),
    positive(n)
  )
}

// Identidad derecha

const values: O.Option<number>[] = [
  O.none,
  O.some(0),
  O.some(42)
]

for (const m of values) {
  assert.deepEqual(
    pipe(m, O.flatMap(O.of)),
    m
  )
}

// Asociatividad

const left = composeK(
  composeK(parseNumber, positive),
  withinLimit
)

const right = composeK(
  parseNumber,
  composeK(positive, withinLimit)
)

for (const input of ['abc', '0', '-5', '50', '400']) {
  assert.deepEqual(left(input), right(input))
}

console.log('Todas las pruebas pasaron')