import { Figure } from "./frame"

const DIFF = [
  [" ", "export async function getKey(ctx) {"],
  ["-", '  return config.get("apiKey")'],
  ["+", '  const key = await ctx.secrets.get("apiKey")'],
  ["+", "  return key ?? promptForKey(ctx)"],
  [" ", "}"],
]
const PROVIDERS =
  "Claude, GPT, Gemini, DeepSeek, xAI Grok, Mistral, Groq, OpenRouter or a local Ollama model"

export function DiffCommitFigure() {
  return (
    <Figure caption="An example: what you stage, and the message you get back.">
      <p className="text-sm text-graphite">Staged</p>
      <pre className="-mx-4 mt-2 overflow-x-auto font-mono text-[0.8125rem] leading-7 sm:-mx-6">
        <code className="block min-w-max">
          {DIFF.map(([sign, text], i) => (
            <span
              key={i}
              className={`block px-4 sm:px-6 ${
                sign === "+"
                  ? "bg-diff-add/10 text-diff-add"
                  : sign === "-"
                    ? "bg-diff-remove/10 text-diff-remove"
                    : "text-graphite"
              }`}
            >
              {sign} {text}
            </span>
          ))}
        </code>
      </pre>
      <p className="mt-6 text-sm text-graphite">Commit message</p>
      <div className="mt-2 rounded border border-border bg-background p-4 font-mono text-[0.8125rem] leading-6">
        <p className="font-medium">fix(auth): read provider keys from the OS keychain</p>
        <p className="mt-3 text-graphite">
          Move credentials to VS Code SecretStorage and prompt when a key is missing.
        </p>
      </div>
      <p className="mt-5 text-sm text-graphite">Written by {PROVIDERS}.</p>
    </Figure>
  )
}
