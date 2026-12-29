import * as O from 'fp-ts/Option';
import { pipe, flow } from 'fp-ts/function'

const safeDivide = (n: number): O.Option<number> =>
  n === 0
    ? O.none
    : O.some(100 / n)

const result = pipe(
  O.some(5),
  O.map(safeDivide)
)

console.log(result)