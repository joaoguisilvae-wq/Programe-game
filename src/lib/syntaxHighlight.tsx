import type { ReactNode } from "react";

type TokenColor =
  | "keyword"
  | "string"
  | "number"
  | "comment"
  | "function"
  | "operator"
  | "punctuation"
  | "type"
  | "variable";

const tokenColors: Record<TokenColor, string> = {
  keyword: "text-purple-400",
  string: "text-emerald-400",
  number: "text-orange-400",
  comment: "text-emerald-700",
  function: "text-yellow-300",
  operator: "text-cyan-300",
  punctuation: "text-gray-400",
  type: "text-blue-300",
  variable: "text-foreground/80",
};

interface Token {
  text: string;
  color?: TokenColor;
}

function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  let remaining = text;

  const patterns: { regex: RegExp; color: TokenColor }[] = [
    // Comentários de linha //
    { regex: /^\/\/.*/m, color: "comment" },
    // Comentários de bloco /* */
    { regex: /^\/\*[\s\S]*?\*\//m, color: "comment" },
    // Strings com aspas duplas
    { regex: /^"(?:[^"\\]|\\.)*"/, color: "string" },
    // Strings com aspas simples
    { regex: /^'(?:[^'\\]|\\.)*'/, color: "string" },
    // Template literals
    { regex: /^`(?:[^`\\]|\\.)*`/, color: "string" },
    // Números
    { regex: /^\d+(?:\.\d+)?/, color: "number" },
    // Palavras-chave
    {
      regex:
        /^(import|export|default|from|const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|throw|try|catch|finally|new|class|interface|type|extends|implements|async|await|yield|of|in|typeof|instanceof|void|this|super|null|undefined|true|false)\b/,
      color: "keyword",
    },
    // Tipos (palavras que começam com maiúscula, estilo TypeScript)
    { regex: /^[A-Z][a-zA-Z0-9]+/, color: "type" },
    // Funções (palavra seguida de abre parênteses)
    { regex: /^([a-zA-Z_$][a-zA-Z0-9_$]*)(?=\s*\()/, color: "function" },
    // Operadores
    {
      regex: /^(=>|===|!==|==|!=|<=|>=|&&|\|\||[+\-*/%=!<>]=?)/,
      color: "operator",
    },
    // Pontuação
    { regex: /^([{}()[\],;:.])/, color: "punctuation" },
    // Identificadores/palavras (variáveis, props)
    { regex: /^[a-zA-Z_$][a-zA-Z0-9_$]*/, color: "variable" },
  ];

  while (remaining.length > 0) {
    let matched = false;

    for (const { regex, color } of patterns) {
      const match = remaining.match(regex);
      if (match) {
        tokens.push({ text: match[0], color });
        remaining = remaining.slice(match[0].length);
        matched = true;
        break;
      }
    }

    if (!matched) {
      // Caractere sem cor especial
      const m = remaining.match(/^./);
      if (m) {
        tokens.push({ text: m[0] });
        remaining = remaining.slice(1);
      } else {
        break;
      }
    }
  }

  return tokens;
}

export function syntaxHighlight(text: string): ReactNode {
  const tokens = tokenize(text);

  return (
    <>
      {tokens.map((token, i) => {
        if (token.color) {
          return (
            <span key={i} className={tokenColors[token.color]}>
              {token.text}
            </span>
          );
        }
        return <span key={i}>{token.text}</span>;
      })}
    </>
  );
}
