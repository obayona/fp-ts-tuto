import { flow, pipe, identity } from 'fp-ts/function'
import * as A from 'fp-ts/Array'

type Transaction = {
  id: string
  cents: number
}

const getAmount = (tx: Transaction): number =>
  tx.cents

const toDollars = (cents: number): number =>
  cents / 100

const format = (amount: number): string =>
  `$${amount.toFixed(2)}`

const transactions: Array<Transaction> = [
  { id: 'tx-1', cents: 1250 },
  { id: 'tx-2', cents: 500 },
  { id: 'tx-3', cents: 9999 }
]

const formatTransaction = flow(getAmount,  toDollars, format);

const formatTransactions = flow(
  A.map(getAmount),
  A.map(toDollars),
  A.map(format)
)

const formatTransactionsOptimized = A.map(formatTransaction)


function map<A, B>(
  f: (a: A) => B
): (values: Array<A>) => Array<B> {
  return (values: Array<A>) : Array<B> => {
    const result : Array<B> = [];
    for (let i = 0; i < values.length; i++) {
        result.push(f(values[i]));
    }
    return result;
  }
}

const double = (n: number) => n * 2

import { strict as assert } from 'node:assert'

assert.equal(
  formatTransaction(transactions[0]),
  '$12.50'
)

const expected = ['$12.50', '$5.00', '$99.99']

assert.deepEqual(
  formatTransactions(transactions),
  expected
)

assert.deepEqual(
  formatTransactionsOptimized(transactions),
  expected
)

assert.deepEqual(
  map((n: number) => n * 2)([1, 2, 3]),
  [2, 4, 6]
)

assert.deepEqual(
  map(identity)([1, 2, 3]),
  [1, 2, 3]
)

assert.deepEqual(
    identity([1, 2, 3]),
  [1, 2, 3]
)

