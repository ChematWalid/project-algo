export type Formula =
  | { kind: "name"; name: string }
  | { kind: "not"; operand: Formula }
  | { kind: "and" | "or" | "implies"; left: Formula; right: Formula }

export type SyntaxProblem = "empty" | "missingName" | "missingOperator" | "missingClose" | "unexpectedClose" | "unknownName"

export class FormulaSyntaxError extends Error {
  readonly problem: SyntaxProblem
  readonly serviceName?: string

  constructor(problem: SyntaxProblem, serviceName?: string) {
    super(problem)
    this.problem = problem
    this.serviceName = serviceName
  }
}

const ARROW = "→"
const OPERATORS = "()!&|" + ARROW
const SPELLINGS: [RegExp, string][] = [
  [/->|=>/g, ARROW],
  [/¬|~/g, "!"],
  [/∧|&&/g, "&"],
  [/∨|\|\|/g, "|"],
]

export function normalizeFormula(text: string): string {
  return SPELLINGS.reduce((result, [spelling, symbol]) => result.replace(spelling, symbol), text)
}

function tokenize(text: string): string[] {
  return normalizeFormula(text).match(/[()!&|→]|[^\s()!&|→]+/g) ?? []
}

class FormulaReader {
  private position = 0
  private readonly tokens: string[]
  private readonly knownNames: string[]

  constructor(tokens: string[], knownNames: string[]) {
    this.tokens = tokens
    this.knownNames = knownNames
  }

  read(): Formula {
    if (this.tokens.length === 0) throw new FormulaSyntaxError("empty")
    const formula = this.implication()
    if (this.peek() === ")") throw new FormulaSyntaxError("unexpectedClose")
    if (this.peek() !== undefined) throw new FormulaSyntaxError("missingOperator")
    return formula
  }

  private peek(): string | undefined {
    return this.tokens[this.position]
  }

  private take(): string | undefined {
    return this.tokens[this.position++]
  }

  private implication(): Formula {
    const left = this.disjunction()
    if (this.peek() !== ARROW) return left
    this.take()
    return { kind: "implies", left, right: this.implication() }
  }

  private disjunction(): Formula {
    let formula = this.conjunction()
    while (this.peek() === "|") {
      this.take()
      formula = { kind: "or", left: formula, right: this.conjunction() }
    }
    return formula
  }

  private conjunction(): Formula {
    let formula = this.negation()
    while (this.peek() === "&") {
      this.take()
      formula = { kind: "and", left: formula, right: this.negation() }
    }
    return formula
  }

  private negation(): Formula {
    if (this.peek() !== "!") return this.atom()
    this.take()
    return { kind: "not", operand: this.negation() }
  }

  private atom(): Formula {
    if (this.peek() === "(") return this.group()
    if (this.peek() === ")") throw new FormulaSyntaxError("unexpectedClose")
    return this.serviceName()
  }

  private group(): Formula {
    this.take()
    const inner = this.implication()
    if (this.take() !== ")") throw new FormulaSyntaxError("missingClose")
    return inner
  }

  private serviceName(): Formula {
    const words: string[] = []
    while (this.peek() !== undefined && !OPERATORS.includes(this.peek() ?? "")) words.push(this.take() ?? "")
    if (words.length === 0) throw new FormulaSyntaxError("missingName")
    const typed = words.join(" ")
    const known = this.knownNames.find((name) => name.toLowerCase() === typed.toLowerCase())
    if (!known) throw new FormulaSyntaxError("unknownName", typed)
    return { kind: "name", name: known }
  }
}

export function readFormula(text: string, knownNames: string[]): Formula {
  return new FormulaReader(tokenize(text), knownNames).read()
}
