import { flow } from 'fp-ts/function'
import * as A from 'fp-ts/Array'

function composeArrayK<X, Y, Z>(
  f: (x: X) => Y[],
  g: (y: Y) => Z[]
): (x: X) => Z[] {
  return flow(f, A.flatMap(g))
}

const f = (n: number): number[] =>
  [n, -n]

const g = (n: number): number[] =>
  [n, n * 10]

const result = composeArrayK(f, g)(2)
console.log(result)
