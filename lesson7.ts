import * as E from 'fp-ts/Either'
import * as O from 'fp-ts/Option'
import { flow, pipe } from 'fp-ts/function'
import { strict as assert } from 'node:assert'

type Hold = {
  id: string
  amountInCents: number
  createdAt: string
  releasedAt: string | null
}

type HoldStatus = 'ACTIVE' | 'RELEASED'

type HoldSummary = {
  id: string
  amount: string
  status: HoldStatus
}

const holds: Hold[] = [
  {
    id: 'h1',
    amountInCents: 2500,
    createdAt: '2026-12-27T10:00:00Z',
    releasedAt: null
  },
  {
    id: 'h2',
    amountInCents: 5000,
    createdAt: '2026-12-27T10:00:00Z',
    releasedAt: '2026-12-27T10:00:05Z'
  },
  {
    id: 'h3',
    amountInCents: -500,
    createdAt: '2026-12-27T10:00:00Z',
    releasedAt: null
  },
  {
    id: 'h4',
    amountInCents: 1000,
    createdAt: '2026-12-27T10:00:00Z',
    releasedAt: 'invalid-date'
  }
]

type NotFound = {
  readonly _tag: 'NotFound'
  readonly id: string
}

type InvalidAmount = {
  readonly _tag: 'InvalidAmount'
  readonly amount: number
}

type InvalidDate = {
  readonly _tag: 'InvalidDate'
  readonly value: string
}

type HoldError =
  | NotFound
  | InvalidAmount
  | InvalidDate


const findHoldO = (id: string): O.Option<Hold> =>
O.fromNullable(
    holds.find(h => h.id === id)
)

const findHold = (
  id: string
): E.Either<NotFound, Hold> => {

    const mapper = E.fromOption<NotFound>(() => ({_tag: 'NotFound', id}));
    return mapper(findHoldO(id));
}

console.log(findHold('h1'))
// Right(Hold)

console.log(findHold('h99'))
// Left({ _tag: 'NotFound', id: 'h99' })

const validateAmount = (
  hold: Hold
): E.Either<InvalidAmount, Hold> => {
  if (Number.isSafeInteger(hold.amountInCents) && hold.amountInCents > 0) {
    return E.right(hold);
  }
  return E.left({_tag: 'InvalidAmount', amount: hold.amountInCents});
}

const determineStatus = (
  hold: Hold
): E.Either<InvalidDate, HoldStatus> => {
  if (hold.releasedAt === null) {
    return E.right('ACTIVE');
  }
  if (Date.parse(hold.releasedAt)) {
    return E.right('RELEASED');
  }
  return E.left({_tag: 'InvalidDate', value: hold.releasedAt});
}

const getHoldSummary = (
  id: string
): E.Either<HoldError, HoldSummary> =>
  pipe(
    id,
    findHold,
    E.flatMap(validateAmount),
    E.flatMap(hold =>
      pipe(
        determineStatus(hold),
        E.map(status => ({
          id: hold.id,
          amount:
            `$${(hold.amountInCents / 100).toFixed(2)}`,
          status
        }))
      )
    )
)

console.log(getHoldSummary('h1'))
console.log(getHoldSummary('h2'))
console.log(getHoldSummary('h3'))
console.log(getHoldSummary('h4'))
console.log(getHoldSummary('h99'))

console.log(E.of(null))

/////////////

type Either<Err, A> =
  | { readonly _tag: 'Left'; readonly left: Err }
  | { readonly _tag: 'Right'; readonly right: A }

const left = <Err>(error: Err): Either<Err, never> =>
  ({ _tag: 'Left', left: error })

const right = <A>(value: A): Either<never, A> =>
  ({ _tag: 'Right', right: value })

function map<A, B>(
  f: (a: A) => B
): <Err>(m: Either<Err, A>) => Either<Err, B> {
  return <Err>(m: Either<Err, A>): Either<Err, B> => {
    if (m._tag === 'Left') {
        return m;
    }
    return E.right(f(m.right));
  }
}

function flatten<E1, E2, A>(
  m: Either<E1, Either<E2, A>>
): Either<E1 | E2, A> {
  if (m._tag === 'Left') {
    return m;
  }

  return m.right;
}

function flatMap<E2, A, B>(
  f: (a: A) => Either<E2, B>
): <E1>(
  m: Either<E1, A>
) => Either<E1 | E2, B> {
  return flow(map(f), flatten)
}
