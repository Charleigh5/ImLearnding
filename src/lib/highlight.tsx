import React from "react";

const TOKEN_RE =
  /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(const|let|var|function|return|if|else|for|of|in|new|class|extends|implements|interface|type|export|import|from|await|async|readonly|private|public|this|typeof|keyof|null|undefined|true|false|number|string|boolean|void|enum|static|switch|case|break|continue|throw|try|catch|while|do|yield|def|elif|lambda|pass|None|self|as|with|not|and|or|is|print|raise|except|finally|assert|del)\b|(\b\d[\d_]*(?:\.\d+)?(?:e-?\d+)?\b)|(\b[A-Z][A-Za-z0-9_]*\b)|([a-z_$][\w$]*)(?=\s*\()/g;

export function Highlight({ code }: { code: string }): React.ReactElement {
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(code)) !== null) {
    if (m.index > last) out.push(<span key={`t${k++}`}>{code.slice(last, m.index)}</span>);
    if (m[1]) out.push(<span key={`c${k++}`} className="tk-com">{m[0]}</span>);
    else if (m[2]) out.push(<span key={`s${k++}`} className="tk-str">{m[0]}</span>);
    else if (m[3]) out.push(<span key={`k${k++}`} className="tk-kw">{m[0]}</span>);
    else if (m[4]) out.push(<span key={`n${k++}`} className="tk-num">{m[0]}</span>);
    else if (m[5]) out.push(<span key={`y${k++}`} className="tk-typ">{m[0]}</span>);
    else if (m[6]) out.push(<span key={`f${k++}`} className="tk-fn">{m[0]}</span>);
    last = m.index + m[0].length;
  }
  if (last < code.length) out.push(<span key={`e${k++}`}>{code.slice(last)}</span>);
  return <>{out}</>;
}
