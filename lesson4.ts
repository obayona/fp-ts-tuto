import { strict as assert } from 'node:assert'
import * as O from 'fp-ts/Option'
import { flow, pipe } from 'fp-ts/function'

type Customer = {
  id: string
  accountId: string | null
}

type Account = {
  id: string
  cardId: string | null
}

type Card = {
  id: string
  last4: string
  active: boolean
}

const customers: Customer[] = [
  { id: 'c1', accountId: 'a1' },
  { id: 'c2', accountId: null },
  { id: 'c3', accountId: 'a2' },
  { id: 'c4', accountId: 'a3' }
]

const accounts: Account[] = [
  { id: 'a1', cardId: 'card1' },
  { id: 'a2', cardId: 'card2' },
  { id: 'a3', cardId: null }
]

const cards: Card[] = [
  { id: 'card1', last4: '1234', active: true },
  { id: 'card2', last4: '5678', active: false }
]

const findCustomer = (id: string) =>
  customers.find(c => c.id === id)

const findAccount = (customer: Customer) =>
  accounts.find(a => a.id === customer.accountId)

const findActiveCard = (account: Account) =>
  cards.find(c =>
    c.id === account.cardId && c.active
  )

const getLast4 = (card: Card): string =>
  card.last4

const findCustomerO = flow(findCustomer, O.fromNullable)

const findAccountO = flow(findAccount, O.fromNullable)

const findActiveCardO = flow(findActiveCard, O.fromNullable)

const getCustomerCardLast4 = (
  customerId: string
): O.Option<string> => {
  return pipe(
    customerId,
    findCustomerO,
    O.map(findAccountO),
    O.flatten,
    O.map(findActiveCardO),
    O.flatten,
    O.map(getLast4)
  );
}


const getCustomerCardLast4V2 = flow(
    findCustomerO,
    O.flatMap(findAccountO),
    O.flatMap(findActiveCardO),
    O.map(getLast4),
)


const getCustomerCardLast4V3 = flow(
    findCustomer,
    O.fromNullable,
    O.chainNullableK(findAccount),
    O.chainNullableK(findActiveCard),
    O.chainNullableK(getLast4)
)


assert.deepEqual(
  getCustomerCardLast4('c1'),
  O.some('1234')
)

for (const id of ['c2', 'c3', 'c4', 'c99']) {
  assert.deepEqual(
    getCustomerCardLast4(id),
    O.none
  )
}

for (const id of ['c1', 'c2', 'c3', 'c4', 'c99']) {
  const expected = getCustomerCardLast4(id)

  assert.deepEqual(
    getCustomerCardLast4V2(id),
    expected
  )

  assert.deepEqual(
    getCustomerCardLast4V3(id),
    expected
  )
}

console.log('Todas las pruebas pasaron')
