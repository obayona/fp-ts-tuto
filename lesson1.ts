import { pipe, flow } from 'fp-ts/function'
import { strict as assert } from 'node:assert'

const parsePrice = (s: string): number =>
  Number(s)

const applyDiscount = (n: number): number =>
  n * 0.90

const applyTax = (n: number): number =>
  n * 1.15

const formatPrice = (n: number): string =>
  `$${n.toFixed(2)}`

const calculatePrice = (input: string): string => {
  return pipe(input, parsePrice, applyDiscount, applyTax, formatPrice);
}

const calculatePriceWithFlow = flow(parsePrice, applyDiscount, applyTax, formatPrice);

console.log(calculatePrice("100"));

function compose<A, B, C>(
  f: (a: A) => B,
  g: (b: B) => C
): (a: A) => C {
  return (a: A) => g(f(a));
}


const transform = compose(
  parsePrice,
  applyDiscount
)

assert.equal(calculatePrice("100"), "$103.50")
assert.equal(calculatePrice("200"), "$207.00")
assert.equal(calculatePrice("50"), "$51.75")
assert.equal(calculatePrice("0"), "$0.00")

assert.equal(
  calculatePrice("150"),
  calculatePriceWithFlow("150")
)

assert.equal(
  compose(parsePrice, applyDiscount)("100"),
  90
)

console.log("Todas las pruebas pasaron")