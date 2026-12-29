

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

const some = <A>(value: A): Option<A> => ({
  _tag: 'Some',
  value
})

function map<A, B>(
  f: (a: A) => B
): (option: Option<A>) => Option<B> {
  return (option: Option<A>): Option<B> => {
    if (option._tag === 'None') {
        return none;
    }
    const result = f(option.value);
    if (result === undefined || result === null) {
        return none;
    }

    return some(result);
  }
}

