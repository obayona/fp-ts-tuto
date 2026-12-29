import { strict as assert } from 'node:assert'

type None = {
  readonly _tag: 'None'
}

type Some<A> = {
  readonly _tag: 'Some'
  readonly value: A
}

type Option<A> = None | Some<A>

const none: Option<never> = {
  _tag: 'None'
}

const of = <A>(value: A): Option<A> => ({
  _tag: 'Some',
  value
})

const map = <A, B>(f: (a: A) => B) =>
  (option: Option<A>): Option<B> =>
    option._tag === 'None'
      ? none
      : of(f(option.value))


function flatten<A>(
  nested: Option<Option<A>>
): Option<A> {
  return nested._tag === 'None' ? none : nested.value;
}

function flatMap<A, B>(
  f: (a: A) => Option<B>
): (option: Option<A>) => Option<B> {
  return (option: Option<A>) => flatten(map(f)(option))
}


const map2 = <A, B>(
  f: (a: A) => B
): ((option: Option<A>) => Option<B>) => {
  return (option: Option<A>) : Option<B> => {
    const mapper = (x: A) => of(f(x));
    return flatMap(mapper)(option);
  }
}


// Operaciones implementadas desde cero

assert.deepEqual(flatten(of(of(42))), of(42))
assert.deepEqual(flatten(of(none)), none)
assert.deepEqual(flatten(none), none)

const safeDivide = (n: number): Option<number> =>
  n === 0 ? none : of(100 / n)

assert.deepEqual(
  flatMap(safeDivide)(of(5)),
  of(20)
)

assert.deepEqual(
  flatMap(safeDivide)(of(0)),
  none
)

assert.deepEqual(
  map2((n: number) => n * 2)(of(5)),
  of(10)
)

console.log('Todas las pruebas pasaron')

