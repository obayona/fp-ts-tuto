import type { Semigroup } from 'fp-ts/Semigroup'
import { concatAll, type Monoid } from 'fp-ts/Monoid'
import * as N from 'fp-ts/number'
import * as A from 'fp-ts/Array'
import * as O from 'fp-ts/Option'
import { flow, identity } from 'fp-ts/function'
import { strict as assert } from 'node:assert'
import { empty } from 'fp-ts/lib/ReadonlyRecord.js'
import { Monoid } from 'fp-ts/lib/Ordering.js'

type Metrics = {
  requests: number
  errors: number
  totalLatencyMs: number
  maxLatencyMs: number
  errorMessages: string[]
}

const reports: Metrics[] = [
  {
    requests: 100,
    errors: 3,
    totalLatencyMs: 150000,
    maxLatencyMs: 3000,
    errorMessages: ['Timeout', 'Invalid response']
  },
  {
    requests: 50,
    errors: 2,
    totalLatencyMs: 60000,
    maxLatencyMs: 2500,
    errorMessages: ['Tool failure']
  },
  {
    requests: 150,
    errors: 1,
    totalLatencyMs: 180000,
    maxLatencyMs: 4000,
    errorMessages: ['Rate limit']
  }
]

const semigroupMetrics: Semigroup<Metrics> = {
  concat: (a, b) => {
    return {
        requests: a.requests + b.requests,
        errors: a.errors + b.errors,
        totalLatencyMs: a.totalLatencyMs + b.totalLatencyMs,
        maxLatencyMs: Math.max(a.maxLatencyMs, b.maxLatencyMs),
        errorMessages: [...a.errorMessages, ...b.errorMessages],
    }
  }
}

const monoidMetrics: Monoid<Metrics> = {
  ...semigroupMetrics,
  empty: {
    requests: 0,
    errors: 0,
    totalLatencyMs: 0,
    maxLatencyMs: Infinity,
    errorMessages: [],
  }
}

const aggregateMetrics = concatAll(monoidMetrics);

const result = aggregateMetrics(reports);

console.log(result)


function myConcatAll<A>(
  monoid: Monoid<A>
): (values: ReadonlyArray<A>) => A {
  return (values: ReadonlyArray<A>): A => {
    let result = monoid.empty;

    for (let value of values) {
        result = monoid.concat(value, result)
    }

    return result;
  }
}


console.log(myConcatAll(N.MonoidSum)([1, 2, 3]))
// 6

console.log(myConcatAll(N.MonoidProduct)([1, 2, 3, 4]))
// 24

console.log(myConcatAll(N.MonoidSum)([]))
// 0

console.log(myConcatAll(N.MonoidProduct)([]))
// 1


const double = (n: number): number => n * 2

const square = (n: number): number => n * n

type Endomorphism<A> = (a: A) => A

function getEndomorphismMonoid<A>():
  Monoid<Endomorphism<A>> {
  const monoid: Monoid<Endomorphism<A>> = {
    empty: identity,
    concat: (a, b) => flow(a, b)
  }

  return monoid;
}

const concatEndormosphism = concatAll(getEndomorphismMonoid<number>())

const f = concatEndormosphism([double, square])
console.log(f(3))